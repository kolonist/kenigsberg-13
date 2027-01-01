// One trajectory for both the handset and the left hand. Local +Z faces the caller.
function handsetPose(time) {
  const {min,max,sin,cos,PI,exp}=Math;
  const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
  const take=smooth((time-.8)/.65), jerk=smooth((time-2.4)/.15);
  let x=-.177-.084*sin(PI*take)-.155*jerk;
  let y=1.397+.186*take+.066*sin(PI*take)-.073*jerk;
  let z=.354+.429*take+.027*sin(PI*take)-.132*jerk;
  let pitch=.682*take, twist=1.55*take;
  if(time>2.55) {
    const t=min(.48,time-2.55),fall=t/.48;
    x=-.332-.766*t+.45*t*t;
    y=1.51+.2*t-4.9*t*t;
    z=.651-.774*t+.694*t*t;
    pitch=.682+(PI-.682)*fall;
    twist=1.55+fall*2.15;
    if(time>3.03) {
      // The lead pulls taut, then the receiver swings until it hangs upside down.
      const u=min(1.47,time-3.03), k=exp(-1.9*u)*(1-smooth((u-1.08)/.39));
      const a=.676*k*(cos(7.5*u)+.37*sin(7.5*u));
      x=-.172-.674*sin(a);
      y=1.159-.674*cos(a)-.126-.045*k*sin(22*u);
      z=.372+.075*k*sin(9*u);
      pitch=PI+.61*k*sin(11*u);
      twist=3.7+.58*k*sin(8*u);
    }
  }
  return {x,y,z,pitch,twist};
}

