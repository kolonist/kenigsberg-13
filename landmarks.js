// Facades are drawn in local horizontal, vertical and outward coordinates.
var { cathedral, lighthouse, savior, kantIsland } = (() => {
  const { PI, sin, cos } = Math, TAU = 2 * PI;
  const snow = 0xd4dce4, iron = 0x303641, bronze = 0xaa8e61;
  function face(m, x, z, angle) {
    const c = cos(angle), s = sin(angle);
    const p = (u, y, d) => [x + c*u + s*d, y, z - s*u + c*d];
    function panel(u, y, w, h, d, k, t=0, a=1, b=1) {
      const l = u-w/2, r = u+w/2;
      m.quad(p(l,y,d),p(r,y,d),p(r,y+h,d),p(l,y+h,d),k,t,a,b);
    }
    // The top can be a Gothic lancet or a Byzantine semicircle.
    function arch(u, y, w, h, d, k, round=false) {
      const r=w/2, base=y+h-(round?r:w*.78);
      panel(u,y,w,base-y,d,k);
      let a=p(u+r,base,d);
      for (let i=1,n=round?8:4;i<=n;i++) {
        const q=i/n, b=round
          ? p(u+r*cos(q*PI),base+r*sin(q*PI),d)
          : p(u+r*(1-2*q),base+(1-Math.abs(1-2*q)**.67)*w*.78,d);
        m.tri(p(u,base,d),a,b,k);
        a=b;
      }
    }
    function window(u,y,w,h,round=false,frame=0xb69b87) {
      arch(u,y,w,h,.025,frame,round);
      arch(u,y+.11,w*.88,h-.29,.046,0x2a292c,round);
      const height=h-.36-(round?w*.5:w*.78);
      panel(u,y+.17,w*.76,height,.067,0xd7e2ee,17,1,2);
      panel(u,y+.16,.068,height+.36,.076,frame);
      panel(u,y-.066,w+.19,.13,.09,snow);
    }
    return {p,panel,arch,window};
  }
  function cross(m,x,y,z,h,k,both=false) {
    m.box(x,y+h/2,z,h*.058,h,h*.058,k);
    m.box(x,y+h*.63,z,h*.62,h*.055,h*.055,k);
    if(both) {
      m.box(x,y+h*.63,z,h*.055,h*.055,h*.62,k);
      m.box(x,y+h*.84,z,h*.36,h*.043,h*.043,k);
      m.beam([x-h*.23,y+h*.36,z],[x+h*.23,y+h*.22,z],h*.041,k);
    }
  }
  function portal(m,x,z,text) {
    const f=face(m,x,z,0);
    f.arch(0,0,3.35,5.75,.026,0x56493f);
    f.arch(0,0,3.08,5.52,.045,0xb09378);
    f.arch(0,0,2.78,5.24,.061,0x2c2321);
    f.arch(0,0,2.45,4.93,.077,0x815b40);
    f.panel(0,.01,2.39,3.24,.09,0x583f35,8,2,2);
    f.panel(0,.01,.055,3.24,.12,iron);
    m.box(x,3.32,z+.17,2.63,.18,.24,0x382d29,8);
    m.label(x,2.84,z+.135,1.67,.43,text,'#efe6cb','#362c27');
    for (const side of [-1,1]) {
      for (const y of [.29,1.84,2.47]) f.panel(side*.62,y,1.15,.079,.12,iron);
      for (const u of [.25,.97]) f.panel(side*u,.45,.041,1.25,.12,0x886650);
      m.box(x+side*.13,1.14,z+.163,.055,.36,.1,bronze);
      const u=x+side*1.72;
      m.box(u,2.53,z+.14,.12,.12,.36,iron);
      m.box(u,2.25,z+.34,.23,.54,.23,0xffdb9c,-1);
      for(const y of [1.95,2.54])m.box(u,y,z+.34,.32,.067,.32,iron);
      m.cone(u,2.57,z+.34,.23,0,.19,iron,4);
      m.glow(u,2.25,z+.51,1.21,0xff9f40);
    }
    m.flat(x,.018,z+.32,3.31,.76,0xa7a4a0,2);
  }
  function cathedral(m) {
    const brick=0xb06c55, roof=0x48565e, edging=0xe1c4a0;
    // Paired circular arcs are swept over a stepped brick profile. Each rib
    // has a return on its inner side, so the door remains recessed and visible.
    function portalRibs(f,r,w,spring,rise){
      for(const s of [-1,1]){
        function p(i,j,d){
          const a=Math.max(0,j)*Math.acos(.25)/7,u=i/6;
          const x=(r-w*u)*(Math.cos(a)-.25)/.75;
          const y=j<0?.035:spring+(rise-u*w*1.48)*Math.sin(a)/.9682458;
          return f.p(s*x,y,d);
        }
        for(let i=0;i<6;i++)for(let j=-1;j<7;j++){
          const h=.318-i*.044,color=[0x8c4c34,0xc89e76,0x874329,0xa16a49,0x692c1e,0x594236][i];
          m.quad(p(i,j,h),p(i+1,j,h),p(i+1,j+1,h),p(i,j+1,h),color,7,.16,j<0?2:.17);
          m.quad(p(i+1,j,h),p(i+1,j,h-.044),p(i+1,j+1,h-.044),p(i+1,j+1,h),0x462e23,7,.12,.43);
        }
        for(let j=0;j<7;j++)m.quad(p(6,j,.052),p(6,j+1,.052),f.p(0,p(6,j+1,0)[1],.052),f.p(0,p(6,j,0)[1],.052),0x231e21);
      }
      f.panel(0,.026,(r-w)*2,spring,.049,0x231e21);
    }
    // Narrow terracotta jambs, a glazed lancet and a horizontal iron saddle bar
    // share one local facade. Keep the distant model free of rail geometry.
    function lancet(f,u,y,w,h,glazed){
      f.arch(u,y-.116,w+.31,h+.345,.017,0x552f28);
      f.arch(u,y-.041,w+.175,h+.173,.038,0xbf7657);
      f.arch(u,y,w,h,.051,0xdec7a6);
      f.arch(u,y+.08,w-.19,h-.23,.076,0x1d2428);
      const ht=h-w*.8;
      for(const s of [-1,1]){
        const x=u+s*w*.209;
        f.arch(x,y+.136,w*.39,ht+.35,.099,0x42565d);
        f.panel(x,y+.131,w*.391,ht-.24,.107,glazed?0xb5cddb:0x81979c,glazed?24:17,1,glazed?3:1);
        f.panel(x,y+.129,.032,ht-.172,.115,0x292733);
      }
      f.panel(u,y+.024,.081,ht+.43,.119,0xbda381);
      for(let j=1;j<=3;j++)f.panel(u,y+ht*j/4,w-.19,.06,.126,0x433e36);
      f.panel(u,y-.098,w+.31,.154,.151,0x7d695b);
      f.panel(u,y-.018,w+.31,.048,.155,snow);
    }
    m.box(0,5.28,0,45.8,10.56,14.8,brick,7,2.45);
    for(const [y,h,w,k] of [[.45,.9,15.2,0x776a60],[1,.19,15.34,0xbda991],
      [9.97,.23,15.15,0x7d4d40],[10.34,.29,15.42,edging],[10.52,.1,15.65,snow]])
      m.box(0,y,0,45.92,h,w,k,6);
    for(const side of [-1,1]) {
      const f=face(m,0,side*7.4,side===1?0:PI);
      for(let x=-15;x<=21;x+=4) {
        if(side===1&&x===13) continue;
        const y=side===-1&&x>12?4.65:2.08;
        lancet(f,side*x,y,2.48,9.54-y,x>2||x===-11);
        // Tracery at the crown of the window.
        const u=x*side;
        for(const t of [-1,1]) m.beam(f.p(u,7.39,.133),f.p(u+t*.53,8.05,.133),.069,edging);
      }
      for(let x=-17;x<=23;x+=4) {
        const X=x===23?22.52:x;
        m.box(X,4.97,side*7.55,.59,9.94,.53,0x945442,7,2.42);
        m.box(X,2.34,side*7.73,.78,4.68,.54,0x995841,7,2.4);
        m.box(X,4.68,side*7.71,.86,.13,.62,snow);
        m.box(X,4.51,side*7.74,.83,.183,.57,0x7a5344,7);
        m.box(X,.48,side*7.67,.96,.96,.66,0x887567,6);
      }
      // Steep tiled roof with narrow seams, snow along the eaves and ridge.
      const at=(x,t)=>[x,10.58+t*8.15,side*(7.88-7.88*t)];
      const band=(l,r,b,t,k,tex)=>m.quad(at(l,b),at(r,b),at(r,t),at(l,t),k,tex,(r-l)/2.5,4*(t-b));
      band(-22.86,23,0,.13,snow,3);
      band(-22.86,23,.13,.96,roof,10);
      for(let x=-15.3;x<22.6;x+=1.16){
        f.arch(x,9.52,1.08,.94,.181,0x733727,true)
        f.arch(x,9.55,.88,.811,.192,0xd7b88c,true)
        f.arch(x,9.56,.229,.59,.198,0x56372e,true)
      }
      for(let x of [-10.6,1.2,12.7]){
        const v=side*5.48
        m.tri([x-.76,13.07,v],[x+.76,13.07,v],[x,13.95,v],0x37393b)
        for(let k of [-1,1])m.tri([x+k*.89,13.04,v],[x,14.04,v],[x,14.36,side*4.32],0x8e999b)
      }
      band(-22.86,23,.96,1,snow,3);
      for(let x=-16;x<23;x+=1.38) m.beam(at(x,0),at(x,1),.048,0x778389);
      for(let i=0;i<30;i++) {
        const x=-16+1.29*i, t=.16+.045*(1+sin(i*47));
        const a=at(x,.13),b=at(x+.86,.13),c=at(x+.52,t);
        a[1]+=.04;b[1]+=.04;c[1]+=.04;
        m.tri(a,b,c,0xc1c5cb,3);
      }
      // East and west gables rise above the main cornice.
      const g=face(m,side*22.9,0,side*PI/2);
      m.tri(g.p(-7.82,10.51,.01),g.p(7.82,10.51,.01),g.p(0,18.79,.01),brick,7);
      for(let i=-3;i<=3;i++) {
        const h=7.1-Math.abs(i)*1.91;
        if(h>1.3) {
          g.arch(i*1.83,10.75,1.22,h,.04,edging);
          g.arch(i*1.83,10.93,1.02,h-.41,.06,0x694037);
        }
      }
      for(const t of [-1,1]) m.beam(g.p(t*7.77,10.5,.04),g.p(0,18.83,.04),.23,edging);
    }
    const east=face(m,22.9,0,PI/2);
    for (let i=-2;i<=2;i++)lancet(east,i*2.83,1.94,1.97,7.55,true);
    for (let i=-2.5;i<=2.5;i++) {
      m.box(22.84,4.99,i*2.83,.45,9.98,.41,0x965340,7);
      m.box(22.86,5.65,i*2.83,.53,.18,.51,edging);
    }
    cross(m,22.85,18.6,0,1.69,bronze,true);
    // Paired west towers, only the south tower carries a full spire.
    for(const side of [-1,1]) {
      const z=4.92*side,h=side===1?21.01:14.81;
      m.box(-20,h/2,z,6,h,6,0xac644d,7,2.4);
      for (const y of [1.1,9.98,14.16,h-.18])m.box(-20,y,z,6.18,.21,6.18,edging);
      for(const a of [0,PI/2,PI,-PI/2]) {
        const f=face(m,-20+3*sin(a),z+3*cos(a),a);
        for(const u of [-1.76,0,1.76]) {
          if(a===-PI/2 || a===(side===1?0:PI))f.window(u,2.29,1.16,6.89);
          f.arch(u,10.26,1.24,3.55,.015,edging);
          f.arch(u,10.4,.99,3.21,.029,0x553f38);
        }
        if(side===1) {
          const gold=0xe6b660
          const hand=(a,r,d)=>f.p(r*sin(a),17.39+r*cos(a),d)
          for(let i=0;i<60;i++){
            const t=i*PI/30,n=(i+1)*PI/30
            m.tri(f.p(0,17.39,.069),hand(t,2.117,.069),hand(n,2.117,.069),0x212b31)
            for(const r of [1.32,2.07])m.beam(hand(t,r,.108),hand(n,r,.108),.077,gold)
            m.beam(hand(t,i%5?1.87:1.47,.112),hand(t,1.977,.112),i%5?.038:.103,gold)
          }
          for(const [a,r] of [[PI*13/30,1.82],[PI*(1+13/360),1.214]]){
            m.beam(hand(a,-.42,.208),hand(a,r,.208),.109,gold)
            m.tri(hand(a-.103,.76*r,.239),hand(a+.103,.76*r,.239),hand(a,r,.239),gold)
          }
          for(const u of [-2.64,2.64])f.panel(u,14.26,.14,6.43,.04,edging);
        }
      }
      m.box(-20,h,z,6.48,.15,6.48,snow);
      if(side===1) {
        m.cone(-20,h+.07,z,4.07,2.74,1.12,0x3e4748,12,10);
        m.cone(-20,h+1.19,z,2.74,.092,8.12,0x4d5656,12,10);
        m.cone(-20,30.23,z,.19,.16,.29,bronze,8);
        cross(m,-20,30.43,z,1.16,bronze,true);
      } else {
        for(const t of [-1,1]) {
          m.quad([-23.1,h+.09,z+t*3.13],[-16.9,h+.09,z+t*3.13],[-16.9,18.55,z],[-23.1,18.55,z],roof,15,3,2);
          m.tri([-20+3*t,h,z-3.1],[-20+3*t,h,z+3.1],[-20+3*t,18.56,z],brick,7);
        }
      }
    }
    const west=face(m,-23.03,0,-PI/2);
    portalRibs(west,2.058,.861,5.384,3.01);
    west.panel(0,.05,2.32,3.37,.054,0x6b4230,8,2,2);
    west.panel(0,3.46,2.36,.21,.084,0x483524);
    west.panel(0,3.69,2.012,1.376,.058,0x827c73,24);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)west.panel(.624*s,.185+j*1.051,.91,.89,.059,0x4c3025,8);
      for(let j=0;j<4;j++)west.panel(.585*s,.112+j*1.051,1.08,.099,.063,iron);
      west.panel(.095*s,.907,.043,.436,.079,bronze);
    }
    west.panel(0,0,.08,3.41,.073,iron);
    // Small openwork ridge turret visible on the approach from Honey Bridge.
    m.cone(6.6,17.4,0,1.13,.97,2.71,0x525150,8,10);
    for(let i=0;i<8;i++)m.box(6.6+.81*sin(i*PI/4),20.83,.81*cos(i*PI/4),.15,1.5,.15,iron);
    m.cone(6.6,21.5,0,1.17,.73,.68,0x4a5254,8);
    m.cone(6.6,22.18,0,.73,0,2.26,0x505953,8);
    cross(m,6.6,24.26,0,.8,bronze);
    m.box(13,2.99,7.6,3.79,5.98,.8,0xa05d46,7,2.4);
    m.box(13,6.02,7.6,3.93,.16,1.01,snow);
    // The concert entrance is deliberately on the playable south side.
    const f=face(m,13,8,0);
    portalRibs(f,1.741,.746,2.96,2.393);
    f.arch(0,2.658,1.795,1.359,.073,0x83624c);
    f.arch(0,2.691,1.636,1.243,.084,0x302a2a);
    f.panel(0,2.61,1.818,.46,.091,0xd18d71,24);
    f.panel(0,3.126,.077,.714,.114,bronze);
    f.panel(0,3.446,.462,.056,.113,bronze);
    f.panel(0,2.464,2.053,.14,.103,bronze);
    for(const s of [-1,1]){
      const x=13+s*1.813;
      m.box(x,2.369,8.271,.124,.088,.546,iron);
      m.box(x,2.37,8.382,.331,.567,.334,0xffd69d,-1);
      for(const y of [2.043,2.716])m.box(x,y,8.382,.404,.12,.424,iron,10);
      for(const a of [-1,1])m.box(x+a*.167,2.372,8.552,.037,.572,.043,iron);
      m.cone(x,2.771,8.382,.295,.052,.273,iron,4,10);
      m.glow(x,2.37,8.573,.881,0xffc48a);
      f.panel(s*.489,.04,.961,2.445,.121,0x774632,8,1,1);
      for(let i=0;i<3;i++){
        f.panel(s*.485,.161+.756*i,.799,.647,.131,0x42241e);
        f.panel(s*.485,.219+.756*i,.681,.527,.145,0x6b3f2a,8);
      }
      m.box(13+s*.123,1.128,8.199,.045,.434,.066,bronze);
    }
    m.label(13,2.828,8.119,1.761,.368,'СОБОР','#eee0bf','#382d24');
    m.flat(13,.061,8.691,3.55,1.371,0x715f54,21);
  }
  function kantIsland({job,wall,light,paths}) {
    // The tight portico follows the north wall. Its projecting plinth stops
    // just short of the linen-knot cache at (-28.78,-30.51).
    const stone=0xb88170,slab=0x9c7465,ivory=0xdbc0a3;
    wall(-28.45,-29.055,10.43,1.96,4.52);
    wall(-33,-12.21,3.98,.439,5.65);
    wall(-69.13,-20.4,.405,4.26,8.52);
    light(-28.6,2.77,-29.82,5.49,0xffcf99);
    job(-28.45,-29.14,m=>{
      m.box(0,.141,.032,10.45,.31,1.993,0x765d52,21);
      m.box(0,.352,.074,10.11,.141,1.782,stone,21);
      m.box(0,2.231,.916,10.071,3.921,.435,slab,21);
      m.box(0,2.162,.689,5.12,3.776,.121,0xcc9f84,6,6);
      m.label(0,2.657,.608,2.92,.441,'IMMANUEL KANT','#332521','#bf9176',PI);
      m.label(0,2.191,.608,1.751,.305,'1724 – 1804','#392a20','#bf9176',PI);
      m.box(0,.612,.153,2.98,.394,.852,0x806152,21);
      m.box(0,.929,.114,2.87,.451,.728,0xa17460,21);
      m.box(0,1.188,.114,3.025,.138,.811,0xd3987e,21);
      for(const [y,w,h,d,col] of [[3.848,10.193,.17,2.384,0x74504a],[4.092,10.313,.341,2.441,stone],
        [4.303,10.451,.131,2.489,slab],[4.411,10.514,.116,2.53,snow]])m.box(0,y,-.021,w,h,d,col,col===snow?3:21);
      for(const x of [-4.791,-3.381,-1.903,1.903,3.381,4.791]){
        m.box(x,.533,-.571,.526,.296,.522,slab,21);
        m.cone(x,.671,-.571,.238,.221,3.057,stone,10,21);
        m.cone(x,3.675,-.571,.25,.289,.115,slab,10,21);
      }
      for(let s of [-1,1])m.box(s*4.829,2.1,.514,.345,3.39,.449,stone,21);
      m.shadow(0,.056,-.23,13.07,4.27);
    });
    job(-28.45,-29.14,m=>{
      const f=face(m,0,-.897,PI);
      for(let y of [.413,.535,1.466,1.514])f.panel(0,y,10.02,.043,.01,iron);
      for(let i=0;i<58;i++){
        const x=-4.922+i*.173;
        f.panel(x,.402,.026,1.126,.019,iron);
        m.tri(f.p(x-.047,1.569,.019),f.p(x+.047,1.569,.019),f.p(x,1.719,.019),bronze);
        f.panel(x,1.525,.039,.096,.018,iron);
      }
      for(let j=0;j<7;j++){
        const x=-.99+j*.313;
        m.cone(x,.423,-.313,.042,.044,.154,j%2?0xa33029:ivory,6,10);
        m.tri([x-.021,.577,-.315],[x+.021,.577,-.315],[x+.019,.666,-.317],0xffcd66,-1);
        m.glow(x,.605,-.353,.197,0xff8042);
      }
    },true);
    // Narrow, cleared bands of setts follow the turns in the real paths.
    // A low drift meets the kerb on the outside, without a collision lip.
    function promenade(x,z,u,v,width){
      paths.push([x,z,u,v,"",6,width]);
      const length=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);
      job((x+u)/2,(z+v)/2,m=>{
        const n=Math.ceil(length/.98),l=length/n;
        m.flat(0,.028,0,length+.37,width,0xaba194,2,2.38);
        for(const s of [-1,1]){
          const h=width*.5*s;
          m.flat(0,.033,h,length,.37,0x675e55,21,1.31);
          for(let i=0;i<n;i++){
            let k=-length*.5+l*i,H=.052+.124*(1+sin(13*k+z*s))*.5;
            const r=.372+.27*sin(i*7+s),R=.372+.27*sin((i+1)*7+s);
            m.flat(k+.5*l,.05,h,l-.026,.171,0x999389,21,1.54);
            if(H>.125)continue;
            m.quad([k,.039,h],[k+l,.039,h],[k+l,H,h+s*R],[k,H,h+s*r],0xc4c6c5,3);
            m.quad([k,H,h+s*r],[k+l,H,h+s*R],[k+l,-.01,h+2.6*s*R],[k,-.01,h+2.6*s*r],snow,3);
          }
        }
      },false,a);
    }
    promenade(-.82,10.91,-32.61,9.76,4.78);
    promenade(-32.61,9.76,-50,3.41,4.78);
    promenade(-50,3.41,-75.59,-4.23,4.78);
    promenade(-33,-11.08,-33,7.53,3.02);
    promenade(-17.53,8.01,-18.13,-26.7,2.44);
    promenade(-70.25,-20.4,-78.49,-20.4,2.72);
    for(let s of [-1,1])wall(-33+s*2.288,-11.589,.75,.622,.92);
    job(-33,-10.65,m=>{
      m.flat(0,.048,.215,5.75,2.46,0x877b72,21);
      for(let j=0;j<3;j++)m.flat(0,.056+j*.003,.22+j*.371,3.45,.335,0xb0a595,21,.93);
      // Worn ground lights identify the entrance through the snow.
      for(let s of [-1,1]){
        m.box(s*2.288,.386,-.939,.669,.772,.568,0x9b624c,7,1.53);
        m.box(s*2.288,.133,-.939,.739,.23,.601,0x7d6a5a,21);
        m.box(s*2.288,.811,-.939,.762,.113,.624,0x534538,21);
        m.box(s*2.288,.89,-.935,.298,.065,.114,0xffd69a,-1);
        m.glow(s*2.288,.93,-.886,.42,0xffc270);
      }
    });
    // At the split, both lettering and arrowheads face Honey Bridge.
    wall(-14.21,7.292,.229,.229,3.246);
    job(-14.21,7.292,m=>{
      m.cone(0,.01,0,.168,.117,.473,iron,7,10);
      m.cone(0,.46,0,.074,.058,2.788,iron,7,10);
      m.cone(0,3.231,0,.127,.013,.235,bronze,7,10);
      for(const [x,y,w,text] of [[.756,2.953,2.384,'МОГИЛА КАНТА'],[-.649,2.429,2.921,'ПАРК СКУЛЬПТУР']]){
        const s=Math.sign(x),u=x+s*w*.5;
        m.box(x,y,.069,w,.406,.099,0x383730,10);
        m.label(x,y,.122,w-.074,.374,text,'#f0d6a1','#332d29',0,'park');
        m.tri([u,y+.201,.099],[u+.266*s,y,.099],[u,y-.201,.099],0x383730);
        m.tri([u,y+.117,.106],[u+.171*s,y,.106],[u,y-.117,.106],bronze);
      }
    },true,PI*.447);
    // Tomb slabs on the exterior brick walls: crests and cut lines, no
    // invented transcription of the original medieval epitaphs.
    for(const [x,z,n] of [[-60.94,-12.935,2],[-53.02,-12.935,1],[-45,-12.935,2],
      [-37.01,-12.935,1],[-28.97,-12.935,1],[-49.05,-27.88,2],[-41.06,-27.88,1]]){
      const a=z<-15?PI:0;
      job(x,z,m=>{
        const f=face(m,0,0,0);
        for(let i=0;i<n;i++){
          const X=i*1.126-(n-1)*.558;
          m.box(X,1.166,.218,.973,1.449,.145,0x716359,21);
          f.panel(X,.504,.863,1.33,.298,0xb29478,6);
          f.panel(X,.571,.748,1.214,.302,0x786654,6);
          f.panel(X,.618,.663,1.124,.306,0xc5a384,6);
          for(let j=0;j<9;j++)f.panel(X,.721+j*.057,.365+.187*Math.abs(cos(j*4)),.022,.31,0x654636);
          for(const s of [-1,1]){
            const u=X+.138*s;
            m.tri(f.p(u-.112,1.647,.311),f.p(u+.109,1.647,.311),f.p(u,1.347,.311),0x6f5842);
            f.panel(u,1.484,.034,.203,.313,ivory);
            f.panel(u,1.57,.156,.036,.313,ivory);
          }
        }
      },true,a);
    }
    // The duke faces the colonnade. Keep the whole silhouette at street distance.
    wall(-15.27,-31.49,1.94,1.79,4.27);
    light(-16.53,3.98,-31.15,3.24,0xffddb5);
    job(-15.27,-31.49,duke,false,-1.14);
    job(-15.27,-31.49,dukeDetail,true,-1.14);
  }
  function lighthouse(m) {
    const white=0xe7e3db, trim=0x454240, n=20;
    const drum=(base,r,R,h,k,t=0)=>m.cone(0,base,0,r,R,h,k,n,t);
    drum(0,4,4,.83,0x7e746b,7);
    // Red masonry below the white tapered shaft, with a notched parapet.
    drum(.83,3.93,3.93,4.161,0xaa5944,7);
    drum(4.991,3.93,3.93,1.319,white,6);
    drum(4.87,4,4,.147,0x743c31,7);
    for(let i=0;i<n;i++){
      const pt=(j,y,r)=>[r*sin(j*TAU/n),y,r*cos(j*TAU/n)];
      for(const [y,h,r,c] of [[4.943,.393,3.991,0xae5e47],[5.336,.068,4.029,snow]]){
        const a=i-.247,b=i+.247;
        m.quad(pt(a,y,r),pt(b,y,r),pt(b,y+h,r),pt(a,y+h,r),c);
        m.quad(pt(a,y+h,r),pt(b,y+h,r),pt(b,y+h,3.84),pt(a,y+h,3.84),c);
        for(const j of [a,b])m.quad(pt(j,y,r),pt(j,y,3.84),pt(j,y+h,3.84),pt(j,y+h,r),c);
      }
    }
    drum(6.31,3.93,3.31,7.43,white,6);
    for(const [y,r] of [[.79,4],[5.98,4],[6.36,3.99],[10.35,3.69],[13.62,3.6]]) {
      drum(y,r,r,.16,trim);
      drum(y+.16,r+.01,r+.01,.06,snow);
    }
    // Glazing rises with the internal spiral stair.
    for(let i=0;i<n;i++) {
      const a=(i+.5)*TAU/n;
      if(i%2===0) {
        if(i>1 && i<18) face(m,3.9*sin(a),3.9*cos(a),a).window(0,2.818,1.294,1.771,true,0xdac6a0);
        const y=7.19+(i*.47)%4.4;
        const r=3.93-(y-6.31)*.083;
        const f=face(m,r*sin(a),r*cos(a),a);
        f.panel(0,y,.94,1.66,0,iron);
        f.panel(0,y+.09,.76,1.48,.02,0xc9d2dc,16);
        f.panel(0,y-.07,1.02,.12,.07,snow);
      }
      const p=(j,y,r)=>[r*sin(j*TAU/n),y,r*cos(j*TAU/n)];
      m.beam(p(i,13.12,3.32),p(i,14.03,4.15),.13,iron);
      m.beam(p(i,14.28,4.09),p(i,15.41,4.09),.074,iron);
      for (const y of [14.61,14.95,15.41])m.beam(p(i,y,4.09),p(i+1,y,4.09),.065,iron);
      m.quad(p(i,14.52,2.6),p(i+1,14.52,2.6),p(i+1,16.58,2.6),p(i,16.58,2.6),
        i%9===0?0xffdda2:0xbacaca, i%9===0?-1:12);
      m.beam(p(i,14.41,2.61),p(i,16.66,2.61),.129,iron);
      if(i%9===0)m.glow(...p(i+.5,15.62,2.7),2.3,0xffb05a);
    }
    drum(14,3.64,4.23,.23,iron);
    drum(14.23,4.23,4.23,.11,snow);
    drum(14.34,2.8,2.8,.23,iron);
    drum(16.52,2.91,2.99,.23,iron);
    drum(16.75,2.99,2.36,.61,0x363b3e,10);
    drum(17.36,2.36,1.37,.54,0x484c4e,10);
    drum(17.9,1.37,.27,.25,0x899091);
    drum(18.15,.27,.27,.49,iron);
    m.box(0,18.9,0,.085,.85,.085,iron);
    m.beam([-.56,19.1,0],[.53,19.1,0],.053,bronze);
    m.tri([.22,19.24,0],[.22,18.96,0],[.66,19.1,0],bronze);
    m.box(0,2.93,3.5,3.72,5.86,1,white,6);
    m.box(0,5.89,3.53,3.92,.17,1.22,trim);
    m.box(0,6,3.53,3.96,.07,1.23,snow);
    portal(m,0,4,'МАЯК');
  }
  function saviorPorch(m,g){
    const white=0xefe9dc,limestone=0xcabda6,granite=0x867b72,copper=0x5c7067;
    const gold=0xc99b4e,oak=0x69402b,H=3.12;
    // The high central portal has a real soffit between the recessed
    // tympanum and the five concentric limestone archivolts.
    g.arch(0,H,9.23,9.632,.14,0x897d6b,true);
    g.arch(0,H,8.936,9.436,.16,white,true);
    for(let i=-3;i<=3;i++){
      const x=i*.949,h=Math.sqrt(12.96-x*x)+2.521;
      g.arch(x,13.139,.866,h,.179,0x927c56,true);
      g.panel(x,13.291,.681,h-.428,.19,0x57717a,27);
      for(let j=1;j<=4;j++)g.panel(x,13.291+j*(h-.428)/5,.684,.058,.202,bronze);
    }
    const p=(j,r,d)=>g.p(r*cos(j*PI/28),7.697+r*sin(j*PI/28),d);
    g.arch(0,H,6.52,7.828,.246,0x4c4940,true);
    for(const [j,r,d,k] of [[0,3.187,.289,limestone],[1,3.361,.411,white],[2,3.535,.539,limestone],[3,3.709,.64,white],[4,3.883,.794,white]]){
      for(const s of [-1,1]){
        m.box(s*(r+.09),5.381,13.741+d*.5,.183,4.657,d,k,6);
        m.box(s*(r+.09),7.635,13.757+d*.5,.219,.225,d+.128,limestone);
      }
      for(let i=0;i<28;i++){
        m.quad(p(i,r,d),p(i+1,r,d),p(i+1,r+.176,d),p(i,r+.176,d),k,6);
        m.quad(p(i,r,d-.164),p(i+1,r,d-.164),p(i+1,r,d),p(i,r,d),j%2?limestone:white);
      }
    }
    g.arch(0,H,5.896,7.451,.282,0x996c39,true);
    g.arch(0,H,5.547,7.249,.309,0x604633,true);
    for(let j=-2;j<2;j++){
      const x=(j+.5)*1.246;
      g.panel(x,H,1.213,4.419,.352,oak,8,2,4);
      for(let i=0;i<4;i++){
        g.panel(x,H+.123+1.062*i,1.069,.941,.383,bronze);
        g.panel(x,H+.177+1.062*i,.979,.825,.403,0x42281f,8);
        g.panel(x,H+.246+1.062*i,.848,.691,.416,oak,8);
        const y=H+.583+i*1.062;
        for(let l=0;l<8;l++){
          const star=(v,r)=>g.p(x+r*cos(v*PI/4),y+r*sin(v*PI/4),.435);
          m.tri(star(l-.5,.067),star(l,l%2?.115:.157),star(l+.5,.067),gold);
        }
        g.panel(x,y-.05,.093,.1,.436,bronze);
      }
    }
    for(const s of [-1,1]){
      g.panel(s*2.512,H,.088,4.473,.461,gold);
      for(const y of [H+.351,H+3.983]){
        g.panel(s*2.101,y,.874,.078,.464,bronze);
        m.tri(g.p(s*1.812,y-.061,.475),g.p(s*1.812,y+.141,.475),g.p(s*1.498,y+.036,.475),gold);
      }
      m.box(s*.131,4.779,14.24,.081,1.077,.158,gold);
      for(let j=0;j<10;j++)g.panel(s*2.561,H+.214+j*.422,.099,.085,.445,gold);
    }
    g.panel(0,H,.073,4.477,.462,gold);
    g.panel(0,7.61,5.742,.135,.473,gold);
    // Gold ground, cruciform halo, hair, robe and face in the roundel.
    function oval(y,r,h,d,k){
      const pt=i=>g.p(r*cos(i*TAU/32),y+h*sin(i*TAU/32),d);
      for(let i=0;i<32;i++)m.tri(g.p(0,y,d),pt(i),pt(i+1),k);
    }
    oval(9.063,1.346,1.346,.451,white);
    oval(9.063,1.209,1.209,.481,0xa36a33);
    oval(9.063,1.162,1.162,.491,0xdaa443);
    g.panel(0,8.051,.367,2.127,.502,0xffdb79);
    g.panel(0,9.073,2.234,.29,.505,0xffdb79);
    oval(8.421,.826,.44,.51,0x594044);
    oval(9.009,.631,.88,.532,0x4a2f21);
    oval(9.127,.418,.594,.543,0xcb8859);
    for(const s of [-1,1]){
      const line=(u,y,v,h,r,k)=>m.beam(g.p(s*u,y,.564),g.p(s*v,h,.565),r,k);
      line(.073,9.204,.234,9.252,.049,0x57321c);
      line(.231,9.252,.334,9.201,.043,0x653a22);
      line(.094,9.137,.278,9.149,.045,0x3c291f);
      line(.095,9.118,.268,9.119,.024,0xf6d598);
      g.panel(s*.181,9.112,.045,.052,.597,0x362116);
      line(.08,8.805,.257,8.728,.051,0x70412a);
      line(.285,8.665,.127,8.477,.084,0x61341e);
      line(.026,9.668,.441,9.393,.078,0x58341e);
      line(.058,9.209,.067,8.946,.041,0xe0ae74);
      for(let j=0;j<3;j++)line(.382+j*.082,8.62,.65+j*.066,8.314,.049,j%2?bronze:0x32465b);
      for(let j=0;j<8;j++){
        const a=(j+.5)*PI/8;
        line(1.02*sin(a),9.063+1.02*cos(a),1.146*sin(a),9.063+1.146*cos(a),.037,gold);
      }
    }
    g.panel(0,8.769,.177,.045,.555,0x814331);
    g.panel(0,8.94,.079,.236,.556,0xa36039);
    // Two ten-step flights with a broad intermediate landing.
    m.tread(0,1.439,15.284,23.57,3.362,3.218,granite,21);
    m.tread(0,.718,20.636,23.57,1.684,1.091,granite,21);
    for(let j=0;j<20;j++){
      const z=17.053+j*.32+(j>=10?1.091:0),y=H-.156*(j+1);
      m.tread(0,y/2-.06,z,23.57,y+.12,.32,granite,21);
      m.flat(0,y+.004,z+.137,23.56,.04,0xc0ad98);
    }
    for(const s of [-1,1]){
      for(const x of [s*4.48,s*9.684]){
        for(const y of [.51,.917])for(const [v,h,V,K] of [[14.8,H,16.893,H],[16.893,H,20.093,H/2],[20.093,H/2,21.184,H/2],[21.184,H/2,24.384,0]])
          m.beam([x,y+h,v],[x,y+K,V],.054,0xa9aea9);
        for(let j=0;j<=9;j++){
          const z=16.893+j*.8+(j>=5?.291:0),y=H-.39*(j>4?j-1:j);
          m.box(x,y+.433,z,.055,1.028,.055,0x999e9c);
        }
        m.guard(x,19.563,.072,9.652,4.1);
      }
      for(let i=0;i<20;i++){
        const z=17.053+i*.32+(i>=10?1.091:0),h=H-i*.156+.559;
        m.box(s*11.822,h/2,z,.692,h,.332,0x72685b,21);
        m.flat(s*11.822,h+.004,z,.703,.332,snow,3);
      }
      m.box(s*11.822,1.149,20.639,.697,2.298,1.122,granite,21);
      for(const [z,y] of [[16.1,H],[20.656,H/2],[24.492,0]]){
        const x=s*11.82;
        m.box(x,y/2+.563,z,.984,y+1.126,.942,granite,21);
        m.box(x,y+1.123,z,1.13,.207,1.116,limestone);
        m.cone(x,y+1.215,z,.224,.165,.594,copper,8);
        m.cone(x,y+1.81,z,.278,.306,.462,0xffe6ae,8,-1);
        m.cone(x,y+2.268,z,.391,.047,.342,copper,8);
        m.glow(x,y+2.061,z,.628,0xffd18c);
        m.guard(x,z,1.136,1.123,y+2.5);
      }
      m.guard(s*11.822,19.605,.692,10.119,3.97);
      for(let j=0;j<4;j++){
        const x=s*(12.981+j*.93),z=18.294+j*.773;
        m.cone(x,-.063,z,.69,.553,.761,granite,8,21);
        m.cone(x,.678,z,.712,.079,2.677-j*.324,0x264637,9);
        m.guard(x,z,1.076,1.076,2.31);
      }
    }
  }
  function savior(m) {
    const wall=0xeee9db, stone=0xb8ac94, gold=0xf6c059, patina=0x536d61;
    // A cross-shaped nave with vaulted portals on all four sides.
    m.box(0,8.49,0,23,16.98,23,wall,6,4);
    m.box(0,1.13,0,23.53,2.26,23.53,stone,2,5);
    m.box(0,16.94,0,23.65,.53,23.65,patina);
    m.box(0,17.26,0,23.76,.17,23.76,snow);
    for(let side=0;side<4;side++) {
      const a=side*PI/2, s=sin(a), c=cos(a);
      const f=face(m,11.5*s,11.5*c,a);
      const block=(u,y,depth,w,h,d,k,t=0)=>m.box(...f.p(u,y,depth),side%2?d:w,h,side%2?w:d,k,t,3);
      for(const i of [-1,1]) {
        f.arch(i*8.16,2.42,5.42,13.89,.027,0xbfae8c,true);
        f.arch(i*8.16,2.61,5,13.42,.046,wall,true);
        for(let j=-1;j<2;j++) {
          const u=i*8.16+1.32*j;
          f.panel(u,4.48,1.05,9-Math.abs(j)*.85,.075,0x917d59);
          f.panel(u,4.67,.81,8.6-Math.abs(j)*.85,.093,0xd9e4f2,16,1,4);
        }
        block(i*11.06,8.87,.11,.73,16.32,.68,wall,6);
      }
      block(0,8.65,1.02,10.82,17.3,2.36,wall,6);
      const g=face(m,13.7*s,13.7*c,a);
      g.arch(0,0,10.79,22.6,.02,patina,true);
      g.arch(0,0,10.37,22.31,.04,wall,true);
      g.arch(0,0,9.52,21.84,.06,stone,true);
      g.arch(0,0,9.06,21.56,.08,wall,true);
      // Barrel roof, with copper ribs and a light edging.
      for(let i=0;i<12;i++) {
        const p=(j,d)=>g.p(5.41*cos(j*PI/12),17.2+5.41*sin(j*PI/12),d);
        m.quad(p(i,-8),p(i+1,-8),p(i+1,.05),p(i,.05),patina,10,1,3);
        m.beam(p(i,.05),p(i+1,.05),.19,snow);
      }
      if(!side){saviorPorch(m,g);continue;}
      for(let i=-2;i<=2;i++) {
        const h=10-.52*i*i;
        g.arch(i*1.41,9.22,1.2,h,.11,0x806d52,true);
        g.panel(i*1.41,9.36,.92,h-.72,.13,0xd9dde6,17,1,4);
      }
      for(let i=-1;i<=1;i++) {
        const u=i*2.76;
        g.arch(u,1.02,2.68,6.86,.13,stone,true);
        g.arch(u,1.02,2.36,6.63,.15,0x685948,true);
        g.panel(u,1.02,2.03,4.54,.18,0x704b36,8,2,2);
        g.panel(u,1.02,.07,4.54,.21,gold);
        for(const t of [-1,1])g.panel(u+t*.62,2.39,.075,2.49,.21,bronze);
      }
      for(let j=0;j<5;j++)block(0,.11+j*.22,2.52-j*.065,10.89-j*.24,.215,.96-.11*j,stone,2);
      block(0,8.56,2.43,10.86,.39,.69,patina);
      block(0,8.83,2.47,10.94,.16,.77,snow);
    }
    function cupola(x,z,y,r,h,central) {
      const n=central?24:16;
      m.cone(x,y-.05,z,r*1.11,r*1.11,.53,patina,n,6);
      m.cone(x,y+.48,z,r,r,h-.48,wall,n,6);
      for(let i=0;i<n;i+=2) {
        const a=(i+.5)*TAU/n, f=face(m,x+r*sin(a),z+r*cos(a),a);
        const w=r*3.96/n;
        f.arch(0,y+1,w,h-1.49,.01,bronze,true);
        f.panel(0,y+1.14,w*.7,h-1.64-w*.5,.04,0xc4d8e6,16,1,2);
      }
      m.cone(x,y+h,z,r*1.06,r*1.06,.38,stone,n);
      const rings=[[.95,0],[1.08,.32],[1.03,.62],[.86,.86],[.48,1.12],[.14,1.31],[.045,1.48]];
      for(let i=1;i<rings.length;i++) {
        const [R,Y]=rings[i-1],[r2,y2]=rings[i];
        m.cone(x,y+h+.38+r*Y,z,R*r,r2*r,(y2-Y)*r,i<2?0xc38d3a:gold,n,0);
      }
      cross(m,x,y+h+.38+r*1.46,z,central?3.9:2.57,gold,true);
    }
    cupola(0,0,17.38,6.39,10,true);
    for(const x of [-8.04,8.04])for(const z of [-8.04,8.04])cupola(x,z,17.38,3.01,6.26,false);
  }
  return { cathedral, lighthouse, savior, kantIsland };
})();

