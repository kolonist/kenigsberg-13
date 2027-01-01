// Local -Z points into the northern ironwork. The broken passenger lamp
// and the buckled span share one world-space point of impact.
const bridgeCrash=(()=>{
 const x=17.68,z=7.94,a=.76,c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 const exit=[...at(-1.7,0),-1.47],impact=at(.789,-2.261),bend=.146
 // The deck crowns in X. Tilt the animated driver and the entire car
 // together, including the moving door, mirrors and tyre shadows.
 function drape(m,start){
   const b=m.v,g=relief.grade(x,z),dx=relief.grade(x+1,z)-g,dz=relief.grade(x,z+1)-g
   for(let i=start;i<b.length;i+=9)b[i+1]+=(b[i]-x)*dx+(b[i+2]-z)*dz
 }
 function draw(m,door){
   const start=m.v.length
   m.at(x,z,a,.052+relief.grade(x,z))
   sedan(m,true,door)
   m.shadow(0,.019,0,3.43,6.78)
   drape(m,start)
 }
 return {x,z,a,at,impact,bend,exit,drape,draw}
})()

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
    [10.811,-1.7,.937,0,-.33],[11.711,-1.7,.937,0,-bridgeCrash.exit[2]-bridgeCrash.a]);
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

// A faint scattering cone in the existing depth-tested additive pass.
// Ground light stays in the city bake. Zero offsets keep each vertex fixed.
function motorBeam(m,x,y,z,sign){
 const ring=(j,t)=>[x+(.079+.84*t)*cos(j*PI/6),y-.39*t+(.077+.36*t)*sin(j*PI/6),z+sign*t*4.83]
 for(let j=0;j<12;j++)for(const [a,d] of [[j,0],[j+1,0],[j+1,1],[j,0],[j+1,1],[j,1]])
   m.point(ring(a,d),d?0:0x110e09,-2,0,0)
}
// Motor sheet. Polar UVs keep the brake well behind the rolled rim, and
// the reflector stays on the convex surface when seen from the kerb.
function motorDisc(m,point,part,colour=0xffffff,n=20,phase=0){
 const mid=point(0,0,1)
 let last=point(1,0,0),u=cos(phase),v=sin(phase)
 for(let i=1;i<=n;i++){
   const a=i*2*PI/n,p=point(cos(a),sin(a),0),x=cos(a+phase),y=sin(a+phase)
   m.point(mid,colour,part,.5,.5)
   m.point(last,colour,part,.5+.492*u,.5-.492*v)
   m.point(p,colour,part,.5+.492*x,.5-.492*y)
   last=p;u=x;v=y
 }
}
// Two moulded shells, headrests on steel stalks, rear bench or a load
// partition. The original crash car has its own articulated driver station.
function motorCabin(m,W,H,T,A,B,C,D,id){
 const h=T-H,rubber=0x1e2228,metal=0xa49780,van=id===4
 const z=van?-.397:id===3?.008:.074,deck=H-.069
 const leather=[0x67554a,0x596068,0x635043,0x413b42,0x56595d,0x554847,0x9f8465,0x353439,0x746963,0x494958][id]
 const Q=(...p)=>m.quad(...p)
 const line=(a,b,w,c)=>m.beam(a,b,w,c)
 const head=(x,y,d)=>{
   for(const s of [-1,1])line([x+.081*s,y-.116,d],[x+.081*s,y,d],.014,metal)
   m.cushion(x,y+.051,d,.31,.181,.143,leather,.051,302)
 }
 const dash=A+.27
 m.flat(0,deck-.27,0,2*W-.17,2.52,rubber)
 m.flat(0,T-.053,(B+D)*.5,2*W-.34,D-B,0x353639,5)
 m.box(0,deck-.059,A+.112,2*W-.17,.246,.426,0x23252a)
 Q([-.649,deck-.052,dash+.072],[-.208,deck-.052,dash+.072],[-.223,deck+.057,dash+.016],[-.62,deck+.057,dash+.016],0xe1baa1,356)
 m.box(0,deck+.038,dash-.011,.328,.017,.19,0x333139)
 for(const s of [-1,1]){
   const x=s*W*.46
   const P=(u,y,v)=>[x+u,H+y,z+v]
   // Broad bolsters taper towards the headrest.
   const cloth=van?0x777d7e:tint(leather,1.36),Y=h*.304
   for(const t of [-1,1]){
     Q(P(.223*t,-.28,-.091),P(.236*t,-.26,.08),P(.207*t,Y,.158),P(.177*t,Y,.019),leather)
     Q(P(.223*t,-.28,-.091),P(.14*t,-.28,-.062),P(.122*t,Y,.051),P(.177*t,Y,.019),tint(leather,1.18))
   }
   Q(P(-.14,-.28,-.062),P(.14,-.28,-.062),P(.122,Y,.051),P(-.122,Y,.051),cloth,5)
   Q(P(-.236,-.26,.08),P(.236,-.26,.08),P(.207,Y,.158),P(-.207,Y,.158),leather)
   Q(P(-.177,Y,.019),P(.177,Y,.019),P(.207,Y,.158),P(-.207,Y,.158),cloth)
   head(x,H+Y+.08,z+.093)
   if(!van)head(x,H+.079,min(1.134,C-.47))
   line([s*(W-.144),H+.57*h,z+.24],[x+s*.149,deck-.211,z-.045],.041,rubber)
   m.flat(x,T-.073,B+.153,.479,.173,0x474346)
 }
 if(van){
   m.box(0,H+.256,z+.335,W*1.78,h+.585,.045,0x626664)
   for(let i=-3;i<=3;i++)m.box(i*.2,H+.26,z+.303,.082,.891,.031,0x46484c)
 }else{
   const rear=min(1.134,C-.47)
   m.box(0,H-.174,rear,1.402,.381,.176,leather)
   m.flat(0,H-.05,(rear+C)/2,W*1.76,C-rear,rubber)
 }
 const wheel=(a,r,d=0)=>[-W*.46+r*cos(a),deck+.023+r*sin(a),dash+.236-.47*r*sin(a)+d]
 for(let i=0;i<16;i++){
   const a=PI*i/8,b=a+PI/8
   Q(wheel(a,.187),wheel(b,.187),wheel(b,.158),wheel(a,.158),0x11151a)
   Q(wheel(a,.187),wheel(b,.187),wheel(b,.187,-.029),wheel(a,.187,-.029),0x262727)
 }
 m.box(-W*.46,deck+.023,dash+.21,.146,.094,.084,rubber)
 for(let j=0;j<3;j++)line(wheel(0,0),wheel(j*2.094-.499,.169),.028,rubber)
 line([0,T-.043,B+.092],[0,T-.159,B+.053],.023,rubber)
 m.box(0,T-.144,B+.061,.26,.081,.043,0x151b21)
 m.flat(0,T-.047,B+.365,.129,.072,0xb6aaa0)
}

