// Door geometry and the driver's grip are transformed about the same hinge.
function driverDoor(door,x,y,z) {
  const c=Math.cos(door*1.27),s=Math.sin(door*1.27);
  return [-.924+(x+.924)*c-(z+.94)*s,y,-.94+(x+.924)*s+(z+.94)*c];
}

// Blocking in car space. The planted foot stays still while the pelvis moves
// past it. The two shoes cross the sill separately, with the head still low.
function leaveCar(t) {
  const {min,max,sin,cos,PI}=Math;
  const cue=(a,b)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  function keys(...frames) {
    let i=1;
    while(i<frames.length-1 && t>frames[i][0])i++;
    const p=frames[i-1],q=frames[i],span=q[0]-p[0],u=max(0,min(1,(t-p[0])/span));
    // Monotone cubic segments preserve a continuous velocity at a passing
    // key, but stop at a planted foot or a change of direction.
    function slope(j,k){
      if(!frames[j-1]||!frames[j+1])return 0;
      const a=frames[j-1],b=frames[j],c=frames[j+1];
      const v=(b[k]-a[k])/(b[0]-a[0]),w=(c[k]-b[k])/(c[0]-b[0]);
      return v*w>0?2*v*w/(v+w):0;
    }
    return p.slice(1).map((a,k)=>a+(q[k+1]-a)*u*u*(3-2*u)
      +span*u*(1-u)*((1-u)*slope(i-1,k+1)-u*slope(i,k+1)));
  }
  // A short throw at the latch, followed by the weight of the door. It
  // coasts into its open stop, then swings shut after the hand lets go.
  const shove=cue(4.44,5.448),u=max(0,min(1,(t-8.755)/1.104));
  const door=shove*(1-u*u*(1.76-.76*u));
  const [x,y,z,yaw]=keys(
    [0,-.441,.489,.019,0],[4.074,-.441,.489,.019,0],
    [4.787,-.454,.489,.009,.092],[5.324,-.49,.491,.004,.463],
    [5.756,-.547,.491,-.016,.826],[6.152,-.615,.492,-.045,1.049],
    [6.545,-.699,.503,-.067,1.226],[6.882,-.861,.557,-.085,1.382],
    [7.315,-1.132,.712,-.107,1.411],[7.873,-1.416,.906,-.121,1.137],
    [8.395,-1.648,.872,-.018,.514],[8.725,-1.795,.91,.053,.051],
    [9.18,-1.924,.9,.345,-.441],[9.557,-1.929,.897,.408,-.876],
    [9.963,-1.859,.892,.305,-.941],[10.509,-1.729,.906,.074,-.551],
    [10.811,-1.7,.937,0,-.33],[11.711,-1.7,.937,0,1.47-PI/2]);
  const c=cos(yaw),s=sin(yaw);
  const local=([a,b,d])=>[(a-x)*c-(d-z)*s,b,(a-x)*s+(d-z)*c];
  const direction=([a,b,d])=>[a*c-d*s,b,a*s+d*c];
  // Each boot comes up over the sill in its own arc. Leave the first
  // planted as he transfers his weight from the cushion to the pavement.
  const left=keys(
    [4.71,-.56,.32,-.697,.047,0],[5.076,-.691,.375,-.483,.606,.051],
    [5.35,-.857,.443,-.277,1.039,.102],[5.692,-1.129,.348,-.082,1.218,.111],
    [6.118,-1.292,.104,.009,1.197,0],[7.872,-1.292,.104,.009,1.197,0],
    [8.137,-1.581,.194,.071,.638,-.23],[8.463,-1.884,.104,.151,.142,0],
    [9.952,-1.884,.104,.151,.142,0],[10.289,-1.902,.163,.046,-.147,-.093],
    [10.686,-1.802,.104,-.055,.004,0]);
  const right=keys(
    [5.274,-.344,.32,-.713,-.078,0],[5.707,-.379,.34,-.541,.012,.025],
    [6.115,-.571,.404,-.397,.673,.084],[6.471,-.855,.433,-.362,1.209,.067],
    [6.769,-1.126,.364,-.331,1.28,-.061],[7.198,-1.454,.104,-.273,1.18,0],
    [8.398,-1.454,.104,-.273,1.18,0],[8.801,-1.551,.231,.054,.096,-.26],
    [9.208,-1.736,.104,.484,-.711,0],[9.682,-1.736,.104,.484,-.711,0],
    [9.98,-1.604,.181,.277,-.547,-.19],[10.309,-1.598,.104,.055,-.206,0]);
  const kneeL=keys([4.7,-.14,.91,-1],[5.22,-.712,.73,-.91],[5.84,-1,.44,-.259],
    [6.5,-1,.34,-.14],[7.91,-1,.2,-.28],[8.417,-.38,.22,-1],[9.912,.377,.18,-1],[10.83,-.03,.18,-1]);
  const kneeR=keys([5.25,.126,.91,-1],[5.58,.294,.76,-.38],[5.96,-.664,.63,.142],
    [6.28,-1,.58,-.113],[6.74,-1,.39,-.358],[7.8,-1,.21,-.37],
    [8.585,-.226,.19,-1],[9.227,.715,.17,-1],[10.655,.245,.17,-1]);
  const [lean,nod,glance,shoulders,roll]=keys(
    [0,-.411,-.742,.01,0,-.054],[2.065,-.411,-.742,.01,0,-.054],
    [2.782,-.204,-.195,.25,.033,-.021],[3.102,-.191,-.046,.381,.057,.006],
    [3.594,-.174,-.086,-.256,-.053,.011],[4.238,-.215,-.397,.421,.081,.017],
    [5.032,-.244,-.243,.605,.155,.029],[5.756,-.317,-.503,.349,.142,.094],
    [6.146,-.392,-.562,.204,.117,.102],[6.813,-.673,-.691,.104,.047,.096],
    [7.154,-.602,-.509,-.078,-.054,.05],[7.688,-.24,-.064,-.309,-.128,-.029],
    [7.947,-.143,.031,-.287,-.166,-.044],[8.441,-.101,-.175,.117,-.089,.018],
    [8.812,-.156,-.238,.247,.028,.03],[9.454,-.126,-.292,.285,-.13,-.014],
    [9.937,-.089,-.213,-.026,-.058,-.04],[10.492,-.118,-.098,.177,.091,-.019],
    [11.501,-.018,.156,.318,.052,.025],[12.879,-.038,-.069,0,0,0]);
  const [eyes]=keys([0,0],[2.35,.04],[2.87,-.22],[3.119,-.15],[3.373,.245],
    [3.714,.053],[4.02,-.26],[4.63,-.11],[5.53,.129],[7.57,.14],[8.21,-.26],
    [9.49,-.127],[10.18,.091],[11.22,-.117],[12.81,0]);
  // Local wrist and palm axes allow the knuckles to follow the steering
  // wheel, latch, lower door jamb and trailing edge of the moving frame.
  const palm=(p,q,weight,curl,pole,back)=>({
    wrist:local(p),target:local(q),weight,curl,pole:direction(pole),back:direction(back)
  });
  const wheel=k=>palm([-.451+k*.213,.827,-.521],[-.451+k*.213,.869,-.624],
    1,.914,[k<0?-.112:.622,-1,.236],[k,0,0]);
  const doorHand=(a,b,curl,pole,back,angle=door)=>{
    const C=cos(angle*1.27),S=sin(angle*1.27);
    return palm(driverDoor(angle,...a),driverDoor(angle,...b),1,curl,pole,
      [back[0]*C-back[2]*S,back[1],back[0]*S+back[2]*C]);
  };
  function blend(a,b,f){
    const value=(x,y)=>x+(y-x)*f;
    const r={weight:value(a.weight,b.weight),curl:value(a.curl,b.curl)};
    for(const k of ['wrist','target','back','pole'])r[k]=a[k].map((x,i)=>value(x,b[k][i]));
    return r;
  }
  const pull=cue(3.627,4.35);
  const follow=min(door,.57)-.14*min(1,max(0,(door-.29)/.28))**2;
  const latch=doorHand([-.696,.773,-.343],[-.699,.806,-.451],.646,
    [-.15,-1,.412],[1,0,0],follow);
  const prop=palm([-1.098,.494,.074],[-1.127,.412,.063],1,.081,[-.631,-.684,.22],[-1,0,0]);
  let l=blend(wheel(-1),latch,pull);
  const stretch=sin(PI*pull);
  l.back[1]+=stretch;
  l.target[1]+=.048*stretch;l.wrist[1]+=.048*stretch;
  const release=cue(4.904,6.268);
  if(release>0){
    l=blend(l,prop,release);
    const arc=keys([4.904,0,0,0],[5.252,-.049,.205,.048],[5.531,-.223,.249,.122],
      [5.801,-.205,.156,.123],[6.06,-.038,.052,.058],[6.268,0,0,0]);
    const shift=direction(arc);
    for(const k of ['wrist','target'])for(let i=0;i<3;i++)l[k][i]+=shift[i];
    l.pole=direction(keys([4.904,-.15,-1,.412],[5.234,-.45,-.66,.72],
      [5.493,-.442,-.016,.46],[5.737,-.731,.29,.232],[5.957,-.93,-.117,.35],[6.268,-.631,-.684,.22]));
    l.back[1]+=.93*sin(PI*release);
  }
  l.weight=1-cue(6.307,7.283);
  if(t>7.93){
    l=doorHand([-.86,1.221,.435],[-.807,1.225,.362],.634,
      [-.68,-1,.13],[-.78,.04,-.61]);
    const catchDoor=cue(7.93,8.739);
    l.weight=catchDoor*(1-cue(9.42,9.873));
    const sweep=direction([-.086,.005,.041]);
    for(const k of ['wrist','target'])for(let i=0;i<3;i++)l[k][i]+=sin(PI*catchDoor)*sweep[i];
  }
  const off=cue(4.99,5.972);
  const post=palm([-.704,1.008,-.494],[-.747,1.095,-.562],1,.113,[.11,-.76,-.664],[0,.16,.89]);
  const r=blend(wheel(1),post,off);
  r.weight=1-cue(6.302,7.472);
  const reach=direction([.037,.087,.051]);
  for(const k of ['wrist','target'])for(let i=0;i<3;i++)r[k][i]+=sin(PI*off)*reach[i];
  r.pole=direction(keys([4.99,.622,-1,.236],[5.404,.94,-.04,.276],
    [5.711,.971,-.164,-.031],[6.047,.376,-.564,-.431],[6.789,.11,-.76,-.664]));
  return {x,y,z,yaw,door,transfer:cue(4.99,5.47),straighten:cue(5.14,5.71),lean,nod,glance,shoulders,roll,eyes,
    seat:1-cue(6.408,7.742),active:1-cue(11,12.86),
    balance:cue(7.739,8.42)*(1-cue(10.49,10.926)),
    foot:[left,right].map((p,i)=>({p:local(p),yaw:p[3]-yaw,pitch:p[4],pole:direction(i?kneeR:kneeL)})),
    hand:[l,r]};
}