// Survey markers 4372073997 and 4372055904. Local +Z points towards
// the river side of each sculpture. Keep camera, strokes and walls aligned.
function islandFrame(x,z,a){
 const c=cos(a),s=sin(a)
 return {x,z,a,point:(u,h,v)=>[x+c*u+s*v,h,z-s*u+c*v],
   local:(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]}
}
const creation=islandFrame(-8.17,23.99,.972),rupp=islandFrame(-20,-1.87,.54)
const parade=islandFrame(-97.79,-12.33,-.205)
function islandGarden(x,z){
 if(x>1||x< -176||z>40||z< -37)return false
 if(hypot(x-creation.x,z-creation.z)<4.9||hypot(x-rupp.x,z-rupp.z)<2.79)return true
 if(x< -68&&x> -79.3&&z< -9&&z> -31)return true
 const [u,v]=parade.local(x,z)
 return u<1&&u> -78&&abs(v)<5.5||x< -29&&x> -169&&z>30+.024*(x+35)
}
function islandWalk({job,lineWall,wall,spots,light,tree},nearby){
 for(const [frame,model,detail,id] of [[creation,creationStone,creationFaces,'creation'],[rupp,ruppStone,ruppDetail,'rupp']]){
   const {x,z,a}=frame
   job(x,z,model,false,a);job(x,z,detail,true,a)
   spots.push({x,z,kind:'inspect',id})
 }
 wall(rupp.x,rupp.z,1.063,.81,2.261)
 light(...rupp.point(.04,1.31,1.21),2.3,0xffdda7)
 for(let s of [-1,1]){
   const x=s*1.418
   const [u,,v]=creation.point(x,0,-.335),[U,,V]=creation.point(x,0,.335)
   lineWall(u,v,U,V,.996,3.319)
   light(...creation.point(x,.661,s*1.1),3.3,0xf5c49e)
 }
 job(creation.x,creation.z,m=>{
   m.flat(0,.044,0,5.28,5.15,0x958e83,2,1.481)
   m.flat(0,.058,0,2.41,5.09,0xd4d8da,3,1.762)
   for(let s of [-1,1]){
     m.cone(s*1.418,.043,s*.774,.134,.119,.052,0x3e3732,16)
     m.cone(s*1.418,.095,s*.774,.091,.091,.015,0xffdc99,14,-1)
   }
 },false,creation.a)
 job(rupp.x,rupp.z,m=>{
   const r=rng(6184)
   m.box(0,.164,-1.47,3.434,.291,.289,0x887969,21)
   for(let j=0;j<20;j++){
     const x=(j-9.5)*.167
     m.cone(x,.27,-1.476,.24,.21,.227+.109*r(),tint(0x656135,.76+.44*r()),8,8)
     for(let i=0;i<8;i++)m.beam([x,.379,-1.38],[x+r()*.217-.119,.629+.11*r(),-1.42+.2*r()],.014,0x644428)
   }
 },false,rupp.a)
 // Reddish flags in a pale grid at the west doors, then a long axial
 // walk with nine square, flush lawn panels in groups of three.
 job(-74.02,-20.4,m=>{
   m.flat(0,.055,0,9.28,21.32,0xc0ad8e,2)
   for(let i=-3;i<=3;i++)for(let j=-7;j<=7;j++)
     m.flat(i*1.32,.06,j*1.42,1.237,1.34,tint(0xa56756,.81+.159*cos(i+9*j)),2,1.42)
 })
 for(let j=0;j<9;j++){
   const [x,,z]=parade.point(-4-j*8.15,0,0)
   job(x,z,m=>{
     m.flat(0,.048,0,8.15,9.51,0xbeb9aa,2)
     for(let i=0;i<7;i++)for(let k=-3;k<=3;k++)
       m.flat((i-3)*8.15/7,.054,k*1.35,1.075,1.266,tint(0x777570,.88+.124*sin(i+6*k)),2,1.28)
     const u=(j%3-1)*1.62
     m.flat(u,.059,0,4.47,4.47,0x504b40,21)
     m.flat(u,.062,0,4.22,4.22,0x8a9270,8)
     for(let s of [-1,1])m.flat(u,.066,s*1.865,4.22,.46,0xd0d5d4,3)
   },false,parade.a)
 }
 // Southern embankment, two rows of lindens and paired pale lamp arms.
 for(let i=0;i<25;i++){
   const x=-33.3-i*5.49,z=38.33+.023*(x+36)
   job(x,z-1.82,m=>{
     m.flat(0,.037,0,5.49,3.26,0xb3ada4,2,2.79)
     for(let j=-2;j<=2;j++)m.flat(j*1.098,.041,0,.024,3.241,0x666667)
   },false,-.023)
   if(i%3===1){
     const Z=z-3.57
     wall(x,Z,.137,.137,4.617)
     job(x,Z,m=>{
       const col=0xb9c2c1
       m.cone(0,.014,0,.126,.061,4.331,col,10,10)
       for(let s of [-1,1]){
         m.beam([0,4.052,0],[s*.919,4.72,0],.062,col)
         m.beam([s*.919,4.72,0],[s*1.479,4.723,0],.074,col)
         m.cushion(s*1.572,4.681,0,.568,.143,.236,col,.064)
         m.flat(s*1.572,4.606,0,.48,.194,0xffefcb,-1)
         m.glow(s*1.572,4.56,0,.681,0xffe6bc)
       }
     })
     light(x,4.317,Z,6.18,0xffe3be)
   }
   for(const v of [4.97,9.64]){
     if(nearby(x,z-v).some(([u,b,w,d])=>abs(u-x)<w/2+.63&&abs(b-z+v)<d/2+.63))continue
     tree(x,z-v,1.21+.176*sin(i*3+v))
   }
 }
}