// Early-2000s saloon. Local origin is the centre of the wheelbase, front is -Z.
function sedan(m, damage=false, door=0, color=0x433941, plate='К 013 КГ  39') {
  ;(m.cars??=[]).push([m.x,m.y+(m.streetLevel||0)+1.2,m.z,m.c,m.s])
  const {sin,cos,PI}=Math, Q=(a,b,c,d,k,t=0)=>m.quad(a,b,c,d,k,k===glass?-8:k===0x394252?282:t===10&&(k===color||k===cold)?283:t);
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
      motorDisc(m,(u,v,d)=>F(.938-.012*d,.333+.204*v,zc+.204*u),damage?350:352,0xf5f2ea,32)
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
    Q(F(.856,.902,1.321),F(.856,.902,1.54),F(.68,1.366,.824),F(.706,1.338,.742),color,10);
    Q(F(.856,.902,.329),F(.856,.902,1.37),F(.862,.914,1.334),F(.862,.914,.397),trim);
    Q(F(.703,1.357,.383),F(.71,1.338,.746),F(.68,1.366,.824),F(.692,1.397,.308),color,10);
    Q(F(.862,.914,.397),F(.862,.914,1.334),F(.71,1.338,.746),F(.703,1.357,.383),glass,10);
    Q(F(.878,.911,.87),F(.878,.911,.91),F(.713,1.317,.708),F(.713,1.331,.687),trim);
    Q(F(.88,.9,.329),F(.88,.9,.387),F(.706,1.395,.382),F(.705,1.395,.309),trim);
    Q(F(.862,.9,1.529),F(.854,.9,2.148),F(.779,.99,2.27),F(.779,.995,1.53),color);
    Q(F(.849,.902,1.533),F(.682,1.37,.823),F(.673,1.37,.823),F(.782,.994,1.54),cold);
    Q(F(.784,.966,2.265),F(.854,.894,2.148),F(.922,.821,2.146),F(.783,.86,2.277),color);
    // Mirror housing and pane.
    m.beam(D(.845,.948,-.781),D(.965,.99,-.794),.057,trim);
    const rim=[[.842,.971],[.868,.953],[1.008,.954],[1.043,.976],[1.038,1.047],[1.012,1.071],[.875,1.068],[.844,1.041]]
    const mirror=(i,r,z)=>{
      const [x,y]=rim[i%8]
      return D(.94+(x-.94)*r,1.009+(y-1.009)*r,z+(x-.94)*.133)
    }
    for(let i=0;i<8;i++){
      const j=i+1
      Q(mirror(i,1,-.749),mirror(j,1,-.749),mirror(j,.82,-.824),mirror(i,.82,-.824),i>3?color:shadow,10)
      m.tri(mirror(i,.82,-.824),mirror(j,.82,-.824),D(.94,1.009,-.854),cold,283)
      Q(mirror(i,1,-.749),mirror(j,1,-.749),mirror(j,.846,-.743),mirror(i,.846,-.743),trim)
      m.tri(mirror(i,.846,-.743),mirror(j,.846,-.743),D(.94,1.009,-.741),0x6a8292,282)
    }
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
  if(!damage&&!door)motorCabin(m,.923,.904,1.418,-.985,-.34,1.54,.82,5)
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
    face(-.624,.731,.345,.129,-.718,0xffd0a6,356);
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
  Q(wind(-1,0),wind(1,0),wind(1,1),wind(-1,1),glass);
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
  Q(rear(-1,0),rear(1,0),rear(1,1),rear(-1,1),glass);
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
  // Fold the thin steel over a skew compression ridge. The undamaged
  // half retains the slight crown of the factory panel.
  const bonnet=(u,t)=>{
    const x=(.865-.011*t)*u,fall=1-u*u
    const peak=(x-.237-.194*t)/.53
    const wrinkle=d*t*Math.exp(-peak*peak*1.6)
    const fold=t-.638+.179*peak
    const lift=.352*Math.exp(-fold*fold*49)+.124*Math.exp(-((fold-.274)**2)*402)
    return [x,.918-.071*t*t+.029*fall*sin(t*PI)+wrinkle*(lift-.019+.031*sin(x*22+t*18)),
      -.986-1.207*t+.251*wrinkle*t*t]
  }
  const spans=damage?16:8,steps=damage?8:3
  // Share the normals between adjacent panels, even across a crushed fold.
  const grid=Array.from({length:spans+1},(_,i)=>
    Array.from({length:steps+1},(_,j)=>bonnet(i*2/spans-1,j/steps)))
  const normals=grid.map((row,i)=>row.map((p,j)=>{
    const a=grid[Math.max(i-1,0)][j],b=grid[Math.min(i+1,spans)][j]
    const c=row[Math.max(j-1,0)],d=row[Math.min(j+1,steps)]
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-c[0],v=d[1]-c[1],w=d[2]-c[2]
    const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,l=Math.hypot(X,Y,Z)
    return [X/l,Y/l,Z/l]
  }))
  const vertex=(i,j)=>m.smooth(grid[i][j],normals[i][j],color,305)
  for(let i=0;i<spans;i++){
    const u=i*2/spans-1,v=(i+1)*2/spans-1
    for(let j=0;j<steps;j++){
      vertex(i,j);vertex(i+1,j);vertex(i+1,j+1)
      vertex(i,j);vertex(i+1,j+1);vertex(i,j+1)
    }
    const lip=x=>[x*.787,.844,-2.225]
    Q(bonnet(u,1),bonnet(v,1),lip(v),lip(u),damage&&u>0?deep:cold,10)
  }
  for(const s of [-1,1]){
    Q(bonnet(s,0),bonnet(s,1),[s*.847,.843,-2.147],[s*.865,.909,hinge],color,10)
    Q([s*.852,.835,-2.14],[s*.786,.849,-2.226],[s*.786,.795,-2.226],[s*.885,.8,-2.142],shadow)
    for(let i=0;i<5;i++){
      const seam=(x,t)=>{const a=bonnet(x*s,t);a[1]+=.004;return a}
      Q(seam(.824,i/5),seam(.838,i/5),seam(.838,(i+1)/5),seam(.824,(i+1)/5),shadow)
    }
    m.tri([s*.505,.938,-1.106],[s*.861,.924,-.996],[s*.813,.921,-1.429],0x8e969e,3)
  }
  if(damage){
    for(let i=0;i<10;i++){
      const x=.38+.019*i,t=.58+.054*sin(i)
      const scrape=(x,t)=>{const p=bonnet(x,t);p[1]+=.019;return p}
      m.tri(scrape(x,t),scrape(x+.011,t),scrape(x-.091,t+.046+.022*sin(5*i)),i%2?0x858185:0x544e43,10)
    }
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
  face(-.35,.555,.70,.245,-2.242,0xcacdd1,357);
  for(let j=0;j<4;j++)face(-.333,.575+j*.056,.666,.012,-2.253,0x87858a);
  face(-.369,.269,.738,.113,-2.267,0x838991,357);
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
    for(const x of [.514,.694])motorDisc(m,(u,v,d)=>tail(x+u*.077,.738+v*.071,2.308+d*.008),on?361:355,on?0xff4924:0xf37c70,14)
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
      m.cushion(.583*s,.691,-2.241,.425,.173,.044,0x1d2125,.021,306);
      for(const x of [.48,.681]){
        const lens=(j,r,e)=>[s*x+r*cos(j*PI/8),.697+r*sin(j*PI/8),e];
        for(let i=0;i<16;i++){
          Q(lens(i,.094,-2.256),lens(i+1,.094,-2.256),lens(i+1,.071,-2.275),lens(i,.071,-2.275),chrome,10);
        }
        motorDisc(m,(u,v,d)=>[s*x+.072*u,.697+.072*v,-2.276-.011*d],lit?359:x>.6?353:354,lit?0xffe6bf:0xe9ebed,16)
      }
      if(lit){
        m.glow(-.58,.698,-2.316,.416,0xbe956d)
        motorBeam(m,-.58,.699,-2.307,-1)
      }
    } else {
      for(const x of [.46,.679]){
        motorDisc(m,(u,v,d)=>[x+.08*u,.702+.078*v,-2.253+.006*d],354,0x69767b,14)
        for(let i=0;i<6;i++){
          const a=i*PI/3
          m.tri(head(x,.68,-2.274),head(x+.078*cos(a),.702+.079*sin(a),-2.27),
            head(x+.072*cos(a+.23),.702+.077*sin(a+.23),-2.27),i%2?0x212327:0x575958)
        }
      }
      m.tri(head(.789,.606,-2.261),head(.547,.713,-2.261),head(.823,.746,-2.26),0x8b9196);
      m.tri(head(.713,.65,-2.26),head(.547,.594,-2.275),head(.641,.823,-2.26),0x3c3937);
    }
  }
}