// Early-2000s saloon. Local origin is the centre of the wheelbase, front is -Z.
function sedan(m, damage=false, door=0, color=0x433941, plate='К 013 КГ  39') {
  ;(m.cars??=[]).push([m.x,m.y+(m.streetLevel||0)+1.2,m.z,m.c,m.s])
  const {sin,cos,PI}=Math, Q=(a,b,c,d,k,t=0)=>m.quad(a,b,c,d,k,k===glass||k===0x394252?282:t===10&&(k===color||k===cold)?283:t);
  if(damage&&color===0x433941)color=0x353844;
  const trim=0x191b21, chrome=0x9ca5b0, glass=0x28313e;
  const cold=tint(color,1.52), shadow=tint(color,.63), deep=tint(color,.37);
  const snow=0xb9c0c6, zRear=2.27, hinge=-.94;
  const wide=sin(door*1.27);
  const d=damage?1:0;
  m.shadow(0,.026,0,3.8,7.3);
  m.flat(0,.197,0,1.64,4.23,0x141519);
  m.flat(0,.216,0,1.82,2.4,0x201e20,5);

  for(const s of [-1,1]) {
    const F=(x,y,z)=>[x*s,y,z];
    const D=s===-1&&door ? (x,y,z)=>driverDoor(door,-x,y,z) : F;
    for(const zc of [-1.4,1.4]) {
      // Tyre, machined lip, six spokes and recessed hub.
      function wheel(x,r,i) {
        const a=i*PI/16;
        return F(x,.333+r*cos(a),zc+r*sin(a));
      }
      for(let i=0;i<32;i++){
        const a=wheel(.899,.333,i),b=wheel(.899,.333,i+1);
        const c=wheel(.926,.307,i+1),e=wheel(.926,.307,i);
        Q(a,b,wheel(.697,.333,i+1),wheel(.697,.333,i),i%2?0x23252a:0x151518,5);
        Q(a,b,c,e,0x28272a,5);
        Q(e,c,wheel(.93,.214,i+1),wheel(.93,.214,i),0x212226,5);
        Q(wheel(.933,.216,i),wheel(.933,.216,i+1),wheel(.937,.194,i+1),wheel(.937,.194,i),i%3?chrome:0x77777c);
        m.tri(wheel(.924,.202,i),wheel(.924,.202,i+1),F(.922,.333,zc),i%2?0x333333:0x242526);
        if(damage)Q(wheel(.931,.291,i),wheel(.931,.291,i+.86),wheel(.931,.284,i+.86),wheel(.931,.284,i),0x363738);
      }
      for(let i=0;i<32;i+=2){
        const k=i%4?.31:-.29;
        Q(wheel(.94,.202,i-.364),wheel(.94,.202,i+.368),wheel(.947,.061,i+.66+k),wheel(.947,.061,i-.66+k),i%4?chrome:0x696970);
        m.tri(wheel(.948,.087,i),wheel(.948,.087,i+2),wheel(.95,0,0),0x8c8c89);
        m.tri(wheel(.953,.046,i),wheel(.953,.046,i+2),wheel(.954,0,0),0x333539);
        if(damage&&i%4===0){
          const [x,y,z]=wheel(.951,.065,i);
          Q([x,y-.011,z],[x,y,z-.011],[x,y+.011,z],[x,y,z+.011],trim);
        }
      }
      const arch=(i,r,x)=>F(x,.333+r*cos((i-4)*.477),zc+r*sin((i-4)*.477));
      for(let i=0;i<8;i++){
        const a=arch(i,.378,.948),b=arch(i+1,.378,.948);
        Q(a,b,arch(i+1,.343,.938),arch(i,.343,.938),cold,10);
        Q(a,b,F(.922,.793,b[2]),F(.922,.793,a[2]),color,10);
        m.tri(arch(i,.343,.916),arch(i+1,.343,.916),F(.916,.333,zc),0x111215);
      }
    }
    for(const [a,b] of [[-2.147,-1.757],[-1.043,hinge],[.33,1.043],[1.757,2.147]]){
      Q(F(.906,.21,a),F(.906,.21,b),F(.922,.793,b),F(.922,.793,a),color,10);
      Q(F(.934,.4,a),F(.934,.4,b),F(.934,.465,b),F(.934,.465,a),trim);
    }
    // Rocker, door edge and the recessed weather strip.
    Q(F(.914,.192,-1.047),F(.914,.192,1.047),F(.941,.289,1.047),F(.941,.289,-1.047),shadow,10);
    Q(F(.941,.289,-1.047),F(.941,.289,1.047),F(.817,.25,1.047),F(.817,.25,-1.047),trim);
    for(const [A,a,b] of [[D,hinge,.324],[F,.333,1.029]]){
      Q(A(.94,.28,a),A(.94,.28,b),A(.925,.809,b),A(.925,.809,a),color,10);
      Q(A(.941,.294,a),A(.941,.294,b),A(.942,.327,b),A(.942,.327,a),deep);
      Q(A(.928,.795,a),A(.928,.795,b),A(.928,.804,b),A(.928,.804,a),tint(cold,1.36));
      Q(A(.942,.423,a),A(.942,.423,b),A(.942,.46,b),A(.942,.46,a),trim);
      Q(A(.925,.809,a),A(.925,.809,b),A(.865,.908,b),A(.865,.908,a),cold,10);
      Q(A(.872,.879,a),A(.872,.879,b),A(.865,.908,b),A(.865,.908,a),chrome);
      Q(A(.935,.701,b-.225),A(.935,.701,b-.087),A(.935,.756,b-.076),A(.935,.756,b-.239),shadow);
      m.beam(A(.95,.755,b-.237),A(.95,.755,b-.061),.031,chrome);
      m.beam(A(.954,.754,b-.094),A(.954,.754,b-.057),.033,shadow);
      Q(A(.918,.274,b),A(.918,.874,b),A(.81,.874,b),A(.81,.274,b),shadow);
    }
    Q(F(.922,.793,-2.147),F(.922,.793,hinge),F(.865,.909,hinge),F(.847,.844,-2.147),cold,10);
    Q(F(.922,.793,1.029),F(.922,.793,2.147),F(.85,.901,2.147),F(.865,.909,1.029),cold,10);
    // Door glass follows the moving frame. The broken driver window leaves the seat visible.
    const A=D(.864,.903,hinge),B=D(.864,.903,.324),C=D(.694,1.387,.304),E=D(.694,1.387,-.34);
    if(!(damage&&s<0)){
      Q(A,B,C,E,glass,10);
    }else{
      // The pocket, pull, switches and courtesy light all stay in the door
      // frame. Keep the armrest below the elbow's path to the release lever.
      const panel=(x,y,z,w,h,k,t=5)=>Q(D(x,y,z),D(x,y,z+w),D(x,y+h,z+w),D(x,y+h,z),k,t);
      panel(.807,.277,hinge,1.264,.583,0x302a2b);
      Q(A,B,D(.807,.86,.324),D(.807,.86,hinge),trim);
      panel(.804,.504,-.791,.991,.194,0x443738);
      for(let j=0;j<13;j++){
        const z=-.657+j*.063;
        Q(D(.802,.52,z),D(.802,.52,z+.004),D(.802,.696,z+.065),D(.802,.696,z+.061),0x6a5548,5);
      }
      panel(.802,.701,-.781,.998,.012,0x846758,0);
      panel(.798,.731,-.592,.257,.115,0x181618);
      panel(.795,.747,-.569,.207,.082,0x443634);
      panel(.791,.759,-.564,.184,.058,0x19191b);
      panel(.789,.779,-.385,.016,.018,0xa13c28,0);
      m.beam(D(.774,.794,-.54),D(.774,.794,-.39),.025,chrome);
      m.beam(D(.787,.794,-.54),D(.772,.794,-.54),.027,trim);
      m.beam(D(.774,.804,-.533),D(.774,.804,-.392),.005,0xdfd5c9);
      m.beam(D(.792,.579,-.47),D(.792,.579,.171),.029,trim);
      Q(D(.782,.557,-.566),D(.782,.557,.172),D(.798,.599,.11),D(.798,.599,-.54),0x6a5450);
      m.beam(D(.796,.599,-.47),D(.796,.599,.149),.006,0x917567);
      for(let i=0;i<3;i++)panel(.779,.578,-.464+i*.049,.038,.019,0x252127,0);
      m.beam(D(.798,.718,-.566),D(.798,.718,.21),.009,chrome);
      panel(.798,.362,-.801,1.044,.088,deep);
      panel(.795,.444,-.461,.608,.023,trim);
      panel(.793,.351,.127,.097,.05,0x3e2721,0);
      panel(.792,.357,.136,.081,.037,0xe19354,-1);
      panel(.791,.379,.14,.074,.011,0xffd69a,-1);
      for(let i=0;i<18;i++){
        const p=(j,r,x)=>D(x,.461+r*cos(j*PI/9),-.662+r*sin(j*PI/9));
        Q(p(i,.116,.799),p(i+1,.116,.799),p(i+1,.104,.79),p(i,.104,.79),i<7?0x655553:trim);
        Q(p(i,.104,.79),p(i+1,.104,.79),p(i+1,.099,.791),p(i,.099,.791),0x7d7772);
        m.tri(p(i,.099,.791),p(i+1,.099,.791),D(.789,.461,-.662),0x141519,5);
      }
      for(let i=-5;i<=5;i++){
        const y=.461+i*.015,z=Math.sqrt(.093**2-(i*.015)**2);
        panel(.787,y,-.662-z,2*z,.0038,0x3b3638);
      }
      m.beam(D(.823,.286,.275),D(.823,.849,.275),.012,0x1b1719);
      m.beam(D(.867,.305,.325),D(.867,.819,.325),.017,0x221f23);
      m.beam(D(.859,.704,.328),D(.889,.704,.328),.023,chrome);
      m.beam(D(.85,.89,hinge),D(.85,.89,.28),.018,0x1b1b1d);
      m.beam(D(.841,.898,.176),D(.841,.944,.176),.013,trim);
      m.beam(B,C,.049,trim);
      m.beam(C,E,.046,trim);
      m.beam(A,E,.047,trim);
      m.beam(D(.916,.289,.304),D(.916,.902,.304),.026,trim);
      m.beam(F(.689,1.383,-.339),F(.689,1.385,.357),.052,trim);
      m.beam(F(.86,.917,.324),F(.69,1.386,.302),.062,trim);
      m.beam(F(.86,.9,hinge),F(.69,1.38,-.34),.074,trim);
      Q(F(.859,.908,hinge),F(.69,1.386,-.335),F(.636,1.378,-.338),F(.794,.906,hinge),trim);
      Q(F(.86,.903,.324),F(.696,1.386,.302),F(.625,1.374,.283),F(.802,.903,.324),trim);
      Q(F(.808,.257,.324),F(.924,.257,.324),F(.858,.904,.324),F(.809,.904,.324),shadow);
      if(door>.1)m.shadow(-.92-.46*wide,.03,-.601,.44+1.43*wide,1.42);
      for(let i=0;i<20;i++){
        const z=hinge+.11+i*.055;
        const h=.007+.053*(i<4||i>16?1:.24)*(.5+.5*sin(3.9*i));
        const a=D(.856,.905,z),b=D(.858,.905,z+.048),p=D(.856-h*.28,.909+h,z+.029*sin(i));
        m.tri(a,b,p,i%3?0x74808a:0xafbec6);
        m.tri(D(.853,.905,z+.035),b,p,0xcbcfd2);
      }
      for(let i=0;i<5;i++){
        const y=.952+i*.076;
        const a=D(.848-i*.026,y,.25),b=D(.822-i*.026,y+.055,.25),c=D(.838-i*.026,y+.026+.018*sin(i*7),.22+.031*sin(i*7.7));
        m.tri(a,b,c,0x535e6c);
        m.tri(a,c,D(.841-i*.026,y+.012,.239),0xadb2b8);
      }
    }
    Q(A,E,D(.696,1.368,-.286),D(.869,.906,-.84),cold,10);
    Q(C,E,D(.687,1.417,-.331),D(.687,1.417,.304),color);
    Q(B,C,D(.684,1.377,.243),D(.858,.899,.24),trim);
    // B and C pillars.
    Q(F(.856,.902,.329),F(.856,.902,1.54),F(.68,1.366,.824),F(.692,1.397,.308),color,10);
    Q(F(.862,.914,.397),F(.862,.914,1.334),F(.71,1.338,.746),F(.703,1.357,.383),glass,10);
    Q(F(.878,.911,.87),F(.878,.911,.91),F(.713,1.317,.708),F(.713,1.331,.687),trim);
    Q(F(.88,.9,.329),F(.88,.9,.387),F(.706,1.395,.382),F(.705,1.395,.309),trim);
    Q(F(.862,.9,1.529),F(.854,.9,2.148),F(.779,.99,2.27),F(.779,.995,1.53),color);
    Q(F(.849,.902,1.533),F(.682,1.37,.823),F(.673,1.37,.823),F(.782,.994,1.54),cold);
    Q(F(.784,.966,2.265),F(.854,.894,2.148),F(.922,.821,2.146),F(.783,.86,2.277),color);
    // Mirror housing and pane.
    m.beam(D(.845,.948,-.781),D(.965,.99,-.794),.057,trim);
    Q(D(.835,.963,-.775),D(1.035,.963,-.755),D(1.023,1.077,-.765),D(.846,1.05,-.804),trim);
    Q(D(.869,.981,-.754),D(1.016,.981,-.74),D(1.005,1.057,-.747),D(.865,1.043,-.781),0x687889,10);
    m.tri(D(.835,.963,-.775),D(1.035,.963,-.755),D(.907,1.003,-.88),color);
    m.tri(D(.846,1.05,-.804),D(1.023,1.077,-.765),D(.907,1.003,-.88),cold);
    // Padded seats, with the driver's seat bottom compressed a little.
    if(damage||door){
      function cushion(z,rows) {
        const n=16,center=s*.431;
        const curve=a=>Math.sign(a)*Math.pow(Math.abs(a),.53);
        const bands=rows.map(([y,w,d,dz,k,up])=>Array.from({length:n},(_,i)=>{
          const a=(i+.5)*2*PI/n,c=cos(a),v=sin(a);
          const x=curve(c),t=curve(v),nx=c/x,nz=v/t;
          const horizontal=Math.sqrt(1-up*up)/Math.hypot(nx,nz);
          return [[center+w*x,y,z+dz+d*t],[Math.sign(c)*nx*horizontal,up,Math.sign(v)*nz*horizontal],
            tint(k,.94+.061*cos(a*4))];
        }));
        for(let i=1;i<bands.length;i++){
          const a=bands[i-1],b=bands[i];
          for(let j=0;j<n;j++){
            const l=(j+1)%n;
            for(const p of [a[j],a[l],b[l],a[j],b[l],b[j]])m.smooth(...p,302);
          }
        }
        const top=bands.at(-1),[y,,,dz,k]=rows.at(-1);
        for(let i=0;i<n;i++){
          m.smooth(...top[i],302);m.smooth(...top[(i+1)%n],302);
          m.smooth([center,y,z+dz],[0,1,0],k,302);
        }
      }
      const top=s<0?.375:.411;
      cushion(.028,[[.228,.203,.212,0,0x211e21,-.51],[top-.063,.237,.245,.005,0x353034,-.28],
        [top-.033,.243,.249,.005,0x433e3e,.27],[top-.017,.234,.241,.001,0x574b47,.64],
        [top,.205,.229,0,0x40393a,.97]]);
      cushion(.287,[[.324,.215,.059,0,0x2a282a,-.27],[.613,.236,.065,.016,0x373136,0],
        [.814,.221,.07,.049,0x3e3537,.092],[.856,.213,.069,.056,0x433c3e,.32],
        [.89,.197,.064,.061,0x50484a,.65],[.902,.163,.052,.063,0x514b49,.97]]);
      for(const u of [-1,1]){
        const x=s*.431+u*.077;
        m.beam([x,.872,.341],[x,1.02,.332],.017,chrome);
        m.beam([x,.907,.338],[x,.926,.337],.03,trim);
        m.beam([s*.431+u*.149,.413,.232],[s*.431+u*.153,.838,.27],.006,0x706158);
        m.beam([s*.431+u*.181,.846,.329],[s*.431+u*.191,.478,.29],.006,0x846c5f);
      }
      for(const z of [.33,1.178])cushion(z,[[.944,.115,.043,0,0x242126,-.83],
        [.955,.14,.065,0,0x392f2f,-.46],[.982,.152,.073,0,0x3b3334,-.14],
        [1.046,.155,.078,.009,0x423b3d,.057],[1.098,.15,.074,.019,0x483e40,.25],
        [1.125,.141,.064,.024,0x594d48,.59],[1.136,.119,.043,.025,0x5d5653,.97]]);
      Q(F(.781,.39,.721),F(0,.39,.721),F(0,.469,1.203),F(.781,.469,1.203),0x443e3d,5);
      Q(F(.781,.464,1.042),F(0,.464,1.042),F(0,.967,1.199),F(.781,.967,1.199),0x353334,5);
      Q(F(.787,.963,1.198),F(0,.963,1.198),F(0,.996,1.547),F(.787,.996,1.547),trim);
      Q(F(.802,.22,.337),F(.802,.22,1.423),F(.848,.909,1.54),F(.848,.909,.314),0x292729,5);
      Q(F(.703,1.385,-.351),F(.687,1.366,.833),F(0,1.382,.838),F(0,1.397,-.361),0x3e3a3b,5);
      Q(F(.649,1.38,-.348),F(.649,1.335,-.405),F(.148,1.335,-.405),F(.148,1.389,-.348),0x28272a);
      Q(F(.85,.89,.316),F(.85,.891,1.451),F(.876,.912,1.448),F(.876,.912,.31),trim);
    }
  }
  if(damage||door){
    // Dashboard, instruments, overhead mirror and a dangling amber pendant.
    m.box(0,.338,-.088,.254,.215,.92,0x252527,5);
    m.cushion(0,.653,-.853,1.65,.271,.216,0x242529,.041,302);
    Q([-.829,.783,-.739],[.829,.783,-.739],[.84,.917,-.964],[-.84,.917,-.964],0x393435);
    m.cushion(-.452,.797,-.806,.399,.15,.167,0x17181a,.048,302);
    m.beam([-.451,.706,-.795],[-.451,.793,-.641],.079,trim);
    m.box(.452,.665,-.736,.429,.016,.021,trim);
    m.box(.452,.665,-.723,.129,.02,.021,chrome);
    m.box(0,.611,-.703,.273,.33,.109,0x1e1e21);
    face(-.101,.652,.202,.036,-.641,0x93382b,-1);
    for(let i=0;i<5;i++)face(-.098+i*.043,.599,.027,.014,-.641,0x665c56);
    m.beam([0,.42,-.299],[.012,.566,-.263],.024,chrome);
    m.box(.01,.565,-.261,.045,.048,.045,0x302d2b);
    m.beam([0,1.391,-.354],[0,1.282,-.365],.019,trim);
    m.box(0,1.271,-.352,.248,.085,.04,trim);
    face(-.115,1.239,.23,.06,-.329,0x636975,10);
    m.beam([.012,1.24,-.348],[0,1.104,-.372],.004,0x8c7c60);
    const tip=[0,1.065,-.372];
    for(let i=0;i<6;i++){
      const point=j=>[.019*sin(j*PI/3),1.097,-.372+.019*cos(j*PI/3)];
      m.tri(point(i),point(i+1),tip,i%2?0xa95920:0x623319);
      m.tri(point(i),point(i+1),[0,1.114,-.372],0xe8a04f);
    }
    for(const x of [-.549,-.361])for(let i=0;i<13;i++){
      const gauge=(r,j)=>[x+r*sin(j*.372-2.23),.782+r*cos(j*.372-2.23),-.719];
      m.tri(gauge(.061,i),gauge(.061,i+.31),gauge(.047,i),i<10?0xeb9f64:0xd43b36,-1);
    }
    // Leather rim tilted back toward the driver. Its centre and radius
    // define the resting grip at nine and three o'clock in leaveCar().
    const wheel=(r,i,depth=0)=>[-.451+r*cos(i*PI/16),.84+r*sin(i*PI/16),-.626-r*sin(i*PI/16)*.49+depth];
    function rim(i,j){
      const a=i*PI/16,b=j*PI/4,s=sin(a),c=cos(a),u=sin(b),v=cos(b);
      const p=wheel(.148+.014*v,i,.0126*u);
      p[1]+=.0062*u;
      const n=[c*v,.898*s*v+.44*u,-.44*s*v+.898*u];
      const k=i===7||i===8?0x655044:0x493a31;
      m.smooth(p,n,tint(k,.94+.078*cos(i*.35)),301);
    }
    for(let i=0;i<32;i++)for(let j=0;j<8;j++){
      rim(i,j);rim(i+1,j);rim(i+1,j+1);rim(i,j);rim(i+1,j+1);rim(i,j+1);
    }
    for(const i of [0,16,24]){
      Q(wheel(.149,i-1.11),wheel(.149,i+1.11),wheel(.058,i+2.32,.004),wheel(.058,i-2.32,.004),0x393435);
      Q(wheel(.147,i-.96,.004),wheel(.147,i+.99,.004),wheel(.097,i+1.37,.012),wheel(.097,i-1.37,.012),0x514641);
      Q(wheel(.131,i+.72,.007),wheel(.131,i+.89,.007),wheel(.086,i+1.17,.017),wheel(.086,i+.93,.017),0x8c8279);
    }
    m.cushion(-.451,.837,-.609,.171,.136,.067,0x302c2c,.029,304);
    for(let i=0;i<16;i++){
      const point=(j,r)=>[-.451+r*cos(j*PI/8),.841+r*sin(j*PI/8),-.574];
      Q(point(i,.024),point(i+1,.024),point(i+1,.021),point(i,.021),chrome);
    }
  }
  // Arched roof, thin disturbed patches of snow, two rain gutters.
  for(const s of [-1,1]){
    Q([0,1.445,-.331],[s*.694,1.389,-.341],[s*.682,1.368,.823],[0,1.423,.848],0x8c9298,3);
    // Soft, uneven lip extending past the line of the cold steel roof.
    const cover=damage?.006:.026+.004*(plate.charCodeAt(3)%6)
    const point=(i,j)=>{
      const u=i/5,v=j/4,x=u*(.68-.038*v)
      const h=cover*(1-.38*u*u-.32*v*v)+.008*sin(j*12.2+i*4.25*s)
      return [s*x,1.45-.05*u-.022*v+h,-.326+1.153*v+.027*sin(i*1.41*s)*u]
    }
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1)
      Q(A,B,C,D,tint(0xe4e9ef,.963+.04*sin(i*s+j*3)),3)
      const rim=([x,y,z])=>[x,y-cover-.016,z]
      if(i===4)Q(B,C,rim(C),rim(B),snow,3)
      if(!j)Q(A,B,rim(B),rim(A),snow,3)
      if(j===3)Q(C,D,rim(D),rim(C),snow,3)
    }
    Q([s*.669,1.397,-.333],[s*.692,1.393,-.343],[s*.68,1.374,.818],[s*.66,1.379,.826],trim);
  }
  // Front screen. Coordinates along the pane keep the star fracture and wipers coplanar.
  const wind=(u,t,z=0)=>[u*(.858-.167*t),.909+.481*t,-.988+.648*t-z];
  for(let i=0;i<8;i++){
    const u=i/4-1;
    for(let [x,v] of [[u,0],[u+.25,0],[u+.25,1],[u,0],[u+.25,1],[u,1]])
      m.smooth(wind(x,v),[x*.22,.774,-.624],0x293342,311);
  }
  for(const s of [-1,1]){
    Q(wind(s,.003,.008),wind(0,.003,.008),wind(0,.05,.008),wind(s,.117,.008),snow,3);
    Q(wind(s*.985,.003,.009),wind(s,.003,.009),wind(s,1,.009),wind(s*.958,1,.009),trim);
    Q(wind(s,.001),wind(s,1),[s*.694,1.387,-.34],[s*.865,.908,hinge],color);
    m.tri(wind(s,1),[0,1.445,-.331],wind(0,1),trim);
    Q([s*.682,1.367,.823],[0,1.423,.848],[0,1.368,.823],[s*.671,1.368,.823],trim);
    const x=s*.48;
    Q(wind(x-.35,.091,.012),wind(x+.313,.137,.012),wind(x+.321,.167,.012),wind(x-.35,.123,.012),0x10141b);
  }
  if(damage){
    for(let i=0;i<14;i++){
      const a=i*2.399, r=.12+.21*(.5+.5*sin(i*53));
      const x=.303+.85*r*sin(a), y=.48+1.36*r*cos(a);
      const kx=.303+.87*r*sin(a+.194)*.54, ky=.48+.68*r*cos(a+.194);
      m.tri(wind(.303,.48,.012),wind(kx,ky,.012),wind(kx+.008,ky+.008,.012),0xbfc6c9);
      m.tri(wind(kx,ky,.012),wind(kx+.006,ky+.009,.012),wind(x,y,.012),0x9eabb3);
      if(i%3)m.tri(wind(kx,ky,.012),wind(kx-.008,ky+.006,.012),wind(kx+.092*sin(a-.67),ky+.12*cos(a-.67),.012),0x77848d);
    }
  }
  // Rear window, demister strips and boot lid.
  const rear=(s,t,k=0)=>[s*(.782-.104*t),.995+.375*t,1.539-.716*t+k];
  for(let i=-5;i<5;i++){
    for(let [side,t] of [[i,0],[i+1,0],[i+1,1],[i,0],[i+1,1],[i,1]]){
      const x=side/5
      m.smooth(rear(x,t),[x*.235,.87-.047*x*x,.49],0x293342,311)
    }
  }
  for(let i=1;i<8;i++)Q(rear(-1,i/9,.006),rear(1,i/9,.006),rear(1,i/9+.008,.006),rear(-1,i/9+.008,.006),0x5a5e6c);
  Q(rear(-1,0,.012),rear(1,0,.012),rear(1,.102,.012),rear(-1,.081,.012),snow,3);
  if(plate==='К 013 КТ  39'){
    // Smears follow the slope of the rear glass, below the heater wires.
    const print=(x,y,w,h,lean,k)=>{
      const p=a=>rear(.33+x+w*cos(a)+lean*h*sin(a),.451+y+h*sin(a),.0042)
      const middle=rear(.33+x,.451+y,.0042)
      for(let j=0;j<10;j++)m.tri(middle,p(j*PI/5),p((j+1)*PI/5),tint(k,.92+.09*sin(j*4.44)))
    }
    print(0,0,.09,.092,-.24,0xbfbeb2)
    print(.008,-.064,.072,.062,-.36,0xb9c1bd)
    for(let i=0;i<4;i++){
      const x=(i-1.6)*.049-.04,h=[.048,.064,.073,.052][i]
      print(x,.083+h,.018,h,.19*i-.499,0xcacbc1)
      print(x+.005,.022,.021,.055,.15*i-.33,0xc4c6ba)
    }
    print(.094,-.01,.026,.057,.79,0xc7cbc2)
  }
  Q([-.789,.996,1.531],[.789,.996,1.531],[.779,.987,zRear],[-.779,.987,zRear],cold,10);
  Q([-.754,1.001,1.537],[.738,1.001,1.537],[.615,.995,1.973],[-.678,.997,2.167],0x858990,3);
  // Bonnet is folded towards the passenger side, keeping one headlight intact.
  const hoodBack=x=>[x,.918,-.986], hoodLip=x=>[x,.847+d*(x>0?.113:-.037),-2.193+d*maxDent(x)];
  function maxDent(x){return .263*Math.max(0,1-Math.abs(x-.54)*1.6)}
  const ridge=[.238,.908+.224*d,-1.68];
  const hood=[hoodBack(-.865),hoodBack(.865),hoodLip(.854),hoodLip(.537),hoodLip(.214),hoodLip(-.839)];
  for(let i=0;i<6;i++)m.tri(hood[i],hood[(i+1)%6],ridge,damage?[cold,color,shadow,cold,shadow,color][i]:cold,283);
  for(const s of [-1,1]){
    Q(hoodBack(s*.865),hoodLip(s*.854),[s*.847,.843,-2.147],[s*.865,.909,hinge],color,10);
    Q([s*.852,.835,-2.14],[s*.786,.849,-2.226],[s*.786,.795,-2.226],[s*.885,.8,-2.142],shadow);
    m.tri([s*.505,.914,-1.106],[s*.861,.924,-.996],[s*.813,.889,-1.429],0x8e969e,3);
  }
  for(let i=2;i<5;i++){
    const lip=x=>[Math.max(-.787,Math.min(.787,x[0])),.84,-2.225];
    Q(hood[i],hood[i+1],lip(hood[i+1]),lip(hood[i]),damage?deep:cold);
  }
  if(damage) {
    m.tri(hood[2],hood[3],[.554,.773,-2.163],0x877774,10);
    m.tri(hood[3],hood[4],[.335,.767,-2.16],0x151419);
    m.tri([.148,.83,-2.198],[.443,.793,-2.201],[.73,.936,-2.195],0x726160,10);
    m.tri(ridge,hood[3],[.58,.99,-1.929],0x907772,10);
    m.tri(ridge,[.11,1.103,-1.669],[.043,.965,-2.038],0x564744,10);
    m.tri([-.442,.947,-1.808],[.231,1.136,-1.68],[-.297,1.013,-1.684],0x605861,10);
    for(let i=0;i<7;i++){
      const z=-2.1+i*.019;
      m.tri([-.933,.616+i*.021,z],[-.933,.624+i*.022,z],[-.941,.661+i*.015,z+.321+.11*sin(i)],i%2?0x68585a:0x938787);
    }
  }
  // Caps and wraparound bumper corners.
  for(const s of [-1,1]){
    const z=s>0?zRear:-2.225;
    Q([-.787,.237,z],[.787,.237,z],[.787,.976-.127*(s<0),z],[-.787,.976-.127*(s<0),z],color,10);
    m.cushion(0,.334,z-s*.028,1.702,.214,.147,shadow,.067,305);
    Q([-.774,.249,z+s*.033],[.774,.249,z+s*.033],[.774,.41,z+s*.046],[-.774,.41,z+s*.046],shadow,10);
    Q([-.772,.398,z+s*.048],[.772,.398,z+s*.048],[.772,.46,z+s*.048],[-.772,.46,z+s*.048],trim);
    for(const t of [-1,1]){
      const corner=(x,y,w)=>[t*x,y,s*w];
      Q(corner(.907,.21,2.146),corner(.781,.241,Math.abs(z)),corner(.781,.98-.137*(s<0),Math.abs(z)),corner(.923,.82,2.146),color,10);
      Q(corner(.942,.406,2.146),corner(.766,.398,Math.abs(z)+.048),corner(.766,.46,Math.abs(z)+.048),corner(.942,.462,2.146),trim);
    }
  }
  function face(x,y,w,h,z,k,t=0){Q([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],k,t)}
  face(-.35,.555,.70,.245,-2.242,trim);
  for(let j=0;j<4;j++)face(-.333,.575+j*.056,.666,.012,-2.253,0x87858a);
  face(-.369,.269,.738,.113,-2.267,trim);
  face(-.369,.337,.738,.009,-2.273,0x636265);
  face(-.627,.489,1.254,.016,2.284,shadow);
  face(-.367,.549,.734,.212,2.278,deep);
  face(-.436,.755,.872,.027,2.293,chrome);
  for(let i=0;i<12;i++){
    const badge=(r,j)=>[.063*r*cos(j*PI/6),.861+.043*r*sin(j*PI/6),2.289];
    Q(badge(1,i),badge(1,i+1),badge(.73,i+1),badge(.73,i),chrome);
    for(const x of [-.542,-.45]){
      const pipe=(j,r,z)=>[x+r*cos(j*PI/6),.221+r*sin(j*PI/6),z];
      Q(pipe(i,.04,2.166),pipe(i+1,.04,2.166),pipe(i+1,.04,2.32),pipe(i,.04,2.32),0x393d43);
      Q(pipe(i,.04,2.32),pipe(i+1,.04,2.32),pipe(i+1,.033,2.32),pipe(i,.033,2.32),chrome);
      m.tri(pipe(i,.033,2.32),pipe(i+1,.033,2.32),pipe(i,0,2.313),0x141418);
    }
  }
  m.label(0,.639,2.302,.52,.128,plate,'#161c22','#c8cacc');
  m.label(0,.492,-2.285,.52,.128,plate,'#161c22','#c8cacc',PI);
  for(const s of [-1,1]){
    const on=damage&&s===1,lit=damage&&s<0;
    const tail=(x,y,z=2.296)=>[x*s,y,z];
    Q(tail(.445,.553),tail(.795,.565),tail(.816,.828),tail(.393,.842),0x251519);
    Q(tail(.46,.575,2.3),tail(.793,.58,2.3),tail(.81,.807,2.3),tail(.412,.814,2.3),on?0xef261e:0x972629,on?-1:0);
    Q(tail(.796,.582,2.302),tail(.947,.594,2.164),tail(.945,.795,2.164),tail(.808,.812,2.302),on?0xda1918:0x922226,on?-1:0);
    Q(tail(.947,.594,2.164),tail(.938,.625,2.018),tail(.938,.788,2.012),tail(.945,.795,2.164),on?0xc62119:0x882123,on?-1:0);
    face(s*.636-.15,.67,.308,.038,2.303,on?0xffb98a:0x9f8584,on?-1:0);
    face(s*.636-.165,.715,.33,.014,2.304,on?0xff8a66:0xce5e48,on?-1:0);
    face(s*.636-.166,.573,.332,.021,2.303,0x591e23);
    face(s*.579-.073,.309,.146,.039,2.313,0x771c1e);
    Q(tail(.81,.698,2.305),tail(.951,.691,2.164),tail(.951,.728,2.164),tail(.81,.736,2.305),on?0xfb7052:0xb8614b,on?-1:0);
    Q(tail(.951,.691,2.164),tail(.944,.697,2.018),tail(.944,.729,2.018),tail(.951,.728,2.164),on?0xf66c54:0xa14d3b,on?-1:0);
    if(damage&&!on)for(let i=0;i<7;i++){
      const x=.627+.162*sin(i*1.74),y=.695+.11*cos(i*1.74);
      m.tri(tail(.598,.708,2.311),tail(x,y,2.311),tail(x+.009,y-.024,2.311),0x4f2325);
    }
    if(on)m.glow(.663,.69,2.357,.92,0xff331c);
    const head=(x,y,z=-2.244)=>[x*s,y,z];
    Q(head(.375,.594),head(.803,.59),head(.83,.805),head(.356,.79),damage&&!lit?0x151619:0x525e6b);
    Q(head(.808,.59),head(.93,.599,-2.114),head(.923,.783,-2.114),head(.814,.807),0xd99248);
    if(lit||!damage) {
      m.cushion(.583*s,.691,-2.241,.425,.173,.044,0x44484c,.021,306);
      for(const x of [.48,.681]){
        const lens=(j,r,e)=>[s*x+r*cos(j*PI/8),.697+r*sin(j*PI/8),e];
        for(let i=0;i<16;i++){
          Q(lens(i,.094,-2.256),lens(i+1,.094,-2.256),lens(i+1,.071,-2.275),lens(i,.071,-2.275),chrome,10);
          m.tri(lens(i,.071,-2.275),lens(i+1,.071,-2.275),lens(0,0,-2.286),lit?0xfff0d7:i<8?0xadbac8:0x51606b,lit?-1:10);
        }
      }
      if(lit)m.glow(-.58,.698,-2.282,1.19,0xffdda7);
    } else {
      m.tri(head(.789,.606,-2.261),head(.547,.713,-2.261),head(.823,.746,-2.26),0x8b9196);
      m.tri(head(.713,.65,-2.26),head(.547,.594,-2.275),head(.641,.823,-2.26),0x3c3937);
    }
  }
}

