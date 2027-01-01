'use strict';
// Shared origin for the gate, its lights, interaction and camera.
const passageX=-394,passageZ=-606
// Four service courts. +Z is the open side. Large silhouettes, fixtures and
// collision proxies persist beyond the nearby chips, wires and snow traces.
function backyards({job,wall,lineWall,spot,light,tree,bench}) {
  const ash=0x5b5757, steel=0x34383b, tin=0x94918a, ice=0xe0e5e9, tar=0x252326;
  const rust=0x935039, ruby=0xbe3025, oak=0x926a49, gold=0xffb565, jade=0x507063;
  const tau=Math.PI*2;
  const yard=(x,z,title,dx,dz)=>{
    spot(x+dx,z+dz,'yard',title);
    return {
      draw:(fn,detail=false)=>job(x,z,fn,detail),
      solid:(u,v,w,d,h)=>wall(x+u,z+v,w,d,h),
      edge:(u,v,U,V,w,h)=>lineWall(x+u,z+v,x+U,z+V,w,h),
      bulb:(u,y,v,r,color)=>light(x+u,y,z+v,r,color),
    };
  };
  function groundwork(m,w,d,tex=1) {
    m.flat(0,.044,0,w,d,tex===1?0x948f88:0x9ca0a6,tex,3.8);
    for(const s of [-1,1]) {
      m.shadow((w/2-.74)*s,.06,-d*.13,2.95,d*.94);
      m.flat(s*(w/2-.33),.049,0,.65,d,0xc0c1c4,3);
      m.flat(s*w*.33,.05,d*.46,w*.34,d*.08,0xbfc4c8,3);
    }
    m.shadow(0,.057,-d*.37,w*1.16,4.36);
  }
  function awning(m,x,y,z,w,d) {
    m.box(x,y,z,w,.16,d,steel,10);m.box(x,y+.105,z,w+.03,.07,d+.01,ice,3);
    for(const s of [-1,1])m.beam([x+s*w*.41,y-.59,z-d*.45],[x+s*w*.41,y-.06,z+d*.33],.073,steel);
    for(let i=0;i<11;i++)m.tri([x+(i-5)*w/12,y+.062,z+d*.501],[x+(i-5)*w/12+.063,y+.062,z+d*.501],
      [x+(i-5)*w/12+.031,y-.09-.115*(1+sin(i*17)),z+d*.508],0x9eadb5);
  }
  function cageLamp(m,x,y,z,color,glow) {
    m.box(x,y,z,.22,.48,.22,steel,10);
    m.box(x,y,z+.12,.165,.33,.13,color,-1);
    for(let j=-1;j<2;j++)m.box(x,y+.105*j,z+.19,.21,.019,.027,steel);
    m.glow(x,y,z+.24,1.58,glow);
  }
  function loop(m,x,y,z,r,width,k,n=12) {
    for(let i=0;i<n;i++) {
      const p=(j,R)=>[x+R*sin(tau*j/n),y+R*cos(tau*j/n),z];
      m.quad(p(i,r),p(i+1,r),p(i+1,r-width),p(i,r-width),Array.isArray(k)?k[Math.floor(i/2)%k.length]:k,10);
    }
  }
  function cord(m,a,b,drop,w,k,n=10) {
    let v=a;
    for(let i=1;i<=n;i++) {
      const t=i/n,q=a.map((c,j)=>mix(c,b[j],t));
      q[1]-=4*drop*t*(1-t);
      m.beam(v,q,w,k);v=q;
    }
  }
  function chain(m,x,y,z,h,sway=0) {
    const n=Math.ceil(h/.112);
    for(let i=0;i<n;i++){
      const u=x+sway*i/n, Y=y-(i+.5)*h/n;
      for(let j=0;j<6;j++){
        const point=(k,r)=>[u+sin(k*tau/6)*(i%2?.39:1)*r,Y+cos(k*tau/6)*(r+.032),z];
        m.quad(point(j,.039),point(j+1,.039),point(j+1,.022),point(j,.022),i%2?steel:0x947d67);
      }
    }
  }
  function drain(m,x,z,width) {
    m.box(x,.055,z,width,.045,.58,tar,10);
    for(let i=-width/2+.05;i<width/2;i+=.085)m.box(x+i,.081,z,.037,.026,.55,0x6a6158,10);
    for(const side of [-1,1])m.box(x,.092,z+.254*side,width,.023,.04,rust,10);
    m.shadow(x,.063,z,width*1.85,1.9);
  }
  function refuse(m,x,z,r,k=tar) {
    m.cone(x,.057,z,r*.78,r,r*.79,k,7,5);m.cone(x,.057+r*.79,z,r,r*.15,r*.88,k,7,5);
    m.cone(x,.057+r*1.67,z,r*.15,r*.37,r*.29,k,6,5);m.shadow(x,.062,z,3.1*r,2.83*r);
  }
  function dumpster(m,x,z,k,open) {
    m.box(x,.55,z,1.35,.96,.96,k,10,1.1);m.box(x,1.06,z,1.45,.12,1.07,0x41494b,10);
    for(let i=-2;i<=2;i++)m.box(x+i*.282,.58,z+.495,.063,.76,.045,i%2?k:rust,10);
    for(const s of [-1,1]) {
      m.box(x+s*.708,.86,z,.076,.124,.52,steel,10);
      m.box(x+s*.45,.67,z+.53,.24,.13,.04,0xd18c52);
      m.box(x+s*.45,.67,z+.56,.117,.11,.015,ruby);
    }
    m.shadow(x,.06,z,2.27,1.6);
    if(open) {
      m.flat(x,1.124,z,1.33,.95,tar);
      for(let j=-1;j<=1;j++)m.cone(x+j*.39,1.125,z-.015,.239,.066,.181+.087*j,tar,8,5);
      m.quad([x-.705,1.124,z-.51],[x+.705,1.124,z-.51],[x+.705,2.06,z-.74],[x-.705,2.06,z-.74],k,10);
      for(let j=-1;j<=1;j++)m.beam([x+j*.43,1.15,z-.47],[x+j*.43,2.02,z-.68],.062,steel,10);
    } else m.box(x,1.15,z,1.42,.062,1.03,ice,3);
  }
  function mail(m,x,z,y,w,h,t=14) {
    m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],0xe9dcc9,t);
  }
  // Chain link mesh with diamond wires clipped to a frame along Z.
  function fence(m,x,z,d,h,k) {
    for(let i=-1;i<=1;i++)m.box(x,h*.5,z+i*d/2,.103,h+.18,.115,k,10);
    for(const y of [.24,h])m.box(x,y,z,.065,.067,d,k);
    m.box(x,h+.056,z,.07,.044,d,ice,3);
    for(const s of [-1,1])for(let a=-h;a<=d;a+=.29){
      const ya=max(.25,-a),yb=min(h,d-a);
      if(ya>=yb)continue;
      const p=[x,ya,z+s*(a+ya-d/2)],q=[x,yb,z+s*(a+yb-d/2)];
      m.quad(p,q,[x,q[1],q[2]+.019],[x,p[1],p[2]+.019],k);
    }
  }
  // 01. Locker at the loading quay.
  {
    const {draw,solid,edge,bulb}=yard(73,88,'Шкаф на причале',.75,-3.57);
    solid(0,-4.53,8.48,.46,3.46);solid(-4.12,-.98,.2,6.85,2.28);
    solid(4.09,-1.62,.31,5.76,2.54);solid(-2.39,-3.34,3.15,1.54,1.31);
    solid(.75,-3.98,1.36,.75,2.17);solid(3.43,-2.16,.93,3.86,.94);
    // The open door stands out from the shelves, beside the low drying line.
    edge(1.37,-3.78,1.68,-3.26,.06,2.18);
    edge(2.12,-3.1,3.45,-2.99,.16,2.54);
    solid(2.84,-4.16,1.46,.28,2.78);
    solid(3.91,.96,.25,.24,2.68);
    solid(-3.21,1.92,1.76,.97,1.36);
    const bags=[[-2.67,-2.64,.42],[-3.29,-2.43,.34],[-3.38,-1.85,.29],[-3.86,-1.43,.27],[-3.21,2.56,.36]];
    for(const [x,z,r] of bags)solid(x,z,r*2,r*2,r*1.82);
    bulb(.82,2.46,-3.41,5.94,0xffbb77);bulb(-2.88,2.81,.85,6.3,0x71a1ad);
    draw(m=>{
      groundwork(m,8.59,9.71);
      m.box(0,1.71,-4.53,8.48,3.42,.46,0xca927b,7,3.48);
      m.box(0,.47,-4.31,8.49,.94,.18,0x7d817c,6);
      m.box(0,3.48,-4.53,8.61,.12,.58,ice,3);
      m.box(4.09,1.26,-1.62,.31,2.52,5.76,0x9d9790,6);
      m.box(4.09,2.58,-1.62,.42,.11,5.84,ice,3);
      for(let j=0;j<3;j++)m.box(3.91,1.36,-4.08+j*2.52,.25,2.68,.24,0x966350,7);
      fence(m,-4.12,-.98,6.85,2.28,0x7a5340);
      m.box(-2.54,1.93,-4.23,2.52,1.67,.17,0x453e39,10);
      for(let j=0;j<13;j++)m.box(-3.66+j*.19,1.93,-4.09,.053,1.63,.085,rust,10);
      for(let i=-1;i<=1;i++)m.box(-2.54,1.92+i*.63,-4.04,2.4,.046,.069,rust,10);
      dumpster(m,-3.13,-3.31,jade,false);dumpster(m,-1.55,-3.34,0x675a4b,true);
      dumpster(m,-3.14,1.91,0x365966,false);
      awning(m,.8,2.79,-3.82,2.89,1.42);
      m.label(.75,3.23,-4.265,2.67,.35,'ДЕЖУРНЫЙ ПРИЧАЛА','#e2dfce','#334e54');
      // Accessible right-hand shelf, clear surface at y=1.30.
      const k=0x6c897b;
      m.box(.75,1.54,-4.25,1.24,1.23,.08,0x473b30,8);
      for(const x of [.15,.75,1.35])m.box(x,1.54,-4.024,.053,1.24,.49,k,8);
      for(const y of [.945,1.27,1.913,2.14])m.box(.75,y,-4.024,1.26,.06,.49,k,8);
      m.box(.45,1.546,-3.737,.61,1.24,.064,k,8);
      m.label(.45,1.78,-3.7,.32,.172,'01–12','#e0d4b8','#544941');
      m.box(.668,1.46,-3.65,.058,.137,.094,0xb48951);
      m.quad([1.37,.94,-3.78],[1.68,.94,-3.26],[1.68,2.153,-3.26],[1.37,2.153,-3.78],k,8);
      for(const y of [.94,1.17,2.153])m.beam([1.37,y,-3.78],[1.68,y,-3.26],.051,oak);
      m.beam([1.68,.94,-3.26],[1.68,2.153,-3.26],.045,oak,8);
      m.box(.77,2.485,-4.16,1.19,.114,.206,0xffda92,-1);m.glow(.77,2.48,-3.954,.83,gold);
      cageLamp(m,-3.83,2.24,1.25,0x98dce6,0x6bc3dc);
      m.box(-3.83,1.24,1.22,.079,2.49,.079,steel);
      m.box(2.84,1.56,-4.18,1.44,2.44,.24,0x54605c,8);
      loop(m,2.84,1.77,-4.031,.574,.161,[0xe7774d,0xe7774d,ice,0xe7774d],32);
      for(let j=0;j<3;j++)m.box(3.45,.508,-3.55+j*1.21,.81,.92,1.1,oak,8);
    });
    draw(m=>{
      for(let i=0;i<3;i++) {
        const z=-3.55+i*1.21;
        for(const y of [.191,.821])m.box(3.45,y,z,.84,.098,1.13,0x664635,8);
        m.beam([3,.14,z-.49],[3,.87,z+.48],.12,0x825c43,8);
      }
      mail(m,.45,-3.694,1.099,.28,.41);
      m.label(1.05,1.92,-3.771,.23,.083,'13','#fff5dc','#432f2b');
      m.box(1.08,1.05,-4.015,.26,.12,.22,0x7e5439,8);
      chain(m,-2.92,2.71,-3.921,1.36);chain(m,-2.57,2.71,-3.907,.87,.024);
      cord(m,[-4.096,2.32,2.41],[-3.63,3.22,-4.27],.35,.022,tar);
      drain(m,-1.05,-1.65,1.7);
      for(const [x,z,r] of bags)refuse(m,x,z,r);
      for(let i=0;i<4;i++)m.flat(-2.91+i*.54,.075,.22+sin(i*4.6)*.8,.25,.32,ice,14,.32);
    },true);
  }

  // 02. The school court. A pair of footprints reaches the swing and never returns.
  {
    const {draw,solid,bulb}=yard(16,167,'Качели',-.82,-.96);
    // End the low wall short of the landing at Epronovskaya 27.
    solid(0,-5.43,9.52,.41,3.98);solid(-4.58,-2.253,.25,6.014,1.94);
    // Missing bay at the lit end of the run. Make the collision match the
    // mesh so a player behind the seats can reach the pavement directly.
    solid(4.62,-.91,.19,3.43,2.13);
    solid(4.66,-4.98,.22,.28,2.14);
    for(let j=0;j<4;j++)solid(-3.48+2.32*j,-5.075,1.92,.36,1.5);
    solid(0,-1.57,3.73,1.03,1.47);
    // Reserve the full swing arc and trailing scarf on the moving half only.
    solid(-.82,-1.57,.86,2.46,1.47);
    solid(-3.39,-.81,1.38,.88,.53);
    for(const s of [-1,1])solid(s*1.94,-1.57,.29,2.59,2.54);
    tree(12.16,163.48,.93);tree(19.81,170.21,.85);bench(14.98,162.51,0);
    solid(-1.02,-4.55,2.14,.67,1);
    bulb(-2.62,3.14,-4.06,6.37,0xaccfe2);bulb(2.94,1.86,-4.47,4.96,0xffbb78);
    const blue=0x5082a1, ochre=0xcda142;
    draw(m=>{
      groundwork(m,9.49,11.38,3);
      m.flat(0,.05,.22,5.46,9.28,0xadb3ba,1,3.6);
      m.box(0,1.96,-5.43,9.52,3.92,.41,0x9ea797,6,3);
      m.box(0,.67,-5.208,9.56,1.34,.094,0x668483,6,3);
      m.box(0,3.96,-5.43,9.65,.18,.54,ice,3);
      m.box(-4.58,.95,-2.253,.25,1.9,6.014,0x92867e,6);
      m.box(-4.58,1.94,-2.253,.32,.073,6.154,ice,3);
      for(let j=0;j<4;j++) {
        const x=-3.48+2.32*j;
        m.box(x,2.43,-5.174,1.74,1.94,.127,0x474b4f,8);
        m.quad([x-.795,1.573,-5.093],[x+.795,1.573,-5.093],[x+.795,3.312,-5.093],[x-.795,3.312,-5.093],j===3?0xffba70:0xacb7c8,j===3?12:16);
        m.box(x,1.456,-5.075,1.92,.072,.36,ice,3);
      }
      fence(m,4.62,-.91,3.43,2.13,0x355363);
      m.box(4.62,1.08,-5.04,.119,2.12,.119,0x355363);
      // Bent hinges of the missing wicket.
      for(const y of [.5,1.76])m.beam([4.62,y,-5.04],[4.74,y-.05,-4.88],.066,rust,10);
      for(const s of [-1,1]){
        for(const v of [-1,1]) {
          m.beam([s*1.94,.04,-1.57+v*1.145],[s*1.94,2.84,-1.57],.124,blue,10);
          m.box(s*1.94,.143,-1.57+v*1.103,.29,.26,.38,ash,6);
        }
        m.box(s*1.94,1.16,-1.57,.105,.106,1.41,ochre,10);
      }
      m.box(0,2.84,-1.57,4.31,.154,.172,0xa63c2b,10);
      m.box(0,2.934,-1.57,4.28,.05,.193,ice,3);
      for(const x of [-1.17,-.47,.47,1.17])m.box(x,2.84,-1.57,.117,.18,.21,ochre,10);
      // The occupied half, chains and scarf are articulated by courtLife.
      m.quad([.44,.115,-1.38],[1.21,.616,-1.38],[1.21,.63,-1.74],[.44,.125,-1.74],0x976748,8);
      m.beam([.444,.095,-1.363],[1.209,.60,-1.363],.078,oak,8);
      m.shadow(.81,.057,-1.53,1.41,.84);
      // Through-wire lamp and one small forgotten sledge.
      cord(m,[-4.71,4.03,-5.44],[4.58,3.99,.64],.35,.023,steel);
      m.box(4.609,2.03,.674,.083,4.01,.082,steel);
      m.box(-2.62,3.483,-4.07,.036,.54,.036,tar);
      m.cone(-2.62,3.21,-4.07,.31,.061,.215,0x495e63,8);
      m.box(-2.62,3.139,-4.07,.18,.18,.18,0xedfeff,-1);m.glow(-2.62,3.139,-4.05,1.34,0xb6daec);
      for(const z of [-1.03,-.59]){
        m.box(-3.39,.169,z,1.23,.062,.066,ruby);
        m.beam([-2.79,.16,z],[-2.63,.37,z],.05,ruby);
        for(const s of [-1,1])m.box(-3.33+s*.39,.251,z,.052,.23,.053,ruby);
      }
      for(let j=-2;j<3;j++)m.box(-3.36,.391,-.81+.117*j,1.03,.063,.107,j%2?ochre:blue,8);
      m.shadow(-3.31,.068,-.81,1.91,1.29);
    });
    draw(m=>{
      for(const x of [.47,1.17])chain(m,x,2.8,-1.56,x===.47?.96:2.22,x===.47?.157:0);
      m.beam([.451,.113,-1.58],[.72,.121,-1.61],.035,steel);
      for(let i=0;i<14;i++){
        const s=i%2?1:-1,z=4.78-i*.398,x=-.97+s*.108+sin(i*.28)*.25;
        m.flat(x,.062,z,.094,.145,0x3e4148,1,.21);m.flat(x,.061,z+.117,.087,.055,0x49474b,1,.21);
      }
      // Hopscotch. All chalk squares have been crossed out except 13.
      const chalk=(x,z,u,v)=>m.beam([x,.07,z],[u,.07,v],.018,0xf5ebca);
      for(let j=0;j<6;j++){
        const z=4.06-j*.63;
        for(const i of j%2||j===0?[0]:[-1,1]){
          const x=1.12+.295*i;
          for(const s of [-1,1]){
            chalk(x+s*.29,z-.31,x+s*.29,z+.31);
            chalk(x-.29,z+s*.31,x+.29,z+s*.31);
          }
          if(j!==0){
            chalk(x-.15,z-.16,x+.161,z+.134);
            chalk(x+.166,z-.14,x-.134,z+.18);
          }else{
            chalk(x-.109,z+.155,x-.109,z-.16);
            for(const h of [-.154,0,.154])chalk(x+.018,z+h,x+.155,z+h);
            chalk(x+.155,z+.155,x+.155,z-.155);
          }
        }
      }
      cord(m,[-2.63,.36,1.32],[-2.63,.36,1.76],.302,.023,oak);
      m.label(-1.16,1.09,-5.14,1.53,.39,'ТИХИЙ ЧАС','#f1ebe0','#584e48');
    },true);
  }
  // 03. District heating. The frozen return pipe carries the only live gauge.
  {
    const {draw,solid,bulb}=yard(-269,-447,'Котельная',0,-3.28);
    // Narrow wheel ruts in the slush from the service entrance to the yard.
    // A wobbling wheel and loose clinker distinguish this from shoe prints.
    const origin=relief.grade(-251,-443)
    const smooth=u=>{u=clamp(u);return u*u*(3-2*u)}
    const rut=(t,side)=>{
      const x=-234.46-t*34.77
      const z=-445.84+3.99*smooth(t*3.92)-.42*sin(t*12)-1.12*smooth((t-.75)*5)
        +side*.332+(side<0?.035*sin(t*125):0)
      return [x,relief.grade(x,z)-origin+.077,z]
    }
    job(-251,-443,m=>{
      m.at()
      const roll=rng(862)
      for(let j=0;j<116;j++){
        for(const s of [-1,1]){
          const [x,y,z]=rut(j/116,s),[u,h,v]=rut((j+1)/116,s)
          if(roll()<.11)continue
          const w=.026+.019*roll()
          m.quad([x,y,z-w],[u,h,v-w],[u,h,v+w],[x,y,z+w],roll()<.5?0x4e4644:0x393636,1)
        }
        if(j%9>4)continue
        const [x,y,z]=rut((j+.5)/116,roll()*3-1.6)
        const r=.034+.086*roll()
        m.tri([x-r,y,z],[x,y+r*.79,z],[x+r,y,z+.03],tar)
        m.tri([x-r,y,z],[x,y+r*.79,z],[x,y,z+r],0x383432)
        m.tri([x+r,y,z+.03],[x,y+r*.79,z],[x,y,z+r],steel)
      }
    },false,0,origin)
    solid(0,-6,13.55,3.2,5.39);solid(-6.43,-.86,.46,7.84,2.98);
    solid(6.26,-1.23,.92,9.36,3.22);
    solid(0,-4.22,10,.36,4.1);
    solid(0,-4.036,2.81,.86,2.03);solid(-4.82,-2.44,2.34,3.85,3.91);
    // Both wheels project past the pipe. The fuse shelf projects further.
    for(const x of [-1,1])solid(x,-3.46,.64,.34,1.37);
    solid(-.74,-3.356,.75,.368,1.1);
    solid(4.62,-2.17,2.52,4.23,1.86);solid(-3.74,2.02,1.48,2.23,1.62);
    for(const x of [-3.35,3.35])solid(x,2.02,.16,.48,3.19);
    const bricks=Array.from({length:23},(_,i)=>[4.7+1.01*sin(4.53*i),1.05+.285*(i%9),.242+.114*sin(i*56)]);
    for(const [x,z,w] of bricks)solid(x,z,w,.231,.28);
    bulb(0,2.54,-3.11,5.44,0x994826);bulb(-3.74,3.21,-.13,5.41,0xa8c1c5);
    bulb(4.33,2.9,-1.86,5.1,0xc98256);
    draw(m=>{
      groundwork(m,13.75,15.46);
      m.box(0,2.63,-6,13.55,5.26,3.2,0xa67761,7,3.6);m.box(0,5.3,-6,13.77,.16,3.4,ice,3);
      m.box(-6.43,1.47,-.86,.46,2.94,7.84,0x948780,6);
      m.box(-6.43,3,-.86,.54,.11,7.93,ice,3);
      m.box(6.26,1.59,-1.23,.92,3.18,9.36,0x968579,7);
      m.box(6.26,3.26,-1.23,1.05,.17,9.36,ice,3);
      for(let i=0;i<3;i++){
        const x=-4.5+i*4.5;
        m.box(x,2.02,-4.329,3.8,3.92,.16,0x423e39,10);
        m.box(x,3.59,-4.231,3.7,.532,.05,0x7d8996,16,1);
        for(const s of [-1,1]){
          m.box(x+s*.956,1.668,-4.209,1.83,3.17,.155,i===1?0x395154:0x5c5952,10,.61);
          m.box(x+s*1.938,2.063,-4.178,.11,4.084,.26,rust,10);
        }
      }
      for(const [x,h,z] of [[-5.51,9.43,-6.59],[-4.06,8.34,-5.17]]){
        m.cone(x,5.28,z,.654,.431,h,0xa96752,12,7);
        for(let i=0;i<4;i++)m.cone(x,5.3+h*.216*i,z,.703-i*.05,.69-i*.05,.133,steel,12,10);
        m.cone(x,5.21+h,z,.514,.543,.26,steel,12,10);
        m.cone(x,5.464+h,z,.417,.412,.012,tar,12);
      }
      for(const x of [-4.84,4.48]){
        const h=x<0?3.46:1.04,r=x<0?.931:1.025;
        m.cone(x,.19,-2.35,r,r,h,0x526862,14,10);
        m.cone(x,h+.19,-2.35,r,.22,.46,0x586765,14,10);
        for(const i of [0,.45,.96])m.cone(x,.221+h*i,-2.35,r+.049,r+.049,.121,rust,14,10);
        m.cone(x,h+.61,-2.35,.26,.25,.185,steel,8);
        m.shadow(x,.066,-2.35,3.51,3.51);
      }
      for(const s of [-1,1]) {
        m.box(s*3.35,1.63,2.02,.16,3.26,.48,steel,10);
        m.beam([s*3.35,2.59,2.02],[s*2.7,3.16,2.02],.115,rust,10);
        const z=2.02+s*.187;
        m.box(0,3.41,z,11.89,.291,.29,s<0?0x8e5742:0x7c8681,10);
        m.box(0,3.564,z,11.94,.053,.31,ice,3);
        for(const j of [-3,0,3])m.box(j,3.41,z,.112,.36,.359,steel,10);
        m.box(5.33*s,3.41,-.92,.27,.25,6.28,0x966345,10);
      }
      m.box(0,3.201,2.02,6.92,.123,.828,steel,10);
      m.box(0,.79,-3.992,2.71,1.25,.49,0x566267,10);
      m.box(0,1.43,-3.992,2.81,.15,.57,rust,10);
      for(const x of [-1,1]) {
        m.cone(x,.04,-3.72,.134,.134,1.88,0x89523e,24,10);
        m.box(x,1.88,-3.94,.255,.24,.63,0x885749,10);
        m.box(x,1.04,-3.534,.138,.143,.393,steel);
        loop(m,x,1.04,-3.317,.306,.05,ruby,16);
      }
      m.box(0,1.69,-3.93,.083,.46,.104,steel,10);
      m.box(0,1.961,-3.933,.66,.671,.289,steel,10);
      // The gauge points into the red sector even with the boiler disconnected.
      const dial=(j,r,z)=>[r*sin(j*tau/32),1.96+r*cos(j*tau/32),z];
      for(let j=0;j<32;j++) {
        m.tri(dial(j,.304,-3.779),dial(j+1,.304,-3.779),[0,1.96,-3.779],0xaaa590);
        if(j>=8 && j<=12)m.quad(dial(j,.249,-3.773),dial(j+1,.249,-3.773),dial(j+1,.284,-3.773),dial(j,.284,-3.773),ruby);
        if(j<13||j>19)m.beam(dial(j,j%4?.243:.206,-3.752),dial(j,.282,-3.752),.011,steel);
      }
      loop(m,0,1.96,-3.758,.318,.024,0x5c5145,24);
      m.box(0,1.96,-3.709,.042,.042,.04,steel);
      m.label(0,1.832,-3.756,.106,.064,'бар','#232121','#dbd0b1');
      m.label(0,.98,-3.74,1.19,.33,'ОБРАТКА','#ffe2bb','#692b20');
      m.label(0,3.61,-4.17,2.5,.51,'КОТЕЛЬНАЯ','#ebeee5','#434f4d');
      cageLamp(m,0,2.744,-3.946,0xff532a,0xff3011);
      cageLamp(m,-4.29,2.62,-1.62,0xafd9e0,0x829dc0);
      for(const z of [1.44,2.6]) {
        m.cone(-3.87,.07,z,.414,.414,1.15,rust,10,10);
        for(const y of [.27,.98])m.cone(-3.87,y,z,.437,.437,.08,steel,10,10);
        m.cone(-3.87,1.231,z,.415,.401,.045,ice,10,3);
      }
    });
    draw(m=>{
      drain(m,0,-1.69,2.97);
      for(let i=0;i<4;i++)cord(m,[-5.97,4.96,-4.19],[5.87,4.91,-4.21],.45+.076*i,.026,tar);
      bricks.forEach(([x,z,w],i)=>m.box(x,.13+.04*(i%2),z,w,.21,.231,i%2?0xa26b58:0x827264,7));
      for(const z of [-3.06,-2.54])m.box(-5.84,3.04,z,.078,2.41,.063,rust);
      for(let j=6;j<13;j++)m.box(-5.84,.205+.322*j,-2.80,.056,.052,.63,0x9f7156);
      for(let i=-1;i<=1;i++)m.box(0,.42+.104*i,-3.734,.96,.04,.05,tar);
      m.label(-4.85,1.36,-1.406,.62,.47,'Т2','#141514','#b89663');
      m.label(4.49,.97,-1.29,.62,.32,'Т1','#111211','#b89663');
    },true);
  }

  // 04. A New Year's passage boarded up from the street side.
  {
    const {draw,solid,edge,bulb}=yard(passageX,passageZ,'Проезд без номера',.72,-3.14);
    solid(0,-6.27,15.46,3.05,6.09);solid(-7.18,-.34,.72,9.3,3.52);
    // Fill the recess out to the boards across both jambs, beyond the gifts.
    solid(.72,-4.35,4.9,.86,3.7);
    solid(6.96,-1,1.02,8.29,3.71);
    edge(-3.86,-2.16,-3.84,-2.16,2.7,3.81);
    solid(-2.95,-1.1,.34,.34,.61);solid(.72,-3.73,1.68,1.17,.77);
    solid(4.84,-2.41,2.36,1.63,1.66);solid(-5.43,3.85,3.11,.61,1.54);
    solid(4.92,2.92,3.73,.64,2.47);
    tree(passageX-5.97,passageZ-1.97,1.04);tree(passageX+5.79,passageZ+.54,1.29);
    bulb(-3.38,1.93,-1.37,5.81,0xd66a48);bulb(.52,3.54,-2.78,8.16,0xffcb89);
    bulb(3.66,1.09,-2.58,4.82,0x699ec8);
    const bulbs=[0xffb873,0xe54532,0x6799ba,0xbccda0];
    draw(m=>{
      groundwork(m,15.51,15.36,2);
      m.box(0,3,-6.27,15.46,6,3.05,0xb5907a,7,3.27);
      m.box(0,6.03,-6.27,15.67,.146,3.22,ice,3);
      m.box(-7.18,1.71,-.34,.72,3.42,9.3,0x8c8177,6);
      m.box(6.96,1.85,-1,1.02,3.7,8.29,0x9d8b7a,6);
      m.box(4.92,1.221,2.92,3.73,2.44,.64,0xa8907b,7);
      m.box(-5.43,.761,3.85,3.11,1.52,.61,0x756155,8);
      for(const [x,y,z,w,d] of [[-7.18,3.48,-.34,.84,9.36],[6.96,3.78,-1,1.13,8.4],[4.92,2.52,2.92,3.92,.76],[-5.43,1.58,3.85,3.22,.71]])m.box(x,y,z,w,.14,d,ice,3);
      // Masonry arch, dark recess, old iron gates nailed shut with scrap boards.
      m.box(.72,1.38,-4.664,4.18,2.76,.18,0x171719,10);
      const arc=(j,r,z)=>[.72+r*cos(j*Math.PI/14),2.74+r*sin(j*Math.PI/14),z];
      for(let j=0;j<14;j++){
        m.tri([.72,2.74,-4.582],arc(j,2.115,-4.582),arc(j+1,2.115,-4.582),tar);
        m.quad(arc(j,2.11,-4.501),arc(j+1,2.11,-4.501),arc(j+1,2.45,-4.501),arc(j,2.45,-4.501),j%2?0xa38d76:0xb39b85,6);
      }
      for(const s of [-1,1]) {
        m.box(.72+s*2.28,1.39,-4.592,.34,2.78,.41,0xb49c84,6);
        for(let i=0;i<5;i++){
          const x=.72+s*(.194+i*.401);
          m.box(x,2.26,-4.498,.061,4.42-i*i*.064,.09,steel,10);
        }
      }
      for(const [y,slope] of [[.64,.12],[1.013,-.27],[2.25,.126],[2.52,-.092],[1.48,.57],[3.23,-.33]]) {
        const z=-4.224+y*.059;
        m.beam([-1.61,y-slope,-4.39],[3.08,y+slope,z],.234,y===1.48?0x75513c:oak,8);
      }
      m.label(.72,5.476,-4.621,4.89,.726,'С НОВЫМ ГОДОМ!','#f9deae','#812f2a');
      for(const x of [-5.62,-3.34,4.69,6.55]) {
        m.quad([x-.723,2.52,-4.72],[x+.723,2.52,-4.72],[x+.723,4.84,-4.72],[x-.723,4.84,-4.72],0xb8c3ce,17);
        m.box(x,2.46,-4.59,1.61,.12,.43,ice,3);
      }
      // Evergreen, antique glass baubles and a rusting star.
      m.cone(-3.85,.1,-2.16,.22,.21,1.38,oak,8,8);
      for(let j=0;j<5;j++){
        const r=1.35-j*.202,y=.47+j*.601;
        m.cone(-3.85,y,-2.16,r,.016,1.37-j*.11,j%2?0x2d443a:0x37534a,11,5);
        m.cone(-3.85,y+.09,-2.16,.955*r,.847*r,.097,0xbdc9c4,11,3);
        for(let i=0;i<8;i++){
          const a=i*tau/8+j*.66,x=-3.85+r*.875*sin(a),z=-2.16+r*.875*cos(a);
          m.box(x,y+.21,z,.085,.097,.083,bulbs[(i+j)%4],-1);m.glow(x,y+.21,z,.296,bulbs[(i+j)%4]);
        }
      }
      const tip=j=>[-3.85+.364*sin(j*tau/5),4.024+.364*cos(j*tau/5),-2.139];
      for(let i=0;i<5;i++)m.tri(tip(i),tip(i+2),[-3.85,4.018,-2.139],0xe14535,-1);
      m.glow(-3.85,4.026,-2.117,.85,ruby);
      m.shadow(-3.85,.061,-2.16,3.82,3.16);
      for(const [x,z,w,h,k] of [[.72,-3.72,.66,.54,0x9b3631],[.21,-3.64,.33,.31,0xc0ad7b],[1.33,-3.93,.522,.48,0x485d72],[-2.95,-1.1,.294,.426,jade]]){
        m.box(x,h*.5+.058,z,w,h,w,k,5);m.box(x,h+.064,z,w+.034,.064,w+.034,k,8);
        m.box(x,h*.5+.081,z,w*.114,h+.08,w+.047,0xeac88c);
        m.box(x,h+.111,z,w+.04,.02,w*.114,0xe2c893);
        m.shadow(x,.061,z,1.92*w,1.8*w);
      }
      for(let i=0;i<3;i++)m.box(4.33+i*.29,.25+i*.422,-2.56,1.29,.394,.91,0x805740,8);
      cageLamp(m,4.85,1.72,-2.59,0x92c1ed,0x517fbc);
    });
    draw(m=>{
      for(let j=0;j<2;j++){
        const h=j?5.4:3.64,d=j?1.58:1.04;
        const p=t=>[-6.94+13.65*t,h-4*t*(1-t)*d,-.06-j*3.71+t*.37];
        cord(m,p(0),p(1),d,.022,tar,19);
        for(let i=0;i<27;i++){
          const [x,y,z]=p((i+.5)/27),k=bulbs[(i+j)%4];
          m.box(x,y-.07,z,.043,.15,.043,steel);
          m.cone(x,y-.229,z,.042,.071,.11,i%7?k:tin,6,i%7?-1:10);
          if(i%7)m.glow(x,y-.165,z,.38,k);
        }
      }
      m.box(-6.9,2.71,-3.76,.075,5.42,.075,steel);
      m.box(6.65,2.71,-3.42,.075,5.42,.075,steel);
      m.label(.68,2.22,-3.934,1.41,.331,'ПРОЕЗД №  —','#d4e5e2','#32566a');
      m.label(.72,.343,-3.351,.366,.133,'XIII','#312e21','#ead7ab');
      for(let j=0;j<3;j++)m.box(4.33+j*.29,.249+j*.422,-2.081,.38,.098,.067,steel,10);
      for(let i=0;i<19;i++){
        const a=i*14.77;
        m.flat(-3.47+1.66*sin(a),.067,-1.18+1.31*cos(i),.064,.178,bulbs[i%4],5);
      }
    },true);
  }
}