// Car bodies in game metres. The long W140 is shortened slightly to fit
// the same 5.57 m parking strip. The last two columns deform all fittings,
// including the amber lens used in courtLife.
const coachwork=[
 // half width,half length,axle,radius,belt,roof,wind,header,tail,hatch,ride,crown,taper
 [.837,1.994,1.241,.295,.88,1.341,-1.056,-.424,1.904,1.44,.17,.061,.099], // Golf II
 [.876,2.284,1.313,.311,.934,1.383,-1.18,-.43,2.146,1.751,.189,.093,.083], // Passat Variant
 [.899,2.382,1.344,.321,.967,1.346,-1.214,-.45,1.681,.922,.175,.132,.096], // Audi 100 C4
 [.863,2.21,1.304,.30,.904,1.309,-1.18,-.343,1.993,.854,.169,.189,.165], // Sierra
 [.943,2.227,1.381,.343,.949,1.933,-1.562,-1.006,2.174,2.073,.217,.098,.037], // delivery
 [.873,2.362,1.4,.318,.924,1.351,-1.135,-.489,1.504,.86,.177,.067,.067], // 200 E W124
 [.943,2.487,1.506,.34,1.016,1.405,-1.241,-.572,1.563,.975,.185,.092,.058], // S W140
 [.875,2.36,1.381,.312,.911,1.308,-1.105,-.431,1.494,.833,.155,.069,.081], // BMW E34
 [.901,2.363,1.415,.321,.956,1.345,-1.16,-.356,1.699,.887,.171,.165,.141], // BMW E39
 [.852,2.078,1.308,.308,.947,1.384,-1.26,-.418,1.991,1.483,.17,.201,.135] // Focus I
]
// Select only from this bay's seed. Changing the mix must not move any
// buildings, trees or playgrounds, nor consume the garden generator's RNG.
function parkedImport(seed,avenue){
 const fleet=avenue?[5,6,7,8,2,1,7,5,8,9,3,6,2,5,1,8,4,0,9,5]:
   [0,1,3,5,7,2,9,1,0,5,4,8,3,2,5,7,9,1,3,6]
 const n=Math.imul(seed,2654435761)>>>0,id=fleet[(n>>>12)%fleet.length]
 const body=[0x343b42,0x848887,0x681f25,0x232e41,0xaaa79c,0x3a5146,0x537284,0x81342f]
 const luxury=[0x202126,0x283642,0x2d4643,0x939698,0x2d2731,0x333237,0xb5ab96,0x525b65]
 return [id,(id>=5&&id<=8?luxury:body)[(n>>>4)%8]]
}
function winterCar(m,id,paint,plate,travel=null,raised=false){
 ;(m.cars??=[]).push([m.x,m.y+(m.streetLevel||0)+1.2,m.z,m.c,m.s])
 const start=m.v.length
 const [W,L,axle,R,H,T,A,B,C,D,sill,crown,taper]=coachwork[id]
 const panel=id===4,sport=id===3,benz=id===5||id===6,bmw=id===7||id===8,focus=id===9
 const saloon=benz||bmw||id===2
 const rubber=0x17181c,chrome=0x9ca5ab,steel=0x53595d,shadow=tint(paint,.52),chalk=0xc9d2d9
 const h=T-H,top=W-(panel?.073:id===6?.101:.159),mat=panel?0x25282b:paint
 const emit=(p,n,k,t)=>{const l=hypot(...n);m.smooth(p,[n[0]/l,n[1]/l,n[2]/l],k,t)},quad=(a,b,c,d,k,t=305)=>{
   for(const [p,n] of [a,b,c,a,c,d])emit(p,n,k,t)
 }
 const Q=(...args)=>m.quad(...args)
 const bead=(a,b,r,k)=>m.beam(a,b,r,k,10)
 const soft=(x,y,z,w,b,d,k,r=.025,t=305)=>m.cushion(x,y,z,w,b,d,k,r,t)
 m.shadow(0,.067,0,W*3.2,L*2.87)
 m.shadow(0,.071,0,W*2.28,L*2.17)
 m.flat(0,sill,0,W*1.93,2*L-.174,rubber)
 motorCabin(m,W,H,T,A,B,C,D,id)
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
     }
     const rim=[351,350,352,351,351,350,350,352,352,351][id]
     motorDisc(m,(u,v,d)=>[s*(W+.043-.021*d),R+.57*R*v,z+.57*R*u],rim,0xffffff,24,travel===null?0:travel/R)
     // Wrap the stamped lip into the wheel well and leave the tyre clear.
     for(let j=-7;j<7;j++){
       const arch=(i,r,x)=>abs(i)===7?[s*(W+x),sill,z+Math.sign(i)*(R+r)]:pos(i,W+x,R+r)
       Q(arch(j,.052,.044),arch(j+1,.052,.044),arch(j+1,.089,.033),arch(j,.089,.033),panel?rubber:tint(paint,1.09),283)
       Q(arch(j,.052,.044),arch(j+1,.052,.044),arch(j+1,.051,-.23),arch(j,.051,-.23),0x111217)
       m.tri(arch(j,.062,-.228),arch(j+1,.062,-.228),pos(0,W-.228,0),0x0d0f11)
     }
   }
   soft(s*W,sill+.102,0,.052,.107,2*(axle-R-.05),mat)
   const p=(u,v,o=.011)=>side(s,mix(mix(A,C,u),mix(B,D,u),v),v,o)
   const sidePane=(a,b,metal=false)=>{
     const frame=panel?.052:.084
     if(metal){
       Q(p(a,0),p(b,0),p(b,1),p(a,1),paint,283)
       Q(p(a+.018,.099,.018),p(b-.017,.099,.018),p(b-.017,.912,.018),p(a+.018,.912,.018),tint(paint,.89),283)
       return
     }
     const l=a+.009,r=b-.009
     // Only the gasket and pillars are opaque. Interpolate UV across
     // the whole pane so streaks do not restart at a tessellation edge.
     const g=(u,v)=>p(u,v,.026+.016*sin(PI*u))
     for(const [u,q] of [[a,l],[b,r]])Q(p(u,0),g(q,frame),g(q,.933),p(u,1),rubber)
     Q(p(a,0),p(b,0),g(r,frame),g(l,frame),rubber)
     Q(g(l,.933),g(r,.933),p(b,1),p(a,1),rubber)
     for(let j=0;j<3;j++)for(const [i,t] of [[j,0],[j+1,0],[j+1,1],[j,0],[j+1,1],[j,1]])
       m.point(g(mix(l,r,i/3),t?.933:frame),0x263344,-8,i/3,1-t)
   }
   const pillar=panel?.392:saloon?.503:.486
   sidePane(0,pillar);sidePane(pillar,.777,panel);sidePane(.777,1,panel)
   bead(p(pillar,0,.046),p(pillar,1,.046),.068,rubber)
   const sail=focus?.663:sport?.77:id===1?.92:bmw?.805:.87
   if(!panel){
     const end=p(sail+.062,.024,.049),kink=p(sail+.133,.202,.049),tip=p(sail,.96,.049)
     Q(tip,p(1,1,.049),p(1,0,.049),bmw?kink:end,paint,283)
     if(bmw){
       m.tri(kink,end,p(1,0,.049),paint,283)
       bead(kink,end,.029,chrome)
     }
     bead(tip,bmw?kink:end,.027,bmw?chrome:rubber)
   }
   for(let u of [0,1])bead(p(u,0,.034),p(u,1,.034),u?panel?.123:.092:.056,paint)
   bead(p(0,0,.034),p(1,0,.034),.024,saloon?chrome:steel)
   // Painted shoulder crease, recessed handles and a rocker trim strip.
   const waist=(z,h,x)=>[s*(W+x),H+h,z]
   Q(waist(-axle,-.081,.011),waist(axle,-.081,.011),waist(axle,-.064,.006),waist(-axle,-.064,.006),tint(paint,1.25),283)
   Q(waist(A+.19,-.245,.02),waist(.714,-.245,.02),waist(.693,-.257,.02),waist(A+.217,-.257,.02),shadow,10)
   // Broad two-tone lower cladding and narrow chrome strip on the
   // Mercedes saloons. Long black rubbing strips on the older imports.
   const run=axle-R-.085,mid=.507-H
   const moulding=(a,b,k)=>Q(waist(-run,mid+a,.027),waist(run,mid+a,.027),waist(run,mid+b,.027),waist(-run,mid+b,.027),k,283)
   if(benz)moulding(-.217,.006,((paint&0xfefefe)>>1)+0x303030)
   moulding(.009,.058,focus?shadow:rubber)
   if(saloon)moulding(.059,.071,chrome)
   if(panel){
     bead([s*(W+.009),H-.207,.185],[s*(W+.009),H-.207,C-.183],.037,steel)
     bead(p(.395,.937,.054),p(.98,.937,.054),.031,shadow)
   }
   for(const u of [pillar,panel?.891:.779]){
     let z=mix(A,C,u)
     if(u<=pillar||!sport)soft(s*(W+.016),H-.131,z-.153,.055,.047,.193,panel?rubber:chrome,.016,306)
     bead([s*(W+.004),H-.09,z],[s*(W+.004),sill+(u>pillar?.47:.091),z],.013,shadow)
   }
   bead(p(.044,.1),[s*(W+.103),H+.09,A+.224],.046,rubber)
   soft(s*(W+.14),H+.113,A+.218,.217,.132,.157,paint,.056)
   soft(s*(W+.156),H+.108,A+.297,.174,.091,.022,0x778490,.01,305)
   const light=(x,y)=>[s*(W+x),H+y,A+.137]
   Q(light(.098,.089),light(.218,.093),light(.222,.113),light(.097,.109),0xb0753f,10)
   if(panel||id===1){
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
     const x=i/5,w=(i+1)/5
     if(back&&panel)Q(glass(x,0),glass(w,0),glass(w,1),glass(x,1),paint,283)
     else for(const [u,t] of [[x,0],[w,0],[w,1],[x,0],[w,1],[x,1]])
       m.point(glass(u,t),0x263743,-8,u*.5+.5,1-t)
     for(const t of [0,.965])Q(glass(x,t,.008),glass(w,t,.008),glass(w,t+.035,.008),glass(x,t+.035,.008),rubber)
     if(back&&!panel)for(let k=1;k<7;k++){
       const t=k/7
       Q(glass(x,t,.005),glass(w,t,.005),glass(w,t+.006,.005),glass(x,t+.006,.005),0x5b4b42)
     }
     const hood=(u,t)=>{
       let z=mix(lo,L*s,t),x=u*(W-.078-.158*t**5)
       return [[x,H-.005-(back?.042:.13)*t*t+.031*(1-u*u),z],[u*.33,1,s*t*.25]]
     }
     if(back||!raised)for(let j=0;j<3;j++)quad(hood(x,j/3),hood(w,j/3),hood(w,(j+1)/3),hood(x,(j+1)/3),paint)
   }
   if(!back)for(let a of [-.88,.08])bead(glass(a,.126,.025),glass(a+.78,.068,.025),.018,rubber)
   else if(!saloon)bead(glass(-.9,.09,.028),glass(.03,.113,.028),.02,rubber)
   const Y=H-(back?.031:.125)
   soft(0,(Y+sill)*.5,s*(L-.074),2*(W-.117),Y-sill,.153,paint,.054)
   soft(0,sill+.134,s*(L-.084),2*W-.095,.224,.265,mat,.085)
   soft(0,sill+.165,s*(L+.046),2*W-.25,.054,.021,rubber,.009)
   const y=Y-.121
   // All lenses, grille edges and indicators share the curved end panel.
   // Split long details at the centre so the bonnet crown remains visible.
   const face=(x,h,d)=>[x,y+h,s*(L+d)]
   const bar=(x,X,u,v,d,k,t=10)=>Q(face(x,u,d),face(X,u,d),face(X,v,d),face(x,v,d),k,t)
   const disc=(x,v,r,b,d,k,t)=>motorDisc(m,(u,w,q)=>face(x+u*r,v+w*b,d+.008*q),t,k,16)
   const ring=(x,v,r,b,d,w,k,n=12)=>{
     const p=(j,l)=>face(x+(r-l)*cos(2*PI*j/n),v+(b-l)*sin(2*PI*j/n),d)
     for(let j=0;j<n;j++)Q(p(j,0),p(j+1,0),p(j+1,w),p(j,w),k)
   }
   const on=travel===null?0:6
   if(!back){
     bar(-.482,.482,sill+.04-y,sill+.126-y,.066,0x565a61,357)
     if(benz){
       const w=id===6?.378:.319
       for(const a of [-1,1]){
         bar(0,w*a,-.153,.139,.032,chrome)
         bar(.009*a,(w-.023)*a,-.134,.118,.043,0x292d32)
         for(let j=-2;j<=2;j++)bar(.008*a,(w-.023)*a,.047*j-.015,.047*j-.004,.049,chrome)
       }
       bar(-.009,.009,-.15,.21,.057,chrome)
       // Upright bonnet sight.
       ring(0,.222,.049,.049,.057,.009,0xc0c6c6)
       for(let j of [-1,1])Q(face(0,.229,.057),face(j*.041,.198,.057),face(j*.042,.193,.057),face(0,.218,.057),chrome)
     }else if(bmw){
       const w=id===7?.179:.225
       for(const a of [-1,1]){
         const lip=(u,v,d)=>face(a*u,v,d)
         Q(lip(.021,-.114,.035),lip(w,-.094,.035),lip(w+.027,.106,.035),lip(.014,.092,.035),chrome)
         Q(lip(.034,-.094,.051),lip(w-.014,-.079,.051),lip(w+.009,.087,.051),lip(.031,.077,.051),rubber)
         for(let j=1;j<=5;j++){
           const u=.026+j*(w-.036)/6
           bar(a*u,a*(u+.009),-.083,.081,.055,steel)
         }
       }
       ring(0,.121,.037,.021,.063,.01,chrome)
     }else{
       const w=panel?.378:sport?.296:focus?.318:id===2?.352:id===1?.327:.662,r=sport?.043:focus?.065:.104
       bar(-w,w,-r,r,.024,rubber)
       for(let i=-1;i<=1;i++)bar(-w,w,i*r*.6-.007,i*r*.6+.005,.029,id===2?steel:0x41464a)
       if(id===2)for(let j of [-3,-1,1,3])ring(j*.03,0,.037,.037,.043,.009,chrome)
       else if(sport||focus){
         ring(0,0,.081,.037,.046,.008,chrome)
         bar(-.058,.058,-.017,.017,.049,0x315897)
       }else{
         ring(0,0,.079,.079,.045,.012,chrome)
         for(const a of [-1,1])Q(face(0,-.013,.051),face(a*.028,.059,.051),face(a*.044,.054,.051),face(0,-.043,.051),chrome)
       }
     }
   }else if(sport){
     // Sierra hatch lip and full-width black inset.
     for(const a of [-1,1]){
       bar(0,a*(W-.15),.145,.187,.041,tint(paint,.77))
       bar(0,a*.394,-.099,.075,.022,rubber)
     }
   }
   for(const a of [-1,1]){
     const x=a*(W-.32)
     const band=(l,r,u,v,d,k,t)=>bar(a*l,a*r,u,v,d,k,t)
     // Continue the bumper and rub strip around the wing. A narrow
     // chrome blade separates paint and rubber on the saloons.
     const wrap=(h,X,d)=>[a*X,h,s*(L-d)]
     for(const [low,high,k] of [[.274,.431,benz?0x515459:mat],[.431,.493,rubber],[.493,.507,saloon?chrome:shadow]]){
       const end=axle+R+.081
       const edge=[[W-.148,-.078],[W-.044,.063],[W+.006,.218],[W+.021,L-end]]
       for(let j=0;j<edge.length-1;j++){
         const l=edge[j],r=edge[j+1]
         Q(wrap(low,...l),wrap(low,...r),wrap(high,...r),wrap(high,...l),k,283)
       }
       band(0,W-.148,low-y,high-y,.078,k,283)
     }
     const amber=W-.166
     if(back&&focus){
       // Focus I carries the tail lamp high up the rear pillar.
       const tail=(t,f,d)=>[a*(mix(W-.052,top,t)-f),H-.024+t*h,mix(C,D,t)+d]
       const patch=(l,r,d,k)=>Q(tail(l,-.039,d),tail(l,.143-l*.093,d),tail(r,.143-r*.093,d),tail(r,-.039,d),k,10)
       patch(.021,.936,.091,0x7d231c)
       patch(.112,.739,.099,0xb73b29)
       patch(.246,.383,.105,0xe68c47)
       patch(.065,.151,.105,0xdfd7bd)
     }else if(back){
       const l=benz?.343:bmw?.338:sport?.371:.413,r=W-.087
       band(l,r,-.118,.103,.029,0x49191a)
       band(l+.009,r-.013,-.106,.094,.044,0x9a211d)
       for(const p of [l+.091,r-.162])disc(a*p,-.039,.061,.048,.048,0xe85a46,355+on)
       band(l+.013,r-.087,.014,.078,.062,id===8?0xd4cdc1:0xaa6951)
       if(benz)for(const h of [-.091,-.054,-.017,.022,.059])band(l+.009,r-.008,h,h+.012,.066,0x63201b)
       Q(face(a*(r-.006),-.096,.049),[a*(W-.02),y-.094,L-.156],[a*(W-.02),y+.086,L-.156],face(a*(r-.006),.09,.049),0x982419)
     }else if(!id||bmw){
       if(bmw)band(id===7?.208:.261,W-.087,-.105,.106,.033,rubber)
       const r=!id?.132:id===7?.096:.089
       for(const p of !id?[W-.266]:[W-.507,W-.294]){
         ring(a*p,0,r,r,.061,.016,id===7?steel:chrome,16)
         disc(a*p,0,r-.014,r-.014,.064,0xf5ebd7,353+on)
       }
       if(id===8)band(.285,W-.134,.083,.097,.069,chrome)
     }else if(focus){
       const lens=(u,v)=>face(a*u,v,.052)
       Q(lens(.308,-.08),lens(.668,-.097),lens(.769,.108),lens(.572,.091),0xadb4b5,10)
       disc(a*.529,-.007,.119,.074,.061,0xffefd7,353+on)
       disc(a*.664,.041,.067,.053,.061,0xb4c3cd,354+on)
       Q(lens(.668,-.097),lens(.769,.108),[a*(W-.015),y+.173,-L+.369],[a*(W-.023),y+.031,-L+.253],0x9ca9af,10)
     }else{
       const l=id===6?.389:benz?.325:id===2?.366:.338,r=W-.058,b=benz?.116:.086
       band(l,r,-b,b,.028,0x3e444d)
       band(l+.013,r-.01,-b+.009,b-.01,.037,0xbec5ba)
       for(const t of [.235,.666])disc(a*mix(l,r,t),0,.085,b*.83,.045,0xfff9ea,354+on)
       for(let i=1;i<10;i++){
         const u=mix(l,r,i/10)
         band(u,u+.006,-b+.009,b-.01,.058,0x959b99)
       }
       band(l,r,b-.022,b-.007,.061,chrome)
     }
     if(!back||!focus){
       const indicator=id===8?0xa9aba8:0xc5792f
       band(amber-.021,amber+.099,-.078,.074,.069,indicator)
       if(!back){
         Q(face(a*(amber+.099),-.078,.069),face(a*(W-.028),-.051,-.131),
           face(a*(W-.028),.036,-.131),face(a*(amber+.099),.074,.069),indicator)
         band(amber-.021,amber+.098,.032,.048,.071,0xf1c77f)
       }
     }
     if(!back){
       band(W-.45,W-.229,sill+.093-y,sill+.17-y,.088,rubber)
       disc(x,sill+.133-y,.076,.032,.093,0xb4b0a7,353)
     }
   }
   const Yp=back?Y-.21:.391
   soft(0,Yp,s*(L+.063),.587,.148,.106,rubber,.013)
   if(typeof plate==='number')m.decal(0,Yp,s*(L+.125),.544,.12,plate,!back,true)
   else m.label(0,Yp,s*(L+.125),.544,.12,plate,'#161c22','#c8cacc',back?0:PI,'plate')
 }
 if(panel){
   bead([0,.398,L+.014],[0,T-.024,D+.08],.023,rubber)
   m.box(-.197,H-.177,L+.027,.19,.04,.031,rubber)
 }else{
   const u=top*.36
   Q([-u,T-.086,D+.039],[u,T-.086,D+.039],[u,T-.055,D+.036],[-u,T-.055,D+.036],0x8f2f25)
   bead([0,T+.063,D-.343],[0,T+.31,D-.206],.016,rubber)
 }
 // Crown the bonnet and round all fittings together with the shell. The
 // deformed rim must meet the lamps, registration surround and shut lines.
 const buf=m.v,baseGrade=relief.grade(m.x+(m.offsetX||0),m.z+(m.offsetZ||0))
 for(let j=start;j<buf.length;j+=9){
   const marker=buf[j+8]===-3
   // Follow the local grade at the axle centres, including contact patches.
   const ground=relief.grade(buf[j],buf[j+2])-baseGrade
   buf[j+1]+=ground+.023
   if(marker)continue
   const x=(buf[j]-m.x-(m.offsetX||0))*m.c-(buf[j+2]-m.z-(m.offsetZ||0))*m.s
   const z=(buf[j+2]-m.z-(m.offsetZ||0))*m.c+(buf[j]-m.x-(m.offsetX||0))*m.s
   const y=buf[j+1]-m.y-ground-.023,u=x/W,p=Math.min(1,Math.max(0,(Math.abs(z)-L+.63)/.63))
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