// Winter traffic. Each shape has its own wheelbase, shoulder line,
// glazed cabin, A/C pillars and bonnet. Longitudinal profiles are lofted
// with shared normals. All four silhouettes fit inside the parked bay.
const coachwork=[
 // width,half length, axle, rolling radius, sill, roof, wind, header, tail, hatch, ride
 [.868,1.954,1.258,.309,.869,1.445,-1.06,-.33,1.57,1.13,.185], // compact
 [.93,2.284,1.417,.329,.963,1.512,-1.18,-.43,2.146,1.751,.194], // estate
 [.952,2.218,1.358,.367,1.041,1.738,-1.23,-.65,2.051,1.718,.264], // crossover
 [.926,2.26,1.39,.326,.936,1.372,-1.14,-.342,1.911,.954,.169], // liftback
 [.943,2.227,1.381,.343,.949,1.933,-1.562,-1.006,2.174,2.073,.217] // delivery
]
function winterCar(m,id,paint,plate){
  ;(m.cars??=[]).push([m.x,m.y+(m.streetLevel||0)+1.2,m.z,m.c,m.s])
 const start=m.v.length
 const [W,L,axle,R,H,T,A,B,C,D,sill]=coachwork[id]
 const panel=id===4,truck=id===2||panel,sport=id===3
 const rubber=0x17181c,chrome=0x9ca5ab,steel=0x53595d,shadow=tint(paint,.52),chalk=0xc9d2d9
 const h=T-H,top=W-(panel?.073:truck?.118:.159),mat=truck?0x25282b:paint
 const emit=(p,n,k,t)=>{const l=hypot(...n);m.smooth(p,[n[0]/l,n[1]/l,n[2]/l],k,t)},quad=(a,b,c,d,k,t=305)=>{
   for(const [p,n] of [a,b,c,a,c,d])emit(p,n,k,t)
 }
 const Q=(...args)=>m.quad(...args)
 const bead=(a,b,r,k)=>m.beam(a,b,r,k,10)
 const soft=(x,y,z,w,b,d,k,r=.025,t=305)=>m.cushion(x,y,z,w,b,d,k,r,t)
 m.shadow(0,.067,0,W*3.2,L*2.87)
 m.shadow(0,.071,0,W*2.28,L*2.17)
 m.flat(0,sill,0,W*1.93,2*L-.174,rubber)
 const shell=(s,j,z)=>{
   const nose=Math.max(0,(Math.abs(z)-L+.33)/.33)
   const distance=abs(abs(z)-axle),arch=R+.064
   const gap=distance<arch?R+Math.sqrt(arch**2-distance**2):sill
   const flare=1-clamp((distance-arch)/.20)
   const crease=H-.105
   const [width,y,nx,ny]=[
     [-.062+.094*flare,gap,.76,-.65],[-.016+.056*flare,mix(gap,crease,.16),.99,-.166],
     [.004+.026*flare,mix(gap,crease,.84),1,.018],
     [-.008,crease,.967,.254],[-.032,H-.042,.765,.644],[-.086,H,.26,.966]
   ][j]
   const front=clamp((A-z)/(A+L))
   return [[s*(W+width-.139*nose*nose),y-(j>2?.126*front*front:0),z],[s*nx,ny,Math.sign(z)*nose*.78+z*.035]]
 }
 const belt=[-L,-L+.052,-L+.141,-L+.33,0,L-.33,L-.141,L-.052,L]
 for(const z of [-axle,axle]){
   for(let j=-6;j<=6;j++)belt.push(z+(R+.064)*sin(j*PI/12))
   for(const a of [-1,1])belt.push(z+a*(R+.071),z+a*(R+.215))
 }
 belt.sort((a,b)=>a-b)
 const side=(s,z,k,f=.0)=>[s*(W-.058-(W-.058-top)*k+f),H-.024+(h+.001)*k,z]
 for(const s of [-1,1]){
   for(let j=0;j<5;j++)for(let i=1;i<belt.length;i++){
     let a=belt[i-1],b=belt[i]
     quad(shell(s,j,a),shell(s,j,b),shell(s,j+1,b),shell(s,j+1,a),j===0?mat:paint)
   }
   // Recessed, flared wheel arches follow the tyre rather than the body box.
   for(const z of [-axle,axle]){
     const pos=(i,x,r)=>[s*x,R+r*cos(i*PI/12),z+r*sin(i*PI/12)]
     m.shadow(s*(W-.077),.084,z,.63,1.16)
     for(let j=0;j<24;j++){
       const rim=(i,x,r,ny,nx)=>[pos(i,W+x,r*R),[s*nx,cos(i*PI/12)*ny,sin(i*PI/12)*ny]]
       const strip=(a,b,k,t)=>quad(rim(j,...a),rim(j+1,...a),rim(j+1,...b),rim(j,...b),k,t)
       strip([-.154,1,1,0],[.016,1,.92,.4],0x17171a,306)
       strip([.016,1,.92,.4],[.037,.865,.14,.99],0x242429,306)
       strip([.037,.865,.14,.99],[.034,.635,-.24,.97],0x1a191e,306)
       strip([.034,.635,-.24,.97],[.042,.56,-.44,.899],chrome,306)
       m.tri(pos(j,W+.033,R*.565),pos(j+1,W+.033,R*.565),pos(0,W+.033,0),0x21242a)
       if(j%(id===0?4:3)===0){
         const f=(i,r,x=.044)=>pos(i,W+x,R*r)
         Q(f(j-.39,.58),f(j+.39,.58),f(j+.69,.19,.057),f(j-.62,.19,.057),truck?0x90949a:0xb0bcc4,10)
       }
       if(j%2===0)m.tri(pos(j,W+.059,R*.2),pos(j+2,W+.059,R*.2),pos(j,W+.063,0),steel,10)
     }
     // Wrap the stamped lip into the wheel well and leave the tyre clear.
     for(let j=-7;j<7;j++){
       const arch=(i,r,x)=>abs(i)===7?[s*(W+x),sill,z+Math.sign(i)*(R+r)]:pos(i,W+x,R+r)
       Q(arch(j,.052,.044),arch(j+1,.052,.044),arch(j+1,.089,.033),arch(j,.089,.033),truck?rubber:tint(paint,1.09),283)
       Q(arch(j,.052,.044),arch(j+1,.052,.044),arch(j+1,.051,-.23),arch(j,.051,-.23),0x111217)
       m.tri(arch(j,.062,-.228),arch(j+1,.062,-.228),pos(0,W-.228,0),0x0d0f11)
     }
     for(let j=0;j<5;j++){
       const a=j*4.8
       m.tri(pos(a-.46,W+.064,.052),pos(a+.46,W+.064,.052),pos(a,W+.064,.031),0xc4c6c1)
     }
   }
   soft(s*W,sill+.102,0,.052,.107,2*(axle-R-.05),mat)
   const p=(u,v,o=.011)=>side(s,mix(mix(A,C,u),mix(B,D,u),v),v,o)
   const sidePane=(a,b,metal=false)=>{
     const frame=panel?.052:.084
     Q(p(a,0),p(b,0),p(b,1),p(a,1),metal?paint:rubber,10)
     if(!metal){
       // Glass curves inwards towards both pillars. Interpolate the normals
       // along the continuous waistline, including the rear quarter light.
       const glass=(u,v)=>[p(u,v,.026+.016*sin(PI*u)),[s,.18+.18*v,.32*(u-.5)]]
       for(let j=0;j<3;j++){
         const x=mix(a+.009,b-.009,j/3),y=mix(a+.009,b-.009,(j+1)/3)
         quad(glass(x,frame),glass(y,frame),glass(y,.933),glass(x,.933),0x243542,311)
       }
     }
   }
   const pillar=panel?.392:truck?.447:.486
   sidePane(0,pillar);sidePane(pillar,.777,panel);sidePane(.777,1,panel)
   bead(p(pillar,0,.046),p(pillar,1,.046),.068,rubber)
   const sail=panel?.39:sport?.77:id===1?.92:.87
   if(!panel){
     Q(p(sail,.96,.049),p(1,1,.049),p(1,0,.049),p(sail+.062,.024,.049),paint,283)
     bead(p(sail,.96,.052),p(sail+.062,.024,.052),.027,rubber)
   }
   for(let u of [0,1])bead(p(u,0,.034),p(u,1,.034),u?truck?.123:.092:.056,paint)
   bead(p(0,0,.034),p(1,0,.034),.024,sport?chrome:steel)
   for(const u of [pillar,panel?.891:.779]){
     let z=mix(A,C,u)
     if(u<.5||!sport)soft(s*(W+.016),H-.131,z-.153,.055,.047,.193,truck?rubber:chrome,.016,306)
     bead([s*(W+.004),H-.09,z],[s*(W+.004),sill+(u>.5?.47:.091),z],.013,shadow)
   }
   bead(p(.044,.1),[s*(W+.103),H+.09,A+.224],.046,rubber)
   soft(s*(W+.14),H+.113,A+.218,.217,.132,.157,paint,.056)
   soft(s*(W+.156),H+.108,A+.297,.174,.091,.022,0x69737e,.01,306)
   if(truck||id===1){
     bead([s*(top-.09),T+.02,B+.06],[s*(top-.09),T+.112,B+.251],.048,steel)
     bead([s*(top-.09),T+.112,B+.251],[s*(top-.09),T+.112,D-.16],.05,rubber)
     bead([s*(top-.09),T+.112,D-.16],[s*(top-.09),T+.02,D-.019],.048,steel)
   }
 }
 // Cambered top, bonnet, lower hatch, windshield and rear glass.
 const roof=(u,v)=>{
   const x=u*(top+.047),z=mix(B-.055,D+.06,v)
   return [[x,T+.036-.067*u**8+.035*sin(v*PI),z],[u**7*.89,1,(v-.5)*.24]]
 }
 for(let i=-6;i<6;i++)for(let j=0;j<4;j++){
   let x=i/6,y=(i+1)/6,v=j/4,w=v+.25
   quad(roof(x,v),roof(y,v),roof(y,w),roof(x,w),abs(x+y)<1.62&&id!==3?chalk:paint,abs(x+y)<1.62&&id!==3?308:305)
   if(!j||j===3){
     const t=j?1:0,[a]=roof(x,t),[b]=roof(y,t)
     Q(a,b,[b[0],T-.082,b[2]],[a[0],T-.082,a[2]],paint,283)
   }
 }
 for(const s of [-1,1]){
   // Rolled metal gutter closing the seam between the roof and the side glass.
   for(let j=0;j<4;j++){
     const [a]=roof(s,j*.25),[b]=roof(s,(j+1)*.25)
     const low=p=>[p[0],T-.064,p[2]]
     Q(a,b,low(b),low(a),paint,283)
     bead(low(a),low(b),.016,chrome)
   }
   const back=s>0,lo=back?C:A,hi=back?D:B
   const glass=(u,v,e=0)=>[u*mix(W-.054,top,v),H-.018+v*(h-.003),mix(lo,hi,v)+s*(e+.057*(1-u*u))]
   for(let i=-5;i<5;i++){
     const x=i/5,w=(i+1)/5,sign=back?1:-1
     const g=(i,t)=>[glass(i,t),[i*.39,Math.abs(hi-lo)/h+.19*(t-.5),sign]]
     for(let t of [0,.5])quad(g(x,t),g(w,t),g(w,t+.5),g(x,t+.5),back&&panel?paint:0x263743,back&&panel?305:311)
     for(let t of [0,1])bead(glass(x,t,.008),glass(w,t,.008),.03,rubber)
     if(back&&!panel)for(let k=1;k<7;k++)bead(glass(x,k/7,.005),glass(w,k/7,.005),.006,0x685548)
     const hood=(u,t)=>{
       let z=mix(lo,L*s,t),x=u*(W-.078-.158*t**5)
       return [[x,H-.005-(back?.042:.13)*t*t+.031*(1-u*u),z],[u*.33,1,s*t*.25]]
     }
     for(let j=0;j<3;j++)quad(hood(x,j/3),hood(w,j/3),hood(w,(j+1)/3),hood(x,(j+1)/3),paint)
   }
   if(!back)for(let a of [-.88,.08])bead(glass(a,.126,.025),glass(a+.78,.068,.025),.018,rubber)
   else if(!sport)bead(glass(-.9,.09,.028),glass(.03,.113,.028),.02,rubber)
   const Y=H-(back?.031:.125)
   soft(0,(Y+sill)*.5,s*(L-.074),2*(W-.117),Y-sill,.153,paint,.054)
   soft(0,sill+.134,s*(L-.084),2*W-.095,.224,.265,mat,.085)
   soft(0,sill+.165,s*(L+.046),2*W-.25,.054,.021,rubber,.009)
   const y=Y-.121
   if(!back){
     soft(0,sill+.102,-L-.057,1.262,.12,.038,rubber,.017,306)
     for(let i=-6;i<=6;i++)bead([i*.092,sill+.058,-L-.078],[i*.092,sill+.149,-L-.078],.011,steel)
   }
   if(!back){
     const width=truck?.802:id===0?.524:.689
     soft(0,y,-L-.007,width,sport?.12:truck?.286:.206,.058,rubber)
     if(id===2)for(let j=-2;j<=2;j++)soft(0,y+j*.052,-L-.042,width-.064,.024,.022,chrome,.009,305)
     else for(let j=-1;j<=1;j++)soft(0,y+j*(sport?.028:panel?.084:.052),-L-.04,width-.065,panel?.033:.014,.017,id===1?chrome:steel,.005)
     soft(0,y,-L-.056,.081,.071,.028,chrome)
     if(id===0||sport)soft(0,y-.215,-L-.011,.887,.148,.053,rubber,.023,306)
   }
   for(const a of [-1,1]){
     const x=a*(W-.32)
     if(id===0&&!back){
       const disc=(j,r,d)=>[x+r*cos(j*PI/9),y+r*sin(j*PI/9),-L-d]
       for(let j=0;j<18;j++){
         Q(disc(j,.146,.039),disc(j+1,.146,.039),disc(j+1,.121,.068),disc(j,.121,.068),chrome,10)
         m.tri(disc(j,.121,.068),disc(j+1,.121,.068),disc(0,0,.085),j<9?0xa9bbc4:0x677178,10)
       }
     }else{
       const height=sport?.093:panel?.195:truck?.177:.144
       const lens=(u,v,d)=>[x+a*u,y+v*height+.14*u,s*(L+d-.053*max(0,u))]
       const outline=[[-.206,-.29],[-.165,-.47],[.151,-.46],[.216,-.14],[.193,.46],[-.17,.48],[-.213,.29]]
       for(let i=0;i<outline.length;i++){
         const point=(j,f,d)=>{let [u,v]=outline[j%outline.length];return lens(u*f,v*f,d)}
         Q(point(i,1,.018),point(i+1,1,.018),point(i+1,.91,.049),point(i,.91,.049),back?0x64231f:chrome,283)
         m.tri(point(i,.91,.049),point(i+1,.91,.049),lens(0,0,.054),back?0x982e1c:0x374555)
       }
       for(let u of [-.107,.046]){
         const ring=(j,r,d)=>lens(u+cos(j*PI/8)*r*height,sin(j*PI/8)*r,d)
         for(let j=0;j<16;j++){
           Q(ring(j,.395,.055),ring(j+1,.395,.055),ring(j+1,.255,.065),ring(j,.255,.065),
             back?(j<8?0xcd321a:0x872316):(j<8?0x93a4b8:0xe9e5d7),283)
           m.tri(ring(j,.256,.066),ring(j+1,.256,.066),lens(u,0,.069),back?0xa82312:j>7?0x6a7984:0xd9e7f2)
         }
       }
       Q(lens(.136,-.3,.061),lens(.168,-.25,.061),lens(.172,.35,.061),lens(.141,.32,.061),0xd97a22)
       bead(lens(-.155,.32,.07),lens(.125,.31,.07),.011,back?0xfa6b45:0xfff4dd)
       if(back&&(truck||!id)){
         const t=panel?.74:.39
         const rear=(k,e)=>[a*(mix(W-.055,top,k)+e),H-.024+(h+.001)*k,mix(C,D,k)]
         for(const [u,v,c] of [[0,t,0x87251d],[t*.61,t*.78,0xc0ad99]]){
           const f=u===0?.032:.041
           Q(rear(u,f),rear(v,f),rear(v,-.075),rear(u,-.075),c,10)
         }
       }
     }
     if(!back)soft(x,sill+.14,-L-.072,.137,.077,.043,0x939798,.018)
   }
   const Yp=back?Y-.21:sill+.143
   soft(0,Yp,s*(L+.045),.587,.148,.106,rubber,.013)
   if(typeof plate==='number')m.decal(0,Yp,s*(L+.101),.544,.12,plate,!back,true)
   else m.label(0,Yp,s*(L+.101),.544,.12,plate,'#161c22','#c8cacc',back?0:PI,'plate')
 }
 // Crown the bonnet and round all fittings together with the shell. The
 // deformed rim must meet the lamps, registration surround and shut lines.
 const crown=[.186,.144,.171,.227,.098][id],taper=[.151,.083,.086,.165,.037][id]
 const buf=m.v,baseGrade=relief.grade(m.x,m.z)
 for(let j=start;j<buf.length;j+=9){
   const marker=buf[j+8]===-3
   // Follow the local grade at the axle centres, including contact patches.
   const ground=relief.grade(buf[j],buf[j+2])-baseGrade
   buf[j+1]+=ground+.023
   if(marker)continue
   const x=(buf[j]-m.x-(m.offsetX||0))*m.c-(buf[j+2]-m.z-(m.offsetZ||0))*m.s
   const z=(buf[j+2]-m.z-(m.offsetZ||0))*m.c+(buf[j]-m.x-(m.offsetX||0))*m.s
   const y=buf[j+1]-m.y,u=x/W,p=Math.min(1,Math.max(0,(Math.abs(z)-L+.63)/.63))
   const upper=Math.min(1,Math.max(0,(y-H)/h))
   const front=z<0
   const dx=-x*(.027*(z/L)**4+taper*upper**2*.34)
   const dz=-Math.sign(z)*crown*p*p*(front?1:.66)*u*u
   buf[j]+=dx*m.c+dz*m.s;buf[j+2]+=dz*m.c-dx*m.s
   buf[j+1]+=upper*(.087*(1-u*u)-.062*((z-(B+D)*.5)/((D-B)*.5))**2)
      -Math.max(0,Math.min(1,(y-.52)/.31))*p*p*(front?(sport?.085:.03):.03)*u*u
   if(Math.round(buf[j+8])===305&&Math.abs(z)>L-.21){
     // Blend steel highlights around the corners of curved front panels.
     const nx=buf[j+6],ny=buf[j+7],nz=(buf[j+8]-305)*2.5
     const f=u*crown*1.72*Math.abs(nx*m.s+nz*m.c)
     const len=Math.hypot(nx+f*m.c,ny,nz-f*m.s)||1
     buf[j+6]=(nx+f*m.c)/len;buf[j+7]=ny/len;buf[j+8]=305+.4*(nz-f*m.s)/len
   }
 }
}