// This is the only person who looks back at Ilya.
function winterWave(m,t){
 const ivory=0xefe3c9,red=0xc51b23,wine=0x8e111d,coat=0xbd8038,
       skin=0xe6b18b,coffee=0x512d25,boots=0x473431
 const ease=x=>(x=clamp(x),x*x*(3-2*x))
 const raise=ease((t-11.94)/.86)*(1-ease((t-14.69)/.73))
 const wave=sin((t-12.72)*7.29)*raise,sway=.02*sin(t*3)-.013*raise
 const P=(x,y,z)=>[x+sway*y,y,z]
 function hoop(o,w,d,n=12){
  return Array.from({length:n},(_,i)=>[o[0]+w*sin(i*2*PI/n),o[1],o[2]+d*cos(i*2*PI/n)])
 }
 function seam(a,b,c,tex=0){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   m.quad(a[i],a[j],b[j],b[i],c,tex)
  }
 }
 function oval(o,w,h,d,c,n=10){
  let prev
  for(let i=-3;i<=3;i++){
   const a=i*PI/6
   const next=hoop([o[0],o[1]+h*sin(a),o[2]],w*cos(a),d*cos(a),n)
   if(prev)seam(prev,next,c)
   prev=next
  }
 }
 function tube(a,b,r,s,c){
  const u=Math.atan2(b[1]-a[1],b[0]-a[0])
  const ring=(o,r)=>Array.from({length:9},(_,i)=>{
   const v=i*2*PI/9,k=cos(v)*r
   return [o[0]-sin(u)*k,o[1]+cos(u)*k,o[2]+r*sin(v)]
  })
  seam(ring(a,r),ring(b,s),c)
 }
 m.shadow(0,.022,0,.962,.568)
 for(const s of [-1,1]){
  const x=s*.089
  oval([x,.061,.022],.074,.06,.139,boots)
  seam(hoop([x,.051,0],.067,.096),hoop([x,.271,0],.071,.078),boots)
  seam(hoop([x,.241,0],.063,.068),hoop(P(x*.9,.568,0),.079,.077),0x364556,5)
  seam(hoop([x,.238,0],.078,.087),hoop([x,.275,0],.078,.087),ivory,5)
  const lift=s<0?raise:0,o=P(s*.172,.865,0)
  const a=-1.291+1.026*lift,e=P(s*(.172+.236*cos(a)),.865+.236*sin(a),.038)
  const b=-1.507+lift*(2.834+.51*wave)
  const pt=(d,z)=>[e[0]+s*d*cos(b),e[1]+d*sin(b),e[2]+z]
  const w=pt(.232,.055)
  tube(o,e,.08,.066,coat);oval(e,.066,.066,.067,coat)
  oval(o,.081,.078,.081,coat);tube(e,w,.066,.054,coat)
  tube(pt(.201,.05),w,.058,.06,0x683c27)
  tube(w,pt(.291,.059),.044,.053,wine)
  oval(pt(.298,.059),.053,.066,.047,red)
  oval(pt(.275,.091),.03,.038,.029,wine)
 }
 const hem=hoop(P(0,.436,0),.218,.164),waist=hoop(P(0,.676,0),.168,.14)
 const shoulder=hoop(P(0,.873,0),.208,.133)
 seam(hem,waist,0xa96a2d,5);seam(waist,shoulder,coat,5)
 seam(shoulder,hoop(P(0,.97,0),.118,.113),coat,5)
 for(let j=0;j<4;j++)oval(P(-.018,.507+j*.103,.158),.014,.016,.009,boots,7)
 // Fringe, two braids and wool cap.
 const nod=.012*sin(3.88*t)
 oval(P(0,1.079+nod,-.022),.154,.167,.139,coffee,14)
 oval(P(0,1.069+nod,.023),.135,.145,.126,skin,16)
 for(const s of [-1,1]){
  const x=s*.053
  const blink=1-.92*Math.exp(-((t-13.067)**2)*238)
  oval(P(x,1.079+nod,.141),.016,.009*blink,.007,0xf5dbc3)
  oval(P(x-.003,1.079+nod,.146),.01,.011*blink,.005,0x302529)
  m.beam(P(x-s*.015,1.106+nod,.143),P(x+s*.022,1.101+nod,.132),.006,coffee)
  for(let i=0;i<4;i++){
    const u=s*(.038+i*.022),y=1.153+nod,z=.147-.552*u*u*10
    m.tri(P(u-.024,y,z),P(u+.019,y,z),P(u+s*.013,y-.041-.027*sin(i+1),z+.003),coffee)
  }
  oval(P(s*.079,1.044+nod,.116),.028,.018,.009,0xcf886f)
  oval(P(s*.129,1.078+nod,.013),.032,.084,.085,coffee)
  for(let j=0;j<6;j++)oval(P(s*(.147+j*.003),1.03-j*.029+nod,.016),.034,.036,.034,coffee,7)
  oval(P(s*.164,.886+nod,.031),.038,.017,.041,red)
 }
 oval(P(0,1.043+nod,.149),.016,.016,.015,0xe2a581)
 oval(P(0,1.006+nod,.134),.027,.007,.006,0x913e37)
 oval(P(.011,1.19+nod,-.014),.16,.124,.164,ivory,16)
 seam(hoop(P(0,1.125+nod,0),.162,.166,16),hoop(P(0,1.182+nod,0),.164,.168,16),0xe2ccb0,5)
 for(let i=-9;i<=9;i++){
   const x=.164*sin(i*.158),z=.167*cos(i*.158)
   m.beam(P(x,1.133+nod,z),P(x+.003,1.179+nod,z),.009,ivory)
 }
 oval(P(.03,1.334+nod,-.013),.052,.052,.052,ivory)
 // Two loops and a trailing end of red wool, caught in the west wind.
 for(let j=0;j<2;j++)oval(P(0,.919+j*.047,.018),.179,.059,.172,j?red:wine,16)
 let prev
 for(let i=0;i<=15;i++){
  const u=i/15,y=.94-.24*u+.05*sin(6*t-8*u)*u
  const p=P(.098+(.493-.377*ease((t-14.74)/.677))*u,y,.164-.244*u+.045*u*cos(7*t-5*u))
  const q=[p[0]-.009,y-.088,p[2]+.01]
  if(prev)m.quad(prev[1],q,p,prev[0],i===13?0xf08b69:red,5)
  prev=[p,q]
 }
}