function receiverGrip(time,pose=handsetPose(time)){
  const {x,y,z,pitch,twist}=pose
  const c=Math.cos(pitch),s=Math.sin(pitch),g=Math.cos(twist),h=Math.sin(twist)
  const X=[h,g*s,-g*c],side=[g,-h*s,h*c],axis=[0,c,s]
  // Roll the wrist underneath the handle as the earpiece turns inward.
  const roll=1.23*Math.min(1,twist/1.55),a=Math.cos(roll),b=Math.sin(roll)
  const Y=side.map((v,i)=>a*v-b*axis[i]),Z=axis.map((v,i)=>a*v+b*side[i])
  const wrist=[x,y-.029,z-.92].map((v,i)=>v-.032*X[i]+.074*Y[i])
  return {X,Y,Z,wrist}
}
function streetPhone(m,time=-1,checkpoint=true) {
  const {sin,cos,PI,sqrt,max}=Math;
  const box=(...a)=>m.box(...a);
  const red=0xb1221e,oxide=0x6a211d,black=0x17181c,chrome=0x99978c,cream=0xe6d6ad;
  const panel=(x,y,z,w,h,col,t=0)=>m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],
    [x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,t);
  m.shadow(0,.063,0,2.1,1.52);
  box(0,.088,-.047,.768,.144,.49,0x646363,6);
  box(0,.191,-.052,.48,.091,.33,oxide,10);
  box(0,.611,-.071,.39,.82,.262,red,10);
  panel(0,.594,.064,.304,.625,oxide,10);
  m.label(0,.543,.069,.17,.117,'13','#413932','#c6bdab');
  box(0,1.495,-.239,1.006,1.158,.122,oxide,10);
  box(0,1.49,-.164,.986,1.136,.032,0x98413a,10);
  box(0,.934,-.018,1.019,.096,.55,red,10);
  box(0,.978,-.017,.972,.014,.512,0x62544b,10);
  for(const s of [-1,1]) {
    const V=(y,z)=>[.497*s,y,z];
    // Sheet-metal wind guards leave the lower half of the box open.
    m.quad(V(.936,-.232),V(.936,.033),V(1.368,.247),V(2.109,.273),red,10);
    m.tri(V(.936,-.232),V(2.109,.273),V(2.109,-.246),red,10);
    m.beam(V(.942,.035),V(1.364,.247),.029,oxide);
    m.beam(V(1.364,.247),V(2.1,.273),.032,0xc94736);
    box(.48*s,1.509,-.187,.069,1.153,.093,red,10);
    // Cream enamel handset symbol on the outside of either guard.
    const mark=(u,v)=>[.501*s,1.717+v,.039+u];
    const curve=(i,r)=>mark(-.175+r*cos(i*.26),r*sin(i*.26));
    for(let i=-2;i<2;i++)m.quad(curve(i,.233),curve(i+1,.233),curve(i+1,.278),curve(i,.278),cream);
    for(const n of [-1,1]) {
      m.quad(mark(-.066,.084*n),mark(.047,.094*n),mark(.064,.142*n),mark(-.061,.165*n),cream);
      m.tri(mark(.059,.14*n),mark(-.032,.201*n),mark(-.061,.161*n),cream);
    }
    box(s*.174,.579,.071,.013,.684,.008,0xb03d2c);
    box(s*.295,.165,.122,.043,.027,.039,0x343032);
    for(let i=0;i<6;i++) panel(s*.391,1.096+.148*i,-.143,.031,.011,chrome);
  }
  box(0,2.137,0,1.119,.243,.64,red,10);
  box(0,2.25,0,1.123,.036,.644,0xb1b5b4,3);
  box(0,2.02,.004,1.117,.035,.651,oxide);
  m.label(0,2.135,.324,1.002,.163,'ТЕЛЕФОН','#f9e2ba','#99211e');
  box(0,1.987,.101,.733,.021,.097,0xffdb9c,-1);
  m.glow(0,1.942,.126,.31,0xc68742);
  // Cast red enclosure, coin slots, mechanical dial and return tray.
  box(0,1.409,.049,.603,.736,.356,black,10);
  box(0,1.413,.068,.578,.72,.354,red,10);
  box(0,1.715,.074,.574,.127,.361,0xc43228,10);
  box(.095,1.548,.261,.304,.184,.023,chrome,10);
  for(const x of [.028,.16]){
    panel(x,1.585,.274,.087,.016,black);
    panel(x,1.501,.274,.049,.014,oxide);
  }
  panel(-.178,1.438,.249,.137,.41,oxide,10);
  box(-.178,1.472,.279,.124,.031,.106,chrome,10);
  box(-.178,1.295,.274,.109,.024,.073,black);
  panel(.089,1.326,.248,.291,.246,0x841d19,10);
  function circle(x,y,z,r,col,n=12){
    for(let i=0;i<n;++i){
      const a=i*2*PI/n,b=(i+1)*2*PI/n;
      m.tri([x,y,z],[x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z],col);
    }
  }
  circle(.084,1.33,.257,.122,black,20);
  circle(.084,1.33,.26,.111,chrome,20);
  circle(.084,1.33,.263,.057,cream);
  for(let i=0;i<10;i++){
    const a=5.8-i*.536;
    circle(.084+.086*cos(a),1.33+.086*sin(a),.265,.016,black,6);
  }
  box(.083,1.148,.264,.201,.068,.046,black);
  box(.083,1.128,.285,.212,.021,.055,chrome);
  box(-.169,1.14,.271,.05,.058,.063,black);
  panel(-.198,1.715,.26,.059,.028,0xf24123,-1);
  m.glow(-.198,1.716,.277,.133,0xff5135);
  if(checkpoint)m.label(0,.929,.262,.752,.083,'СОХРАНЕНИЕ','#eddfc7','#492523');
  // Oxidised screw heads, worn paint and traces of slush along the ledge.
  for(const s of [-1,1]){
    for(const y of [1.079,1.748])circle(.248*s,y,.259,.009,chrome,5);
    for(let i=0;i<6;i++){
      const x=s*(.308+.027*i);
      m.tri([x,.988,.206],[x+.024*s,.988,.211],[x,.987,.049+.116*sin(i*84)],0xa5a4a1,3);
    }
    for(let i=0;i<8;i++){
      const y=1.102+i*.071,x=s*(.27+.008*cos(i));
      m.tri([x,y,.258],[x-.034*s,y+.011,.258],[x-.004*s,y+.007,.258],i%2?0x6d3727:0x9f846f);
    }
  }
  receiver(m,handsetPose(time),true);
}
function receiver(m,{x,y,z,pitch,twist},corded=false){
  const {sin,cos,PI,sqrt,max}=Math,black=0x17181c;
  const c=cos(pitch),s=sin(pitch),g=cos(twist),h=sin(twist);
  // A is across the handle, B along it and C points towards the ear.
  function phone(a,b,j){
    const v=j*g-a*h;
    return [x+a*g+j*h,y+b*c+v*s,z+b*s-v*c];
  }
  m.beam(phone(0,-.089,0),phone(0,.089,0),.044,black);
  m.beam(phone(-.017,-.08,-.021),phone(-.017,.08,-.021),.007,0x565259);
  for(const end of [-1,1]){
    m.beam(phone(0,end*.06,0),phone(0,end*.103,.017),.052,0x212327);
    function ring(r,t,i){
      const a=i*PI/4;
      return phone(r*cos(a),end*.107+r*sin(a),t);
    }
    for(let i=0;i<8;i++){
      const p=ring(.042,-.011,i),q=ring(.042,-.011,i+1);
      const a=ring(.055,.058,i),b=ring(.055,.058,i+1);
      m.quad(p,q,b,a,i<4?0x28272b:0x131318);
      m.tri(p,q,phone(0,end*.107,-.031),0x212226);
      m.tri(a,b,phone(0,end*.107,.066),0x111216);
      m.quad(a,b,ring(.056,.05,i+1),ring(.056,.05,i),0x5c5b61);
    }
  }
  const plug=phone(0,-.128,0),socket=[-.169,1.14,.299];
  if(!corded){
    m.beam(plug,[plug[0]-.03,plug[1]-.105,plug[2]],.014,black);
    return;
  }
  const l2=plug.reduce((n,a,i)=>n+(a-socket[i])**2,0);
  const sag=.47*sqrt(max(0,.672*.672-l2));
  let last=socket;
  for(let i=1;i<=21;i++){
    const t=i/21,b=4*t*(1-t);
    const p=[socket[0]+t*(plug[0]-socket[0])-.24*b*sag,
      socket[1]+t*(plug[1]-socket[1])-b*sag,
      socket[2]+t*(plug[2]-socket[2])+.116*sag*b];
    m.beam(last,p,.013,i%2?0x39393b:black);
    last=p;
  }
}
