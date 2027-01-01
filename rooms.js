// Closed doors stay solid on both sides. A crossing under black moves the
// driver across the sill without changing the address or the return stack.
function roomDoors(residential){
  const leaves=[]
  function add(spot,code,w,vertical,dir,number,key,wood,height,vault){
    const hinge=dir*(w/2-.063),length=w-.126,y=spot.y||0
    const box=[spot.x,spot.z,vertical?.13:w,vertical?w:.13,height,y]
    box.segment={x:spot.x+(vertical?0:hinge),z:spot.z+(vertical?hinge:0),
      dx:vertical?0:-dir,dz:vertical?-dir:0,length,r:.385}
    const start=vertical?dir*Math.PI/2:dir>0?Math.PI:0
    const d={code,box,number,key,wood,start,y,vertical,height,vault}
    leaves.push(d);spot.leaf=d
    return box
  }
  function landing(s,p){
    const {vertical,y}=s.leaf,side=Math.sign(vertical?s.x-p.x:s.z-p.z)
    const dx=vertical?side:0,dz=vertical?0:side
    const step=residential?.86:.68
    return [s.x+step*dx,s.z+step*dz,Math.atan2(dx,-dz),y]
  }
  function blocked(x,z,y,dx,dz,skip){
    const margin=skip?.045:.162
    for(const d of leaves){
      if(d===skip?.leaf||Math.abs(d.y-(y||0))>.4)continue
      const s=d.box.segment,X=x-s.x,Z=z-s.z
      const u=X*s.dx+Z*s.dz,v=Z*s.dx-X*s.dz
      const a=dx*s.dx+dz*s.dz||1e-8,b=dz*s.dx-dx*s.dz||1e-8
      const i=(-margin-u)/a,j=(s.length+margin-u)/a,k=(-margin-v)/b,l=(margin-v)/b
      if(Math.max(0,Math.min(i,j),Math.min(k,l))<Math.min(1,Math.max(i,j),Math.max(k,l)))return true
    }
    return false
  }
  function drawLeaf(m,d,flip){
    const s=d.box.segment,w=s.length/(s.length>1.82?2:1),c=w/2,outer=!!d.number
    m.at(s.x+flip*s.dx*s.length,s.z+flip*s.dz*s.length,d.start+flip*Math.PI,d.y)
    const box=(...v)=>m.box(...v)
    const brass=0xc3985b,iron=0x392925,wood=d.wood
    box(c,(d.height+.02)/2,0,w,d.height-.02,.084,wood,8)
    for(const y of [.26,1.28,2.09])box(.012,y,0,.056,.186,.134,brass,10)
    for(const side of [-1,1]){
      if(d.vault){
        for(let i=0;i<8;i++)box((i+.5)*w/8,d.height/2,side*.048,w/8-.012,d.height-.04,.028,tint(wood,1+.12*Math.sin(13*i)),8)
        for(const y of [.35,1.91]){
          box(.43*w,y,side*.072,w*.86,.128,.03,iron,10)
          for(let j=0;j<4;j++)box(.07+j*.23*w,y,side*.095,.038,.038,.025,brass,10)
        }
        box(.45*w,1.39,side*.077,.058,.54,.028,brass,10)
        box(.45*w,1.49,side*.077,.33,.057,.028,brass,10)
      }else for(const [y,h] of outer?[[.524,.739],[1.588,1.104]]:[[.574,.832],[1.703,.88]]){
        box(c,y,side*.046,w-.219,h,.022,0x41302a,8)
        box(c,y,side*.058,w-.274,h-.056,.025,wood,8)
        box(c,y,side*.069,w-.378,h-.152,.016,tint(wood,1.17),8)
      }
      box(w-.138,1.047,side*.082,.096,.298,.047,outer?brass:iron,10)
      box(w-.138,1.104,side*.148,.052,.054,.127,brass)
      m.cushion(w-.217,1.104,side*.21,.208,.043,.045,brass,.014,306)
      if(outer){
        box(c,1.617,side*.092,.067,.067,.042,brass)
        box(c,1.617,side*.117,.035,.035,.014,iron)
        box(w-.138,.969,side*.11,.018,.048,.014,iron)
        if(d.key){
          box(w-.14,1.371,side*.079,.174,.165,.074,iron,10)
          box(w-.14,1.371,side*.121,.096,.094,.027,brass)
          box(w-.14,1.371,side*.139,.016,.052,.012,iron)
        }
      }
    }
    m.shadow(c,.03,0,w+.11,.39)
    m.at()
  }
  function draw(m){
    for(const d of leaves){
      drawLeaf(m,d,0)
      if(d.box.segment.length>1.82)drawLeaf(m,d,1)
    }
  }
  return {add,leaves,landing,blocked,draw}
}

// Each interior lives in its own local space. The exit and spawn face one another.
function makeRoom(m,id,items={},saved={}){
  m.interior=id;
  const single=singleFlats[id]?.[4];
  const multi=Object.values(apartmentKeys).some(key=>key.home===id);
  const media={note:14,detail:13,...items};
  const {sin,cos,hypot}=Math;
  const shots=[]; // priority camera volumes in world coordinates
  const shot=(l,r,n,s,...views)=>shots.push({l,r,n,s,views});
  const domesticViews=[],screens=[],mirrors=[],walls=[],lights=[],spots=[],S=7.65,pi=Math.PI;
  // Width of the east wing, entrances through the main building and finish.
  // All openings, walls and floor plans are in metres in the same scene.
  const southAisle=-7.87;
  const wing=({
    church:  [14.4,[[southAisle,1.68],[-2.44,1.727],[2.033,1.727]],0xd3cdbf,0x917156,21],
    tower:   [9.42,[[4.15,1.994,'СМОТРИТЕЛЬ']],0xc9b58e,0x7d5d45,22],
    cellar:  [10.41,[[3.127,2.18]],0x936850,0,21],
    school:  [19.9,[[2.16,3.55]],0xdbcdb0,0x668778,22],
    hospital:[16.5,[[3.71,2.52]],0xd7d8c6,0x609385,11],
    market:  [17.6,[[-7.55,2.48,'КУЛИНАРИЯ']],0xe1dabd,0x8c9767,11],
    mall:    [21.4,[[-3.41,2.83],[1.89,2.83]],0xe4cca8,0x815e48,22],
    hall:    [17.6,[[-7.65,1.94,'КАНЦЕЛЯРИЯ']],0xcbb89c,0x795334,22],
    police:  [14.9,[[-7.46,2.15,'АРХИВ']],0xb9c2c0,0x465b6b,22],
    bunker:  [13.7,[[2.82,2.83]],0xada18b,0x605e4c,21],
    lab:     [15.7,[[-1.42,2.33,'АКУСТИКА']],0x7f908c,0x505c5b,23]
  })[id];
  const iron=0x454b50,black=0x20232b,oak=0x805b43,brass=0xc39c62,
    bone=0xdedacc,green=0x465b56,rust=0x873936,glass=0x86a8b8,
    warm=0xffc28a,blue=0xabdcff;
  let W,N,H,seed=1321;
  const lowest=id==='postbox'?-1:0;
  const storey=3.5,levels=[],residential=multi||!!single;
  const doors=roomDoors(residential),lostKeys=[];
  let gallery=null,base=0,occluders=[],overhead=[];
  const frames=[],passages=[];
  const cameraZone=(l,r,n,s,...views)=>frames.push({l,r,n,s,y:base,views});
  function level(i){
    base=i*storey;
    m.at(0,0,0,base);
    occluders=[];overhead=[];levels[i]={occluders,overhead};
  }
  if(residential)level(0);
  // Two opposed ten-riser flights connect each pair of storeys. Use the
  // last foot height to distinguish vertically stacked runs in the same XZ.
  const stairEast=11.35,spine=9.05,start=5,jamb=4.51,turn=1.7,run=(start-turn)/10,rise=storey/20;
  function onStairs(x,z){return x>W&&z<start&&z>turn}
  function surface(x,z,y){
    let h=0;
    if(x>W&&z<start){
      if(z<=turn)h=storey/2;
      else h=rise*(x<spine?Math.ceil((start-z)/run):10+Math.ceil((z-turn)/run));
    }
    h+=storey*Math.round((y-h)/storey);
    return h<lowest*storey||h>2*storey?null:h;
  }
  // Reject a boom crossing the centre rail or going through the soffit of
  // the flight overhead. Sample along the boom, including at the landings.
  function stairView(x,z,y,c,fit=false){
    if(x<W&&c[0]<W)return true;
    let foot=y,low=-Infinity,high=Infinity;
    for(let i=1;i<=12;i++){
      const t=i/12,u=mix(x,c[0],t),v=mix(z,c[2],t);
      if(u>W&&(v<-.77||v<start&&v>turn&&abs(u-spine)<.13))return false;
      const next=surface(u,v,foot);
      if(next===null||abs(next-foot)>.51)return false;
      // The lens can travel up/down with the slope instead of losing a
      // metre of reach at once when Ilya climbs a single riser.
      low=Math.max(low,1.12+(next-y-.88)/t);
      high=Math.min(high,1.12+(next-y+1.89)/t);
      foot=next;
    }
    if(fit)c[1]=Math.max(low,Math.min(high,c[1]));
    return c[1]>=low&&c[1]<=high;
  }
  // Camera geometry is floor-relative, including on the half landing.
  function lensSpace(y){
    if(gallery?.extra.has(y))return gallery.extra.get(y);
    if(gallery&&y>0)return gallery.upper;
    return residential?levels[Math.round(y/storey)]:{occluders,overhead};
  }
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const b=(...a)=>m.box(...a),line=(...a)=>m.beam(...a),q=(...a)=>m.quad(...a);
  function wall(x,z,w,d,h=4){
    walls.push(residential?[x,z,w,d,h,base]:[x,z,w,d,h]);
    if(h>1.08) occluders.push([x-w*.5,x+w*.5,z-d*.5,z+d*.5,h]);
  }
  function block(x,z,w,h,d,c,t=10,s=2){b(x,h*.5,z,w,h,d,c,t,s);wall(x,z,w,d,h)}
  function spot(kind,x,z,pos=[x,1.1,z],yaw=0){
    const s={x,z,kind,pos,yaw};if(residential)s.y=base;spots.push(s);return s;
  }
  function fleck(x,y,z,r,c,t){
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])m.point([x,y,z],c,t,u*r,v*r);
  }
  // Cold sky through the actual window opening, projected by the baker.
  // Axis is the inward X direction, or zero for a window facing +Z.
  function windowLight(x,y,z,w,h,axis){
    (m.windows??=[]).push([x,y+base,z,w,h,axis]);
    const random=rng(5213+x*171+z*131);
    for(let i=0;i<17;i++){
      const d=.38+random()*2.46,u=w*(random()-.5)+.27*d;
      const Y=y+h*(random()-.5)-.52*d;
      if(Y>.32)fleck(x+(axis?d*axis:u),Y,z+(axis?u:d),.008,0x89969f,-1.8);
    }
  }
  const powerRow=id==='bunker'?[-11.23,-6.89,-3.46,.68,5.26]:null
  function light(x,y,z,r,c,size=.45){
    lights.push([x,y+base,z,r,c]);
    if(size)m.glow(x,y,z,size,c);
  }
  const finish={church:'gothic',cellar:'stone',tower:'wood',bunker:'enamel',lab:'metal',school:'academic',hall:'wood',market:'shop',mall:'glass',hospital:'clinic',police:'office',
    etude:'academic',stacks:'academic',lecture:'academic',bureau:'office',seam:'boutique',service:'metal',pantry:'red',sweet:'boutique',
    gilding:'gothic',beacon:'wood',keysdesk:'wood',skipper:'wood',berth:'metal',trains:'metal'};
  function sign(x,y,z,w,h,text,fg='#ece5d1',bg='#3c484c',yaw=0,style,depth=.0475){
    style=style||(/^КВ\. /.test(text)?'flat':/^[\d\s:.A-]+$/.test(text)&&text.length>2?'glass':
      text==='ВЫХОД'?'way':/^(ПРОХОД ЗАКРЫТ|1 1 2|ШЛЮЗ)/.test(text)?'red':
      text.length===1?'enamel':finish[id]);
    // A physical rear plate keeps type on a single side of a hanging sign.
    const side=Math.abs(sin(yaw))>.5;
    const mat={wood:0x492c1b,gothic:0x987042,stone:0x413b32,shop:0x483e35,office:0x8e9995,glass:0x252326,way:0x35534d,enamel:0x2c3638,red:0x4f322d,
      metal:iron,electric:iron,landing:iron,flat:brass,flap:black,clinic:0xd9dcd0,academic:0x684730,boutique:brass}[style]??iron;
    if(style!=='paper'&&style!=='directions'){
      const rim=style==='flap'?0:style==='flat'?.006:Math.min(.042,h*.076);
      const reach=(depth+.0045)/2,thickness=depth-.0045;
      b(x-reach*sin(yaw),y,z-reach*cos(yaw),side?thickness:w+rim,h+rim,side?w+rim:thickness,mat,style==='wood'?8:10);
    }
    m.label(x,y,z,w,h,text,fg,bg,yaw,style);
  }
  function face(x,y,z,w,h,c,t,u=1,v=1){
    q([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,t,u,v);
  }
  function side(x,y,z,w,h,c,t,u=1,v=1){
    if(x>0&&(t===14||t===13))w=-w;
    q([x,y-h/2,z+w/2],[x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],c,t,u,v);
  }
  function flat(x,y,z,w,d,c,t=0,u=1,v=1,a=0){
    const p=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y,z+Math.sin(a)*u+Math.cos(a)*v];
    q(p(-w/2,d/2),p(w/2,d/2),p(w/2,-d/2),p(-w/2,-d/2),c,t,u,v);
  }
  function hoop(x,y,z,r,c,s=.04,n=16,beam=line){
    let a=[x+r,y,z];
    for(let i=1;i<=n;i++){
      const p=[x+r*Math.cos(i*2*pi/n),y+r*Math.sin(i*2*pi/n),z];
      beam(a,p,s,c);a=p;
    }
  }
  // Polygonal cylinder with faceted lighting, also used for cones and fluted columns.
  function round(x,y,z,r,rt,h,c,n=10){
    const p=(i,a,Y)=>[x+a*Math.cos(i*2*pi/n),Y,z+a*Math.sin(i*2*pi/n)];
    for(let i=0;i<n;i++){
      const k=.74+.25*Math.sin(i*2*pi/n+1.3);
      const tint=((c>>16)*k<<16)|((c>>8&255)*k<<8)|((c&255)*k|0);
      q(p(i,r,y),p(i+1,r,y),p(i+1,rt,y+h),p(i,rt,y+h),tint,0);
      if(rt)m.tri(p(i,rt,y+h),p(i+1,rt,y+h),[x,y+h,z],c);
    }
  }
  // Light through a slit or leaded pane. Six vertices, no per-frame light.
  function shaft(a,b,c,d,near,far=0){
    for(const p of [a,b,c,a,c,d])m.point?.(p,p===a||p===b?near:far,-2,0,0);
  }
  function quatrefoil(x,y,z,r,metal){
    for(let i=0;i<4;i++){
      const k=i*pi/2;
      const pt=a=>[x+r*(.49*cos(k)+.51*cos(a)),y+r*(.49*sin(k)+.51*sin(a)),z];
      for(let j=-3;j<3;j++)line(pt(k+j*pi/6),pt(k+(j+1)*pi/6),.026,metal,10);
    }
  }
  function arch(x,y,z,r,rise,width,tint,stone=21,n=16){
    for(let i=0;i<n;i++){
      const p=(a,d,D=0)=>[x+(r+d)*cos(a),y+(rise+d)*sin(a),z+D];
      const a=i*pi/n,b=(i+1)*pi/n-.005;
      q(p(a,0),p(b,0),p(b,width),p(a,width),i%2?tint:0xb39e80,stone,.42,.38);
      q(p(a,0),p(b,0),p(b,0,-.32),p(a,0,-.32),0x6d5f52,stone,.4,.48);
    }
  }
  // A real opening behind the grille. The collision plane stays on
  // the threshold. Only the flight glimpsed through the bars is outside it.
  function cryptGate(x,z){
    const y=2.31,r=.88,f=z+.23;
    b(x,.48,z-3.52,2.18,5.51,.19,0x231e21,7);
    b(x,3.54,z-1.71,2.12,.14,3.89,0x4b3b33,7);
    for(let i=0;i<11;i++){
      b(x,-.094-i*.164,z-.168-i*.313,1.96,.204,.322,0x958477,21,1.4);
      b(x,-.008-i*.164,z-.022-i*.313,1.94,.035,.065,0xb7a589,21);
    }
    for(const a of [-1,1]){
      b(x+a,1.02,z-1.763,.184,5.13,3.842,0x795044,7);
      line([x+.803*a,.99,z-.16],[x+.803*a,-.49,z-3.3],.057,0x977154,10);
      const X=x+a*1.042;
      for(let j=0;j<7;j++)b(X,.168+j*.322,z+.026,.329,.312,.411,j%2?0xa38e79:0xb7a58d,21,1.12);
      b(X,.16,z+.061,.479,.32,.49,0x645345,21);
      b(X,y-.057,z+.063,.44,.183,.47,0xdac6a0,21);
      line([X-.147*a,.345,f],[X-.147*a,2.218,f],.084,0xded1b4,21);
      if(a>0)leaf(m,a,0);
    }
    function leaf(m,a,t){
      const b=(...args)=>m.box(...args),line=(...args)=>m.beam(...args);
      if(a<0){
        const pivot=x-.881;
        m.at(pivot-pivot*cos(t)-f*sin(t),f+pivot*sin(t)-f*cos(t),t);
        hoop(x-.192,1.029,f+.094,.093,brass,.019,10,line);
        b(x-.192,1.137,f+.07,.063,.071,.11,brass);
      }
      const X2=x+a*.455;
      b(X2,.191,f,.849,.279,.082,0x393638,23);
      for(let i=0;i<6;i++){
        const u=(.09+i*.148)*a,h=2.315+.931*Math.sqrt(1-u*u/(r*r));
        b(x+u,h/2,f,.033,h,.045,0x433d3a,10);
        b(x+u,.367,f+.03,.062,.047,.061,brass,10);
      }
      for(let i=0;i<3;i++){
        const u=x+a*(.15+.287*i);
        line([u-.13,1.759,f],[u,2.133,f],.023,brass,10);
        line([u+.13,1.759,f],[u,2.133,f],.023,brass,10);
      }
      for(let h of [.48,1.728,2.177])b(X2,h,f+.025,.874,.057,.063,0x766047,10);
      b(x+a*.029,1.17,f+.044,.048,2.34,.073,iron,10);
      for(let h of [.58,1.91])b(x+a*.826,h,f+.048,.141,.081,.09,brass,10);
      if(a<0)m.at();
    }
    for(let j=0;j<16;j++){
      const p=t=>[x+r*cos(t),y+.94*sin(t),z+.025];
      const a=j*pi/16,e=(j+1)*pi/16,A=p(a),B=p(e);
      q(A,B,[B[0],3.7,B[2]],[A[0],3.7,A[2]],0x907969,7,.28,1);
    }
    arch(x,y,f+.025,r,.94,.325,0xd0bea2);
    b(x,3.412,f+.01,.256,.366,.154,0xc0ad8e,21);
    b(x,2.466,f+.039,1.162,.317,.083,black,10);
    sign(x,2.466,f+.096,1.086,.263,'КРИПТА','#f7da99','#39271c',0,'gothic');
    b(x+.141,1.107,f+.075,.312,.447,.109,0x967144,10);
    b(x+.141,1.107,f+.136,.257,.398,.02,0xc39c5d,10);
    disc(x+.141,1.019,f+.149,.043,black,0,10);
    b(x+.141,.977,f+.151,.039,.081,.012,black);
    quatrefoil(x+.141,1.183,f+.154,.083,0x4c3b2b);
    // Match the oak leaves and ring pulls on the cellar side of the cut.
    m.at(0,0,0,-1.64);
    door(x,'landing','',false,z-3.49,1.63);
    m.at();
    // Luminous reflection from the submerged landing, warm practical above.
    b(x,1.204,z-3.37,.427,.071,.07,0x492c1f,10);
    for(let i=-5;i<=5;i++){
      const U=x+i*.142,V=x+i*.213-.37;
      shaft([U,.029,f+.07],[U+.102,.029,f+.07],[V+.162,.029,f+2.18],[V,.029,f+2.18],0x592711);
    }
    wall(x,z+.167,2.37,.359,3.35);
    spot('down',x,z+.46,[x+.141,1.019,f+.166]).openLeaf=(mesh,amount)=>leaf(mesh,-1,1.48*amount);
  }
  // The two optional cabinets share a three-plunger lock.
  function serviceLock(x){
    const vault=id==='cellar',z=N,w=1.365,h=2.267;
    const trim=vault?0xab8957:0x88a49e,metal=vault?0x40342c:0x384849;
    const box=(u,y,v,w,h,d,c,t=10)=>b(x+u,y,z+v,w,h,d,c,t);
    box(0,h*.5,.078,w+.11,h+.168,.151,black,23);
    box(0,h*.5,.17,w,h,.101,vault?0x572f23:0x819890,vault?8:23);
    box(0,.026,.186,w+.249,.054,.299,trim,10);
    for(let s of [-1,1]){
      box(s*(w/2+.065),h/2,.116,.144,h+.116,.249,metal,23);
      box(s*(w/2+.136),h/2,.105,.043,h+.235,.181,trim,10);
      box(s*.613,h/2,.235,.047,h-.071,.036,trim,10);
    }
    box(0,h+.075,.129,w+.386,.154,.263,metal,23);
    if(vault){
      for(let j=0;j<7;j++)box((j-3)*.162,h/2,.224,.151,h-.161,.027,j%2?0x6a4830:0x825c40,8);
      for(let y of [.368,1.056,1.448,1.91]){
        box(0,y,.248,w-.086,.077,.033,0x35312d,23);
        for(let j of [-3,-2,2,3])box(j*.156,y,.273,.035,.038,.023,brass);
      }
      for(let s of [-1,1]){
        for(let j=0;j<7;j++)box(s*.819,.156+j*.326,.14,.212,.313,.25,j%2?0x96806c:0xc2ac8f,21);
        box(s*.819,h,.139,.328,.134,.334,0xbca180,21);
      }
      arch(x,h+.029,z+.257,.701,.617,.219,0xb99d7b,21,14);
      for(let i=0;i<14;i++){
        const pt=j=>[x+.705*cos(j*pi/14),h+.028+.615*sin(j*pi/14),z+.22];
        m.tri([x,h+.029,z+.22],pt(i),pt(i+1),0x302a2b,23);
      }
      quatrefoil(x,h+.311,z+.247,.193,brass);
      light(x-.231,2.104,z+.924,3.98,0xffcb99,0);
    }else{
      box(0,.251,.237,w-.176,.34,.029,0x596566,23);
      box(0,1.824,.231,.921,.318,.041,0x283536,10);
      for(let j=0;j<4;j++)box(0,1.727+j*.063,.254,.819,.029,.026,0x6b7974);
      for(const y of [.514,1.29,1.937])box(-.666,y,.231,.068,.216,.074,0xa6adaa);
      box(0,2.552,.173,.978,.154,.319,iron);
      box(0,2.477,.237,.789,.032,.164,0xc0e7eb,-1);
      m.glow(x,2.459,z+.325,.432,0xa7cec9);
      shaft([x-.401,2.447,z+.263],[x+.401,2.447,z+.263],[x+.659,.08,z+.263],[x-.659,.08,z+.263],0x384646);
    }
    const Y=1.26,F=z+.306;
    box(0,Y,.236,.419,.415,.052,metal);
    box(-.478,Y,.26,.067,.346,.075,metal);
    box(-.478,Y,.322,.032,.251,.053,trim);
    disc(x,Y,F-.057,.368,metal,23,24);
    hoop(x,Y,F-.027,.352,trim,.04,24);
    disc(x,Y,F-.022,.295,vault?0x9c7744:0x77938b,10,24);
    disc(x,Y,F-.013,.263,0x252928,23,24);
    for(let i=0;i<3;i++){
      const a=i*2*pi/3,X=x+.167*sin(a),B=Y+.167*cos(a);
      const p=(j,r,d)=>[X+r*sin(j*pi/6),B+r*cos(j*pi/6),F+d];
      for(let j=0;j<12;j++)q(p(j,.087,-.01),p(j+1,.087,-.01),p(j+1,.078,.031),p(j,.078,.031),j<4?0xb49b77:0x654b3a,10);
      disc(X,B,F+.032,.078,0x65523c,10,12);
      disc(X,B,F+.036,.064,vault?0xf9d898:0xdfede3,0,12);
      disc(x-.313*sin(a),Y-.313*cos(a),F-.01,.018,black,0,8);
    }
    disc(x,Y,F+.017,.039,0xb78a5c,10,10);
    face(x,Y,F+.024,.049,.008,black);
    wall(x,z+.163,1.726,.326,2.43);
  }
  // A local X axis along the wall and a local +Z normal keep door furniture,
  // collision volumes and the interaction point in the same frame.
  function door(x,kind,text,metal=false,z=kind==='exit'?S:N,width=1.73,sideExit=false){
    // Turn the whole portal, including its sign, hardware and spill of light.
    const X=x,Z=z;
    if(sideExit){m.at(X,Z,pi/2);x=z=0}
    const exit=kind==='exit',v=exit?-1:1;
    const elevator=id==='mall'&&!exit;
    const sealed=id==='bunker'||id==='lab';
    const steel=!elevator&&!['hospital','cellar'].includes(id)&&(metal||sealed||id==='police');
    const shop=exit&&['plaza','mall','market','hospital'].includes(id);
    const ancient=['church','cellar'].includes(id);
    const nautical=id==='tower';
    const single=width<1.6||id==='bunker'||id==='lab';
    const panel=steel?0x596568:shop?0xcad3d1:ancient?0x714431:id==='hospital'?0xbacdc4:0x916a4b;
    const trim=steel?0x39464a:shop||elevator||id==='hospital'?0x829491:nautical?0x3e4f50:0x493122;
    const t=steel?23:shop||elevator||id==='hospital'?10:8,h=ancient?2.41:elevator?2.48:2.22;
    const dz=d=>z+d*v,half=width/2;
    const slab=(u,y,o,w,k,d,c,tex=t)=>b(x+u,y,dz(o),w,k,d,c,tex,1.65);
    slab(0,h/2,.067,width+.26,h+.25,.135,black,10);
    slab(0,.026,.26,width+.32,.049,.4,steel?iron:brass,10);
    for(const s of [-1,1]){
      slab((half+.07)*s,h*.5,.165,.14,h+.18,.245,trim);
      slab((half+.158)*s,h*.5,.12,.038,h+.28,.08,steel?iron:brass,10);
    }
    slab(0,h+.075,.167,width+.27,.14,.23,trim);
    for(const s of single?[0]:[-1,1]){
      const w=single?width:half,u=s*half/2;
      slab(u,h/2,.168,w-.024,h-.024,.09,panel);
      if(elevator){
        // Brushed sliding leaves, mirrored seams, no door handles.
        slab(u,h/2,.213,w-.026,h-.038,.03,0xa0a8a6,10);
        for(let i=0;i<4;i++)slab(u+(i-1.6)*w*.193,h/2,.231,w*.105,h-.04,.006,[0x97a09f,0x899793,0xadb4b1,0xa2aba8][i],10);
        slab(u-s*(w*.5-.021),h/2,.237,.016,h-.02,.02,black,10);
      }else if(steel){
        for(let i=0;i<5;i++)for(let a of [-1,1])slab(u+(w*.5-.076)*a,.14+i*.473,.225,.044,.043,.027,black,10);
        slab(u,h*.79,.219,w*.63,.234,.045,black,10);
        for(let j=-1;j<2;j++)slab(u+j*.14,h*.79,.26,.027,.237,.036,iron,10);
        slab(u,h*.64,.22,w*.6,.056,.025,0x94865e,10);
        slab(u,.27,.214,w-.12,.06,.021,iron,10);
        if(sealed){
          slab(u,.263,.236,w-.17,.177,.019,0x242729,23);
          for(let j=0;j<7;j++){
            let U=x+u+(j-3.45)*(w-.25)/7,Z=dz(.248);
            q([U,.179,Z],[U+.088,.179,Z],[U+.194,.344,Z],[U+.105,.344,Z],0xcca15a,10);
          }
          for(let Y of [.52,1.53]){
            slab(-half+.071,Y,.254,.285,.138,.074,0x8d735c,23);
            slab(-half+.015,Y,.289,.097,.282,.088,iron,10);
          }
        }
      }else if(shop){
        face(x+u,h*.561,dz(.217),w-.108,h*.778,0xbdcccb,16);
        slab(u,.15,.227,w-.069,.235,.03,iron,10);
        slab(u,.93,.275,w-.132,.059,.053,iron,10);
        for(const s of [-1,1])slab(u+s*(w/2-.117),.93,.238,.039,.037,.056,iron,10);
        slab(u,1.28,.232,w-.091,.098,.019,id==='market'?0x619657:id==='hospital'?0x588f88:0x9b7856,10);
        for(let j=-1;j<2;j++)slab(u+.2*j,1.28,.245,.09,.024,.016,bone);
      }else if(ancient){
        for(let j=0;j<5;j++)slab(u+w*((j+.5)/5-.5),h*.5,.221,w/5-.019,h-.07,.043,j%2?0x84583a:0x93603c);
        for(let y of [.31,1.21,h-.31]){
          slab(u,y,.263,w-.035,.087,.07,iron,10);
          for(let a of [-1,1])slab(u+(w/2-.121)*a,y,.309,.041,.046,.039,0xb9925b,10);
        }
        for(let Y of [.15,h-.15])slab(u,Y,.264,w-.17,.048,.045,0x4f3026,8);
      }else if(nautical){
        for(let j=0;j<4;j++)slab(u+w*(j-1.5)/4,h*.5,.221,w/4-.014,h-.08,.043,j%2?0x73432a:0x865032);
        disc(x+u,1.552,dz(.247),.251,0x19262c);
        disc(x+u,1.552,dz(.251),.209,0x68849c);
        hoop(x+u,1.552,dz(.267),.218,brass,.036,12);
        for(let Y of [.12,.76,h-.12])slab(u,Y,.252,w-.044,.052,.04,0x93724b,10);
      }else if(id==='hospital'){
        slab(u,1.1,.222,w-.12,h-.12,.048,panel);
        slab(u,.267,.257,w-.12,.381,.031,0x667376,10);
        slab(u,1.645,.249,.408,.412,.036,0x23614d,10);
        slab(u,1.645,.274,.25,.074,.022,0xd8f5d6,-1);
        slab(u,1.645,.274,.074,.25,.022,0xd8f5d6,-1);
      }else{
        for(let y of [.54,1.64]){
          slab(u,y,.227,w-.139,.884,.043,trim);
          slab(u,y,.246,w-.203,.817,.032,panel);
          if(id==='school'&&y>1)face(x+u,y,dz(.264),w-.24,.77,0x80939b,16);
          if(id==='hall')slab(u,y,.264,w-.29,.692,.028,0x795332);
        }
        slab(u,.143,.264,w-.076,.047,.03,brass,10);
      }
      if(!elevator&&!shop){
        const u2=u+(s===0?half-.19:-s*(w*.5-.12));
        slab(u2,1.029,.264,.063,.193,.139,iron,10);
        slab(u2,1.029,.302,.084,.227,.047,brass,10);
        if(ancient)hoop(x+u2,.996,dz(.354),.082,brass,.025,10);
        else slab(u2+.067*(s||-1),1.08,.354,.175,.038,.068,0xc0ad88,10);
      }
    }
    if(kind==='landing')return;
    if(steel&&single){
      hoop(x,1.095,dz(.34),.283,rust,.063);
      for(let i=0;i<4;i++)line([x,1.095,dz(.34)],[x+.28*sin(pi*i/2),1.095+.28*cos(pi*i/2),dz(.34)],.038,rust);
      slab(0,1.095,.294,.117,.117,.211,iron,10);
    }
    if(ancient){
      for(let i=0;i<12;i++){
        const a=pi*i/12,b=a+pi/12,p=(t,r)=>[x+r*cos(t),h+.12+r*sin(t),dz(.22)];
        q(p(a,half+.051),p(b,half+.051),p(b,half+.246),p(a,half+.246),i%2?0xad9377:0x8f7664,21);
        m.tri(p(a,half+.05),p(b,half+.05),p(0,0),0x36393b,8);
      }
    }
    if(shop){
      slab(0,h+.062,.237,width+.412,.212,.253,trim,10);
      slab(0,h+.064,.371,.217,.092,.055,black,10);
      slab(0,h+.064,.402,.051,.041,.013,0xff3d1b,-1);
    }
    if(ancient)quatrefoil(x,h+.548,dz(.269),.269,brass);
    const signY=Math.min(H-.28,h+(ancient?.247:shop?.421:.292));
    const sw=exit?.96:kind==='down'?1.17:Math.min(1.59,.131*text.length+.35);
    const tint=exit?'#165744':kind==='down'?'#72291c':ancient||id==='hall'?'#4b3223':id==='hospital'?'#21655b':'#293e43';
    slab(0,signY,.136,sw+.092,.322,.282,black,10);
    sign(x,signY,dz(.29),sw,.26,text,'#fff4d8',tint,exit?pi:0);
    if(exit||kind==='down'){
      slab(0,signY+.172,.266,.52,.021,.113,exit?0x95f6e1:0xfe6242,-1);
      m.glow(x,signY+.17,dz(.36),.36,exit?0x84e7be:0xff4626);
      if(exit&&!sealed){
        for(let n of [-1,1]){
          slab(n*half*.57,.04,.252,half*.74,.013,.047,0xbbd8e6,-1);
          shaft([x+n*.055,.037,dz(.322)],[x+n*half,.037,dz(.322)],[x+n*1.16,.037,dz(1.77)],[x+n*.157,.037,dz(1.77)],0x344656);
        }
      }
    }
    let pos=[x+.45,1.064,dz(.377)];
    if(elevator){
      slab(half+.302,1.29,.129,.19,.573,.097,brass,10);
      slab(half+.302,1.375,.192,.076,.084,.041,0xff5237,-1);
      sign(x,2.127,dz(.247),.425,.236,'-13','#ff5749','#160d0a');
    }else if(kind==='down'&&id==='bunker'){
      wall(x-1.3,dz(.211),.62,.43,1.98);
      slab(-1.3,1.48,.166,.585,.9,.256,0x767263,23);
      slab(-1.3,1.48,.303,.49,.79,.043,black,10);
      for(let a of [-1,0,1]){
        slab(-1.3+a*.145,1.41,.349,.106,.424,.061,0x5c5142,10);
        for(let s of [-1,1])slab(-1.3+a*.145,1.41+s*.143,.394,.071,.061,.041,brass,10);
        if(a!==0)slab(-1.3+a*.145,1.41,.398,.054,.21,.036,0xe3dac7,11);
      }
      slab(-1.3,1.767,.36,.121,.092,.085,0x542a22,10);
      for(let j=0;j<3;j++)slab(-1.3+.145*(j-1),1.617,.383,.082,.021,.027,0xffc478,-1);
      sign(x-1.304,1.123,dz(.377),.39,.102,'6 А','#f5e1b5','#523522',0,'enamel',.061);

      pos=[x-1.3,1.41,dz(.415)];
    }
    if(sideExit){
      m.at();
      wall(X-.167,Z,.313,width+.27,h);
      return spot(kind,X-.46,Z,[X+pos[2],pos[1],Z-pos[0]],-pi/2);
    }
    wall(x,dz(.167),width+.27,.313,h);
    const extra=kind==='locked'&&annexes[id];
    const trigger=spot(extra?'enter':kind,x,z+.46*v,pos,exit?pi:0);
    if(extra){
      trigger.id=extra;
      light(x,2.13,z+.52,3.21,0xffb358,.31);
      slab(0,2.18,.283,.456,.103,.191,iron,10);
      slab(0,2.18,.392,.42,.074,.042,0xffce81,-1);
    }
    return trigger;
  }
  // Internal walls have a mineral baseboard, a battered chair rail and deeper
  // reveals at openings. A section can abut an exterior wall or end in a pier.
  function wallFinish(c,t){
    if(t===258)return [0xf8efe1,(id==='flatsea'||id==='redroom'||id==='plants')!==!!(base===storey)?266:265];
    if(t===6){
      if(['keysdesk','skipper','sweet','etude','stacks'].includes(id))return [0xedd9be,id==='skipper'||id==='etude'?266:265];
      if(['school','police','market','hall','lecture','trains','berth','bureau'].includes(id))return [c,269];
    }
    return [c,t];
  }
  function floorFinish(c,t){
    if((t===22&&id!=='tower')||(t===8&&visits[id]))return [0xfff1de,261];
    if(t===11||t===257)return [0xe3e1da,['hospital','mall','market','service','trains'].includes(id)?268:262];
    return [c,t];
  }
  function partition(x,z,w,d,top,lower=0,tex=6,base=11,h=H){
    wall(x,z,w,d,h);
    b(x,h*.5,z,w,h,d,...wallFinish(top,tex),2.53);
    if(lower)b(x,.657,z,w+.027,1.314,d+.027,lower,base===11?264:base===6?269:base,2.2);
    b(x,.073,z,w+.065,.143,d+.065,iron,10);
    if(lower)b(x,1.316,z,w+.069,.053,d+.069,0x594e45,10);
    b(x,h-.087,z,w+.029,.134,d+.029,0x595d5a,tex);
  }
  const wallHalf=visits[id] ? .085 : .10, jambFace=wallHalf+.021;
  function opening(x,z,width,h=2.46,across=false,c=iron,tex=10,closed=width<2,number=0,dir=1,wood){
    if(closed){
      const key=number&&Object.keys(apartmentKeys).find(k=>apartmentKeys[k].home===id&&apartmentKeys[k].number===number);
      const code=id+'/'+(number||[base,x.toFixed(2),z.toFixed(2)].join('/'));
      const leaf=spot('leaf',x,z);
      walls.push(doors.add(leaf,code,width,across,dir,number,key,wood??c,id==='cellar'?h-.07:h-.116,id==='cellar'));
    }else passages.push({x,z,y:base,across,half:width/2});
    const U=(x1,y,w,d,k,mat=c)=>b(x+(across?0:x1),y,z+(across?x1:0),across?d:w,k,across?w:d,mat,tex);
    if(id!=='cellar'){
      // A single mitred profile follows both faces of the actual wall.
      // Keep the same reveal for closed doors and clear passages.
      const half=width*.5-.0625,soffit=h-.116,t=wallHalf;
      const wood=tex===8,plaster=wallFinish(wing?.[2]||0xe6d7bf,residential?258:id==='lab'?23:id==='mall'?11:6);
      b(x,(soffit+H)*.5,z,across?2*t:width,H-soffit,across?width:2*t,...plaster);
      b(x,H-.087,z,across?2*t+.029:width-.029,.134,across?width-.029:2*t+.029,0x595d5a,plaster[1]);
      const profile=[[-.003,0,.62],[0,jambFace,.86],[.009,t+.031,1.33],[.019,t+.031,1.09],[.023,t+.023,.67],[.069,t+.023,1],[.078,t+.031,1.14],[.092,t+.032,1.22],[.101,t+.018,.79],[.102,t-.009,.54]];
      const point=(u,y,v)=>[x+(across?v:u),y,z+(across?u:v)];
      for(const a of [-1,1]){
        wall(x+(across?0:a*width/2),z+(across?a*width/2:0),across?.437:.125,across?.125:.437,h);
        for(let i=1;i<profile.length;i++){
          const path=([k,v])=>[-1,1].flatMap(s=>{
            const u=(half+k)*s,edge=[point(u,0,v*a),point(u,soffit+k,v*a)];
            return s<0?edge:edge.reverse();
          });
          const A=path(profile[i-1]),B=path(profile[i]);
          for(let j=0;j<3;j++)q(A[j],A[j+1],B[j+1],B[j],tint(c,profile[i][2]),tex,j===1?width/1.82:1.41,.054);
        }
      }
      U(0,.014,width,.254,.028,wood?0x997054:0x727978);
      overhead.push([x-(across?.27:width*.5),x+(across?.27:width*.5),z-(across?width*.5:.27),z+(across?width*.5:.27),soffit]);
      return;
    }
    if(across){
      U(0,(h+H)*.5,width,.36,H-h,0x928d81);
      U(0,h,width+.163,.418,.149);
    }else{
      const r=width*.5-.045,Y=h-.19;
      for(const s of [-1,1]){
        arch(x,Y,z+.473*s,r,1.05,.246,0xc0ad89,21,14);
        for(let i=0;i<14;i++){
          const point=j=>[x+r*cos(j*pi/14),Y+1.05*sin(j*pi/14),z+.378*s];
          const a=point(i),b=point(i+1);
          q(a,b,[b[0],H,b[2]],[a[0],H,a[2]],0x90725d,7,.14,1.26);
          if(s===1)q(a,b,[b[0],b[1],z-.378],[a[0],a[1],z-.378],0x725743,7,.17,1);
        }
        for(const a of [-1,1])for(let i=0;i<7;i++)b(x+1.361*a,.155+i*.334,z+s*.433,.251,.324,.082,i%2?0x9d826f:0xb39c82,21,1.15);
      }
    }
    for(const a of [-1,1]){
      const X=x+(across?0:width*.5*a),Z=z+(across?width*.5*a:0);
      U(width*.5*a,h*.5,.125,.437,h);
      wall(X,Z,across?.437:.26,across?.125:.96,h);
      U(width*.5*a,.152,.159,.467,.298,black);
    }
    U(0,.017,width,.38,.034);
    // Upper transom kept out of the automatic camera.
    overhead.push([x-(across?.27:width*.5),x+(across?.27:width*.5),z-(across?width*.5:.27),z+(across?width*.5:.27),h-.136]);
  }

  function wallTrace(x,z,w,y,c){
    for(let i=0;i<14;i++){
      const u=x-w/2+w*rand(),width=.009+.092*rand();
      m.tri([u,y,z],[u+width,y,z],[u+width*.6,y-rand()*.79,z],c,6);
    }
  }
  function bulb(x,z,y,c,r){
    line([x,H,z],[x,y+.16,z],.013,black);
    m.cone(x,H-.085,z,.045,.089,.085,iron);
    m.cone(x,y+.256,z,.047,.039,.037,iron);
    turned(x,z,[[y+.053,.26],[y+.068,.264],[y+.079,.249],[y+.169,.115],[y+.209,.089],[y+.21,.043],[y+.267,.041]],green,16,306);
    m.cone(x,y+.045,z,.254,.251,.008,0xe7d2ab,16);
    if(id==='bunker'){
      light(x,y-.067,z,r,c,0)
      return
    }
    turned(x,z,[[y-.083,.005],[y-.073,.036],[y-.048,.061],[y+.008,.064],[y+.054,.035]],c,12,-1);
    light(x,y-.067,z,r,c,.39);
  }
  function disc(x,y,z,r,c,t=0,n=16){
    for(let i=0;i<n;++i){
      const p=a=>[x+r*sin(a*pi*2/n),y+r*cos(a*pi*2/n),z];
      m.tri([x,y,z],p(i),p(i+1),c,t);
    }
  }
  function dial(x,y,z,r,c=brass){
    disc(x,y,z,r*1.07,c);disc(x,y,z+.009,r,0x20201f);
    disc(x,y,z+.026,r*.129,c);
    for(let i=0;i<10;i++){
      const a=i*.59+.62;
      disc(x+r*.71*sin(a),y+r*.71*cos(a),z+.023,r*.113,c,0,6);
    }
  }
  function telephone(x,y,z,c=black,answered=false){
    // Bakelite case, brass finger stop and ten punched holes.
    m.shadow(x,y+.005,z,.534,.417);
    pad(x,y+.027,z,.336,.049,.263,black,.023,306);
    pad(x,y+.074,z,.325,.098,.25,c,.043,320);
    pad(x,y+.113,z-.066,.278,.094,.116,c,.042,320);
    const Z=z+.047;
    m.cone(x,y+.123,Z,.078,.073,.009,brass,24);
    m.cone(x,y+.132,Z,.07,.07,.006,0x35312d,24);
    m.cone(x,y+.138,Z,.027,.027,.003,bone,16);
    for(let i=0;i<10;i++){
      const a=i*.557+.42;
      const u=x+.051*cos(a),v=Z+.051*sin(a);
      for(let j=0;j<8;j++){
        const p=k=>[u+.011*cos(k*pi/4),y+.139,v+.011*sin(k*pi/4)];
        m.tri([u,y+.139,v],p(j),p(j+1),0xe6d7b3);
      }
    }
    line([x+.068,y+.144,Z+.047],[x+.045,y+.144,Z+.029],.009,brass);
    for(let a of [-1,1])pad(x+a*.072,y+.156,z-.068,.025,.054,.084,c,.011,306);
    // Rotate the very same receiver off its cradle for unanswered calls.
    const point=(u,v,w)=>answered?[x-.012+w,y-.45+u,z+.55-v]:[x+u,y+.169+v,z-.065+w];
    loft([[-.177,.011,.009],[-.168,.049,.008],[-.135,.056,.017],[-.104,.045,.024],[-.081,.029,.045],[0,.028,.052],[.081,.029,.045],[.104,.045,.024],[.135,.056,.017],[.168,.049,.008],[.177,.011,.009]],10,
      ([u,r,h],a)=>point(u,h+r*.68*cos(a),r*sin(a)),()=>c,320);
    for(const a of [-1,1]){
      loft([[-.046,.003],[-.044,.048],[-.035,.056],[-.014,.055],[.018,.041]],12,
        ([v,r],t)=>point(.13*a+r*cos(t),v,r*sin(t)),([v])=>v<-.04?black:c,320);
    }
    const start=[x-.162,y+.077,z-.06],coil=[];
    for(let j=0;j<=42;j++){
      const t=j/42,a=14*pi*t;
      coil.push([x-.231-.069*sin(pi*t)+.014*cos(a),y+.023+.014*sin(a),z-.091+.273*t]);
    }
    const end=answered?[[x-.17,y+.028,z+.39],[x-.077,y-.09,z+.51],point(.16,0,0)]:[point(-.164,.007,.021)];
    wiring([start,...coil,...end],.009,black);
  }
  function stationery(x,y,z,c=green){
    m.shadow(x,y+.004,z,.211,.195);
    turned(x,z,[[y,.051],[y+.014,.054],[y+.123,.058],[y+.132,.06],[y+.135,.052],[y+.06,.047,.047,.4]],c,12,306);
    for(let j=0;j<6;j++){
      const u=sin(j*2.4),v=cos(j*2.4),h=y+.194+.052*sin(4*j)**2;
      line([x+.016*u,y+.041,z+.016*v],[x+.074*u,h,z+.074*v],.012,[brass,rust,iron,0xd78f32][j%4]);
      line([x+.074*u,h,z+.074*v],[x+.078*u,h+.015,z+.078*v],.008,bone);
    }
  }
  function spectacles(x,y,z){
    for(const a of [-1,1]){
      const u=x+a*.044;
      const p=t=>[u+.039*cos(t),y+.013+.008*sin(t),z+.029*sin(t)];
      for(let j=0;j<14;j++)line(p(j*pi/7),p((j+1)*pi/7),.004,brass);
      wiring([[u+.04*a,y+.013,z],[x-.034*a,y+.008,z-.028],[x-.05*a,y+.005,z-.018]],.005,black);
    }
    line([x-.009,y+.014,z],[x+.009,y+.014,z],.005,brass);
  }
  function vial(x,y,z,c,cap=bone){
    turned(x,z,[[y,.037],[y+.008,.044],[y+.108,.044],[y+.124,.038],[y+.132,.023],[y+.148,.022]],c,12);
    m.cone(x,y+.147,z,.029,.029,.033,cap,12);
    m.cone(x,y+.029,z,.045,.045,.065,0xe8dbc4,12);
    m.cone(x,y+.077,z,.046,.046,.009,cap===bone?rust:green,12);
  }
  function shell(width,north,h,floor,ft,top,lower,wt,skirt=8,scale=3){
    W=width; N=north; H=h;
    const d=S-N,z=(S+N)/2;
    flat(0,0,z,W*2,d,...floorFinish(floor,ft),2*W/scale,d/scale);
    flat(0,H,z,W*2,d,0x848582,visits[id]?0:wt,W,d/2);
    for(const s of [-1,1]){
      const x=s*W,Z=s<0?N:S;
      wall(0,Z+s*.15,W*2,.3,H);
      const east=(wing||multi)&&s>0;
      if(residential&&east)partition(W+.1,(N+jamb)/2,.2,jamb-N,top,lower,wt,skirt);
      else if(east)divider(W+.1,N,S,wing[1],true);
      else if(id==='mall'){
        for(const [a,bottom] of [[N,-10.96],[-6.2,-.62],[4.125,S]]){
          const mid=(a+bottom)/2;
          wall(x-.15,mid,.3,bottom-a,H);
          b(x-.1,H/2,mid,.2,H,bottom-a,...wallFinish(top,wt),2.6);
        }
        b(x-.1,11.31,z,.2,4.52,d,top);
      }else {
        wall(x+s*.15,z,.3,d+.5,H);
        b(x+.1*s,H/2,z,.2,H,d,...wallFinish(top,wt),2.6);
      }
      if(s===-1&&id==='church'){
        const x=4.7,r=.92;
        b((-W+x-r)*.5,H/2,N-.1,x-r+W,H,.2,...wallFinish(top,wt),2.6);
        b((W+x+r)*.5,H/2,N-.1,W-x-r,H,.2,...wallFinish(top,wt),2.6);
        b(x,(H+3.68)*.5,N-.1,r*2,H-3.68,.2,...wallFinish(top,wt),2.6);
      }else b(0,H/2,Z+.1*s,W*2,H,.2,...wallFinish(top,wt),2.6);
      if(lower){
        if(!east&&id!=='mall')b(x-.02*s,.69,z,.05,1.38,d,lower,skirt===11?264:skirt===6?269:skirt,2.1);
        b(0,.69,Z-.02*s,W*2,1.38,.05,lower,skirt===11?264:skirt===6?269:skirt,2.1);
      }
      for(const y of lower?[.095,1.39,H-.1]:[.095,H-.1]){
        if(!east&&id!=='mall')b(x-.042*s,y,z,.092,y<1?.19:.08,d,iron,10);
        if(!(s===-1&&id==='church'))b(0,y,Z-.042*s,W*2,y<1?.19:.08,.092,iron,10);
      }
    }
    const exit=door(0,'exit','ВЫХОД',id==='lab'||id==='bunker'||id==='cellar',S,id==='church'||id==='hall'?2.17:id==='mall'||id==='market'?2.61:1.73);
    if(id==='mall')Object.assign(exit,{portal:'paris',entry:[0,5,0],label:'Выйти · Ленинский проспект'});
    if(id==='church')Object.assign(exit,{portal:'west',entry:[0,5,0],label:'Выйти · Западный портал'});
    if(!['cellar','lab','bunker'].includes(id)){
      const w=id==='mall'||id==='market'?2.58:1.93;
      flat(0,.026,S-.881,w,.948,0x272727,5,2,.8);
      for(let j=0;j<10;j++)flat(0,.028,S-.47-j*.088,w-.075,.026,0x4a4640,10);
      // Streaks of washed-out salt near external doors.
      for(let i=0;i<5;i++){
        const X=.148*(i%2?1:-1)+.064*sin(i),Z=S-1.442-.328*i;
        m.shadow?.(X,.032,Z,.186,.235);
        m.shadow?.(X,.032,Z+.134,.144,.139);
        flat(X-.051,.033,Z+.127,.016,.034,0xbfb5a6,5,.2,.3,.15*i);
      }
    }
  }
  function board(z=2.4,x=-W+.09){
    const framed=['church','hall','tower'].includes(id);
    const printed=['school','police','market','hospital'].includes(id);
    const clinical=id==='hospital'||id==='lab';
    const frame=clinical?0xa4b7b0:framed?0x674537:0x313738;
    b(x-.033,1.57,z,.186,1.55,1.25,frame,framed?8:10);
    b(x+.06,1.57,z,.03,1.44,1.14,clinical?0x38545c:0x89735e,framed?8:6);
    if(framed)for(let s of [-1,1]){
      b(x+.091,1.565,z+s*.55,.058,1.44,.038,brass,10);
      b(x+.091,1.565+s*.703,z,.058,.043,1.12,brass,10);
    }
    wall(x,z,.27,printed?1.74:1.32,id==='market'?2.4:2.06);
    if(id==='market'){
      for(let j of [-1,1])b(x,.53,z+j*.53,.087,1.061,.086,iron,10);
    }
    if(printed){
      // Pinned notices, one torn from the corner. No cloned printed sheets.
      for(let j of [-1,1]){
        const Z=z+j*.688,Y=j<0?1.365:1.783;
        side(x+.079,Y,Z,.356,.483,0x524739,5);
        side(x+.083,Y,Z,.336,.461,j<0?0xcacfbe:0xdccea8,5);
        side(x+.085,Y+.146,Z,.28,.036,j<0?0x43566d:rust,0);
        for(let i=0;i<7;i++)side(x+.087,Y+.096-i*.037,Z+.019*sin(i),.196+cos(i*.864)*.076,.011,0x554f43);
        b(x+.098,Y+.19,Z-.123,.036,.023,.023,rust);
      }
      const A=x+.083;
      m.tri([A,1.192,z+.454],[A,1.192,z+.717],[A,1.013,z+.71],bone,5);
    }
    side(x+.09,1.57,z,.86,1.22,0xfff2d8,media.detail);
    if(id==='cellar')for(let j=0;j<12;j++)b(x+.118,1.577+.476*cos(j*pi/6),z+.467*sin(j*pi/6),.042,.038,.038,iron);
    for(let i of [-1,1])for(let j of [-1,1])b(x+.11,1.57+i*.57,z+j*.39,.04,.026,.026,black);
    if(id==='lab'){
      for(let j=0;j<3;j++){
        const Z=z-.464+j*.481;
        wiring([[x+.031,2.31,Z],[x+.09,2.69,Z],[x+.07,2.95,Z+.248],[x+.08,3.54,Z+.271]],.043,j===1?rust:black);
      }
    }
    const neon=clinical?0xa5fcf1:id==='cellar'?0xff8a54:0xffd498;
    b(x+.07,2.41,z,.23,.09,1,framed?brass:black,10);
    b(x+.1,2.35,z,.12,.04,.8,neon,-1);
    light(x+.35,2.17,z,2.65,neon,0);
    m.glow(x+.165,2.329,z,.21,neon);
    spot('detail',x+.27,z,[x+.101,1.57,z],pi/2);
  }
  function pane(s,z,w=2,h=2,y=2.07){
    const x=s*(W-.15);
    b(x+s*.051,y,z,.212,h+.16,w+.16,0x393839,8);
    side(x-s*.063,y,z,w,h,0xc0d5e0,16);
    b(x-.08*s,y-h/2-.055,z,.35,.11,w+.28,0xb6b8af,8);
    for(let i=-1;i<=1;i++)b(x-.09*s,y,z+i*w*.494,.06,h,.048,0x706c60,8);
    b(x-.093*s,y+.13*h,z,.06,.045,w,0x716c5f,8);
    windowLight(x-s*.066,y,z,w,h,-s);
    // A clerestory can be directly above a passage. Keep the high glass
    // and sill, but only mount a ground-floor radiator on a solid wall.
    if(s>0&&wing?.[1].some(([centre,width])=>Math.abs(centre-z)<(width+w+.15)/2))return;
    // A solid sill and the cast iron below share the clearance envelope.
    wall(x-.08*s,z,.35,w+.28,1.02);
    for(const a of [-1,1]){
      b(x-.004*s,.391,z+a*w*.33,.334,.059,.058,iron,10);
      b(x+.12*s,.506,z+a*w*.33,.06,.36,.105,iron,10);
    }
    const n=Math.floor(w/.095);
    for(let i=0;i<n;i++)b(x-.09*s,.49,z+(i-n/2)*.095,.19,.56,.07,0x8e9692,10);
    b(x-.074*s,.71,z,.14,.069,w+.15,iron,10);
  }
  function tube(x,z,on=true,y=H-.28){
    for(let a of [-1,1])line([x,y,z+.56*a],[x,H,z+.56*a],.022,iron);
    pad(x,y+.014,z,.391,.086,1.68,0x586165,.017,306);
    b(x,y-.034,z,.362,.014,1.593,on?bone:iron,10);
    for(let a of [-1,1]){
      const X=x+.105*a;
      for(let s of [-1,1])pad(X,y-.064,z+s*.761,.072,.097,.057,0x766f64,.012,306);
      loft([-.739,.739],10,(k,t)=>[X+.025*cos(t),y-.081+.025*sin(t),z+k],()=>on?0xddfaff:0x9b9e97,on?-1:306);
    }
    if(on)light(x,y-.22,z,5.9,0xc4e6ed,.33);
    overhead.push([x-.236,x+.236,z-.85,z+.85,y-.141]);
  }
  function plumbing(s=1){
    for(let j=0;j<3;j++){
      const x=(W-.34-j*.21)*s;
      b(x,H-.31,(N+S)/2,.136,.136,S-N,[iron,rust,green][j],10);
      for(let z=N+.6;z<S;z+=2.54)b(x,H-.31,z,.17,.17,.08,0x847865,10);
    }
    for(let z=N+.6;z<S;z+=2.54)b(s*(W-.57),H-.43,z,1,.08,.07,iron,10);
  }
  function sconce(x,z,y,color=0xffd490){
    b(x,y,z-.03,.109,.438,.193,0x75543b,10);
    line([x,y-.16,z],[x,y-.104,z+.239],.036,brass,10);
    round(x,y-.131,z+.247,.114,.061,.079,brass,7);
    turned(x,z+.247,[[y-.054,.055],[y-.01,.082],[y+.127,.079],[y+.168,.055]],color,12,-1);
    m.cone(x,y+.165,z+.247,.093,.041,.045,brass,12);
    for(const s of [-1,1])line([x+.067*s,y-.067,z+.286],[x+.067*s,y+.18,z+.286],.009,brass);
    light(x,y+.039,z+.343,2.053,color,.45);
  }
  // Small-scale fittings on the vertical edges of interior windows.
  function reveal(x,z,w,h,y,s,tint,blinds=false){
    for(let a of [-1,1]){
      b(x,y,z+a*w*.49,.074,h,.057,tint,8);
      b(x,y+a*h*.5,z,.076,.064,w+.062,tint,8);
    }
    b(x,y,z,.08,h,.073,tint,8);
    b(x,y+h*.192,z,.08,.059,w,tint,8);
    if(blinds){
      for(let i=0;i<8;i++){
        const Y=y+h/2-.078-i*.082;
        q([x-.09*s,Y,z-w*.5],[x-.09*s,Y,z+w*.5],[x-.04*s,Y+.054,z+w*.5],[x-.04*s,Y+.054,z-w*.5],i%2?0x727c79:0x95abac,10,2,.07);
      }
      b(x-.085*s,y+h*.5-.571,z+w*.416,.017,1.194,.013,0xbfb5ac,5);
      b(x-.085*s,y+h*.5-1.189,z+w*.416,.031,.087,.031,0x89857e,5);
    }
  }
  function counterLight(x,z,w,reach,y=2.489){
    b(x,y,z,w,.071,.116,0x303636,10);
    b(x,y-.046,z+.027,w-.14,.031,.06,0x92d6dc,-1);
    for(const s of [-1,1]){
      const u=x+s*(w*.5-.112);
      b(u,y+.031,z,.027,.154,.021,iron,10);
      b(u,y+.091,z-reach/2,.027,.032,reach+.014,iron,10);
    }
  }
  function clock(x,y,z,r,depth=.156){
    if(y-r<1.8)wall(x,z-depth/2,r*2,depth+.06,y+r);
    b(x,y,z-depth/2+.001,r*.83,r*.82,depth,iron,10);
    disc(x,y,z,r*1.04,iron,0,20);
    disc(x,y,z+.009,r,0xebe4cd,5,20);
    for(let i=0;i<12;i++){
      const p=sin(i*pi/6),q=cos(i*pi/6);
      line([x+p*r*.77,y+q*r*.77,z+.016],[x+p*r*.934,y+q*r*.934,z+.016],.018,black);
    }
    line([x,y,z+.023],[x+r*.073,y+r*.586,z+.023],.025,black);
    line([x,y,z+.024],[x+r*.816,y+r*.164,z+.024],.023,black);
    line([x,y,z+.029],[x-r*.562,y-r*.411,z+.029],.014,rust);
    disc(x,y,z+.044,r*.113,brass,0,8);
  }
  function paper(x,z,y=.02,count=9,r=1.6){
    for(let i=0;i<count;i++)flat(x+(rand()*2-1)*r,y+i*.0008,z+(rand()*2-1)*r,.21,.29,rand()<.25?0xac9f87:0xd9d3bf,14,1,1,rand()*3);
  }
  // Bent plywood, varnished oak and moulded waiting-room vinyl have
  // different silhouettes even at the small interior camera scale.
  const pad=(...a)=>m.cushion(...a)
  // Sections run from the bottom up the outer wall, then down into a hollow.
  // Compute the normals from neighbouring sections (including the folds).
  function loft(rows,n,point,colour,material=320){
    const grid=rows.map((r,j)=>Array.from({length:n},(_,i)=>point(r,2*pi*i/n,j)));
    const data=grid.map((ring,j)=>ring.map((p,i)=>{
      const a=ring[(i+1)%n],b=ring[(i+n-1)%n],c=grid[Math.min(j+1,rows.length-1)][i],d=grid[Math.max(0,j-1)][i];
      const u=c[0]-d[0],v=c[1]-d[1],w=c[2]-d[2],X=a[0]-b[0],Y=a[1]-b[1],Z=a[2]-b[2];
      const normal=[v*Z-w*Y,w*X-u*Z,u*Y-v*X],len=hypot(...normal)||1;
      return [p,normal.map(k=>k/len),colour(rows[j],2*pi*i/n,j),material];
    }));
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,a=data[j-1],b=data[j];
      for(const p of [a[i],a[k],b[k],a[i],b[k],b[i]])m.smooth(...p);
    }
  }
  function turned(x,z,rows,c,n=18,t=320){
    loft(rows,n,([y,w,d=w,shade,Z=0],a)=>[x+w*cos(a),y,z+Z+d*sin(a)],r=>tint(c,r[3]??1),t);
  }
  function coat(x,z,top,yaw,c,style,numbered){
    const L=[1.11,1.26,.94,1.18][style%4];
    m.at(x,z,yaw,base+top);
    const fold=(a,h)=>.012*sin(9*a+h*1.7+style)+.009*cos(14*a-h*.8);
    const panel=[[-L,.238,.117,.69],[-L+.023,.24,.122,.94],[-L+.19,.231,.118,1],[-.65,.209,.111,.96],[-.49,.179,.104,.81],[-.435,.186,.12,.97],[-.29,.21,.128,.93],[-.188,.229,.113,.92],[-.127,.211,.098,1],[-.069,.124,.084,.9],[-.052,.08,.066,.54]];
    loft(panel,32,([h,w,d],a,j)=>{
      const k=fold(a,h)*(j>7?.28:1),sag=j<3?.019*cos(3*a+style):0;
      return [(w+k)*cos(a)+.026*h,h+sag,(d+k)*sin(a)+.016*h*h];
    },([h,w,d,f],a)=>tint(c,f*(.93+6*fold(a,h))),319);
    turned(0,0,[[-.134,.132,.107,.69],[-.107,.145,.105,1],[-.028,.105,.093,1.29],[-.015,.095,.085,1.22],[-.021,.067,.053,.5],[-.083,.062,.047,.29]],c,16,319);
    for(const s of [-1,1]){
      const sleeve=[[-.805,.055,.063,.58,.234,.104],[-.785,.061,.067,.95,.234,.1],[-.724,.064,.071,.98,.239,.088],[-.702,.058,.067,.71,.24,.085],[-.59,.066,.081,.97,.246,.047],[-.502,.076,.085,.77,.247,.026],[-.477,.072,.089,.98,.247,.02],[-.442,.063,.078,.75,.242,.012],[-.367,.081,.093,1,.237,.01],[-.21,.087,.102,.94,.203,0],[-.146,.074,.082,1,.185,0],[-.101,.039,.056,1,.166,0],[-.095,.012,.027,.91,.151,0]];
      loft(sleeve,12,([h,w,d,f,u,v],a)=>[s*u+w*cos(a),h+.032*s*(h+.16)+.009*sin(a*3+h*4),v+d*sin(a)],([h,w,d,f],a)=>tint(c,f*(.94+.08*cos(4*a+h))),319);
      // Folded revers and the notch at the gorge.
      const lapel=[[.068,-.025,.07],[.148,-.117,.102],[.096,-.131,.134],[.161,-.164,.106],[.008,-.409,.141],[.027,-.161,.149]].map(([u,h,v])=>[s*u,h,v]);
      for(const [a,b,d,f] of [[0,1,2,1.35],[0,2,5,1.19],[2,3,4,1.28],[2,4,5,1.09]])m.tri(lapel[a],lapel[b],lapel[d],tint(c,f));
      line(lapel[3],lapel[4],.005,tint(c,.6));
      line([.081*s,-.589,.12],[.166*s,-.66,.102],.028,tint(c,.63));
      line([.081*s,-.58,.126],[.166*s,-.651,.11],.021,tint(c,1.2));
      line([s*.245,-.75,.166],[s*.244,-.75,.175],.017,brass);
    }
    line([.011,-.399,.143],[-.021,-L+.021,.148],.008,tint(c,.55));
    for(let j=0;j<4;j++){
      const y=-.409-j*.148;
      disc(.033,y,.147,.016,black,0,9);disc(.031,y+.003,.149,.011,0xb6a082,0,8);
    }
    if(style===2){
      // A folded scarf breaks the repeated silhouettes along the rail.
      const wool=0x9d6753;
      turned(0,.004,[[-.156,.136,.128,.73],[-.103,.153,.144],[-.064,.143,.133],[-.038,.106,.109,.86]],wool,18,319);
      for(let i=0;i<10;i++){
        const p=(j,s)=>[.1+.043*s-.051*sin(j*.26),-.091-.048*j,.156+.012*cos(j*.63+s*.66)];
        q(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),i===8?bone:wool,5,.16,.09);
        line(p(10,-1+i*.2),p(10.47,-1+i*.2),.004,wool);
      }
    }
    if(style%2===1){
      turned(-.012,0,[[-.534,.202,.125,.6],[-.528,.201,.132,1],[-.469,.198,.136,1.04]],c,24,319);
      for(const a of [-1,1]){
        line([a*.048,-.539,.144],[a*.048,-.464,.144],.009,brass);
        line([-.048,-.501+a*.036,.144],[.048,-.501+a*.036,.144],.009,brass);
      }
    }
    if(numbered){
      line([-.089,-.091,.118],[-.103,-.239,.153],.005,brass);
      disc(-.103,-.254,.157,.046,brass);
      m.label(-.103,-.254,.16,.061,.047,'13','#2b1f18','#dab172',0,'paper');
      line([-.133,-.28,.162],[-.089,-.264,.162],.002,0x68411f);
    }
    m.at(0,0,0,base);
  }
  function chair(x,z,c=oak,s=1){
    const pupil=id==='school'
    wall(x,z,.49,.5,.95)
    if(id==='sweet'||residential||id==='skipper'||id==='keysdesk'){
      // Steam-bent back, upholstered seat and a low circular stretcher.
      const stain=id==='sweet'?0x794329:0x684731;
      for(const a of [-1,1])for(const j of [-1,1]){
        const u=x+.184*a,v=z+.167*j;
        line([u,0,v],[x+.151*a,.438,z+.147*j],.032,stain,8);
        m.shadow(u,.023,v,.166,.166);
      }
      turned(x,z,[[.212,.233,.208],[.232,.233,.208]],stain,16,307);
      turned(x,z,[[.397,.23,.22,.71],[.438,.249,.235],[.453,.234,.227]],stain,20,307);
      turned(x,z,[[.446,.222,.218],[.475,.226,.221],[.497,.201,.198],[.509,.012,.014]],c,20,308);
      for(const [w,h] of [[.192,.535],[.113,.396]]){
        const p=t=>[x+w*cos(t),.421+h*sin(t),z+s*(.138+.106*sin(t))];
        for(let i=0;i<16;i++)line(p(i*pi/16),p((i+1)*pi/16),.028,stain,8);
      }
      return;
    }
    if(['police','hall','bureau','stacks','lecture','mall'].includes(id)){
      const leather=id==='hall'?0x5c3329:c;
      turned(x,z,[[0,.263],[.034,.261],[.062,.116],[.12,.044],[.352,.044],[.414,.134]],iron,14,306);
      pad(x,.449,z,.535,.127,.508,leather,.058,308);
      pad(x,.735,z+s*.222,.513,.548,.123,leather,.058,308);
      for(const a of [-1,1]){
        const u=x+.25*a;
        line([u,.396,z+.141*s],[u,.664,z+.19*s],.026,iron);
        line([u,.415,z-.177*s],[u,.66,z-.151*s],.026,iron);
        pad(u,.668,z,.064,.06,.394,oak,.024,307);
        for(let i=0;i<3;i++)disc(x+a*.113,.593+i*.149,z+s*.158,.012,black,0,8);
      }
      return;
    }
    for(let i of [-1,1]){
      const u=x+i*.194
      for(const j of [-1,1])line([u,.41,z+j*.19],[u+.023*i,.016,z+.21*j],.032,iron,10)
      line([u,.403,z+.176*s],[u,.89,z+.25*s],.032,iron,10)
    }
    pad(x,.461,z,.496,pupil?.058:.104,.49,c,.046,pupil?307:308)
    const p=(j,high,f)=>{
      let k=j/8-.5
      return [x+k*.51,.684+high*(pupil?.201:.268)-.039*k*k,z+s*(.224+.033*high-.18*k*k+f)]
    }
    for(let j=0;j<8;j++){
      for(const h of [-.031,.031])q(p(j,0,h),p(j+1,0,h),p(j+1,1,h),p(j,1,h),c,pupil?8:5,.075,.29)
      for(const v of [0,1])q(p(j,v,.031),p(j+1,v,.031),p(j+1,v,-.031),p(j,v,-.031),tint(c,v?1.12:.84))
    }
    for(let i of [0,8]){
      q(p(i,0,.031),p(i,1,.031),p(i,1,-.031),p(i,0,-.031),tint(c,.73))
      const [u,h,v]=p(i===0?1:7,.58,.033)
      face(u,h,v,.019,.019,brass)
    }
  }
  function bench(x,z,w,clr=oak,s=1){
    const ledge=id==='church'?.16:0
    wall(x,z+s*ledge/2,w,.56+ledge,1)
    const church=id==='church',soft=id==='police'||id==='hospital'||id==='mall'
    for(let a of [-1,1]){
      const X=x+a*(w*.5-.089)
      b(X,.277,z,.109,.53,.374,clr,8)
      b(X,.058,z,.157,.117,.603,tint(clr,.82),8)
      if(church){
        b(X,.584,z,.126,.222,.532,clr,8)
        b(X,.695,z,.151,.062,.589,tint(clr,1.21),8)
        round(X,.72,z+.19*s,.059,.046,.263,clr,6)
        round(X,.984,z+.19*s,.048,.009,.087,brass,6)
      }
    }
    if(soft){
      const count=Math.max(1,Math.round(w/.6))
      for(let j=0;j<count;j++){
        const X=x-w/2+w*(j+.5)/count
        pad(X,.474,z,w/count-.01,.133,.508,clr,.063,308)
        pad(X,.799,z+s*.234,w/count-.01,.503,.133,clr,.063,308)
      }
    }else{
      b(x,.45,z,w,.092,.539,clr,8)
      b(x,.781,z+s*.24,w,.563,.092,clr,8)
      pad(x,1.055,z+s*.24,w+.04,.079,.153,tint(clr,1.15),.039)
      b(x,.58,z+s*.241,w,.04,.109,tint(clr,.68),8)
      if(church){
        const n=Math.max(1,Math.round(w/.91))
        for(let i=0;i<n;i++){
          const X=x+w*((i+.5)/n-.5)
          for(let side of [-1,1]){
            face(X,.804,z+s*.24+side*.051,w/n-.131,.322,tint(clr,.73),8)
            face(X,.804,z+s*.24+side*.057,w/n-.168,.283,tint(clr,.92),8)
          }
        }
        b(x,.645,z+s*.36,w-.21,.046,.179,clr,8)
      }
    }
  }
  function desk(x,z,w=2.1,wood=oak,h=.84){
    wall(x,z,w,1.02,h)
    const clinical=['hospital','lab','bunker','service'].includes(id);
    const cafe=id==='sweet'&&w<1.6;
    const writing=['church','hall','tower','stacks','keysdesk','skipper','gilding'].includes(id)||residential;
    if(cafe){
      turned(x,z,[[0,.375,.352,.58],[.045,.38,.35],[.061,.342,.315],[.112,.149,.143],[.182,.078],[.664,.059],[.729,.147],[h-.069,.229]],iron,16,306);
      m.cone(x,h-.087,z,.229,.23,.074,iron,16);
      turned(x,z,[[h-.074,w/2-.053,.462,.59],[h-.05,w/2,.51],[h-.027,w/2,.51],[h-.005,w/2-.014,.501],[h,w/2-.03,.486],[h,.001,.001]],0x89583a,32,307);
      return;
    }
    pad(x,h-.034,z,w,.068,1.02,clinical?0xa9b8b9:wood,.019,clinical?306:307);
    if(!clinical){
      flat(x,h+.001,z,w-.046,.978,0xfff8ec,267);
      b(x,h-.071,z,w-.068,.022,.968,tint(wood,.63),8);
    }
    if(clinical){
      for(const a of [-1,1]){
        const u=x+a*(w*.5-.091);
        for(const s of [-1,1]){
          const v=z+s*.413;
          m.cone(u,.03,v,.026,.026,h-.094,iron);
          m.cone(u,.005,v,.034,.033,.049,black);
        }
        line([u,.214,z-.417],[u,.214,z+.417],.038,iron);
        pad(x+a*w*.233,h-.161,z,w*.442,.166,.858,wood,.019,306);
        line([x+a*w*.233-.104,h-.144,z+.453],[x+a*w*.233+.104,h-.144,z+.453],.024,iron);
      }
      line([x-w*.5+.094,.218,z-.391],[x+w*.5-.094,.218,z-.391],.036,iron);
      return;
    }
    if(writing){
      for(const a of [-1,1]){
        const u=x+a*(w*.5-.114);
        for(const s of [-1,1]){
          const v=z+s*.398;
          turned(u,v,[[0,.042],[.054,.043],[.085,.031],[.158,.048],[.197,.039],[h-.37,.061],[h-.345,.075],[h-.299,.053],[h-.26,.073],[h-.077,.07]],wood,10,307);
          m.cone(u,.011,v,.044,.043,.039,brass);
          m.shadow(u,.022,v,.245,.238);
        }
        b(u,h-.154,z,.089,.147,.792,wood,8);
        b(x,h-.154,z+a*.399,w-.216,.143,.086,wood,8);
        for(const s of [-1,1]){
          const X=x+s*(w/4-.095);
          pad(X,h-.157,z+a*.448,w/2-.229,.124,.037,tint(wood,1.16),.012);
          line([X-.07,h-.159,z+a*.482],[X+.07,h-.159,z+a*.482],.019,brass);
          for(const j of [-1,1])line([X+j*.067,h-.156,z+a*.456],[X+j*.067,h-.156,z+a*.482],.018,brass);
        }
      }
      if(!residential)flat(x,h+.003,z,w*.59,.661,0x405148,5,1.4,.91);
      return;
    }
    if(id==='school'){
      for(const s of [-1,1]){
        const X=x+s*(w/2-.138)
        b(X,.058,z,.069,.074,.873,iron,10)
        for(let j of [-1,1]){
          round(X,.032,z+j*.336,.032,.029,h-.094,iron,8)
          b(X,.034,z+j*.39,.087,.067,.111,black,10)
        }
      }
      pad(x,.474,z-.339,w-.197,.29,.068,tint(wood,.74),.017)
      pad(x,h-.203,z,w-.28,.043,.735,tint(wood,.62),.015)
      pad(x,h-.249,z+.257,w-.23,.059,.042,iron,.016,306)
      return
    }
    b(x,h/2,z+.33,w-.11,h-.1,.1,wood,8)
    for(const i of [-1,1]){
      const X=x+i*(w/2-.219)
      b(X,h/2,z,.36,h-.082,.82,wood,8)
      b(X,.024,z,.322,.048,.741,tint(wood,.63),8)
      for(let j=0;j<3;j++){
        const Y=h*(.2+.276*j)
        b(X,Y,z+.422,.341,h*.245,.062,wood,8)
        for(const a of [-1,1])line([X+a*.061,Y,z+.453],[X+a*.061,Y,z+.49],.018,brass)
        line([X-.07,Y,z+.49],[X+.07,Y,z+.49],.021,brass)
      }
    }
  }
  function blanket(x,z,w,d,y,c,across=false){
    // A cloth surface sags over the mattress on both sides. Compute normals
    // along the continuous folds to avoid ridges of separate prisms.
    const u=across?d:w,v=across?w:d
    function point(i,j){
      const t=i/18,k=j/8-.5
      const end=Math.max(0,Math.abs(k)-.36)/.14
      const a=u*(t-.5)+.013*sin(k*9+t*6)
      const b=v*(k-.027*end*Math.sign(k))
      const q=sin(26*t+k*4+x)*.021+.019*cos(41*t-2*k+z)+.022*cos(k*8+t)
      const h=y+q-.232*end**2+.058*sin(pi*t)**4
      return across?[x+b,h,z+a]:[x+a,h,z+b]
    }
    function vertex(i,j){
      const n=(A,B)=>B.map((f,k)=>f-A[k])
      const [a,b,e]=n(point(i-.05,j),point(i+.05,j)),[f,g,h]=n(point(i,j-.05),point(i,j+.05))
      let normal=[e*g-b*h,a*h-e*f,b*f-a*g],L=hypot(...normal)*(across?-1:1)
      m.smooth(point(i,j),normal.map(k=>k/L),j<=1||j>=7?tint(c,.87):c,308)
    }
    for(let i=0;i<18;i++){
      for(let j=0;j<8;j++){
        vertex(i,j);vertex(i+1,j);vertex(i+1,j+1);vertex(i,j);vertex(i+1,j+1);vertex(i,j+1)
      }
      for(const k of [0,8])line(point(i,k),point(i+1,k),.012,tint(c,.76),5)
    }
    for(const i of [0,18])for(let j=0;j<8;j++){
      const a=point(i,j),b=point(i,j+1)
      q(a,b,[b[0],y-.131,b[2]],[a[0],y-.131,a[2]],tint(c,.73),5)
    }
  }
  // Removable sheets are drawn with the live props. Preserve the same
  // static mesh (and therefore the same lightmap) for every save.
  function looseSheet(start,spot,anchor){
    spot.loose=m.v.slice(start)
    if(Array.isArray(m.v))m.v.length=start
    else m.used=start
    spot.anchor=anchor
  }
  function note(x,z,c=oak,h=.84){
    const table=['school','hall','church','tower','police'].includes(id);
    const journal=['church','tower','school','bunker'].includes(id);
    if(table)desk(x,z,2.18,c,h);
    else if(id==='cellar'){
      block(x,z,2.15,h-.12,.94,0x776b59,21);
      b(x,h-.064,z,2.26,.126,1.06,0xc0ad8e,21);
    }else{
      const pale=['hospital','mall'].includes(id);
      block(x,z,2.12,h-.092,1.04,c,pale?11:23);
      pad(x,h-.045,z,2.24,.088,1.11,pale?0xe0d5c0:0xa7a699,.03,306);
      b(x,h-.124,z+.516,2.13,.052,.04,pale?0x8cadac:0x9a6532,10);
      if(id==='mall')sign(x,h*.47,z+.53,1.73,.34,'ИНФОРМАЦИЯ','#e1bf8e','#39222a');
    }
    const y=h+.016,start=m.v.length;
    if(journal){
      b(x,y,z+.145,.634,.032,.448,id==='school'?0x567b68:0x653329,8);
      b(x,y+.031,z+.145,.596,.027,.41,bone);
      flat(x-.151,y+.048,z+.145,.284,.39,bone,14);
      flat(x+.147,y+.048,z+.145,.284,.39,0xfffcf4,media.note);
      b(x,y+.048,z+.138,.013,.013,.417,0x8d825e);
      b(x+.213,y+.05,z+.381,.043,.005,.139,rust);
    }else if(id==='market'){
      flat(x,y,z+.078,.42,.314,0x262727,10);
      flat(x,y+.004,z+.202,.108,.396,0xf5ebd6,media.note);
      b(x,y-.064,z+.416,.11,.143,.011,bone);
    }else{
      flat(x,y,z+.17,.457,.48,0x59402d,8,1,1,-.12);
      flat(x,y+.012,z+.187,.31,.4,0xfff9d1,media.note,1,1,-.12);
      b(x-.25,y+.009,z+.18,.016,.018,.23,brass,10);
    }
    const page=spot('note',x,z+.21,[x+(journal?.144:0),y+(journal?.056:.026),z+.174])
    looseSheet(start,page,page.pos)
    if(id==='cellar'){
      b(x-.638,y+.156,z,.562,.32,.31,iron,23);
      for(const a of [-1,1]){
        const u=x-.638+a*.14;
        disc(u,y+.322,z+.128,.136,0x222326);
        hoop(u,y+.322,z+.131,.14,0xb7b5af,.018,12);
        for(let i=0;i<3;i++)line([u,y+.322,z+.143],[u+.12*cos(i*pi*2/3),y+.322+.12*sin(i*pi*2/3),z+.143],.019,brass);
      }
      candles(x+.735,z-.1,y,4);
    }else if(id==='lab'){
      b(x-.711,h+.12,z,.593,.254,.548,0x9b9790,10);
      b(x-.71,h+.235,z,.437,.05,.251,iron,10);
      face(x-.708,h+.412,z-.134,.345,.317,bone,14);
      b(x+.28,h+.06,z-.341,.063,.071,.036,0xe3312d,-1);
    }else if(id==='market'){
      b(x-.748,h+.067,z,.409,.132,.441,black,10);
      b(x-.742,h+.33,z-.11,.553,.413,.136,iron,10);
      sign(x-.742,h+.33,z-.034,.513,.333,'00.13','#73f8ca','#14242b');
      b(x,h+.063,z-.071,.22,.115,.116,0x4d565f,10);
      for(let j=0;j<4;j++)b(x-.867+j*.078,h+.147,z+.121,.053,.029,.047,j===3?green:bone);
    }else if(['hospital','bunker','police','hall'].includes(id))telephone(x-.681,h,z+.19,id==='hospital'?0xab3426:black,id==='hospital');
    else for(let i=0;i<4;i++)flat(x-.693,y+i*.006,z+.14,.29,.357,bone,14,1,1,.26*rand()-.13);
    if(['hospital','lab','market','mall'].includes(id)){
      const color=id==='hospital'?0x9fe5dc:id==='mall'?0xb3cde4:id==='market'?0xffd9a8:0xe9ba95;
      for(let s of [-1,1])line([x+.618*s,h+1.414,z],[x+.618*s,H,z],.021,iron);
      b(x,h+1.403,z,1.604,.168,.414,iron,10);
      b(x,h+1.3,z,1.47,.062,.28,color,-1);
      light(x,h+1.03,z+.184,3.21,color,0);
      m.glow(x,h+1.267,z,.27,color);
      overhead.push([x-.86,x+.86,z-.24,z+.24,h+1.241]);
    }else if(id==='cellar')light(x+.47,h+.48,z+.08,3.62,warm,0);
    else{
      const X=x+.78;
      const enamel=id==='school'?0x963c2b:green;
      turned(X,z,[[h,.139],[h+.013,.142],[h+.028,.123],[h+.043,.098],[h+.051,.031],[h+.092,.02]],enamel,18,306);
      for(const a of [-1,1]){
        const u=X+.021*a;
        wiring([[u,h+.063,z],[u+.044,h+.487,z-.104],[u-.334,h+.745,z]],.014,brass);
      }
      disc(X+.045,h+.49,z-.078,.037,iron);disc(X+.045,h+.49,z-.071,.016,brass);
      turned(X-.335,z,[[h+.516,.185],[h+.531,.189],[h+.551,.166],[h+.642,.124],[h+.69,.084],[h+.712,.039],[h+.765,.036],[h+.771,.003]],enamel,24,320);
      m.cone(X-.335,h+.508,z,.182,.183,.009,0xffdfa8,20);
      m.cone(X-.335,h+.492,z,.051,.07,.02,0xffe6ce,14,-1);
      wiring([[X+.073,h+.028,z],[X+.147,h+.011,z-.091],[X+.108,h+.01,z-.261],[X-.037,h+.008,z-.474],[X-.042,h-.22,z-.531]],.012);
      light(X-.335,h+.42,z+.05,2.94,warm,0);
      m.glow(X-.335,h+.482,z,.29,warm);
    }
    if(id==='hospital'||id==='lab'){
      vial(x+.79,h,z-.17,0x86441f);
      vial(x+.64,h,z-.036,0x466966,iron);
      pad(x+.68,h+.025,z+.161,.279,.046,.146,bone,.012);
      flat(x+.748,h+.049,z+.161,.056,.145,0xa64133);
    }else if(id==='market'||id==='mall'){
      for(let i=0;i<3;i++){
        const X=x+.54+i*.119;
        m.cone(X,h,z-.134,.056,.056,.139,bone,12);
        m.cone(X,h+.139,z-.134,.014,.014,.004,iron);
      }
      for(let i=0;i<8;i++)m.cone(x+.57+.083*(i%4),h,z+.123+.076*(i>>2),.03,.03,.004*(1+i%4),i%3?brass:iron,10);
    }else if(id!=='cellar'){
      stationery(x+.812,h+.003,z-.305,id==='school'?rust:green);
      spectacles(x+.51,h+.005,z+.263);
    }

  }
  function flag(x,z){
    wall(x+.277,z,.826,.334,2.86);
    round(x,.01,z,.24,.14,.11,brass);b(x,1.43,z,.043,2.86,.043,brass,10);
    for(let i=0;i<3;i++){
      const y=2.57-i*.3,c=[0xe9e5d7,0x374978,0x9c3538][i];
      q([x,y-.3,z],[x+.43,y-.48,z-.1],[x+.43,y-.17,z-.1],[x,y,z],c,5);
      q([x+.43,y-.48,z-.1],[x+.68,y-.78,z+.12],[x+.68,y-.47,z+.12],[x+.43,y-.17,z-.1],c,5);
    }
  }
  // Pixel bounds of each individual wrapping on the four-row shop plate.
  // Map the photographed front onto curved glass or folded board, with
  // separate geometry for the crown corks, screw lids and crimped seams.
  const packages=[
    [10,347,5,92,181,270,359,449,539,628,717,807,897,988,1078,1168,1254],
    [386,674,6,96,189,282,374,461,548,635,722,808,897,986,1075,1163,1254],
    [734,950,2,99,199,295,390,480,572,664,749,831,914,1000,1085,1170,1254],
    [1004,1239,3,102,197,288,379,469,556,641,728,809,894,981,1067,1159,1254]
  ];
  function wrap(A,B,C,D,u,v,U,V,c=0xffffff){
    for(const p of [A,B,C,A,C,D])
      m.point(p,c,270,(p===A||p===D?u:U)/1254,(p===A||p===B?V:v)/1254);
  }
  function grocery(x,y,z,type,variant,scale=1){
    const row=packages[type],j=2+variant%(row.length-3),l=row[j]+4,r=row[j+1]-4;
    const h=[.367,.309,.199,.267][type]*scale,R=[.057,.059,.069,.061][type]*scale;
    const label=(a,b,c,d,u,v,U,V,k)=>wrap(a,b,c,d,l+u*(r-l),row[0]+v*(row[1]-row[0]),l+U*(r-l),row[0]+V*(row[1]-row[0]),k);
    m.shadow(x,y+.002,z,R*3.52,R*3.13);
    if(type===0||type===2){
      const bottle=!type,cap=bottle?0xc7a065:variant%3?0xb99d61:rust;
      const shape=bottle?[[0,.83],[.039,1],[.61,1],[.692,.93],[.782,.62],[.875,.394],[.976,.376]]:[[0,.87],[.053,1],[.769,1],[.87,.91],[.91,.824]];
      const sides=id==='market'?8:10,delta=2*pi/sides;
      const ring=shape.map(([v,w])=>Array.from({length:sides},(_,i)=>{
        const a=i*delta;
        return [x+R*w*cos(a),y+h*v,z+R*w*sin(a)];
      }));
      for(let i=0;i<sides;i++){
        const j=(i+1)%sides;
        for(let k=1;k<shape.length;k++){
          const a=ring[k-1],b=ring[k];
          label(a[i],a[j],b[j],b[i],.5+.49*cos(i*delta),1-shape[k][0],.5+.49*cos(j*delta),1-shape[k-1][0],tint(0xffffff,.66+.34*abs(sin((i+.5)*delta))));
        }
      }
      const cr=R*(bottle?.451:.94);
      m.cone(x,y+h*(bottle?.96:.91),z,cr,cr,h*(bottle?.05:.102),cap,sides);
    }else{
      const paper=type===1,shade=paper?0xd3c5a5:variant%2?0xa58051:0x764d32;
      const d=paper?R:R*.648,t=y+h*(paper?.83:1);
      b(x,(y+t)/2,z,2*R,t-y,d*2,shade);
      const A=x-R,B=x+R,Z=z+d+.001;
      label([A,y,Z],[B,y,Z],[B,t,Z],[A,t,Z],0,paper?.17:0,1,1,0xffffff);
      for(const [u,s] of [[A-.001,1],[B+.001,-1]]){
        label([u,y,z-d*s],[u,y,z+d*s],[u,t,z+d*s],[u,t,z-d*s],.22,paper?.17:0,.9,1,0x939287);
        if(paper)m.tri([u,t,z-d],[u,t,z+d],[u,y+h,z],shade);
      }
      if(paper){
        for(const s of [-1,1])label([A,t,z+s*d],[B,t,z+s*d],[B,y+h,z],[A,y+h,z],0,0,1,.17,0xe6e1d3);
        b(x,y+h,z,2*R,.014,.006,bone);
      }
    }
  }
  // Batons, dark round rye and split rolls. The cuts follow the same
  // domed section as the crust, so they also read at shelf height.
  function loaf(x,y,z,kind,seed){
    const scale=.96+.037*cos(seed*2.7),twist=.12*sin(seed*1.72);
    const w=[.211,.148,.113][kind]*scale,d=[.079,.136,.081][kind]*scale,h=[.142,.177,.105][kind]*scale;
    const c=tint([0xbe722b,0x713720,0xd99042][kind],.952+.098*sin(seed*3.1));
    const at=(u,v,t)=>[x+w*u,y+h*t,z+d*v+twist*w*u];
    loft([[0,.77,.48],[.15,.935,.78],[.38,1,1.15],[.69,.866,1.04],[.917,.5,.92],[1,.001,.89]],12,
      ([t,r],a)=>at(r*cos(a),r*sin(a),t),([,,k],a)=>tint(c,k*(.979+.028*sin(3*a+seed))),319);
    m.shadow(x,y+.001,z,2.52*w,2.52*d);
    const n=[4,3,1][kind];
    for(let i=0;i<n;i++){
      const cut=(j,s)=>{
        const v=j*.21,u=(i-(n-1)*.5)*.367+v*(kind===1?0:.32)+s*(.071-.017*j*j);
        return at(u,v,.406+.62*Math.sqrt(1-u*u-v*v));
      };
      for(let j=-2;j<2;j++)q(cut(j,-1),cut(j,1),cut(j+1,1),cut(j+1,-1),kind===1?0x572e1f:0xffdf9a);
    }
  }
  function coolingRack(x,z,w){
    wall(x,z,w,.489,2.29);
    const silver=0x9b9e96;
    for(const a of [-1,1])for(const s of [-1,1])
      b(x+a*(w*.5-.028),1.145,z+s*.224,.053,2.29,.046,silver,10);
    for(let row=0;row<6;row++){
      const y=.191+.373*row,kind=[1,0,2,0,1,0][row],count=Math.floor((w-.132)/[.45,.322,.252][kind]);
      b(x,y,z,w,.041,.506,silver,10);
      b(x,y+.027,z-.221,w,.094,.035,iron,10);
      b(x,y+.043,z+.242,w,.047,.021,0xc18951,8);
      for(let j=0;j<count;j++){
        const X=x+(j-(count-1)/2)*(w-.13)/count,seed=j*7+row*13+z;
        if(row===0&&j>1||sin(seed*4.77)>.84)continue;
        loaf(X,y+.021,z+(kind===1?.018:.112),kind,seed);
        if(kind!==1&&cos(seed*2.81)<.74)loaf(X,y+.021,z-.089,kind,seed+3);
      }
      if(row===2||row===4){
        b(x,y-.05,z+.251,.235,.127,.013,bone,5);
        for(let k=0;k<3;k++)face(x,y-.068+k*.026,z+.259,.114+.031*k,.009,iron);
      }
    }
    for(const s of [-1,1])b(x+s*(w*.5-.028),2.271,z,.053,.044,.51,silver,10);
    b(x,2.274,z,w,.041,.054,silver,10);
  }
  // Department, then first and last item on the plate. Both faces of
  // a gondola carry the same stock, including the recessed second row.
  function shopRack(x,z,w,n){
    const rowIndex=z>1?0:z< -1?2:1;
    const [title,type,first,last,accent]=(x<0?[
      ['ХЛЕБ',-1,0,0,0x96552e],['ОВОЩНЫЕ КОНСЕРВЫ',2,0,10,0x596f37],['ГОРОШЕК',2,11,13,0x687d43]
    ]:[
      ['ЧАЙ   ·   КАКАО',3,6,13,0x7d4233],['ПЕЧЕНЬЕ',3,0,5,0x98633a],['НАПИТКИ',0,0,13,0x356475]
    ])[rowIndex];
    const bread=type<0,stock=packages[type],count=last+1-first;
    const rail=bread?0xb67c48:0xbdb9ad,material=bread?8:10;
    for(const a of [-1,1]){
      const X=x+a*(w*.5-.035);
      b(X,1.043,z,.07,2.086,.558,rail,material);
      b(X+.039*a,1.051,z,.017,1.886,.52,accent);
      // A framed wrapper on each end panel. Select one whole package,
      // never a bottle fragment stretched to the height of the case.
      if(!bread){
        const j=first+2+(a>0?1:0),h=[1.49,1.28,.97,1.094][type]/2;
        const u=X+.049*a,p=(s,v)=>[u,1+v*h,z+s*.222*a];
        wrap(p(1,-1),p(-1,-1),p(-1,1),p(1,1),stock[j]+3,stock[0],stock[j+1]-3,stock[1],0xf7eed4);
      }else{
        side(X+.049*a,1.02,z,.457,1.53,0xedc480,8);
        for(let i=0;i<8;i++){
          const y=.424+i*.141,u=X+.057*a;
          for(const k of [-1,1])line([u,y,z],[u,y+.147,z+.135*k],.052,0x916037);
        }
      }
      for(const y of [.137,1.958])b(X+.051*a,y,z,.017,.041,.521,0xf5c24d);
    }
    b(x,1.01,z,w-.114,1.97,.027,bread?0x603e24:0x363639,material);
    b(x,2.043,z,w,.223,.585,accent);
    for(const a of [-1,1]){
      sign(x,2.043,z+a*.298,1.728,.196,title,'#fff9d8','#385a37',a<0?pi:0,'paper');
      b(x,1.928,z+.277*a,w-.112,.016,.028,0xffe6af,-1);
    }
    for(let i=0;i<=n;i++){
      const y=.12+i*.45;
      b(x,y,z,w,.045,.58,rail,material);
      if(i===n)break;
      for(const a of [-1,1]){
        const Z=z+a*.302;
        b(x,y,Z,w,.071,.032,bread?0xad6e39:0x406437,material);
        for(let j=0;j<6;j++){
          const X=x+(j-2.5)*.546;
          const price=['12р','19р','24р','36р','28р','16р','11р','15р'][(bread?1:type)*2+j%2];
          m.label(X,y,Z+.017*a,.154,.064,price,'#281f16',j%2?'#ffe9b9':'#f6ae57',a<0?pi:0,'paper');
        }
        if(bread){
          const kind=[1,0,2,0][i],n=[7,10,12][kind];
          for(let j=0;j<n;j++){
            if(i===1&&j>3&&a<0||sin(4.6*j+i*a)>.87)continue;
            loaf(x+(j-(n-1)/2)*(w-.214)/n,y+.023,z+a*.151,kind,i*7+j*a);
          }
          continue;
        }
        const Y=y+.024,d=z+.022*a,h=[.346,.301,.198,.259][type];
        const repeats=Math.round(28/count);
        for(let k=0;k<repeats;k++){
          const A=x+a*(k/repeats-.5)*(w-.15),B=A+a*(w-.15)/repeats;
          wrap([A,Y,d],[B,Y,d],[B,Y+h,d],[A,Y+h,d],stock[first+2]+2,stock[0],stock[last+3]-2,stock[1],0x928779);
        }
        // Face real packages towards the shopper on both sides.
        m.at(x,z,a<0?pi:0);
        for(let j=0;j<20;j++){
          if(sin(j*2.35+i*2.7+a*rowIndex)>.65)continue;
          const variant=first+(i*3+Math.floor(j/4))%count;
          grocery((j-9.5)*.164,Y,.166+.034*cos(j*2.17+i),type,variant,.97+.044*sin(j+rowIndex));
        }
        m.at();
      }
    }
  }
  function rack(x,z,w,n,goods=false){
    wall(x,z,w,.58,goods?2.16:.47*n);
    if(goods)return shopRack(x,z,w,n);
    for(let i of [-1,1])b(x+i*(w/2-.04),n*.24,z,.075,.48*n,.53,iron,10);
    b(x,n*.24,z-.27,w,.48*n,.055,0x514f4d,10);
    for(let i=0;i<=n;i++){
      b(x,.12+i*.45,z,w,.046,.58,oak,8);
      if(i===n)continue;
      for(let j=-w/2+.18;j<w/2-.13;j+=.243){
        const h=.14+rand()*.235;
        if(rand()<.24)continue;
        b(x+j,.143+i*.45+h/2,z,.206,h,.36,[rust,green,0x9e8548,0xc1bba5,0x687387][(rand()*5)|0],8);
        face(x+j,.143+i*.45+h*.62,z+.184,.17,.053,bone,0);
      }
    }
  }
  function wiring(points,r=.032,c=black){
    for(let i=1;i<points.length;i++)line(points[i-1],points[i],r,c,10);
  }
  function candles(x,z,y,n=4){
    for(let k=0;k<n;k++){
      const X=x+(k-(n-1)*.5)*.123,h=.12+rand()*.18;
      const Y=y+h;
      turned(X,z,[[y,.038],[y+.013,.039],[y+.019,.029],[Y-.008,.028],[Y,.023],[Y-.013,.003]],0xe4c282,8);
      m.cone(X+.023,Y-.069,z+.012,.006,.009,.067,0xf6d994,6);
      m.cone(X,Y-.009,z,.004,.003,.026,black,5);
      loft([[.009,.003],[.027,.017],[.049,.012],[.086,.001]],7,
        ([v,r],t)=>[X+r*cos(t)+v*v*1.6,Y+v,z+r*sin(t)],([v])=>v>.04?0xffab43:0xfff4a7,-1);
      fleck(X,Y+.043,z,.16,0xe68735,-1.9);
    }
    if(n>1)light(x,y+.331,z+.04,1.46,0xff9134,0);
  }
  function cross(x,y,z,h,c){
    b(x,y,z,h*.083,h,h*.061,c,10);
    b(x,y+h*.17,z,h*.56,h*.087,h*.063,c,10);
  }
  function tileStripe(z,r,c=brass){
    for(let i=0;i<30;i++){
      const p=a=>[r*Math.sin(a*pi/15),.015,z+r*Math.cos(a*pi/15)];
      line(p(i),p(i+1),.027,c);
    }
  }
  // Flats open onto a hall serving the kitchen, bathroom and one to
  // three living rooms. Public halls can have a cross passage and loop.
  function neighbourhoodPlan(){
    const homes={
      postbox:[13,0x598478,3,'sleep','child',-.48,['lace','boats','chess','train']],
      flatsea:[7,0x567389,-3,'sleep','nautical',.47,['fish','pots','preserves','wire']],
      shiphome:[2,0x855840,-2,'sleep',-.37,['ships','cases','shells','scope']],
      plants:[5,0x587549,2,'garden',.35,['hive','bulbs','kite','weave']],
      redroom:[4,0x8c5045,3,'sleep','photo',.21,['film','clocks','stage','paint']]
    };
    // Door number, frontage, signed room count, extra rooms, colour and keepsake.
    // The sign of the plan puts the entrance on the left or right.
    const flats={
      lace:[15,6.27,1,null,null,0x945454,'Рассмотреть кружево','Вместо узора вышита карта острова. На месте Медового моста застряла иголка.'],
      boats:[flatNumbers.boats,10.17,-2,'sleep',null,0x557886,'Пустить кораблик','Извещение сложено в кораблик. «Груз прибыл. Вручить капитану у Высокого моста».'],
      chess:[flatNumbers.chess,10.31,-2,'books',null,0xac783f,'Сделать ход','На дне коробки шахмат карандашом выведено «Партия до первого трамвая». Чёрные играют янтарём.'],
      train:[flatNumbers.train,13.34,3,'sleep','child',0x627b58,'Завести паровоз','Из-под колёс вылетел билет. Северный вокзал — Зеленоградск. Детский. В один конец.','winder'],
      fish:[flatNumbers.fish,10.47,-2,'sleep',null,0x506075,'Покормить рыбок','Рыбок нет. Сухие хлопья уплывают против течения к крохотной трубе.','splash'],
      pots:[flatNumbers.pots,7.09,1,null,null,0x855140,'Приподнять крышку','В кастрюле целая гора клопсов. Под крышкой записка «Каперсы у тёти Нины на Эпроновской, 15».'],
      preserves:[flatNumbers.preserves,10.22,2,'sleep',null,0x977347,'Проверить банки','Огурцы, каперсы, облепиха. На баночке поменьше — «Море, июль».','ceramic'],
      wire:[12,7.22,-1,null,null,0x486868,'Поднести наушники','В наушниках старая запись. Между позывными — названия мостов. На Медовом закладывает оба уха.','interference'],
      ships:[4,6.38,1,null,null,0x78628b,'Заглянуть в бутылку','У «Витязя» внутри бутылки горят каюты. На корме у оловянного матроса поднята рука.'],
      cases:[flatNumbers.cases,7.12,1,null,null,0x6e7352,'Отстегнуть ремешок','На бирках — Калининград, Клайпеда, Киль. Вещи завёрнуты во вчерашнюю «Калининградку».','satchel'],
      shells:[flatNumbers.shells,13.37,-3,'sleep','nautical',0x8f4932,'Прислушаться к раковине','Звенит посуда. Упала вилка. Отнимаю раковину от уха — снова тихо.','ceramic'],
      scope:[flatNumbers.scope,10.22,-2,'radio',null,0x455b70,'Посмотреть в окуляр','В окне напротив такая же труба. Моргаю. В том окне на миг гаснет свет.','winder'],
      hive:[flatNumbers.hive,10.31,-2,'garden',null,0x6f5842,'Приподнять рамку','Соты полны тёплого мёда. За стеной, в стороне Ботанического сада, что-то загудело.','hum'],
      bulbs:[flatNumbers.bulbs,13.47,3,'sleep','garden',0x557368,'Прочитать этикетку','«Луковицы из старого сада на Каштановой аллее. Высаживать, когда пройдёт последний трамвай».'],
      kite:[9,6.4,1,null,null,0x966948,'Размотать бечёвку','На хвосте змея повязан детский шарф. Конец лески зажат рамой снаружи.'],
      weave:[flatNumbers.weave,10.52,-2,'sew',null,0x805a6b,'Тронуть нить','Шерсть колючая и сырая. Изнанка коврика в точности повторяет рисунок ледяных трещин на Верхнем озере.'],
      film:[6,6.96,1,null,null,0x88473f,'Поднести плёнку к свету','На плёнке фотограф снимает пару у Южного вокзала. От кадра к кадру человек на заднем плане подходит всё ближе.'],
      clocks:[flatNumbers.clocks,6.54,-1,null,null,0x58796e,'Сверить время','Шесть тринадцать. С шестерёнки капает масло. Каждую каплю часы отсчитывают как минуту.','winder'],
      stage:[flatNumbers.stage,13.64,3,'sleep','child',0x52718b,'Заглянуть за кулисы','Кукольный театр из обувной коробки. Бумажный кот Мурр держит в лапах афишу с сегодняшней датой.'],
      paint:[flatNumbers.paint,10.55,-2,'sleep',null,0x9b723f,'Присмотреться к этюду','Королевские ворота. У третьей фигуры моё лицо. Краска ещё липнет к пальцу.']
    };
    // Two furnishings in the main hall, three on the far side of the passage.
    const halls={
      berth:[0x457786,'waiting','ticket','nautical','bags','radio'],
      trains:[0x516458,'ticket','waiting','bags','clock','office'],
      sweet:[0x934740,'cakes','cafe','cook','cakes','pantry'],
      stacks:[0x466555,'books','office','books','study','books'],
      skipper:[0x50687c,'desk','nautical','sleep','living','cook'],
      keysdesk:[0x82594a,'living','desk','bags','office','sleep'],
      lecture:[0x865d42,'study','books','lab','files','study'],
      seam:[0x64745b,'sew','living','files','sew','cloth'],
      service:[0x376462,'office','lab','photo','radio','lab'],
      etude:[0x784e3e,'study','cloth','sew','wings','music'],
      gilding:[0x76513a,'files','art','lab','art','books'],
      bureau:[0x65483c,'waiting','files','books','office','files'],
      pantry:[0x747c54,'pantry','bread','cook','pantry','cakes'],
      loft:[0x684a36],
      beacon:[0x496b77,'nautical','radio','books','lens','nautical']
    };
    const home=single?[flats[single][0],flats[single][5]]:homes[id],plan=halls[id];
    let tone=home?home[1]:plan[0];
    const station=id==='trains'||id==='berth',hotel=id==='keysdesk'||id==='skipper';
    const old=id==='gilding'||id==='beacon'||id==='loft',long=hotel||station||id==='lecture';
    const half=single?flats[single][1]/2:home?6.75:old?7.2:long?10.3:8.55;
    const north=home?-6.734-.087*(Object.keys(visits).indexOf(id)%5):long?-12.45:old?-8.73:-10.28;
    const high=home?3.29:station?5.83:old?4.8:3.85;
    seed+=Object.keys(visits).indexOf(id)*3037;
    const boards=id==='seam'||id==='etude'||id==='stacks'||id==='loft';
    const ceramic=id==='pantry'||id==='service'||id==='sweet';
    shell(half,north,high,home||hotel||boards?0xcdab83:ceramic?0xc0bab0:0xe6d4ad,home||hotel?22:boards?8:old?21:ceramic?11:257,
       home?0xeed4b0:0xe1d5bc,tone,old?7:home?258:6,hotel||old?8:6,home?2.36:2.73);
    const soft=0xffbc76,cream=0xeedbb3,walnut=0x613d2a,red=0x993927;
    const lamp=(x,z,c=soft)=>bulb(x,z,Math.min(3.21,H-.57),c,5.25);
    function inspect(x,z,text,effect='paper',label='Осмотреть'){
      return Object.assign(spot('inspect',x,z),{line:text,effect,label});
    }
    function find(x,z,second=false,label){
      const key=id+(second?'+':'');
      const p=spot('story',x,z);
      Object.assign(p,{id:key,focus:[x,second?1.06:1.45,z-(second?.05:.18)],label:label||(second&&errands[id]?.[1])||'Рассмотреть находку'});
      light(x,1.34,z,1.72,0xffcf82,0);
      if(!second)return p
      // Loose finds have their own surface. Puzzle rewards stay hidden
      // until their mechanism has played, and mounted displays stay put.
      const sheet={
        skipper:[0,.658,N+.92],stacks:[-.45,.85,N+1.31],
        bureau:[-.61,.85,N+1.44],loft:[4.83,.85,N+1.41],
        pantry:[0,1.07,z-.101,true],beacon:[0,.58,N+1.415,true]
      }[id]
      if(sheet){
        const [u,h,v,pinned]=sheet,start=m.v.length
        if(pinned){
          face(u,h,v,.247,.304,cream,14)
          face(u,h+.144,v+.003,.062,.025,0xb9975a)
        }else flat(u,h,v,.267,.33,cream,14,1,1,.09)
        looseSheet(start,p,[u,base+h+.011,v+(pinned?.01:0)])
      }
      return p
    }
    function runner(x,z,w,d){
      flat(x,.018,z,w,d,0xffffff,263);
      for(const s of [-1,1])for(let i=0;i<42;i++)
        flat(x+w*(i/42-.485),.019,z+s*(d/2+.033),w/86,.06+rand()*.051,cream,5);
    }
    function divide(axis,l,r,openings,vertical=false){
      const span=(a,b)=>{
        const mid=(a+b)/2,d=b-a;
        if(d>0)partition(vertical?axis:mid,vertical?mid:axis,vertical?.17:d,vertical?d:.17,
          0xe9dabe,tone,old?7:home?258:6,hotel||old?8:6);
      };
      for(const [u,w=1.61,name,dir=1] of openings){
        span(l,u-w*.5);l=u+w*.5;
        const x=vertical?axis:u,z=vertical?u:axis;
        const number=home&&name?Number(name.slice(4)):0;
        const wood=number?[walnut,0x744631,0x664234,0x40514d][number%4]:home?tint(tone,1.14):walnut;
        opening(x,z,w,2.4,vertical,old?brass:walnut,8,home?w<2:w<2.6,number,dir,wood);
        if(name)sign(x,2.72,z+.147,Math.min(w+.08,Math.max(.4,name.length*.15)),.24,name,'#ffe7c0','#3d5152');
        if(number&&spots.at(-1).leaf?.key){
          const X=x-dir*(w/2+.24);
          b(X,1.451,z+.142,.12,.19,.075,iron);
          disc(X,1.46,z+.188,.039,bone);
          face(X,1.204,z+.156,.254,.222,cream,14);
          face(X,1.31,z+.161,.079,.053,0xb1996e);
        }
        flat(x,.021,z,vertical?.54:w,vertical?w:.54,0xc5985c,8);
      }
      span(l,r);
    }
    function radiatorWindow(x,z,w=2.53){
      // A recessed, snow-streaked view, sill, valves and pleated drapes.
      face(x,1.856,z+.092,w,1.94,0xffffff,260);
      for(const j of [-.5,-.17,.18,.5])b(x+j*w,1.86,z+.132,.069,2,.13,bone,8);
      for(const y of [.91,2.34,2.83])b(x,y,z+.145,w+.093,.064,.124,bone,8);
      pad(x,.89,z+.217,w+.28,.08,.454,bone,.023);
      wall(x,z+.236,w+.8,.49,1.54);
      for(let j=0;j<13;j++){
        const X=x+(j-6)*.12;
        pad(X,.493,z+.247,.096,.601,.157,0xbcb7a3,.046,306);
        b(X,.493,z+.323,.018,.462,.035,0x81796a);
      }
      for(const y of [.245,.708])b(x,y,z+.221,1.97,.071,.077,0xa59c82,10);
      for(const a of [-1,1]){
        b(x+a*.54,.493,z+.129,.057,.408,.269,iron,10);
        b(x+a*(w/2+.18),2.975,z+.148,.036,.042,.301,brass);
      }
      b(x,2.975,z+.29,w+.68,.042,.044,brass);
      for(const s of [-1,1]){
        const v=(j,k)=>[x+s*(w/2+.23-j*(.032+.012*k)+.11*sin(k*pi)),2.96-2.67*k+.032*cos(j),z+.34+.083*sin(j*1.67+k*.92)+.067*k];
        for(let i=0;i<17;i++)for(let j=0;j<7;j++){
          q(v(i,j/7),v(i+1,j/7),v(i+1,(j+1)/7),v(i,(j+1)/7),tint(tone,1.17+.28*cos(i*1.67)),5,.1,.51);
        }
        b(x+s*(w/2+.08),1.52,z+.44,.64,.046,.09,brass);
      }
      light(x,2.16,z+.68,5.63,0x99d6ff,0);
      windowLight(x,1.856,z+.1,w,1.94,0);
    }
    function ivy(x,y,z,size=1,byDoor=false){
      if(y<.05)y=base>0?.009:0;
      let left=-.215,right=.215,near=-.215,far=.215;
      const p=(u,v,w)=>[x+size*u,y+size*v,z+size*w];
      m.cone(x,y,z,.139*size,.194*size,.273*size,0x945139);
      m.cone(x,y+.25*size,z,.215*size,.212*size,.06*size,0xae6848);
      m.cone(x,y+.312*size,z,.181*size,.181*size,.007,0x302119);
      for(let i=0;i<18;i++){
        const a=i*2.39,h=.54+rand()*.57,r=.1+rand()*.33,u=r*cos(a),v=r*sin(a);
        const mid=p(u*.82,h,v*.82),tip=p(u*1.3,h-.14,v*1.3),root=p(u*.48,h-.17,v*.48);
        left=Math.min(left,u*1.3);right=Math.max(right,u*1.3);
        near=Math.min(near,v*1.3);far=Math.max(far,v*1.3);
        line(p(0,.27,0),root,.012*size,0x4b6235);
        for(let s of [-1,1])q(root,p(u*.85+s*.071*sin(a),h-.042,v*.85-s*.071*cos(a)),tip,mid,s>0?0x517344:0x84904d);
      }
      if(y>=.05)return;
      if(byDoor){
        // Leave the opening leaf room to swing past the right side of the pot.
        wall(x,z,.426,.426,.98);
        wall(x-.23,z,.34,.8,.98);
      }else{
        // Floor pots include the crown, but foliage must not hide the inspect prompt.
        wall(x+size*(left+right)/2,z+size*(near+far)/2,size*(right-left),size*(far-near),Math.min(2,size*1.1));
      }
    }
    function bookcase(x,z,w=2.45,kind='books'){
      const box=kind==='pantry'||kind==='bags',n=box?4:6;
      wall(x,z,w,.489,2.29);
      b(x,1.13,z-.21,w,2.26,.043,0x36271e,8);
      for(const s of [-1,1])b(x+s*w/2,1.17,z,.064,2.31,.51,walnut,8);
      for(let i=0;i<=n;i++){
        const y=.1+i*2.18/n;
        b(x,y,z,w,.049,.52,oak,8);
        if(i===n)break;
        for(let X=x-w/2+.047;X<x+w/2-.13;){
          let k=[0x963c26,0x477268,0x665144,0xb39c68,0x435063,0x694036][Math.floor(rand()*6)];
          const d=rand()*.086;
          if(kind==='pantry'){
            if(X>x+w/2-.28)break;
            grocery(X+.102,y+.025,z+.087,i%2?2:0,Math.floor(X*10+140),1.16);
            X+=.265;
          }else if(kind==='bags'){
            if(X>x+w/2-.67)break;
            pad(X+.3,y+.209,z,.582,.34,.373,id==='berth'?0x365782:k,.044,308);
            for(const s of [-1,1])b(X+.3+s*.167,y+.212,z,.04,.341,.387,walnut,8);
            hoop(X+.3,y+.383,z,.062,brass,.019,8);
            X+=.633;
          }else{
            const w=.051+d,h=.211+rand()*.102;
            b(X+w/2,y+.024+h/2,z+.02,w-.005,h,.291+d,k,8);
            face(X+w/2,y+.181,z+.168+d/2,w*.68,.059,cream);
            if(rand()<.52)face(X+w/2,y+.075,z+.169+d/2,w*.88,.013,brass);
            X+=w+.006+(rand()<.1?.13:0);
          }
        }
      }
    }
    function floorLamp(x,z){
      wall(x,z,.72,.72,1.76);
      m.cone(x,0,z,.21,.091,.093,iron);
      m.cone(x,.09,z,.027,.019,1.42,brass);
      // Wire spider joining the pleated shade to the socket.
      m.cone(x,1.476,z,.042,.041,.086,iron);
      for(let j=0;j<4;j++)line([x,1.54,z],[x+.218*cos(j*pi/2),1.752,z+.218*sin(j*pi/2)],.012,brass);
      for(let j=0;j<28;j++){
        const p=(i,t)=>[x+(.366-.15*t)*cos(i*pi/14),1.32+t*.44,z+(.366-.15*t)*sin(i*pi/14)];
        q(p(j,0),p(j+1,0),p(j+1,1),p(j,1),j%2?0xffc376:0xcc8957,-1);
      }
      light(x,1.26,z,3.98,0xffb05b,.39);
    }
    function tea(x,y,z){
      for(const s of [-1,1]){
        const X=x+s*.28;
        m.shadow(X,y+.007,z,.362,.327);
        turned(X,z,[[y,.07],[y+.018,.126],[y+.026,.129],[y+.028,.113],[y+.013,.062],[y+.013,.002]],cream,16);
        turned(X,z,[[y+.012,.042],[y+.024,.049],[y+.046,.069],[y+.115,.079],[y+.121,.076],[y+.119,.071],[y+.062,.063]],cream,16);
        m.cone(X,y+.103,z,.071,.071,.002,0x331509,16);
        m.cone(X,y+.107,z,.079,.08,.006,brass,16);
        hoop(X+s*.086,y+.077,z,.033,cream,.013,10);
        line([X-.107*s,y+.03,z+.063],[X+.082*s,y+.028,z+.089],.009,iron);
      }
      const Z=z-.149;
      m.shadow(x,y+.008,Z,.512,.41);
      turned(x,Z,[[y,.08],[y+.014,.095],[y+.07,.142],[y+.138,.146],[y+.195,.11],[y+.204,.092],[y+.219,.104],[y+.232,.082],[y+.241,.027],[y+.256,.019],[y+.273,.033],[y+.281,.001]],0x557573,18);
      m.cone(x,y+.207,Z,.102,.107,.008,brass,16);
      loft([[.078,.069,.059],[.152,.081,.047],[.186,.127,.033],[.208,.19,.021],[.255,.217,.024]],10,
        ([u,h,r],a)=>[x+u+r*cos(a)*.69,y+h-r*cos(a)*.71,Z+r*sin(a)],()=>0x71948b);
      hoop(x-.144,y+.119,Z,.081,0x557573,.023);
      flat(x,y+.003,z+.156,.161,.132,bone,0,1,1,.22);
      for(let j=0;j<3;j++)m.cone(x+.04*(j-1),y+.005+.013*j,z+.155,.039,.037,.014,0xd59f57,12);
    }
    // Three original woodcut prints, shared across every building.
    function print(scene){
      return atlas.art?.('winterPrint'+scene,(c,w)=>{
        c.save();c.scale(w/256,w/256);
        const box=(x,y,W,H,col)=>{c.fillStyle=col;c.fillRect(x,y,W,H)};
        const poly=(k,...points)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.fill()};
        const disc=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()};
        const ink=['#133442','#603731','#203a46'][scene],cream='#ffe2a1',ochre='#eb984f',paper='#e4d7b3';
        const r=rng(113+scene);
        box(0,0,256,256,scene===0?'#679ba7':scene===1?'#e4ae69':'#b85032');
        disc(162,85,54,cream);
        for(let i=0;i<17;i++){
          const x=i*16,y=134+r()*38;
          box(x,y,16,56,ink);
          poly(ink,x-1,y,x+8,y-r()*29,x+17,y);
          for(let k=0;k<4;k++)box(x+(k%2?3:9),y+5+12*(k>>1),3,6,r()<.57?ochre:paper);
        }
        if(!scene){
          poly(ink,48,189,48,98,61,97,62,69,76,15,91,68,93,104,181,104,217,143,217,189);
          box(75,9,2,28,ink);disc(76,84,11,cream);disc(76,84,8,ink);
          for(let i=0;i<7;i++)box(102+i*16,151,5,24,paper);
        }else if(scene===1){
          poly(ink,59,190,71,73,53,71,83,31,116,71,99,74,114,190);
          box(70,78,32,20,cream);box(83,77,4,31,ink);box(57,101,57,4,ink);
          poly('#fff1ba95',103,79,256,18,256,143,103,97);
        }else{
          for(let i=0;i<7;i++){
            const x=42+i*24,h=r()*47+16;
            poly(ink,x-28,h+91,x,h,x+26,h+91);
            box(x-2,h,5,130,ink);
          }
        }
        box(0,185,256,71,ink);
        for(let i=0;i<126;i++)box(256*r(),186+67*r(),2+17*r(),1+r()*2,i%4?ochre:cream);
        if(scene===1){
          poly(cream,71,176,213,176,189,216,96,216);
          box(110,151,77,31,paper);
          for(let i=0;i<5;i++)disc(119+14*i,163,4,ink);
        }
        for(let i=0;i<195;i++)disc(r()*256,r()*170,r()*1.34,'#fffada95');
        c.restore();
      })||13;
    }
    function backing(x,z,w){
      const support=walls.find(([u,v,span,d,h,f=0])=>f===base&&h>2.57&&
        Math.abs(x-u)+w/2<=span/2&&v+d/2<=z&&z-v-d/2<.24);
      return support&&support[1]+support[3]/2;
    }
    function picture(x,y,z,kind=0,easel=false){
      if(!easel){
        const surface=backing(x,z,1.51);
        if(surface===undefined)return;
        z=surface+.043;
      }
      b(x,y,z,1.51,1.02,.087,walnut,8);
      face(x,y,z+.048,1.414,.936,cream);
      face(x,y,z+.053,1.288,.811,0xffffff,print((kind+Object.keys(visits).indexOf(id))%3));
      for(let s of [-1,1])line([x+s*.526,y+.48,z],[x,y+.68,z],.011,black);
    }
    function wireless(x,z,y){
      pad(x,y+.235,z,.891,.48,.316,walnut,.036);
      face(x,y+.237,z+.167,.81,.391,black);
      for(let j=0;j<17;j++)b(x-.372+j*.024,y+.241,z+.182,.011,.348,.016,oak);
      face(x+.193,y+.29,z+.18,.345,.141,0xd78f3b,-1);
      for(let j=0;j<17;j++)face(x+.04+j*.019,y+.291,z+.189,.008,j%4?.04:.076,black);
      for(const s of [-1,1])disc(x+.2+s*.109,y+.111,z+.196,.052,brass);
      line([x-.31,y+.427,z],[x-.58,y+1.12,z],.014,bone);
    }
    function kitchenSink(X,Z){
      const nickel=0xb6b8af,ceramic=0xb5b7a8;
      // Pressed enamel, from the skirt over the rolled lip down into the waste.
      const exterior=[
        [.953,.382,.263,.42],[.963,.409,.288,.55],[.982,.427,.309,.67],
        [1.029,.439,.323,.86],[1.121,.447,.331,.96],[1.132,.448,.332,.88],
        [1.135,.454,.338,.63],[1.142,.458,.342,.82],[1.152,.456,.34,.97],
        [1.158,.449,.333,1.05],[1.16,.438,.322,1],[1.159,.418,.302,1],
        [1.155,.405,.289,.98],[1.144,.395,.279,.93],[1.13,.391,.275,.88],
        [1.065,.375,.259,.84],[1.044,.362,.246,.78],[1.023,.337,.221,.7],
        [1.012,.302,.189,.73],[1.007,.267,.165,.79],[1.001,.175,.119,.83,3],
        [.997,.103,.081,.8,2.4],[.995,.062,.062,.67,2],[.991,.055,.055,.52,2],
        [.987,.05,.05,.34,2]]
      const curve=(q,n)=>Math.sign(q)*Math.pow(abs(q),2/n);
      loft(exterior,96,([h,w,d,k,n=4.8],a)=>[X+w*curve(cos(a),n),h,Z+d*curve(sin(a),n)],
        ([h,w,d,k],a)=>tint(ceramic,k*(.973+.027*cos(3*a))),322);
      // A missing stopper leaves the dark throat visible between the fittings.
      turned(X,Z,[[.99,.059],[.996,.058],[.997,.055],[.997,.045],[.995,.042],[.984,.038],[.971,.037]],nickel,56,321);
      m.cone(X,.97,Z,.039,.039,.003,0x151515,48);
      for(let j=0;j<6;j++){
        const a=j*pi/3,x=X+.05*cos(a),z=Z+.05*sin(a);
        m.cone(x,.997,z,.0037,.0037,.0006,0x241e1a,10);
      }
      // Ceramic backsplash with aged mortar and a dark green border.
      b(X,1.348,Z-.532,1.445,.824,.208,0x625e50,10);
      for(let j=-4;j<=4;j++)for(let i=0;i<5;i++){
        const ink=i===4?0x356562:((j*7+i*19)%5?0xc2c3ad:0xaeb8aa);
        pad(X+j*.16,1.051+i*.16,Z-.419,.157,.157,.024,ink,.006,320);
      }
      // Wall plates and scalloped taps. Two paired escutcheons carry the
      // mixer, with the packing nuts and thin rubber gaskets modelled separately.
      const axial=(x,y,profile,c=nickel,t=321,n=28)=>loft(profile,n,([z,r],a)=>
        [X+x+r*cos(a),y-r*sin(a),Z+z],()=>c,t);
      for(const side of [-1,1]){
        const x=side*.19,h=1.289;
        axial(x,h,[[-.413,.068],[-.404,.069],[-.4,.066],[-.397,.054],[-.38,.043],[-.374,.033],[-.371,.024],[-.265,.024]]);
        axial(x,h,[[-.363,.035],[-.358,.04],[-.332,.04],[-.328,.034]],nickel,321,6);
        axial(x,h,[[-.325,.028],[-.322,.029],[-.317,.029]],0x262525,306);
        axial(x,h,[[-.305,.025],[-.288,.046],[-.257,.05],[-.224,.043],[-.207,.032],[-.203,.034],[-.195,.033],[-.19,.023],[-.126,.018]]);
        axial(x,h,[[-.186,.027],[-.18,.029],[-.167,.029],[-.163,.024]],0xc3aa7c,321,8);
        axial(x,h,[[-.132,.027],[-.122,.034],[-.084,.033],[-.077,.029],[-.076,.021]]);
        axial(x,h,[[-.078,.022],[-.075,.021],[-.072,.016],[-.071,.001]],side<0?0xa0261c:0x124780,320);
        // Faint limescale crescents around the fixture.
        for(let i=0;i<18;i++){
          const a=i*.079+.58;
          m.cone(X+x+.066*cos(a),h-.066*sin(a),Z-.405,.0016,.001,.003,0x82755a,5);
        }
      }
      loft([[-.194,.036],[-.165,.038],[-.116,.029],[-.048,.033],[0,.044],[.048,.033],[.116,.029],[.165,.038],[.194,.036]],28,
        ([u,r],a)=>[X+u,1.289+r*cos(a),Z-.258-r*sin(a)],()=>nickel,321);
      turned(X,Z-.258,[[1.272,.047],[1.326,.048],[1.336,.043],[1.342,.028],[1.35,.028],[1.354,.032],[1.369,.032],[1.373,.02],[1.426,.019]],nickel,36,321);
      // A continuous swan neck with a threaded aerator at the free end.
      loft(Array.from({length:45},(_,j)=>j*pi/44),24,(a,b)=>{
        const r=.152+.0188*sin(b);
        return [X+.0188*cos(b),1.425+r*sin(a),Z-.106-r*cos(a)];
      },()=>nickel,321);
      turned(X,Z+.046,[[1.364,.017],[1.365,.023],[1.37,.026],[1.392,.026],[1.395,.024],[1.396,.019],[1.428,.019]],nickel,36,321);
      turned(X,Z+.046,[[1.393,.025],[1.395,.025]],0x1e1b19,32,306);
      m.cone(X,1.362,Z+.046,.019,.019,.003,0x1c2223,32);
      for(let i=-2;i<=2;i++)line([X-.013,1.361,Z+.046+i*.004],[X+.013,1.361,Z+.046+i*.004],.0012,iron);
      // An old stoneware soap dish with ridges, a sliver of laundry soap
      // and the small chain that used to hold the missing plug.
      const soap=X-.604;
      turned(soap,Z+.045,[[.968,.072,.118,.63],[.983,.082,.135],[1.015,.095,.15],[1.021,.092,.146],[1.017,.084,.137],[.99,.068,.121]],0x557578,40);
      for(let j=-3;j<=3;j++)pad(soap,.996,Z+.045+.033*j,.13,.01,.012,0x577878,.004,320);
      pad(soap,1.029,Z+.052,.117,.052,.171,0xb78046,.025,320);
      pad(soap,1.055,Z+.052,.06,.003,.098,0xa06c3d,.001,320);
      for(let j=0;j<35;j++){
        const k=j/34,x=X-.195-.162*k+.021*sin(6.28*k),h=1.255-.127*sin(k*2.45),z=Z-.253+.054*k;
        turned(x,z,[[h-.005,.0015],[h-.003,.0048],[h,.0054],[h+.004,.004],[h+.005,.001]],nickel,8,321);
      }
      Object.assign(spot('inspect',X,Z+.34,[X,1.1,Z]),{id:'basin',label:'Открыть кран'});
    }
    function furnish(kind,x,n,s,width,primary=false,windowX){
      const z=n+.72,mid=(n+s)/2,d=s-n,w=Math.min(width-1.11,3.06);
      if(kind==='sleep'){
        const shift=multi&&!base&&x>0?.94:0,X=x-.62+shift;
        wall(X,n+1.61,1.86,2.46,1.02);
        pad(X,.36,n+1.61,1.84,.439,2.41,walnut,.05);
        pad(X,.67,n+.45,1.93,1.29,.168,oak,.059);
        for(const s of [-1,1])for(const a of [-1,1])b(X+s*.802,.092,n+1.61+a*1.044,.098,.184,.098,walnut,8);
        pad(X,.615,n+1.63,1.86,.239,2.28,bone,.085,308);
        for(const a of [-1,1])pad(X+a*.431,.809,n+.927,.796,.189,.512,cream,.086,308);
        blanket(X,n+2.01,1.98,1.68,.754,tone,true);
        floorLamp(x+1.09+shift,n+.86);
        runner(x,mid+1.12,w,1.29);
        picture(x,2.06,n+.167);
      }else if(kind==='living'||kind==='child'){
        runner(x,mid+.34,w,2.43);
        wall(x,z,2.58,1.02,1.12);
        pad(x,.288,z,2.56,.421,.956,walnut,.118);
        for(let j=-1;j<2;j++){
          pad(x+j*.725,.542,z,.71,.217,.892,tone,.086,308);
          pad(x+j*.725,.873,z-.318,.724,.792,.221,tint(tone,1.18),.102,308);
          for(const a of [-1,1])disc(x+j*.725+a*.149,.922,z-.205,.022,brass);
        }
        for(const s of [-1,1])for(const a of [-1,1])b(x+s*1.09,.063,z+a*.353,.117,.126,.112,walnut,8);
        for(const a of [-1,1])pad(x+a*1.184,.568,z,.231,.651,1.036,oak,.112);
        pad(x-.76,.848,z+.092,.62,.49,.262,0xa45334,.116,308);
        picture(x,1.99,n+.17,1);floorLamp(x+1.69,z);
        const Z=mid+.34;
        wall(x,Z,1.36,.71,.55);
        pad(x,.524,Z,1.38,.056,.674,oak,.025);
        for(const a of [-.56,.56])for(const u of [-.25,.25])line([x+a,.51,Z+u],[x+a*1.1,0,Z+u],.045,walnut);
        if(kind==='child'){
          // Build small stacks on the coffee table, each cube resting on the one below.
          for(let j=0;j<13;j++){
            const stack=j%6;
            b(x+(stack%3-1)*.274,.607+.11*Math.floor(j/6),Z+(stack<3?-.116:.116),.107,.11,.11,[red,green,brass][j%3]);
          }
          if(!base)inspect(x,Z+.33,'Из кубиков сложен Дом Советов. Внутри кто-то поселил оловянного солдатика.').study=[x,.691,Z,1.12,.52];
        }else tea(x,.555,Z);
      }else if(kind==='garden'){
        for(let j=-1;j<=1;j++){
          const X=x+1.16*j;
          ivy(X,.04,z,1.41+rand()*.74);
          if(j)ivy(X,.04,z+1.19,.89,id==='plants'&&x<0&&j>0);
        }
        if(!base)inspect(x,z+.56,'Земля в горшках тёплая. На стекле с внутренней стороны иней.','paper').study=[x,.49,z,1.53,.61];
      }else if(kind==='cook'){
        wall(x,z,w,.82,.96);
        b(x,.048,z,w-.114,.096,.68,tint(tone,.58),8);
        for(let j=-2;j<=2;j++){
          const X=x+j*w/5;
          b(X,.468,z,w/5-.012,.89,.79,j===1?bone:tone,8);
          b(X,.47,z+.399,w/5-.068,.731,.024,j===1?black:tint(tone,1.21),10);
          b(X,.763,z+.444,.199,.027,.06,brass);
        }
        // The worktop can stand in an archway or in front of a window.
        // Hang a run only on a full-height wall on this floor.
        function cabinets(cx,count,back){
          const unit=w/5,span=count*unit;
          const support=walls.find(([u,v,W,D,h,f=0])=>f===base&&h>2.57&&
            Math.abs(v+D/2-back)<.01&&Math.abs(cx-u)+span/2<=W/2);
          if(!support)return;
          wall(cx,back+.207,span,.414,2.06);
          b(cx,2.161,back+.185,span-.012,.812,.38,cream,8);
          for(let j=0;j<count;j++){
            const X=cx+(j-(count-1)/2)*unit;
            pad(X,2.161,back+.391,unit-.012,.806,.042,cream,.012);
            b(X,1.866,back+.428,.11,.026,.043,brass);
          }
          b(cx,1.743,back+.304,span*.62,.026,.067,bone);
          light(cx,1.69,back+.304,2.68,0xffde9d,0);
        }
        if(windowX!==undefined){
          for(const side of [-1,1])cabinets(windowX+side*2.39,2,N);
        }else cabinets(x,5,n===N?N:n+wallHalf);
        pad(x,.93,z,w+.055,.072,.862,bone,.027);
        for(let j=0;j<4;j++)m.cone(x+w/5+(j%2-.5)*.251,.97,z+(Math.floor(j/2)-.5)*.303,.115,.115,.024,iron);
        if(id==='postbox'&&!base)kitchenSink(x-.54,z+.044);
        else tea(x-.41,.972,z);
        if(id!=='postbox'||base)ivy(x-1.13,.97,z,.558);
        wall(x,mid+.68,1.47,1.47,.84);
        m.cone(x,0,mid+.68,.33,.063,.79,oak);
        m.cone(x,.79,mid+.68,.739,.739,.066,oak,28);
        tea(x,.861,mid+.68);
        chair(x-.64,mid+1.44);chair(x+.61,mid+1.44);
        if(id==='postbox'&&!base)light(x,1.69,z+.19,1.64,0xa18b69,0);
        if(!base)inspect(x,mid+.92,'Чай ещё обжигает. В обеих чашках по три куска сахара.','ceramic','Потрогать чашку').focus=[x+.28,1,mid+.72];
      }else if(kind==='bread'){
        coolingRack(x,n+.44,w);
        coolingRack(x,mid+.21,w-.65);
        for(const z of [n+1.36,mid+1.22]){
          tube(x,z,false,3.126);
          light(x,2.61,z,3.41,0xffd7a1,0);
        }
      }else if(['books','pantry','bags','files','cloth'].includes(kind)){
        bookcase(x,n+.44,w,kind);
        if(d>6)bookcase(x,mid+.21,w-.65,kind);
        if(!base&&kind==='books')inspect(x,z+.31,'Все корешки выцвели, кроме «Сказок Гофмана». Страницы пахнут кофе.').focus=[x,1.34,n+.68];
        if(kind==='cloth'){
          wall(x-.033,z+.32,1.3,.16,1.36);
          for(let j=0;j<8;j++)m.cone(x+.162*j-.6,0,z+.32,.076,.08,.76+rand()*.6,j%2?red:cream);
        }
      }else if(kind==='waiting'||kind==='study'||kind==='cafe'){
        for(let j=0;j<(d>6?3:2);j++){
          const Z=z+.57+j*(d-1.42)/(d>6?3:2);
          if(kind==='waiting')bench(x,Z,w,oak,-1);
          else{
            desk(x,Z,kind==='cafe'?1.56:w-.58,walnut);
            if(kind==='cafe')tea(x,.848,Z);
            else paper(x,Z,.845,6,.303);
            chair(x+.39,Z+.85,tone);
          }
        }
        if(kind==='study'&&backing(x,n+.16,w)!==undefined){
          wall(x,n+.11,w,.22,2.47);
          b(x,1.81,n+.098,w,1.32,.204,oak,8);
          face(x,1.81,n+.207,w-.14,1.19,0x213f37,6);
          for(let j=0;j<12;j++)line([x-.86,2.18-j*.067,n+.223],[x-.67+rand()*1.08,2.18-j*.067,n+.223],.01,bone);
        }
      }else if(kind==='nautical'||kind==='lens'){
        const R=kind==='lens'?.72:.51;
        wall(x,z+.35,1.26,1.15,1.99);
        m.cone(x,0,z+.35,.491,.24,.917,iron);
        if(kind==='lens'){
          for(let j=0;j<18;j++){
            const r=.39+.24*sin(j*pi/17);
            m.cone(x,.884+j*.067,z+.35,r,r-.064,.067,j%2?0xd4e7ce:0x90b5b4,28);
          }
          m.cone(x,2.09,z+.35,.58,.103,.35,brass,24);
          light(x,1.56,z+1,4.46,warm,.94);
        }else{
          hoop(x,1.35,z+.35,R,oak,.073,24);
          for(let j=0;j<8;j++)line([x,1.35,z+.35],[x+.686*cos(j*pi/4),1.35+.686*sin(j*pi/4),z+.35],.044,oak);
          b(x,1.35,z+.365,.172,.172,.079,brass);
          disc(x,1.35,z+.399,.153,brass);disc(x,1.35,z+.405,.089,iron);
          if(!base)inspect(x,z+.89,'Повернул на один румб. Внизу плеснула вода.','splash','Повернуть штурвал').study=[x,1.35,z+.35,1.96,.21,-.19];
        }
      }else{
        desk(x,z+.54,w,walnut);
        const Z=z+.54;
        if(kind==='radio'||kind==='lab'){
          wireless(x,Z,.847);telephone(x+.89,.85,Z);
          for(let i=0;i<4;i++)wiring([[x+.15*i,1.13,Z-.12],[x+.5,1.03,Z-.45],[x+.92,.875,Z-.23]],.014,i%2?rust:black);
        }else if(kind==='cakes'){
          for(let j=-2;j<=2;j++){
            const X=x+j*.466;
            m.cone(X,.848,Z,.221,.221,.036,bone);
            for(let i=0;i<4;i++)m.cone(X,.887+i*.049,Z,.176,.178,.049,i%2?0xa16443:cream,16);
            for(let i=0;i<7;i++)m.cone(X+.127*cos(i*.897),1.087,Z+.127*sin(i*.897),.031,.02,.046,red);
          }
          for(let a of [-1,1])b(x+a*1.187,1.09,Z+.39,.032,.49,.032,brass);
          b(x,1.34,Z,2.59,.036,.87,oak);
        }else if(kind==='sew'){
          pad(x,.903,Z,1.08,.111,.44,black,.026);
          pad(x+.323,1.16,Z,.224,.548,.275,black,.086);
          pad(x,1.397,Z,.84,.184,.236,black,.072);
          line([x-.32,1.39,Z],[x-.32,.921,Z],.026,brass);
          hoop(x+.42,1.29,Z+.14,.159,iron);
          for(let j=0;j<5;j++){
            const u=x-.71-j*.116;
            m.cone(u,.851,Z,.053,.053,.017,oak);
            m.cone(u,.868,Z,.042,.042,.127,[tone,red,cream,green,black][j]);
            m.cone(u,.995,Z,.053,.053,.013,oak);
            m.cone(u,1.008,Z,.017,.017,.006,black);
          }
        }else if(kind==='photo'){
          for(const a of [-1,1])pad(x+.592*a,.887,Z,.98,.08,.67,red,.03);
          for(let j=0;j<4;j++)flat(x+.58*(j%2?1:-1),.931,Z+.153*(j<2?1:-1),.289,.224,bone,13,1,1,j*.23);
          b(x,1.61,Z-.34,.041,1.56,.051,iron);
          b(x,2.017,Z-.174,.043,.058,.361,iron);
          m.cone(x,1.69,Z,.107,.15,.37,black);
          light(x,1.78,Z+.11,3.55,0xff2717,.29);
        }else{
          stationery(x-.78,.845,Z-.12,tone);spectacles(x+.29,.844,Z+.254);
          telephone(x+.71,.85,Z,rust);paper(x-.23,Z,.853,6,.287);
          if(kind==='desk'||kind==='ticket'){
            for(let j=0;j<6;j++)for(let i=0;i<3;i++){
              const u=x+(j-2.5)*.32,Y=1.5+i*.32;
              b(u,Y,n+.175,.313,.309,.20,walnut,8);
              face(u,Y,n+.286,.274,.25,black);hoop(u,Y,n+.3,.04,brass,.013,8);
              b(u,Y-.056,n+.311,.011,.085,.023,brass);
            }
          }else if(kind==='wings'){
            for(const a of [-1,1])line([x+a*.196,2.881,Z],[x+a*.196,H,Z],.012,iron);
            for(const a of [-1,1])for(let j=0;j<8;j++){
              const y=2.51-.09*j;
              q([x,y-.35,Z],[x+a*.88,y+.14,Z],[x+a*(1.17-j*.085),y+.3,Z],[x+a*.22,y+.41,Z],j%2?cream:bone,5);
            }
          }else if(kind==='clock')clock(x,2.11,n+.26,.63,.27);
          else picture(x,1.96,n+.172);
        }
        if(!primary)chair(x-.41,Z+.91,tone);
      }
      if(kind==='photo')light(x,2.31,mid,5.64,0xff4731,.42);
      else if(kind==='garden'||kind==='files'||kind==='waiting'||kind==='lab')tube(x,mid,true,Math.min(H-.19,3.16));
      else lamp(x,mid,kind==='radio'?blue:soft);
    }
    // Letters brushed straight onto the south wall. Coordinates are in a
    // 10 × 16 uppercase grid, left to right as seen from the landing.
    function wallPaint(x,y,text,height,ink,brush=false){
      const strokes={
        '1':[[1,4,6,0,6,16],[1,16,10,16]],
        '2':[[0,3,2,0,8,0,10,3,10,6,0,16,10,16]],
        '3':[[0,2,2,0,8,0,10,2,10,6,8,8,4,8],[8,8,10,10,10,14,8,16,2,16,0,14]],
        П:[[0,16,0,0,10,0,10,16]],
        О:[[3,0,1,1,0,3,0,13,2,16,3,16],[7,0,9,1,10,3,10,13,8,16,7,16]],
        Д:[[0,19,0,16,11,16,11,19],[1,16,3,12,4,0,9,0,9,12]],
        В:[[0,0,0,16],[3,0,8,0,10,2,10,6,8,8,3,8],[8,8,10,10,10,14,8,16,3,16]],
        А:[[0,16,4,0,6,0,10,16],[2,11,5,11]],
        Л:[[0,16,2,14,4,0,10,0,10,16]],
        К:[[0,0,0,16],[10,0,1,8,10,16]],
        Е:[[10,0,0,0,0,16,10,16],[0,8,7,8]],
        С:[[10,2,7,0,2,1,0,5,0,13,2,16,8,16,10,14]],
        Т:[[-1,0,11,0],[5,0,5,16]],
        Н:[[0,0,0,16],[10,0,10,16],[0,8,10,8]],
        И:[[0,0,0,16,10,0,10,16]],
        Ц:[[0,0,0,16,11,16,11,20],[9,0,9,16]],
        '←':[[19,8,-9,9],[-1,1,-10,9,0,15]]
      };
      const scale=height/16,random=rng(413),pitch=brush?14:15;
      let pen=-(text.length-1)*pitch/2-5;
      for(const ch of text){
        const lift=brush?random()*2-1:0;
        for(const path of strokes[ch]||[]){
          for(let i=2;i<path.length;i+=2){
            const u=path[i-2],v=path[i-1],du=path[i]-u,dv=path[i+1]-v,len=hypot(du,dv);
            const width=brush?1.14+random()*.48:1.55;
            const pt=(end,side)=>{
              const along=(end?len+.68:-.68)/len;
              const across=side*width*(brush?.66+random()*.55:1)/len;
              const Y=v+dv*along+du*across;
              const X=pen+u+du*along-dv*across+(brush?(8-Y)*.16:0);
              return [x-X*scale,y+(8-Y+lift+(brush?X*.026:0))*scale,S-.006];
            };
            q(pt(0,-1),pt(1,-1),pt(1,1),pt(0,1),tint(ink,.9+random()*.1),6);
          }
        }
        pen+=pitch;
      }
    }
    function stairwell(f){
      // Look across the landing and along the row of bells. Leave both
      // flights and the half landing to the moving camera.
      cameraZone(-2.8,2.8,2,S,[-1.88,2.74,7.23],[2.12,2.74,7.23]);
      cameraZone(-W,-2.8,2,S,[-.34,2.58,7.19]);
      cameraZone(2.8,W,2,S,[.54,2.58,7.19]);
      cameraZone(W,stairEast,start,S,[5.26,2.54,7.22],[10.92,2.55,7.22]);
      const width=stairEast-W,half=width/2;
      // The landing slab stops at the first nosing. No invisible floor
      // or ceiling across the well, including on the middle storey.
      b(spine,-.104,(start+S)/2,width,.208,S-start,0xcabda6,257,2.4);
      b(spine,storey-.105,(start+S)/2,width,.21,S-start,0x9d9787,6);
      if(f===2)b(spine,H+.1,2,width,.2,6,0xbfb8a9,6);
      for(const [x,z,w,d] of [[spine,-1.1,width,.2],[stairEast+.1,3.325,.2,8.65],[spine,S+.1,width,.2]]){
        partition(x,z,w,d,cream,tone,6,6,storey);
      }
      b(W+.1,storey-.102,(jamb-1)/2,.2,.208,jamb+1,cream,6);
      // A waist-high return with a timber cap separates ascending and
      // descending traffic. Keep the centre impassable even at the turns.
      // Only the centre partition hides Ilya. The open rails and the
      // ends of the banister also stop him, without blocking the lens.
      occluders.push([spine-.068,spine+.068,turn,start,storey]);
      for(const x of [W+.059,spine,stairEast-.059])
        walls.push([x,(start+turn)/2,x===spine?.25:.12,start-turn+.12,storey,base]);
      for(let j=0;j<2;j++){
        const X=W+half*(j+.5),dir=j?1:-1;
        if(f===2){
          if(!j){
            b(X,1.28,start-.09,half,2.56,.18,0x6a5246,8);
            wall(X,start-.09,half,.18,2.56);
            if(id==='postbox'){
              sign(X,1.77,start+.004,1.06,.245,'ЧЕРДАК','#50372b','#f2d494',0,'paper');
              Object.assign(spot('enter',X,start+.28),{id:'loft',label:'Подняться на чердак'});
              for(const a of [-1,1])b(X+a*.78,1.24,start+.03,.115,2.49,.117,walnut,8);
              b(X,2.48,start+.03,1.64,.121,.11,walnut,8);
              b(X+.56,1.02,start+.04,.087,.226,.083,brass);
            }else{
              for(let k=-2;k<=2;k++)b(X+k*.412,1.28,start+.027,.383,2.54,.06,oak,8);
              inspect(X,start+.19,'На досках детским почерком выведено «Выше только чайки». Доски отстукивают мой пульс.','knock','Приложить ухо').study=[X,1.41,start,1.63,.14];
            }
          }
          continue;
        }
        const Z=j?turn:start,h=j*storey/2,R=spine+dir*.083;
        for(let i=0;i<10;i++){
          const z=Z+dir*(i+.5)*run,y=h+(i+1)*rise;
          b(X,y-.146,z,half,.292,run+.002,0xb3a99a,21);
          b(X,y-.016,z-dir*(run/2-.022),half,.032,.066,0x766650,10);
          line([R,y-.06,z],[R,y+.92,z],.033,iron);
          if(i%3===0)line([R,y+.27,z],[R,y+.73,z+dir*.33],.022,tone);
        }
        for(const a of [-1,1]){
          const x=X+a*(half/2-.059);
          line([x,h-.168,Z],[x,h+1.582,Z+dir*10*run],.18,iron);
          line([x,h+1.01,Z],[x,h+2.76,Z+dir*10*run],.08,walnut,8);
        }
      }
      if(f<2){
        b(spine,1.644,.35,width,.212,2.7,0xbeb39f,257,2);
      }
      if(f>=0&&f<2){
        // Frosted stair lights, cast-iron risers and patched putty.
        face(spine,3.35,-.988,2.72,1.96,0xffffff,260);
        for(let k=-1;k<=1;k++)b(spine+1.36*k,3.35,-.934,.083,2,.132,bone,8);
        for(const y of [2.36,3.74,4.32])b(spine,y,-.929,2.8,.076,.146,bone,8);
        wall(spine,-.873,3,.256,2.38);
        b(spine,2.33,-.873,3,.093,.256,cream);
        light(spine,3.79,-.56,5.6,blue,0);
      }
      wall(stairEast-.29,-.74,.25,.09,storey);
      for(const a of [0,.16])b(stairEast-.21-a,1.75,-.74,.083,3.5,.083,iron,10);
      wallPaint(spine,f<0?2.36:1.91,f<0?'ПОДВАЛ':String(f+1),f<0?.298:.54,0x382a23);
      if(f>=0)lamp(spine,6.42,f===1?blue:soft);
      if(f===0&&lowest<0){
        sign(spine+half/2,2.473,start+.077,1.48,.29,'ПОДВАЛ  ↓','#f7debd','#3a4b4c',0,'landing');
        for(const a of [-1,1])b(spine+half/2+a*.52,2.963,start+.051,.027,.793,.032,iron);
      }
      if(f===lowest){
        block(spine+half/2,4.84,half,2.17,.31,0x495654);
        for(let j=0;j<8;j++)b(spine+.19+j*.271,1.42,5.006,.17,.031,.023,black);
        sign(spine+half/2,1.76,5.069,1.36,.265,'ЭЛЕКТРОЩИТОВАЯ','#231d16','#eee2be',0,'electric',.08);
        inspect(spine+half/2,5.12,'Диск счётчика ползёт назад. К шести утра дом вернёт городу всю электроэнергию.','hum','Посмотреть на счётчик').study=[spine+half/2,1.35,5.075,.88,.13,-.17,'meter'];
      }
    }
    function souvenir(x,z,kind,label,text,fx='paper'){
      const Y=.854;
      inspect(x,z+.55,text,fx,label).study=[x,Y+.255,z,2.1,1.14,.21];
      spots.at(-1).souvenir=kind;
      // The supporting tables are low, but the loom, film, hive and
      // puppet theatre can completely mask the actor from the window.
      if(['lace','weave','paint','film','hive','stage','fish'].includes(kind))
        occluders.push([x-1.09,x+1.09,z-.39,z+.39,2.52]);
      if(kind==='cases'){
        wall(x,z,1.67,.88,1.23);
        for(let i=0;i<3;i++){
          const y=.195+.391*i,w=1.64-.19*i;
          pad(x,y,z,w,.39,.83,[walnut,tone,oak][i],.057);
          for(const j of [-1,1]){
            b(x+j*w*.29,y,z,.093,.405,.852,0x42322b,8);
            b(x+j*w*.29,y,z+.439,.112,.098,.032,brass);
          }
          pad(x,y,z+.434,.35,.064,.109,black,.029);
          face(x+.19,y+.072,z+.429,.174,.098,bone,14);
        }
        return;
      }
      // Keep the work surfaces aligned with the resident’s belongings.
      if(['chess','shells','boats','bulbs'].includes(kind)){
        wall(x,z,1.89,1.83,.85);
        m.cone(x,0,z,.452,.116,.259,walnut);
        m.cone(x,.256,z,.127,.069,.547,oak);
        m.cone(x,.78,z,.946,.946,.074,walnut,32);
        m.cone(x,.846,z,.915,.913,.009,tone,32);
      }else if(['lace','weave','paint','kite','film','hive'].includes(kind)){
        wall(x,z,2.13,.91,.85);
        for(const a of [-1,1])for(const d of [-1,1])
          line([x+.852*a,0,z+d*.421],[x+.71*a,.797,z+d*.22],.073,oak,8);
        for(const d of [-1,1])b(x,.283,z+d*.35,1.662,.074,.061,oak,8);
        for(let i=0;i<5;i++)b(x,.81,z+(i-2)*.199,2.126,.083,.194,i%2?oak:walnut,8);
        if(kind==='film')wiring([[x-1,.84,z],[x-1.11,1.59,z],[x-1.16,2.5,z],[x+1,2.5,z]],.02,iron);
      }else if(['pots','preserves','stage','fish','ships'].includes(kind)){
        wall(x,z,2.14,1.03,.86);
        const c=kind==='fish'?green:kind==='pots'?bone:tone;
        b(x,.031,z,1.94,.062,.859,tint(c,.61),8);
        b(x,.44,z,2.02,.781,.95,c,8);
        for(let i=-1;i<2;i++){
          const X=x+i*.67;
          pad(X,.454,z+.485,.641,.709,.052,i===0&&kind==='pots'?black:tint(c,1.24),.025,306);
          b(X,.72,z+.542,.237,.025,.052,brass);
        }
        pad(x,.813,z,2.16,.079,1.081,cream,.027);
      }else desk(x,z,2.14,walnut);
      if(kind==='chess'){
        for(let j=0;j<8;j++)for(let i=0;i<8;i++){
          const X=x+(i-3.5)*.11,Z=z+(j-3.5)*.11;
          flat(X,Y,Z,.11,.11,(i+j)%2?black:cream);
          if((i*3+j*7)%9<2){
            const h=.09+(j%3)*.035,c=j>3?0xc57126:bone;
            turned(X,Z,[[.855,.042],[.872,.044],[.884,.03],[.855+h-.025,.014],[.855+h,.034],[.867+h,.018],[.89+h,.029],[.91+h,.004]],c,9,307);
          }
        }

        tea(x+.532,.854,z);
      }else if(kind==='clocks'){
        for(let j=-1;j<2;j++)clock(x+.76*j,2.09+j*.24,N+.22,j?.29:.405,.23);
        for(let j=0;j<8;j++){
          const u=x+rand()-.5,v=z+rand()*.63-.32;
          m.cone(u,Y,v,.087,.087,.022,brass,16);
          m.cone(u,Y+.022,v,.063,.063,.004,iron,14);
          m.cone(u,Y+.026,v,.018,.018,.024,brass,9);
          for(let k=0;k<12;k++)b(u+.09*cos(k*pi/6),Y+.01,v+.09*sin(k*pi/6),.021,.02,.021,brass,10);
        }
        dial(x+.41,1.18,z,.321);
      }else if(kind==='train'){
        for(let j=0;j<2;j++)b(x,.87,z+.11*j,2.07,.03,.031,iron);
        for(let i=0;i<4;i++){
          const X=x-.69+.477*i;
          pad(X,1.055,z,.439,.194,.23,i?green:rust,.024);
          for(const s of [-1,1]){
            disc(X+.132*s,.947,z+.127,.072,black);
            disc(X+.132*s,.947,z+.129,.04,brass);
            face(X+.095*s,1.074,z+.117,.139,.104,cream);
          }
          if(!i)m.cone(X-.124,1.15,z,.042,.063,.149,black);
        }

      }else if(kind==='fish'){
        pad(x,1.3,z,1.91,.893,.74,0x203534,.047);
        face(x,1.31,z+.379,1.81,.801,0x357777,260);
        for(let i=0;i<28;i++){
          const X=x-.856+rand()*1.71;
          disc(X,1+rand()*.623,z+.394,.009+rand()*.013,blue);
          line([X,.92,z+.395],[X+.056,1+rand()*.24,z+.395],.019,green);
        }
        light(x,1.69,z+.49,3.8,0x67fee9,.22);
      }else if(['lace','weave','kite','film','paint'].includes(kind)){
        if(kind==='kite'){
          b(x,1.787,z-.014,.032,1.886,.036,oak,8);
          const pts=[[x,2.74,z],[x+.67,2.19,z],[x,1.13,z],[x-.67,2.19,z]];
          for(let j=0;j<4;j++)m.tri(pts[j],pts[(j+1)%4],[x,2.19,z+.16],[tone,cream,rust,brass][j],5);
          for(let j=0;j<7;j++){
            const Y=1.29+j*.159;
            b(x,Y,z+.083,.184,.161,.021,j%2?rust:0xd3ac68,5);
          }
          for(let j=-3;j<=3;j++)line([x+j*.025,1.22,z+.081],[x+j*.031,1.007+.04*cos(j),z+.143],.012,cream);
          wiring([[x,1.13,z],[x-.15,.857,z+.28],[x+.68,.857,z+.23]],.012);
        }else if(kind==='film'){
          for(let k=0;k<2;k++){
            const y=2.53-k*.684;
            b(x,y,z,2.13,.021,.018,black);
            for(let i=-2;i<=2;i++){
              face(x+.412*i,y-.182,z+.021,.358,.389,bone);
              face(x+.412*i,y-.166,z+.026,.32,.282,0xffccb3,print((i+2+k)%3));
              b(x+.412*i,y,z+.04,.034,.132,.029,oak);
            }
          }
          // Red safelight, enlarger column, focus wheel and fixing bath.
          pad(x-.636,.912,z,.633,.096,.603,iron,.037);
          b(x-.816,1.366,z-.181,.041,.904,.046,iron);
          pad(x-.642,1.62,z+.044,.41,.243,.35,black,.038);
          disc(x-.828,1.567,z+.237,.065,brass);
          m.cone(x-.642,1.367,z+.047,.077,.131,.148,iron);
          m.cone(x-.642,1.354,z+.047,.075,.075,.018,black);
          flat(x-.634,.963,z+.042,.433,.351,bone);
          pad(x+.487,.905,z+.047,.917,.108,.606,bone,.036);
          flat(x+.487,.961,z+.047,.839,.534,0x3c302d);
          for(let i=0;i<3;i++)m.cone(x+.408+i*.181,.854,z-.344,.065,.044,.269,i?green:rust);
          light(x-.63,1.294,z+.213,2.86,0xe7391a,.11);
        }else{
          for(const a of [-1,1])line([x+a*.81,Y,z],[x+a*.53,2.41,z],.081,oak,8);
          picture(x,1.78,z+.04,2,true);
          if(kind!=='paint')for(let i=0;i<27;i++)line([x-.63+i*.048,1.27,z+.098],[x-.63+i*.048,2.29,z+.098],.015,i%4?tone:bone);
          for(let i=0;i<7;i++)m.cone(x-.71+.224*i,Y,z+.27,.075,.069,.156,[rust,cream,tone,green][i%4]);
        }
      }else if(kind==='wire'){
        wireless(x-.32,z,Y);
        hoop(x+.61,1.172,z+.16,.261,black,.046);
        for(const a of [-1,1])pad(x+.61+a*.229,1.051,z+.16,.106,.227,.162,walnut,.049);
        wiring([[x+.842,1.036,z+.16],[x+.777,.868,z+.42],[x,.863,z+.34],[x-.55,.982,z+.158]],.014);
      }
      else if(kind==='scope'){
        for(const a of [-1,1])line([x+.48*a,Y,z],[x,1.64,z],.06,oak);
        for(let j=0;j<4;j++)line([x-.69+.31*j,1.471+.114*j,z],[x-.38+.31*j,1.585+.114*j,z],.094+j*.058,j%2?brass:black);

      }else if(kind==='stage'||kind==='hive'){
        for(let i=0;i<6;i++)b(x,.94+.177*i,z,1.74,.167,.61,i%2?oak:walnut,8);
        if(kind==='stage'){
          face(x,1.41,z+.31,1.54,.87,bone,print(1));
          for(let i=-1;i<2;i++){
            disc(x+.37*i,1.393,z+.334,.087,black);
            b(x+.37*i,1.179,z+.339,.159,.274,.021,black);
          }
        }else for(let j=-1;j<2;j++)for(let i=0;i<6;i++)b(x+.47*j,.94+.177*i,z+.316,.19,.037,.023,black);
        b(x,1.952,z,1.87,.096,.76,tone,8);
      }else if(kind==='ships'){
        // A bottle on two oak cradles. Outline the curved glass with
        // narrow reflections, leaving a clear view of the five portholes.
        const X=x-.137,Y=1.414;
        pad(X,.904,z,1.614,.096,.686,walnut,.023);
        for(const a of [-1,1])pad(X+.463*a,.994,z,.144,.158,.58,oak,.049);
        const section=(u,r,t)=>[X+u,Y+r*sin(t),z+r*cos(t)];
        const profile=[[-.78,.332],[-.747,.401],[-.691,.421],[.519,.421],[.616,.366],[.771,.141],[1.046,.141]];
        for(const [u,r] of [...profile.slice(0,2),[.52,.42],[.78,.142],[1.012,.15],[1.047,.15]]){
          for(let j=0;j<20;j++)line(section(u,r,pi*j/10),section(u,r,pi*(j+1)/10),.013,glass);
        }
        for(const a of [1.01,1.22,-1.23,pi/2,-pi/2]){
          for(let j=1;j<profile.length;j++)line(section(...profile[j-1],a),section(...profile[j],a),a===1.01?.013:.007,a===1.01?cream:glass);
        }
        line([X+.982,Y,z],[X+1.123,Y,z],.165,oak,8);
        pad(X,1.224,z,1.215,.164,.297,0x243b46,.063);
        pad(X,1.166,z,1.011,.092,.259,rust,.039);
        b(X,1.321,z,1.169,.043,.278,cream);
        b(X,1.406,z,.698,.142,.206,bone);
        b(X,1.534,z,.116,.174,.133,rust);
        b(X,1.612,z,.132,.052,.15,black);
        for(let j=-3;j<=3;j++)face(X+j*.085,1.412,z+.105,.056,.046,black);
        for(let j=-2;j<=2;j++){
          disc(X+j*.182,1.238,z+.153,.046,brass);
          disc(X+j*.182,1.238,z+.156,.031,black);
        }
        for(const a of [-1,1]){
          b(X+a*.418,1.512,z,.019,.415,.019,oak);
          line([X+a*.59,1.32,z],[X+a*.418,1.718,z],.009,black);
          line([X+a*.418,1.718,z],[X,1.462,z],.008,black);
        }
        sign(X,.938,z+.351,.574,.102,'ВИТЯЗЬ','#ffdf94','#273337',0,'enamel');

      }else if(kind==='boats'){
        for(let j=-1;j<=1;j++){
          const X=x+.642*j;
          for(const a of [-1,1])b(X+a*.166,.892,z,.048,.079,.148,walnut,8);
          pad(X,.98,z,.59,.131,.206,oak,.059);
          b(X,1.25,z,.019,.51,.018,walnut);
          m.tri([X,1.5,z],[X+.26,1.091,z],[X,1.091,z],j?cream:tone);
        }

      }else{
        const pots=kind==='pots';
        for(let j=-1;j<=1;j++)for(let i=0;i<(pots?1:2);i++){
          const X=x+.633*j+.084*i,Z=z+.39*i-.176,r=pots?.286:.151;
          if(kind==='bulbs')ivy(X,Y,Z,.57+.31*rand());
          else if(kind==='shells')for(let k=-4;k<=4;k++)line([X,Y,Z],[X+.214*sin(k*.26),1.01+.078*cos(k*.26),Z+.162],.046,k%2?bone:cream);
          else{
            m.cone(X,Y,Z,r*.93,r,pots?.269:.348,pots?bone:[green,oak,rust][j+1]);
            m.cone(X,pots?1.124:1.203,Z,r+.016,r*.87,.054,pots?tone:brass);
            if(pots)pad(X,1.2,Z,.102,.049,.074,black,.022);
            else face(X,1.02,Z+r,.178,.118,cream,14);
          }
        }

      }
    }
    function basement(){
      level(-1);
      const n=-8.17,d=S-n,middle=(n+S)/2;
      stairwell(-1);
      cameraZone(-1.54,1.54,n,2);
      cameraZone(1.54,W,n,2);
      cameraZone(-W,-1.54,n,2);
      flat(0,0,middle,W*2,d,0x92877a,21,5,6);
      flat(0,H,middle,W*2,d,0x6d6961,6,6,7);
      for(const z of [n-.1,S+.1])partition(0,z,W*2,.2,0x988679,0,7);
      partition(-W-.1,middle,.2,d,0x88796b,0,7);
      partition(W+.1,(jamb+n)/2,.2,jamb-n,0x937961,0,7);
      // The header, hangers and anchors stay put. The renderer moves the five
      // valve assemblies and their flashlight shadows from the same pivots.
      const enamel=0x63817c,wheelRed=0xb3331b,steel=0x867969,gunmetal=0x544e43;
      const pipeZ=n+.34,handZ=n+.82,hub=1.57,header=2.69;
      function axial(x,y,z,rows,c,t=325,count=24,alongX=false){
        loft(rows,count,([h,r],a)=>alongX?[x+h,y+r*cos(a),z-r*sin(a)]:[x+r*cos(a),y-r*sin(a),z+h],
          r=>tint(c,r[2]??1),t);
      }
      function nut(x,y,z,r,h,c,t,up=false){
        // Flat facets with a bevel on the front and a recessed stud.
        const point=(a,d,k)=>up?[x+r*k*cos(a),y+d,z+r*k*sin(a)]:[x+r*k*cos(a),y-r*k*sin(a),z+d];
        for(let i=0;i<6;i++){
          const a=i*pi/3,b=a+pi/3;
          for(const [d,k,e,l,f] of [[0,1,.8*h,1,1],[.8*h,1,h,.84,1.3],[h,.84,h,.43,.93]]){
            const A=point(a,d,k),B=point(b,d,k),C=point(b,e,l),D=point(a,e,l);
            const u=Math.atan2(r*(k-l)*.866,e-d),X=cos(u)*cos(a+pi/6),Y=cos(u)*sin(a+pi/6);
            const normal=up?[X,sin(u),Y]:[X,-Y,sin(u)];
            for(const p of [A,B,C,A,C,D])m.smooth(p,normal,tint(c,f),t);
          }
        }
        const rows=[[h*.86,r*.48],[h*1.16,r*.48],[h*1.2,r*.39],[h*1.2,.0002]];
        if(up)turned(x,z,rows.map(([d,w])=>[y+d,w]),gunmetal,10,t);
        else axial(x,y,z,rows,gunmetal,t,12);
      }
      function riser(x,index){
        const c=index%2?0x99624a:enamel,z=pipeZ;
        const vertical=(y,rows,col=c,t=326,count=24)=>turned(x,z,rows.map(([d,r,f])=>[y+d,r,r,f]),col,count,t);
        const front=(rows,col,t=326,count=28)=>axial(x,hub,z,rows,col,t,count);
        vertical(0,[[0,.079],[.24,.079,.55],[.35,.078],[1.18,.078],[1.24,.078,.55],
          [1.32,.078],[1.37,.093],[1.42,.093],[1.47,.125],[1.53,.145],[1.61,.145],
          [1.67,.125],[1.72,.093],[1.77,.093],[1.82,.078],[1.91,.078,.55],[2.46,.078],[2.62,.078,.56]]);
        vertical(0,[[0,.154],[.034,.151],[.042,.14],[.044,.106],[.105,.098],[.11,.079]],gunmetal,325);
        for(const y of [.29,2.4]){
          axial(x,y,n,[[0,.096],[.029,.096],[.036,.084],[.039,.028],[.295,.025]],gunmetal,325,16);
          vertical(y,[[-.032,.078],[-.029,.095],[.029,.095],[.032,.078]],steel,325,18);
        }
        axial(x,header,z,[[-.156,.098],[-.15,.122],[-.132,.126],[-.124,.117],[.124,.117],[.132,.126],[.15,.122],[.156,.098]],c,325,18,true);
        vertical(header,[[-.191,.078],[-.187,.101],[-.16,.101],[-.155,.095],[0,.095]],c,325,18);
        // Paired flanges, seam gasket, six studs with washers on each joint.
        for(const y of [1.26,1.88]){
          vertical(y,[[-.086,.078],[-.081,.095],[-.043,.108],[-.039,.15],[-.032,.158],
            [-.008,.158],[-.004,.152,.7],[-.003,.146,.24],[.003,.146,.24],[.004,.152,.7],
            [.008,.158],[.032,.158],[.039,.15],[.043,.108],[.081,.095],[.086,.078]]);
          for(let j=0;j<6;j++){
            const a=j*pi/3,u=x+.13*sin(a),v=z+.13*cos(a);
            turned(u,v,[[y-.06,.001],[y-.06,.018],[y-.057,.021],[y-.038,.021]],gunmetal,6,329);
            turned(u,v,[[y+.039,.025],[y+.044,.025],[y+.045,.016]],gunmetal,10,329);
            nut(u,y+.044,v,.021,.022,steel,329,true);
          }
        }
        front([[.02,.119],[.143,.106],[.169,.101],[.178,.128],[.185,.132],[.204,.132],
          [.209,.127,.4],[.211,.124,.21],[.214,.127,.4],[.218,.132],[.235,.132],[.241,.124],
          [.245,.099],[.269,.092],[.291,.076],[.3,.063],[.301,.045]],c);
        for(let j=0;j<6;j++){
          const a=j*pi/3+.26;
          nut(x+.11*sin(a),hub+.11*cos(a),z+.239,.015,.017,steel,329);
        }
        nut(x,hub,z+.294,.066,.049,0xb38a51,329);
        front([[.338,.027],[.455,.027]],steel,329,16);
        for(let j=0;j<8;j++){
          const d=.354+j*.009;
          front([[d,.027],[d+.003,.031],[d+.007,.027,.53]],steel,329,14);
        }
        // Six cast spokes flare into a continuous rounded grip. The pale
        // witness stripe rotates with the top spoke under Ilya's fingers.
        const ring=Array.from({length:73},(_,j)=>j*pi/36);
        loft(ring,12,(a,b)=>{
          const r=.2+(.024+.002*cos(12*a))*cos(b);
          return [x+r*sin(a),hub+r*cos(a),handZ-.025*sin(b)];
        },(a,b)=>tint(cos(a)>.987?0xffe6a3:wheelRed,.92+.08*cos(b)),327);
        for(let j=0;j<6;j++){
          const a=j*pi/3;
          loft([[.038,.029,0],[.072,.018,.004],[.133,.014,.008],[.172,.017,.004],[.195,.029,0]],10,
            ([r,w,d],u)=>[x+r*sin(a)+w*cos(u)*cos(a),hub+r*cos(a)-w*cos(u)*sin(a),handZ-d+.015*sin(u)],
            ([r])=>j===0&&r>.08?0xffdea1:wheelRed,327);
        }
        front([[.409,.038],[.419,.049],[.451,.052],[.457,.059],[.492,.059],[.501,.053],[.502,.035]],wheelRed,327);
        front([[.502,.046],[.508,.046],[.51,.041],[.51,.022]],gunmetal,328);
        nut(x,hub,z+.51,.037,.028,0xd1a66b,328);
      }
      axial(4.07,header,pipeZ,[[-2.1,.1],[2.1,.1]],enamel,325,24,true);
      for(const side of [-1,1]){
        const end=4.07+side*2.1;
        // Quarter bend returning through the back wall.
        loft(Array.from({length:13},(_,j)=>j*pi/24),20,(a,b)=>{
          const r=.214+.1*cos(b);
          return [end+side*r*sin(a),header+side*.1*sin(b),pipeZ-.214+r*cos(a)];
        },()=>enamel,325);
        axial(end+side*.214,header,n,[[0,.153],[.044,.153],[.05,.113],[.114,.113],[.127,.1]],steel,325);
        axial(end,header,pipeZ,[[-.044,.099],[-.04,.119],[.04,.119],[.044,.099]],steel,325,20,true);
      }
      for(let j=0;j<5;j++)riser(2.63+j*.72,j);
      // A pipe chase between two banks of slatted storage cells.
      for(const a of [-1,1]){
        for(let i=0;i<2;i++){
          const x=a*(.82+.31*i);
          axial(x,2.89,0,[[n,.095],[S,.095]],i?0x96533b:enamel,325,16);
          for(let j=0;j<7;j++){
            const z=n+.84+j*2.31;
            axial(x,2.89,z,[[-.052,.095],[-.045,.116],[.045,.116],[.052,.095]],gunmetal,325,16);
            turned(x,z,[[2.993,.026],[3.032,.026],[3.036,.013],[H,.013]],steel,8,325);
          }
        }
        const u=a*1.63;
        for(const [z,len] of [[-6.86,2.62],[-2.13,3.29],[2.99,2.21]]){
          wall(u,z,.129,len,2.44);
          for(let y of [.34,2.06])b(u,y,z,.114,.13,len,walnut,8);
          const steps=Math.ceil(len/.196);
          for(let i=0;i<steps;i++)b(u+a*.061,1.22,z+len*((i+.5)/steps-.5),.073,2.41,.148,i%3?oak:walnut,8);
        }
        partition(a*4.19,-2.14,5.1,.19,0x806454,0,7);
        opening(u,-4.66,1.78,2.39,true,oak,8);
        opening(u,.708,2.17,2.39,true,oak,8,true);
        for(let z of [4,-2,-6.7]){
          b(a*1.618,1.38,z,.18,2.76,.17,walnut,8);
          line([a*1.61,2.74,z],[a*1.06,3.24,z],.13,oak,8);
        }
      }
      sign(3.55,1.86,-1.981,1.58,.327,'НЕ ЗАГРОМОЖДАТЬ','#eee4c6','#772e24',0,'red');
      bookcase(-4.22,n+.43,3.87,'pantry');
      inspect(-4.21,n+1.12,'Ряды закаток. На каждой крышке гвоздём нацарапана одна и та же дата. Завтрашняя.','winder','Проверить крышки').focus=[-4.21,1.38,n+.68];
      bookcase(4.21,-1.71,3.88,'bags');
      inspect(4.16,-.81,'В чемодане только песок и маленькая табличка «Пляж закрыт».','paper','Приоткрыть чемодан').focus=[4.16,1.4,-1.49];
      for(let j=0;j<3;j++){
        const x=-5.87+1.13*j;
        block(x,-1.21,.873,.82,.92,oak,8);
        for(const a of [-1,1])b(x+a*.312,.422,-.747,.082,.828,.053,walnut,8);
      }
      wall(4.07,n+.47,3.38,.88,1.84);
      sign(4.07,2.18,n+.048,1.71,.32,'ВОДА   ·   КВ. 13','#eee3c5','#284345',0,'enamel');
      Object.assign(spot('inspect',4.07,n+1.04,[4.07,1.57,n+.82]),{
        id:'valves',label:'Осмотреть вентили',faces:[[2.63,n+1.04],[5.51,n+1.04]]});
      // Torn-out subscriber box, a last wire still running to the roof.
      wall(0,n+.31,1.52,.62,2.06);
      b(0,1.46,n+.193,1.43,1.44,.289,green,10);
      face(0,1.46,n+.351,1.31,1.33,black);
      for(let i=0;i<3;i++)for(let j=0;j<7;j++){
        const x=(i-1)*.39,y=1.94-j*.16;
        b(x,y,n+.372,.317,.123,.051,bone);
        for(const a of [-1,1])disc(x+a*.091,y,n+.402,.036,brass);
        if(i!==1||j!==5)wiring([[x-.09,y,n+.403],[x-.17,y-.103,n+.49],[x-.23,.9,n+.41]],.014,j%2?rust:green);
      }
      wiring([[0,1.14,n+.409],[.071,.89,n+.62],[.74,1.31,n+.54],[.74,H,n+.24]],.021,red);
      sign(0,2.42,n+.117,1.28,.27,'ЭПРОНОВСКАЯ  33','#d9d4bc','#293e46',0,'metal',.125);
      inspect(0,n+.72,'От тринадцатой пары идёт свежий провод. Вверх, мимо всех квартир, до самого чердака.','hum','Проследить провод').study=[0,1.34,n+.45,1.83,.24];
      wallPaint(4.13,1.88,'←  К ЛЕСТНИЦЕ',.229,0xffedc3,true);
      for(let z of [5.66,1.63,-3.04,-6.33])tube(0,z,false,H-.26);
    }
    function overSofa(x,z,side,variant){
      // A carpet, photo grouping or shelf collected over the years.
      m.at(x,z,-side*pi/2,base);
      b(0,2.079,.054,.14,.123,.176,walnut,8);
      if(variant%4===0){
        b(0,2.073,.115,1.968,1.317,.034,walnut,8);
        face(0,2.073,.134,1.924,1.281,0xf5ebca,263);
        for(let i=0;i<36;i++)b(i*.052-.907,1.389,.118,.016,.076,.013,cream,5);
      }else if(variant%4===1){
        b(0,2.08,.22,1.777,.068,.28,walnut,8);
        for(const a of [-1,1])b(a*.681,1.966,.186,.064,.186,.197,oak,8);
        for(let i=0;i<15;i++){
          const h=.216+rand()*.16;
          b(-.734+i*.066,2.114+h/2,.223,.058,h,.197,[rust,oak,green,cream][i%4],8);
          b(-.734+i*.066,2.164,.326,.047,.021,.009,brass);
        }
        b(.512,2.361,.199,.479,.493,.068,oak,8);
        face(.512,2.361,.237,.424,.435,0xf7f5eb,print(1));
      }else{
        const count=variant%4===2?3:1;
        for(let j=0;j<count;j++){
          const X=(j-1)*.609*(count===3),Y=2.066+.093*sin(j*3.97),w=count===1?1.324:.525;
          b(X,Y,.136,w,w*.73,.081,walnut,8);
          face(X,Y,.18,w-.049,w*.73-.047,cream);
          face(X,Y,.186,w*.801,w*.534,0xe6e1d7,print((j+variant)%3));
        }
      }
      m.at(0,0,0,base);
    }
    function icebox(x,z,a,variant){
      const cream=variant%3?0xc1c4b8:0x9ca6a6;
      wall(x,z,.648,.707,1.74);
      m.at(x,z,a*pi/2,base);
      pad(0,.866,0,.634,1.727,.571,cream,.041);
      pad(0,.613,.259,.627,1.139,.116,cream,.045);
      pad(0,1.453,.259,.627,.496,.116,cream,.041);
      for(const y of [.981,1.328])b(-.21,y,.336,.032,.165,.053,brass);
      b(.098,1.546,.318,.176,.039,.014,iron);
      face(.048,.859,.322,.182,.284,bone,14);
      disc(.067,.979,.325,.031,rust);
      m.at(0,0,0,base);
    }
    // Dimensions and handedness are given in survey/homes.md. Work in
    // metres so the camera volumes, walls and furniture share their edges.
    function television(x,z,a,variant){
      const walnutSet=variant%3!==0,shell=walnutSet?walnut:0x393e42;
      wall(x,z,.672,1.14,1.52);
      const yaw=a*pi/2;
      m.at(x,z,yaw,base);
      for(const i of [-1,1])for(const j of [-1,1])
        line([i*.47,0,j*.252],[i*.414,.276,j*.214],.058,oak,8);
      b(0,.452,0,1.139,.386,.664,shell,8);
      for(let j=0;j<9;j++)b(-.49+.122*j,.455,.337,.078,.292,.028,j%2?oak:walnut,8);
      b(0,.654,0,1.141,.036,.681,oak,8);
      for(const s of [-1,1])b(s*.33,.698,0,.077,.064,.336,black);
      pad(0,1.066,0,1.002,.714,.548,shell,.042);
      pad(-.076,1.066,.276,.793,.616,.065,black,.03);
      pad(-.076,1.066,.304,.75,.568,.058,0x35444a,.027);
      for(const y of [1.209,1.326]){
        disc(.407,y,.277,.051,black);
        disc(.407,y,.28,.044,iron);
        b(.402,y+.029,.286,.008,.031,.011,bone);
      }
      for(let i=0;i<14;i++)b(.409,.776+.023*i,.278,.119,.01,.008,black);
      b(.405,1.118,.278,.037,.019,.016,0xe24621,-1);
      if(walnutSet){
        pad(0,1.451,-.129,.264,.058,.129,iron,.025);
        for(const s of [-1,1])line([.077*s,1.462,-.121],[s*.386,1.89,-.141],.012,brass);
      }
      wiring([[.479,.92,-.15],[.546,.61,-.23],[.462,.151,-.245],[.481,.04,-.353]],.018,black);
      m.at(0,0,0,base);
      light(x+a*.54,1.17,z,2.14,0x98caff,0);
      // The glass and cabinet bake with the room. Keep only the phosphor
      // rectangle in the live pass, including when a held shot is reused.
      screens.push({x,z,yaw,y:base,variant});
    }
    function daybed(x,z,a,cloth){
      wall(x,z,.909,2.134,1.13);
      m.at(x,z,a*pi/2,base);
      for(const i of [-1,1])for(const j of [-1,1])b(i*.85,.09,j*.31,.096,.18,.091,walnut,8);
      pad(0,.268,0,2.12,.279,.851,walnut,.058);
      for(const s of [-1,1]){
        pad(s*.451,.482,.065,.887,.19,.722,cloth,.074,308);
        pad(s*.451,.759,-.301,.893,.721,.218,tint(cloth,1.16),.083,308);
        pad(s*.972,.499,0,.171,.524,.879,oak,.061);
        for(const i of [-1,1])disc(s*.448+i*.182,.812,-.188,.02,brass);
      }
      pad(-.514,.747,.003,.576,.355,.318,cream,.113,308);
      m.at(0,0,0,base);
    }
    function bath(l,r,n,side){
      const x=(l+r)/2,w=r-l,z=(2+n)/2,entry=x+side*.079;
      divide(n,l,r,[[entry,1.19]]);
      divide(side>0?r:l,n,2,[],true);
      cameraZone(l,r,n,2,[l+.217,2.82,1.782],[r-.217,2.82,1.782]);
      flat(x,.013,z,w-.183,2-n-.183,bone,268,w/2,1.15);
      const tile=tint(tone,1.31);
      for(const a of [-1,1]){
        if(a>0)b(x,1.09,z+a*((2-n)/2-.125),w-.205,2.18,.019,0xedece0,264);
        b(x+a*(w/2-.123),1.09,z,.019,2.18,2-n-.219,0xedece0,264);
        b(x+a*(w/2-.14),1.913,z,.021,.12,2-n-.22,tile,11);
      }
      // Keep the doorway free of tile backing on the north side.
      const tub=x-side*.149,Z=1.479;
      wall(tub,Z,1.793,.777,.654);
      pad(tub,.292,Z,1.756,.583,.771,bone,.054);
      pad(tub,.594,Z,1.787,.091,.79,0xebe9d8,.044);
      pad(tub,.628,Z,1.661,.031,.67,0x959b91,.015);
      m.cone(tub-side*.644,.642,Z,.051,.051,.006,iron);
      const X=tub-side*.702;
      line([X,.868,1.891],[X,.868,1.577],.039,iron);
      line([X,.868,1.577],[X,.801,1.577],.033,iron);
      for(const i of [-1,1])b(X+i*.125,.884,1.827,.061,.092,.121,i>0?rust:blue);
      const wc=x-side*(w/2-.489);
      wall(wc,n+.624,.62,.892,.958);
      pad(wc,.713,n+.299,.48,.483,.232,bone,.058);
      pad(wc,.206,n+.63,.383,.409,.478,bone,.091);
      pad(wc,.427,n+.676,.482,.13,.592,cream,.064);
      pad(wc,.498,n+.687,.448,.04,.554,bone,.019);
      const sink=x+side*(w/2-.334);
      wall(sink,n+.71,.414,.61,.914);
      pad(sink,.851,n+.71,.398,.129,.582,bone,.063);
      b(sink,.405,n+.71,.196,.81,.229,bone);
      pad(sink+side*.183,1.53,n+.71,.044,.797,.54,0x899e9d,.021);
      lamp(x,z,0xc3e6ee);
    }
    function galley(l,r,s,side,variant){
      const x=(l+r)/2,w=r-l,z=(N+s)/2,basin=id==='postbox'&&!base;
      flat(x,.012,z,w-.17,s-N-.16,variant%2?0xdedbc3:0xabc8bf,268,1.41,2.17);
      // The mixer and its close-up share a local origin.
      if(basin){
        const Z=N+.676;
        const span=w-.34;
        wall(x,Z,span,.989,1.608);
        b(x,.455,Z,span,.91,.934,tone,8);
        for(let i=-1;i<=1;i++)pad(x+i*span/3,.514,Z+.468,span/3-.027,.77,.037,tint(tone,1.23),.018);
        pad(x,.93,Z,span,.072,.989,bone,.026);
        kitchenSink(x-.343,Z+.044);
        for(let i=0;i<4;i++)m.cone(x+.72+(i%2-.5)*.291,.966,Z+((i>>1)-.5)*.301,.116,.116,.024,iron);
        light(x,1.69,Z+.19,1.64,0xa18b69,0);
      }else radiatorWindow(x,N,1.72);
      const cab=x-side*(w/2-.477),Z=basin?s-1.947:z;
      const count=basin?2:4;
      wall(cab,Z,.686,count*.602,2.18);
      m.at(cab,Z,side*pi/2,base);
      const colour=variant%3?tint(tone,1.31):0xa2ac91;
      for(let i=0;i<count;i++){
        const X=(i-(count-1)/2)*.602,oven=i===1&&!basin;
        b(X,.442,0,.597,.882,.61,oven?bone:colour,8);
        pad(X,.481,.307,.561,.69,.041,oven?black:tint(colour,1.14),.017);
        b(X,.749,.354,.222,.031,.054,brass);
        b(X,.894,0,.603,.051,.662,bone);
        b(X,1.329,-.312,.6,.837,.029,cream,264);
        b(X,2.096,-.151,.591,.712,.371,colour,8);
        b(X,2.093,.044,.568,.679,.033,variant%2?cream:tint(colour,1.09),8);
        b(X+.199,1.896,.071,.032,.141,.04,brass);
        if(oven){
          for(let j=0;j<4;j++)m.cone(X+(j%2-.5)*.266,.92,((j>>1)-.5)*.287,.102,.102,.021,iron);
          m.cone(X+.132,.941,.143,.106,.114,.137,rust);
          m.cone(X+.132,1.078,.143,.123,.082,.026,bone);
          m.cone(X+.132,1.104,.143,.035,.035,.026,black);
        }else if(i===2){
          pad(X,.921,0,.488,.046,.404,iron,.021);
          pad(X,.944,0,.424,.016,.341,0x788c8d,.007);
          wiring([[X,.919,-.234],[X,1.225,-.234],[X,1.241,-.056],[X,1.192,-.021]],.026,bone);
        }else if(!i)for(let j=-1;j<2;j++)vial(X+j*.177,.92,.014,green,cream);
      }
      m.at(0,0,0,base);
      if(!basin){
        icebox(cab,Z-1.592,side,variant);
        const frame=x+side*(w/2-.117);
        m.at(frame,z,-side*pi/2,base);
        b(0,1.919,-.061,.132,.179,.124,walnut,8);
        if(variant%3===0)clock(0,2.224,.17,.299,.186);
        else{
          b(0,1.919,.029,.663,.909,.063,walnut,8);
          face(0,1.919,.063,.623,.869,cream,14);
          face(0,2.111,.068,.587,.403,0xffffff,print(variant%3));
          for(let i=0;i<6;i++)b(0,1.865-i*.066,.078,.571,.008,.01,iron);
          for(let i=0;i<6;i++)b((i-2.5)*.084,1.707,.079,.006,.353,.011,rust);
        }
        m.at(0,0,0,base);
      }
      const table=x+side*(w/2-.64),mid=z+.136;
      wall(table,mid,.984,.781,.81);
      for(const a of [-1,1])for(const j of [-1,1])b(table+a*.411,.39,mid+j*.317,.064,.78,.062,walnut,8);
      pad(table,.778,mid,.966,.063,.764,oak,.028);
      flat(table,.812,mid,.945,.742,cream,267);
      tea(table,.814,mid+.014);
      for(const a of [-1,1])chair(table,mid+a*.732,tone,a);
      const traces=[
        'На блюдце две вишнёвые косточки. Одна проросла.',
        'Чай в обеих чашках затянут тонкой плёнкой льда.',
        'Под чашкой мокрый круг. Обвожу пальцем — остаётся сухая линия.',
        'Чайник ещё горячий. В обеих чашках по три куска сахара.',
        'На ободке помада. Пахнет табаком и бергамотом.',
        'В заварке плавают тонкие еловые иголки.',
        'На донышке видна мелкая надпись. «Первый сорт».'
      ];
      const cup=inspect(table-side*.31,mid,basin?'Чай ещё обжигает. В обеих чашках по три куска сахара.':traces[variant%traces.length],'ceramic','Потрогать чашку');
      cup.focus=[table-side*.28,.918,mid];
      cup.yaw=-side*pi/2;
      lamp(x,z,variant%2?0xffd796:0xffe6ce);
    }
    function bedroom(l,r,s,side,kind,variant){
      const x=(l+r)/2,w=r-l,Z=N+1.12,colour=tint(tone,1.3);
      if(kind==='photo'){
        furnish(kind,x,N,s,w,true);
        find(x,N+1.76,true);
        return;
      }
      radiatorWindow(x,N,1.79);
      if(kind==='garden'){
        for(let i=0;i<4;i++)ivy(x+(i%2?.822:-.822),0,Z+(i>>1)*1.59,1.003+rand()*.31);
        inspect(x-.719,Z+2.123,'Земля в горшках тёплая. На стекле с внутренней стороны иней.','paper').study=[x-.822,.47,Z+1.59,1.36,.62];
        floorLamp(x+.921,s-.76);
      }else if(kind==='sew'||kind==='books'||kind==='radio'||kind==='nautical'){
        if(kind==='books'){
          bookcase(x,N+.867,w-.5,kind);
          inspect(x,N+1.33,'Все корешки выцвели, кроме «Сказок Гофмана». Страницы пахнут кофе.').focus=[x,1.34,N+1.21];
        }else furnish(kind,x,N,s,w,true);
        daybed(x+side*(w/2-.62),s-1.397,-side,tone);
        if(kind!=='books')return;
      }else{
        const child=kind==='child',bed=child?1.023:w<3.12?1.302:1.524;
        const X=x-side*((w-bed)/2-.22);
        wall(X,Z+.64,bed+.049,2.184,1.02);
        pad(X,.31,Z+.64,bed,.402,2.149,walnut,.04);
        pad(X,.627,Z-.391,bed,.991,.094,oak,.037);
        for(const a of [-1,1])for(const j of [-1,1])b(X+a*(bed/2-.11),.063,Z+.64+j*.947,.104,.126,.107,oak);
        pad(X,.565,Z+.64,bed,.226,2.044,bone,.061,308);
        for(const i of child?[0]:[-1,1])pad(X+i*bed*.238,.754,Z-.006,bed*(child?.73:.436),.165,.467,cream,.077,308);
        blanket(X,Z+.996,bed+.123,1.414,.689,colour,true);
        const other=x+side*(w/2-.513);
        if(child){
          desk(other,Z+.274,.747,oak,.637);
          for(let j=0;j<10;j++)b(other+(j%3-1)*.172,.693+.111*Math.floor(j/6),Z+(j%6<3?.129:.327),.111,.111,.111,[green,rust,brass][j%3]);
          inspect(other,Z+.74,'Из кубиков сложен Дом Советов. Внутри кто-то поселил оловянного солдатика.').focus=[other,.781,Z+.327];
        }else floorLamp(other,Z+.131);
        const rack=x-side*(w/2-.456);
        wall(rack,s-.697,.604,1.039,2.191);
        b(rack,1.092,s-.697,.592,2.184,1.035,walnut,8);
        for(const j of [-1,1]){
          b(rack+side*.299,1.101,s-.697+j*.25,.042,2.046,.48,oak,8);
          b(rack+side*.344,1.074,s-.697+j*.066,.048,.216,.035,brass);
        }
      }
      runner(x,s-.996,w*.466,1.192);
      lamp(x,(N+s)/2,variant%2?soft:blue);
    }
    function sitting(l,r,s,side,variant,kind){
      const x=(l+r)/2,w=r-l,roundTable=['boats','shells','chess','bulbs'].includes(kind);
      const Z=N+(roundTable?1.531:1.129),couch=s-1.373;
      const sofa=x+side*(w/2-.612),tv=x-side*(w/2-.509);
      if(kind){
        const [,,,,,,...details]=flats[kind];
        souvenir(x,Z,kind,...details);
      }else{
        desk(x,Z,2.213,walnut);
        if(id==='flatsea')wireless(x-.368,Z,.85);
        else if(id==='plants')ivy(x-.68,.846,Z,1.037);
        else tea(x-.469,.85,Z);
        stationery(x+.824,.846,Z-.153,tone);
        spectacles(x+.699,.848,Z+.216);
        const start=m.v.length
        flat(x+.378,.846,Z+.048,.34,.26,cream,14,1,1,.21);
        if(id==='redroom')inspect(x+.31,Z+.48,'На столе засвеченные полоски. В боковой комнате горит красный фонарь.').study=[x+.31,.89,Z,1.03,.86];
        else{
          const sheet=find(x+.31,Z+.48,true)
          if(id==='postbox'||id==='shiphome')looseSheet(start,sheet,[x+.378,base+.856,Z+.048])
        }
      }
      if(kind!=='clocks'&&kind!=='film')radiatorWindow(x,N,Math.min(w-1.06,2.113));
      daybed(sofa,couch,-side,tone);
      overSofa(x+side*w/2,couch,side,variant);
      television(tv,couch-.093,side,variant);
      runner(x,couch-.114,Math.min(1.967,w-1.79),2.047);
      if(!roundTable&&w>=3.84)ivy(tv,.023,N+1.471,.738+rand()*.273);
      lamp(x,N+2.308,kind==='film'?0xb34b3c:variant%3?soft:0xd9e5ed);
    }
    function apartment(kind,l,r){
      const primary=!kind;
      const number=primary?home[0]:flats[kind][0],plan=primary?home[2]:flats[kind][2];
      const side=Math.sign(plan),entry=primary?0:side<0?l+1.23:r-1.23;
      const count=Math.abs(plan),variant=Object.keys(visits).indexOf(id)+number;
      divide(2,l,r,[[entry,primary?1.78:1.56,'КВ. '+number,side]]);
      flat(entry,.024,2.77,1.38,.69,walnut,5);
      b(entry,3.027,2.16,.38,.093,.28,brass);
      pad(entry,2.994,2.324,.286,.094,.1,cream,.033);
      light(entry,2.96,2.46,3.54,warm,.21);
      tone=primary?home[1]:flats[kind][5];
      // Kitchen and living room face the same facade. The double and
      // family plans add bedrooms at the end of the hall. On a corner
      // stack the end room steps forward into the return of the hall.
      const w=r-l,wet=side>0?l:r,dry=side>0?r:l;
      const hall=-1.876-.063*(variant%4),k=count===1?w*.431:3.102+.077*(variant%3);
      const salon=count===1?w-k:count===2?w-k-3.097:w-k-6.212;
      const kitchen=wet+side*k,lounge=kitchen+side*salon;
      const bays=[['cook',wet,kitchen],['salon',kitchen,lounge]];
      const end=count===3?dry-side*3.097:dry;
      if(count>1)bays.push([primary?home[3]:flats[kind][3],lounge,end]);
      if(count>2)bays.push([primary?home[4]:flats[kind][4],end,dry]);
      const wallEdge=wet+side*2.445,front=hall+1.546;
      const bayEnd=count>1&&primary?hall+1.544:hall;
      flat((l+r)/2,.009,(N+2)/2,w,2-N,variant%2?0xfff0da:0xbd956d,variant%2?261:8,w/2.42,(2-N)/2.39);
      for(const [i,[use,a,b]] of bays.entries()){
        const left=Math.min(a,b),right=Math.max(a,b),x=(a+b)/2,s=b===dry?bayEnd:hall;
        if(i)divide(a,N,s,[],true);
        divide(s,left,right,[[x,1.36,'',side]]);
        const facing=variant%2?side:-side;
        cameraZone(left,right,N,s,[x+facing*((right-left)/2-.247),2.643,s-.269],[x-facing*((right-left)/2-.276),2.511,N+.497]);
        if(use==='cook')galley(left,right,s,side,variant);
        else if(use==='salon')sitting(left,right,s,facing,variant,kind);
        else bedroom(left,right,s,facing,use,variant);
      }
      bath(Math.min(wet,wallEdge),Math.max(wet,wallEdge),front,side);
      // Look down the short transverse hall when leaving the bathroom.
      domesticViews.push([wet+side*5.421,2.369,hall+.776,wet+side*1.451,hall+.776,1.266,base,1.19]);
      if(!primary){
        domesticViews.push([wet+side*2.841,2.821,1.512,dry-side*1.521,-.659,1.147,base]);
        if(count>1)domesticViews.push([dry-side*.451,2.532,hall+.518,(l+r)/2,-.704,1.26,base]);
      }
      cameraZone(l,r,hall,2,[wet+side*.245,2.57,hall+.34],[dry-side*.259,2.51,1.701]);
      runner(wet+side*(w-1.731)/2,hall+.867,w-2.268,1.182);
      lamp(wet+side*2.13,hall+.971);
      lamp(dry-side*1.78,1.021,variant%2?soft:0xf9dab5);
      if(count>1)lamp(entry-side*.541,-.773);
      if(primary){
        const X=1.682*side;
        wall(X,1.776,.237,.271,1.628);
        pad(X,1.39,1.806,.184,.426,.16,bone,.059);
        pad(X,1.396,1.699,.13,.442,.106,cream,.038);
        wiring([[X,1.211,1.641],[X,1.019,1.62],[X+.147,.974,1.731],[X,1.292,1.793]],.016,iron);
        const unit=inspect(X,1.633,'В домофоне шуршит снег. Потом мой же голос спрашивает, из какой я квартиры.','interference','Послушать домофон');
        unit.focus=[X,1.39,1.631];unit.yaw=pi;
        m.at(-side*1.917,1.911,pi,base);clock(0,2.243,.217,.318,.217);m.at(0,0,0,base);
      }
      if(count===1){
        const X=wallEdge+side*.812;
        wall(X,1.602,1.116,.524,.489);
        b(X,.226,1.605,1.071,.446,.483,walnut,8);
        pad(X,.471,1.605,1.087,.076,.494,tone,.028);
        for(const a of [-1,1]){
          b(X+a*.259,.228,1.351,.498,.343,.031,oak,8);
          b(X+a*.259,.328,1.322,.17,.022,.041,brass);
        }
        m.at(X,1.915,pi,base);
        b(0,1.64,.058,.761,1.473,.081,walnut,8);
        face(0,1.64,.104,.659,1.367,0x80969b,260);
        m.at(0,0,0,base);
      }
      if(count>1){
        const X=primary?dry-side*1.48:wallEdge+side*1.222;
        b(X,1.812,1.832,1.658,.224,.184,walnut,8);
        for(let j=-1;j<2;j++){
          const u=X+j*.517;
          line([u,1.861,1.834],[u,1.909,1.644],.043,brass);
          coat(u,1.633,1.89,pi,[rust,0x35384b,tone][j+1],j+2,false);
          for(const a of [-1,1])pad(u+.102*a,.0815,1.522,.163,.163,.37,0x44332b,.066);
        }
        wall(X,1.59,1.748,.571,1.917);
      }
      if(keepsakes[kind]){
        const X=entry+side*1.04,Z=-.135;
        wall(X,Z,.22,.624,2.01);
        b(X+side*.093,1.614,Z,.17,.642,.494,oak,8);
        b(X,1.614,Z,.059,.785,.624,walnut,8);
        b(X-side*.036,1.614,Z,.027,.716,.569,oak,8);
        const start=m.v.length
        b(X-side*.061,1.598,Z,.016,.545,.421,cream,14);
        b(X-side*.089,1.84,Z,.047,.061,.061,rust);
        for(let j=0;j<5;j++)b(X-side*.072,1.73-j*.068,Z,.006,.014,j===4?.156:.314,iron);
        const slip=spot('inspect',X-side*.26,Z);
        Object.assign(slip,{focus:[X-side*.106,1.614,Z],yaw:-side*pi/2,tenant:kind,mark:X-side*.106,label:'Прочитать записку на стене'});
        looseSheet(start,slip,[X-side*.082,1.6+base,Z])
        light(X-side*.42,2.1,Z,2.72,warm,0);
      }
      return entry;
    }
    function vestibule(){
      const side=Math.sign(flats[single][2]);
      cameraZone(-W,W,2,S,[-side*(W-.38),2.52,7.16],[side*(W-.38),2.52,7.16]);
      flat(0,.01,4.87,2*W,5.43,0xe3dbc1,257,2.25,1.84);
      letterRack(-side*(W-1.58),2.394);
      lamp(-side*.65,4.17);
      if(home[0]%2)bench(-side*(W-1.39),6.94,1.82,oak,-1);
      else ivy(-side*(W-.57),.03,6.83,1.63);
      wall(side*(W-.27),6.46,.36,.1,3.27);
      for(let j=0;j<3;j++)b(side*(W-.19-j*.106),1.64,6.46,.071,3.27,.094,j?iron:rust,10);
      apartment(single,-W,W);
    }
    function neighbours(){
      const offset=home.at(-2),former=home.at(-1);
      stairwell(0);
      if(lowest<0)basement();
      for(let f=1;f<=2;f++){
        level(f);
        const first=home[0]+2*f,mid=offset*(f===1?1:-1);
        const D=S-N;
        tone=home[1];
        flat(0,0,(N+S)/2,W*2,D,bone,262,4.6,7.3);
        flat(0,H,(N+S)/2,W*2,D,0xaea694,6,6,9);
        partition(0,N-.1,W*2,.2,cream,0,258);
        partition(0,S+.1,W*2,.2,cream,tone,6,6);
        partition(-W-.1,(N+S)/2,.2,D,cream,0,258);
        partition(W+.1,(N+jamb)/2,.2,jamb-N,cream,0,258);
        partition(mid,(N+2)/2,.18,2-N,cream,0,258);
        stairwell(f);
        const entries=[];
        for(let i=0;i<2;i++){
          const l=i?mid:-W,r=i?W:mid,kind=former[2*f-2+i];
          if(keepsakes[kind])entries.push(apartment(kind,l,r));
          else{
            // Old flatDoors entries cannot open a vacated flat.
            partition((l+r)/2,2,r-l,.17,cream,tone,258,6);
            const x=(l+r)/2;
            entries.push(x);
            const seal=door(x,'inspect','КВ. '+(first+i),false,2,1.36);
            const start=m.v.length
            face(x,1.5,2.283,.38,.26,cream,14);
            const [forward,[,address]]=Object.entries(singleFlats).find(([,v])=>v[4]===kind);
            looseSheet(start,seal,[x,base+1.5,2.292])
            Object.assign(seal,{forward,label:'Прочитать записку',line:'«Почту пересылать по новому адресу. '+address+', кв. '+flats[kind][0]+'».',effect:'paper'});
          }
          tone=home[1];
        }
        const X=(entries[0]+entries[1])/2;
        if(id==='plants'||f===1&&id==='postbox')for(let j=-1;j<2;j++)ivy(X+j*.68,.03,2.66,1.47-.43*abs(j));
        else if(id==='shiphome'||id==='flatsea')bench(X,2.6,1.62,oak);
        else picture(X,1.89,2.18,f);
        lamp(-3.56,4.13);tube(3.66,4.21);
        bench(-4.83,6.99,2.41,oak,-1);
        wall(-W+.35,3.65,.35,.1,3.26);
        for(let j=0;j<3;j++)b(-W+.23+j*.127,1.63,3.65,.076,3.26,.092,j?iron:rust,10);
        sign(.24,1.93,S-.119,1.56,.32,'ЛЕСТНИЦА  ←','#ffe9c9','#364943',pi,'landing',.124);
      }
      m.at();base=0;
    }
    function letterRack(x,z){
      wall(x,z,2.18,.37,1.93);
      b(x,1.344,z,2.193,1.23,.329,0x293d3d,10);
      for(const a of [-1,1])b(x+a*.863,1.344,z-.223,.094,1.1,.194,iron);
      let mail
      for(let j=0;j<4;j++)for(let i=0;i<5;i++){
        const X=x+(i-2)*.428,Y=1.79-j*.302,number=5*j+i+1;
        b(X,Y,z+.177,.416,.291,.037,number===home[0]?0x93a090:tint(0x687d7a,rand()*.32+.82),10);
        face(X,Y+.079,z+.198,.324,.035,0x151b1c);
        disc(X+.149,Y-.048,z+.206,.024,brass,0,9);
        if(number===home[0]||rand()<.16){
          const start=m.v.length
          q([X-.128,Y+.084,z+.199],[X+.126,Y+.084,z+.199],[X+.11,Y-.043,z+.285],[X-.132,Y-.032,z+.285],bone,14);
          if(number===home[0]&&!single){
            mail={}
            looseSheet(start,mail,[X,Y+.03,z+.251])
          }
        }
        m.label(X-.061,Y-.052,z+.201,.105,.068,String(number),'#24282c','#cdc6ad',0,'enamel');
      }
      wiring([[x-1.11,H,z],[x-1.11,2.32,z],[x-.73,1.92,z],[x,1.92,z]],.022,black);
      counterLight(x, z+.28,1.4,.60);
      paper(x,z+.69,.022,6,.391);
      if(single){
        const traces={
          train:'Прокомпостированный билет. Две дырочки как раз на месте глаз у контролёра на фотографии.',
          hive:'На конверте вместо сургуча пчелиный воск. От него ещё пахнет июлем.',
          bulbs:'Между рекламными листками проклюнулся зелёный росток.',
          chess:'На обороте квитанции доигрывали партию. Белые сдались за минуту до полуночи.',
          stage:'Два билета в партер. Оба вместе поместились бы под ногтём.',
          weave:'Из щели свисает мокрая шерстяная нитка. На конце узелок со льдом внутри.',
          clocks:'В конверте тикает. Переворачиваю — перестаёт.',
          scope:'На фотографии этот же ящик. Из щели торчит уголок фотографии.',
          cases:'Открытка из Киля. Из всех слов на ней уцелело одно. «Дома».',
          paint:'На пожелтевшей газете свежий отпечаток пальца в синей краске.',
          fish:'На донышке блестит серебряная чешуйка. Пахнет речной водой.',
          boats:'У извещения о посылке загнуты уголки. Если потянуть, получится парус.',
          shells:'В квитанции за телефон мелкий белый песок.',
          pots:'Рецепт на обороте телеграммы. Последнюю строчку кто-то слизнул.',
          preserves:'Под резинкой пачка круглых этикеток. На каждой — своё время года.'
        };
        inspect(x,z+.39,traces[single],'paper','Заглянуть в ящик № '+home[0]).study=[x+((home[0]-1)%5-2)*.428,1.79-Math.floor((home[0]-1)/5)*.302,z+.199,.72,.07,.14];
      }
      else {
        find(x,z+.39,false,'Заглянуть в почтовые ящики')
        if(mail)Object.assign(spots.at(-1),mail,{focus:mail.anchor})
      }
    }
    if(id==='loft'){
      cameraZone(-W,W,-4.64,S);
      cameraZone(-W,W,N,-4.64);
      // The rafters stop short of the centre catwalk. Total truss clearance
      // is shared with the camera, so a beam cannot cover a close-up.
      for(let j=0;j<6;j++){
        const z=6.9-j*3.09;
        b(0,3.69,z,W*2,.21,.23,walnut,8);
        overhead.push([-W,W,z-.13,z+.13,3.57]);
        for(let a of [-1,1]){
          line([a*W,2.52,z],[0,H-.07,z],.234,oak,8);
          line([a*5.96,.02,z],[a*5.96,3.62,z],.192,walnut,8);
          line([a*5.96,2.32,z],[a*4.38,3.69,z],.147,oak,8);
          wall(a*5.96,z,.22,.22,3.75);
        }
      }
      for(let a of [-1,1]){
        q([0,H-.06,N],[a*W,2.45,N],[a*W,2.45,S],[0,H-.06,S],0x997851,8,4,7);
        b(a*4.26,1.53,2.7,.157,3.06,5.61,0xb5805b,8);
        wall(a*4.26,2.7,.157,5.61,3.06);
        for(let j=0;j<8;j++){
          const x=a*(4.68+.72*(j%2)),z=1.03+1.23*Math.floor(j/2);
          block(x,z,.684,.46+rand()*.65,.813,0x966f4d,8);
        }
      }
      divide(-4.64,-W,W,[[-2.74,1.93],[2.74,1.93]]);
      radiatorWindow(0,N,3.12);
      furnish('books',-4.2,N,-4.64,4.71);
      furnish('art',4.2,N,-4.64,4.71);
      find(4.21,N+1.84,true,'Развернуть чертёж');
      // The boards form an open shell. The upper straps, screw heads and
      // catch rotate with the cover about the pin between the hinge leaves.
      const X=3.63,Z=3.67,top=.67,back=-.39,keyY=.555;
      const timber=330,strap=331,cover=332,leaf=333,bronze=334;
      const ironwork=0x59483c,patina=0x887052,lead=0x312c29;
      wall(X,Z,1.04,.76,top+.082);
      m.at(X,Z);
      const plank=(x,y,z,w,h,d,c,t=timber,r=.005)=>m.cushion(x,y,z,w,h,d,c,r,t);
      function spindle(x,y,z,profile,c,t,axis=2,n=16){
        loft(profile,n,([h,r],a)=>axis===2?[x+r*cos(a),y-r*sin(a),z+h]:
          axis===1?[x+r*cos(a),y+h,z+r*sin(a)]:[x+h,y+r*cos(a),z-r*sin(a)],
          r=>tint(c,r[2]??1),t);
      }
      function rivet(x,y,z,t=strap,axis=2,r=.011){
        spindle(x,y,z,[[0,r*1.25,.44],[.002,r*1.22,.55],[.003,r],[.006,r*.76,1.31],[.007,.0001]],
          t===bronze?0xc19457:0x9a8162,t,axis,10);
      }
      const stains=[0x93603f,0x825131,0xa07048,0x925c37,0x855634];
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          plank(0,.122+i*.121,.36*s,1.04,.12,.041,stains[i]);
          plank(.499*s,.122+i*.121,0,.041,.12,.68,stains[4-i]);
        }
        plank(0,.058,.361*s,1.058,.064,.061,0x714328);
        plank(s*.496,.058,0,.067,.064,.704,0x714328);
        for(const a of [-1,1]){
          plank(s*.443,.041,a*.312,.128,.082,.14,0x543322);
          plank(s*.483,.362,a*.385,.078,.602,.015,ironwork,strap);
          plank(s*.524,.362,a*.34,.015,.60,.092,ironwork,strap);
        }
        for(const x of [s*.484,s*.331]){
          if(Math.abs(x)<.4)plank(x,.358,.387,.059,.61,.013,ironwork,strap);
          for(const y of [.107,.266,.451,.62])rivet(x,y,.394);
        }
        // Three knuckles on a common pin. The centre one belongs to the lid.
        const u=.331*s;
        for(let i=-1;i<=1;i++)spindle(u+i*.044,top,back,[[-.021,.001],[-.021,.022],[-.019,.025],[.019,.025],[.021,.022],[.021,.001]],
          ironwork,i?strap:leaf,0,20);
        spindle(u,top,back,[[-.076,.001],[-.074,.015],[-.068,.015],[.068,.015],[.074,.015],[.076,.001]],patina,strap,0);
        plank(u,.6,-.386,.113,.139,.014,ironwork,strap);
        plank(u,.715,-.391,.062,.091,.014,ironwork,leaf);
        plank(u,.762,0,.064,.013,.789,ironwork,leaf);
        plank(u,.717,.402,.064,.09,.015,ironwork,leaf);
        for(const v of [-.333,-.18,.18,.333])rivet(u,.769,v,leaf,1);
        rivet(u,.712,.41,leaf);
        // Long, riveted straps on the underside become visible on opening.
        plank(u,.686,-.12,.071,.016,.519,ironwork,leaf);
        for(const v of [-.294,-.119,.09])
          spindle(u,.678,v,[[-.009,.001],[-.006,.012],[0,.014]],0x94785d,leaf,1,12);
        plank(.48*s,.722,0,.091,.07,.793,0x764429,cover);
      }
      for(let j=0;j<6;j++)plank(0,.724,-.327+j*.131,.873,.064,.13,stains[j%5],cover);
      plank(0,.716,.376,1.064,.084,.043,0x975e36,cover);
      plank(0,.698,.398,.526,.026,.038,0x865334,cover);
      // A brass escutcheon on blued iron, with a round bore and a deep
      // narrow slot for the bit of the warded key.
      plank(0,.55,.39,.21,.21,.021,lead,strap,.011);
      plank(0,.55,.403,.188,.19,.014,0x91663f,bronze,.008);
      for(const s of [-1,1]){
        for(const y of [.48,.62])rivet(.072*s,y,.41,bronze,2,.009);
        plank(s*.094,.551,.401,.01,.115,.013,patina,bronze);
      }
      spindle(0,keyY,.409,[[0,.066,.58],[.004,.065],[.007,.057,1.36],[.008,.052,.48],
        [.012,.049],[.018,.045,1.38],[.018,.042],[.017,.041,.62],[.017,.003]],0xb3864d,bronze,2,48);
      spindle(0,keyY,.426,[[0,.014],[.002,.013],[.002,.0001]],0x100b09,307,2,24);
      plank(0,keyY-.017,.427,.015,.031,.003,0x120e0b,307,.001);
      plank(0,.726,.405,.148,.055,.016,ironwork,leaf);
      for(const s of [-1,1])rivet(.049*s,.727,.414,leaf);
      plank(0,.673,.369,.073,.078,.018,patina,leaf);
      // Shallow removable tray with a folded note under the last float.
      plank(0,.528,0,.962,.035,.68,0x452a1e);
      for(const s of [-1,1]){
        plank(.451*s,.579,0,.039,.079,.682,0x75492c);
        plank(0,.579,.321*s,.905,.079,.04,0x774830);
      }
      plank(-.023,.579,0,.022,.075,.601,0x895738);
      for(let j=0;j<4;j++)plank(-.231,.573,(j-1.5)*.136,.396,.052,.011,0x704126);
      // The thirteenth float moves with Ilya's hand, exposing the note.
      const sheet=waterworks.stationery();
      for(let i=0;i<12;i++){
        const x=-.379+.094*(i%4),z=-.135+.136*Math.floor(i/4),y=.547;
        spindle(x,y,z,[[0,.023],[.004,.03],[.038,.033],[.043,.032],[.045,.03]],0xd59d60,307,1,22);
        spindle(x,y,z,[[.043,.032],[.047,.032],[.048,.032]],0xf8dba4,307,1,22);
        spindle(x,y,z,[[.048,.032],[.074,.032],[.079,.029],[.081,.021],[.081,.001]],0xa92e1b,307,1,22);
        spindle(x,y,z,[[.08,.005],[.088,.004],[.09,.001]],patina,bronze,1,10);
      }
      m.at();
      sign(X,.304,Z+.404,.301,.124,'13','#f6dfb4','#2a4944',0,'enamel');
      Object.assign(spot('inspect',X,Z+.52,[X,keyY,Z]),{id:'tackle',focus:[X,.46,Z+.405],sheet,hinge:[top,Z+back],label:'Осмотреть ящик № 13'});
      picture(0,1.83,-4.5,2);
      lamp(0,4.63);lamp(-2.01,-1.23);lamp(2.82,-2.14);
      // A tiny island between two channels of the Pregolya, with a red
      // tram, a tower, roofs and a drawbridge built out of matchsticks.
      for(let x of [-1.52,1.52])desk(x,.08,3.04,walnut,.81);
      b(0,.866,0,6.18,.13,2.79,oak,8);
      wall(0,0,6.18,2.79,1.39);
      flat(0,.937,0,6.06,2.68,0x336a79,10);
      for(let a of [-1,1]){
        b(0,.966,a*1.011,6.08,.091,.636,cream,21);
        b(a*1.36,.98,0,1.11,.13,.433,cream);
        for(let j=0;j<15;j++){
          const x=(j-7)*.4,z=a*1.119;
          const h=.14+rand()*.234;
          b(x,1.01+h*.5,z,.336,h,.294,j%2?0xd4aa6b:0xc9ae94,6);
          for(let s of [-1,1]){
            q([x+s*.186,1.01+h,z-.17],[x+s*.186,1.01+h,z+.17],[x,1.15+h,z+.17],[x,1.15+h,z-.17],rust,8);
            m.tri([x-.181,1.01+h,z+s*.151],[x+.181,1.01+h,z+s*.151],[x,1.15+h,z+s*.151],cream);
          }
          for(let s of [-.09,0,.09])face(x+s,1.11,z+.151,.039,.079,black);
        }
      }
      b(0,.979,0,2.43,.101,.637,0x65836c,6);
      b(-.56,1.193,0,.868,.338,.37,0xad6b41,7);
      for(let a of [-1,1])q([-1.01,1.366,.21*a],[-.099,1.366,.21*a],[-.099,1.572,0],[-1.01,1.572,0],rust);
      b(-1.04,1.349,0,.206,.641,.386,0xa86847,7);
      m.cone(-1.04,1.67,0,.203,0,.531,green,4);
      for(let j=0;j<7;j++)face(-.91+j*.113,1.191,.191,.054,.148,0xffd48a,-1);
      for(let x of [-1.47,.56,1.85]){
        b(x,1.065,0,.139,.032,1.56,oak,8);
        for(let s of [-1,1])line([x+s*.076,1.113,-.75],[x+s*.076,1.113,.75],.012,iron);
        for(const s of [-1,1])for(const v of [-.69,0,.69])b(x+s*.068,1.091,v,.018,.052,.018,iron);
      }
      m.cone(1.43,1.031,0,.157,.096,.497,cream);
      m.cone(1.43,1.53,0,.133,.127,.118,brass);
      m.cone(1.43,1.648,0,.141,0,.128,iron);
      for(let i=0;i<15;i++)m.cone(.01+rand()*.99,1.032,rand()*.45-.23,.061,0,.131+rand()*.133,green);
      find(-1.06,1.46,false,'Рассмотреть макет');
      inspect(1.53,1.46,'Здесь на месте моего дома — крошечный картонный дом. Внутри тоже горит окно.','hum','Заглянуть в окно').study=[1.6,1.23,1.27,.47,.12,-.17];
      return;
    }
    if(single)vestibule();
    else if(home){
      const left=Math.abs(home[2])===2?-3.51:-W;
      if(left>-W){
        divide(2,-W,left,[]);
        divide(left,N,2,[],true);
      }
      apartment(null,left,W);
      letterRack(-2.51,2.394);
      sign(3.76,1.91,2.185,2.21,.36,'ЭТАЖИ  2–3  →','#fff1d2','#384b50',0,'landing',.104);
      if(id==='postbox'){
        sign(3.76,1.46,2.092,2.05,.306,'ПОДВАЛ ↓   ЧЕРДАК ↑','#321f19','#e6c997',0,'directions');
        const x=2.34;
        const start=m.v.length
        face(x,1.51,2.098,.39,.5,0xffefc6);
        for(let i=0;i<6;i++)face(x-.026,1.63-i*.048,2.102,i===5?.13:.256,.009,0x44434a);
        disc(x,1.73,2.108,.019,rust);
        Object.assign(spot('inspect',x,2.24,[x,1.51,2.11]),{id:'plumber',label:'Прочитать записку слесаря'});
        looseSheet(start,spots.at(-1),[x,1.51,2.113])
      }
      door(-5.11,'inspect','КВ. '+(home[0]+1),false,2,1.21);
      Object.assign(spots.at(-1),{line:'За дверью звякнуло. В глазке погас свет.',effect:'doorTap',label:'Постучать'});
      wall(-W+.35,3.65,.35,.1,3.26);
      for(let i=0;i<3;i++)b(-W+.23+i*.127,1.63,3.65,.076,3.26,.092,i?iron:rust,10);
      bench(-3.87,6.92,2.18,oak);ivy(-5.82,.032,6.67,1.31);
      flat(0,.01,4.87,2*W,5.43,0xe3dbc1,257,4.5,1.84);
      lamp(-1.6,4.11);tube(2.93,4.81);
      neighbours();
    }else{
      const spine=station?-.06:1.04,back=spine-(station?3.48:2.86);
      cameraZone(-W,W,back,spine);
      const width=2*W/3;
      const titles={bags:'БАГАЖ',radio:'СВЯЗЬ',study:'ЧИТАЛЬНЯ',clock:'ДЕЖУРНЫЙ',cook:'КУХНЯ',books:'ФОНД',office:'КАБИНЕТ',sleep:'НОМЕР 13',pantry:'СКЛАД',lab:'ПРИБОРЫ',lens:'ОПТИКА',files:'АРХИВ',sew:'РАСКРОЙ',photo:'ФОТО',art:'МАСТЕРСКАЯ',wings:'КОСТЮМЕРНАЯ',cakes:'ЦЕХ',nautical:'ВАХТА',living:'САЛОН',music:'КЛАСС',cloth:'ТКАНИ'};
      const portal=station||old?3.21:2.28;
      const twin=hotel||id==='service'||id==='seam';
      divide(spine,-W,W,twin?[[-2.19,1.87],[2.19,1.87]]:[[0,portal]]);
      divide(back,-W,W,[-1,0,1].map(a=>[a*width,station?2.45:1.82,titles[plan[a+4]],a<0?-1:1]));
      const windowCenter=a=>a*W*.669;
      for(let a of [-1,1]){
        const X=a*width;
        divide(X*.5,N,back,(a<0?hotel||old||id==='stacks':station||id==='sweet'||id==='lecture')?[[(N+back)*.5,2.13]]:[],true);
        furnish(plan[a<0?1:2],a*W*.636,spine,S,W*.624);
        if(long)radiatorWindow(windowCenter(a),N);
        tube(a*W*.67,(spine+back)/2,true,Math.min(3.38,H-.24));
        ivy(a*(W-.67),0,spine-.78,1.28);
        if(station||old){
          for(let z of [spine+1.1,S-1.16]){
            const u=a*2.9;
            wall(u,z,.614,.614,H);
            for(const [h,r,R,d] of [[0,.389,.297,.346],[.346,.27,.21,H-.951],[H-.605,.216,.445,.452],[H-.153,.455,.46,.153]])round(u,h,z,r,R,d,0xc9ae88,16);
          }
        }
      }
      for(let a=-1;a<=1;a++){
        const u=a*width;
        cameraZone(u-width/2,u+width/2,spine,S);
        cameraZone(u-width/2,u+width/2,N,back);
        furnish(plan[4+a],u,N+(long&&a?2.23:0),back,width,!a,long&&a?windowCenter(a):undefined);
        if(a&&long)lamp(u,N+1.2);
        if(a){
          const X=u+a*(width/2-.671),Z=back-1.05;
          wall(X,Z,.61,.66,.97);
          pad(X,.48,Z,.61,.951,.66,walnut,.028);
          ivy(X,.962,Z,.736);
        }
      }
      // The service passage is accessible without any other key. Keep
      // the stamped tag and the hand-written note visible from the aisle.
      for(const [key,info] of Object.entries(apartmentKeys)){
        if(info.site!==id)continue;
        const x=info.side*width*.5,z=back+.343;
        wall(x,z,1.212,.546,1.04);
        b(x,1.04,z,1.208,.081,.542,walnut,8);
        for(const a of [-1,1]){
          line([x+.456*a,.609,z-.21],[x+.456*a,1.017,z+.167],.049,brass);
          b(x+a*.557,1.132,z,.048,.14,.471,oak,8);
        }
        b(x,1.621,z-.22,1.094,1.062,.14,oak,8);
        face(x,1.59,z-.141,.977,.809,0x71624c,5);
        for(let j=0;j<3;j++){
          const X=x+(j-1)*.321;
          face(X,1.717-j*.04,z-.136,.263,.239,cream,14);
          disc(X,1.796-j*.04,z-.13,.023,rust);
          b(X,1.339,z-.089,.029,.073,.125,brass);
        }
        sign(x,2.213,z-.097,1.644,.257,'СТОЛ НАХОДОК','#fbebcd','#384e52',0,'academic',.09);
        flat(x-.249,1.086,z+.088,.427,.246,cream,14,1,1,.131);
        const item=spot('pickup',x+.114,z+.134,[x+.114,1.093,z+.093]);
        Object.assign(item,{id:key,label:'Рассмотреть ключ'});
        lostKeys.push(item);
        light(x,1.909,z+.42,2.91,warm,0);
      }
      // The public rooms are recognisable from the threshold. Additional
      // glazing and counters form side aisles, without narrowing the doors.
      const windowSide=(s,z,w)=>{
        const x=s*(W-.19);
        side(x,1.88,z,w,1.99,0xffffff,260);
        reveal(x-s*.04,z,w,1.99,1.88,s,0xb7b59d);
        b(x,.863,z,.52,.086,w+.21,bone,8);
        wall(x,z,.49,w+.21,1.03);
        for(let j=0;j<14;j++)b(x-.087*s,.431,z+.113*(j-6.5),.18,.72,.093,0x93968d,10);
        for(const y of [.13,.724])b(x-.056*s,y,z,.054,.06,1.56,iron,10);
        for(const j of [-1,1])b(x+s*.034,.45,z+j*.56,.347,.091,.078,iron,10);
        light(x-s*.58,1.97,z,5.91,0x9acfff,0);
      };
      if(!old)for(const a of [-1,1])windowSide(a,4.41,3.98);
      if(station){
        const rail=id==='trains';
        for(const a of [-1,1]){
          const x=a*W*.636;
          wall(x,spine+.214,5.88,.27,3.5);
          b(x,2.4,spine+.199,5.88,2.2,.23,0x332c26,8);
          for(let j=0;j<4;j++){
            const Y=3.128-j*.472;
            if(rail||a>0){
              const stations=rail?['СВЕТЛОГОРСК','ЗЕЛЕНОГРАДСК','ПИОНЕРСКИЙ','КАЛИНИНГРАД']:['ПРЕГОЛЯ','РЫБНАЯ ДЕРЕВНЯ','ОСТРОВ КАНТА','ПОРТ'];
              sign(x-.73,Y,spine+.365,3.69,.374,stations[j],'#ffda88','#101213',0,'flap');
              sign(x+1.93,Y,spine+.365,1.24,.374,['06 13','06 39','07 13','— — —'][j],'#ffda88','#101213',0,'flap');
            }else face(x,2.39,spine+.331,5.54,1.99,0xffffff,print(1));
          }
          counterLight(x,spine+.43,3.53,.36,3.56);
          light(x,2.33,spine+1.42,5.45,0xffd184,0);
          inspect(x,spine+2.32,rail?'В каждом поезде пустое место у окна. Но билетов до моря нет.':'На круговом маршруте причал отправления заклеен полоской чёрной бумаги.','paper','Проверить расписание').focus=[x,2.4,spine+.37];
          spots.at(-1).read=true;
          if(!rail){
            for(let j=0;j<4;j++){
              const Y=.306+j*.067;
              for(let i=0;i<20;i++){
                const f=t=>[a*3.35+.296*cos(t*pi/10),Y+.014*sin(t),S-.84+.296*sin(t*pi/10)];
                line(f(i),f(i+1),.061,oak);
              }
            }
            m.cone(a*3.35,.025,S-.84,.18,.16,.66,iron);
            m.cone(a*3.35,.671,S-.84,.23,.23,.097,iron);
            wall(a*3.35,S-.84,.66,.66,.78);
          }
        }
        for(const x of [-2.84,2.84]){
          line([x,3.67,spine],[x,H-.19,spine],.036,brass);
          b(x,3.62,spine,.45,.37,.45,cream,-1);
        }
      }else if(id==='sweet'){
        for(let j=0;j<24;j++){
          const x=-5.45+(j-11.5)*.229;
          const k=j%2?0xa63327:0xf2daac;
          q([x,2.76,spine+.08],[x+.23,2.76,spine+.08],[x+.23,2.26,spine+1.52],[x,2.26,spine+1.52],k,5);
          face(x+.115,2.16,spine+1.52,.23,.21,k,5);
          disc(x+.115,2.06,spine+1.52,.115,k);
        }
        sign(-5.41,1.77,spine+.27,3.16,.411,'МАРЦИПАН','#fcd58d','#712f23',0,'boutique',.19);
        counterLight(-5.38,spine+1.16,2.26,1.09,2.19);
        light(-5.52,1.59,spine+1.94,4.1,0xffbd6f,.214);
        picture(5.43,1.97,spine+.18,1);
        for(const x of [.943,7.596])b(x,2.71,spine+.28,.048,.056,.429,iron);
        for(let j=0;j<15;j++){
          const x=.943+j*.443;
          line([x,2.71-.263*sin(j*.224),spine+.48],[x+.45,2.71-.263*sin((j+1)*.224),spine+.48],.021,iron);
          b(x,2.63-.263*sin(j*.224),spine+.48,.073,.131,.071,j%2?0xf66b41:0xffc258,-1);
          m.glow(x,2.62-.263*sin(j*.224),spine+.5,.194,j%2?0xff6543:0xffb949);
        }
        inspect(-5.44,spine+1.86,'На ценнике «Кёнигсберг». С обратной стороны «Калининград». Цена одна и та же.','paper','Перевернуть ценник').study=[-5.44,1.12,spine+1.4,1.51,.49];
      }else if(hotel){
        for(let s of [-1,1]){
          const x=s*3.73;
          wall(x,spine+.32,.505,.45,3.17);
          pad(x,1.58,spine+.207,.356,3.17,.23,oak,.049);
          b(x,1.924,spine+.349,.089,.29,.128,brass);
          b(x,1.924,spine+.45,.15,.41,.136,0xffc780,-1);
          light(x,1.863,spine+.675,4.37,warm,.411);
          b(x,.145,spine+.32,.505,.29,.45,walnut,8);
        }
        sign(id==='skipper'?-6.5:6.5,2.676,spine+.286,3.61,.341,'АДМИНИСТРАТОР','#ffdc99','#463327',0,'wood',.21);
        inspect(id==='skipper'?-6.5:6.5,spine+1.97,id==='skipper'
          ?'В журнале одна фамилия. Моя. Чернила расплылись, а от страницы пахнет рекой.'
          :'В журнале моя фамилия. Заехал сегодня. Выехал вчера.','paper','Заглянуть в журнал').study=[id==='skipper'?-6.5:6.5,1.12,spine+1.39,1.31,.84];
        for(let s of [-1,1]){
          const x=s*3.47;
          if(id==='skipper'&&s>0||id==='keysdesk'&&s<0)continue;
          partition(x,5.6,.14,4.01,walnut,tone,8,8,1.13);
          for(let j=0;j<5;j++)b(x,1.96,3.61+j,.106,1.77,.079,oak,8);
          b(x,2.81,5.6,.132,.066,4.03,oak,8);
          wall(x,5.6,.145,4.01,2.84);
        }
      }else if(old){
        for(let a of [-1,1]){
          const x=a*4.6;
          arch(x,1.49,spine+.253,1.38,1.29,.288,0xc0ad89);
          b(x,1.77,spine+.19,2.01,1.47,.233,walnut,8);
          face(x,1.77,spine+.313,1.96,1.43,0xffffff,print(id==='beacon'?1:0));
          candles(x-.36,spine+.449,1.084,6);
          wall(x,spine+.412,1.78,.581,1.4);
          b(x,1.04,spine+.412,1.78,.089,.581,walnut,8);
          light(x,1.52,spine+.82,3.74,0xff9939,.38);
        }
      }else{
        const captions={etude:'ШКОЛА ИСКУССТВ',pantry:'ХЛЕБНЫЙ ЦЕХ',bureau:'ПРИЁМ ГРАЖДАН',lecture:'КАФЕДРА',stacks:'АБОНЕМЕНТ',seam:'АТЕЛЬЕ',service:'РЕМОНТ РАДИО'};
        sign(5.51,2.731,spine+.22,3.15,.42,captions[id],'#ffe8b7','#2d4643',0,undefined,.14);
        if(id==='seam'){
          wall(5.507,spine+.39,3.84,.19,2.36);
          for(let j=0;j<19;j++){
            const x=3.68+.203*j;
            m.cone(x,0,spine+.39,.092,.093,2.23+.14*sin(j*7),[tone,walnut,cream,red][j%4]);
          }
        }
        if(!twin){
          for(let a of [-1,1]){
            const u=a*2.39;
            partition(u,5.52,.174,4.21,cream,tone,6,8,2.67);
            for(let j=0;j<3;j++){
              const z=4.26+1.245*j;
              side(u-.095*a,1.67,z,.874,1.24,0xffffff,print(j));
            }
          }
        }
        if(id==='service')inspect(-5.29,spine+1.94,'Снял трубку. Внутри тренькнул ещё один, совсем крохотный телефон.','ring','Снять трубку').study=[-4.77,1.05,spine+1.42,.97,.56];
        if(id==='bureau')inspect(5.39,spine+1,'Всё по алфавиту. Папка «Ё» толще остальных.','paper','Выдвинуть ящик').study=[5.39,1.31,spine+.64,1.61,.3];
        if(id==='seam')inspect(-5.42,spine+1.97,'Маховик покрутился и замер. Теперь с изнанки читается «06.13».','hinge','Прокрутить маховик').study=[-5.42,1.14,spine+1.39,1.35,.55];
      }
      if(hotel||id==='stacks'||id==='bureau')runner(0,(spine+back)*.5,2*W-1.08,1.81);
      if(twin||station)clock(0,station?3.85:3.027,spine+.39,station?.62:.339,.31);
      const X=twin?0:-Math.min(2.39,W*.33);
      wall(X,spine+.19,1.175,.19,2.16);
      b(X,1.49,spine+.173,1.175,1.34,.159,walnut,8);
      face(X,1.49,spine+.256,1.097,1.253,0x977153,5);
      for(let i=0;i<5;i++)face(X+.293*(i%3-1),1.221+.51*Math.floor(i/3)+.052*sin(i),spine+.27+.003*i,.302,.44,i===4?0xffde9d:cream,i===4?13:14);
      counterLight(X,spine+.38,1.09,.31);
      find(X,spine+.51,false,'Прочитать на стенде');
      const shelf=['pantry','bags','files'].includes(plan[4]);
      find(0,N+(shelf?(back-N)/2+.58:plan[4]==='lens'?1.92:1.78),true);
      lamp(0,(spine+back)/2);lamp(0,4.61);
      if(!twin)sign(0,2.8,spine+.242,1.62,.27,station?(id==='berth'?'К ПРИЧАЛУ':'К ПУТЯМ'):'СЛУЖЕБНЫЙ ВХОД','#e9dfbc','#3c504c',0,'enamel',.16);
      if(hotel||id==='bureau'||id==='stacks')runner(0,3.87,1.62,3.76);
      if(station){
        for(let i=-5;i<=5;i++){
          const x=i*1.78;
          line([x,H-.38,spine],[x,H-.38,S],.119,iron);
          if(i%2)bulb(x,4.2,3.86,warm,6.32);
        }
      }
    }
  }
  // Leninsky 30. From the glass corner (S) the gallery runs south to
  // Victoria. The food court is above it, Karo above the entrance.
  function plazaPlan(){
    W=6.7;N=-14.35;H=4.32;
    const deck=H,foot=1,steps=24,pitch=.32,landing=foot-steps*pitch,edge=1.79;
    const pearl=0xefd9bb,bronze=0xad794c,rail=0x272731,ivory=0xffefcf,red=0x922c29;
    const floors=[
      [['Sunlight','Miditi','Manas','Марципановый домик'],['zolla','Л’Этуаль','KDmarket','РИГЛА'],'ВИКТОРИЯ'],
      [['Love Republic','Это ты','Дефиле','ZARINA'],['DNS','Milavitsa','Glenfield','Clasna'],'СНЕЖНАЯ  КОРОЛЕВА'],
      [['Chantelle','Квик','БУКВОЕД','Багет и Кофе'],['КАРО ФИЛЬМ','Цвет волос','KIDSMAX','Блинница'],'Китайский вкус    •    WOKmania    •    Пышка']
    ];
    const extra=new Map(),ground={occluders,overhead};
    const band=(x,z,w,d,h=deck)=>{walls.push([x,z,w,d,h,base]);if(h>1.08)occluders.push([x-w/2,x+w/2,z-d/2,z+d/2,h])};
    const action=(kind,x,z,pos,yaw,fields)=>Object.assign(spot(kind,x,z,pos,yaw),{y:base,viewCos:.45},fields);
    const mid=(S+N)/2,len=S-N;
    function boutique(x,z,a,w,name,j){
      m.at(x,z,a,base);
      const color=[0x94463d,0x3e5b69,0xb47d4c,0x58384b,0x45473c][j%5];
      b(0,1.94,-.66,w,3.88,.15,0x292831,8);
      b(0,.134,-.24,w,.268,1,0x4c4141,10);
      b(0,3.34,-.14,w,.97,.67,pearl,6);
      sign(0,3.26,.24,w*.88,.57,name,'#fff4d8',name==='DNS'?'#ad4925':'#392f34',0,'glass');
      b(0,2.81,-.15,w-.19,.041,.19,0xffdb94,-1);
      for(let k=-2;k<=2;k++)b(k*(w-.08)/4,1.57,.087,.043,2.68,.057,iron);
      for(let k of [-1,1])b(k*(w/2-.068),2,0,.138,4,.46,pearl,6);
      if(name==='БУКВОЕД'||name==='DNS'||name==='KDmarket'||name==='РИГЛА'){
        for(let r=0;r<4;r++){
          const y=.32+r*.509;
          b(0,y,-.211,w-.29,.069,.57,oak,8);
          for(let k=-5;k<=5;k++){
            const h=.231+rand()*.162;
            b(k*.37,y+.038+h/2,-.12,.311,h,.236,[red,glass,ivory,bronze,green][(k+r+5)%5]);
            b(k*.37,y+h*.52,-.001,.25,.041,.006,bone);
          }
        }
      }else if(name==='Sunlight'){
        for(let k=-2;k<=2;k++){
          const x=k*.86,y=1.1-.094*Math.abs(k);
          b(x,y/2,-.18,.812,y,.58,color,8);
          round(x,y,-.18,.153,.273,.36,ivory,10);
          round(x,y+.36,-.18,.273,.098,.16,ivory,10);
          for(let s of [-1,1])line([x+s*.186,y+.46,-.026],[x,y+.193,.049],.026,brass);
          disc(x,y+.166,.058,.052,brass,0,12);
        }
      }else if(name==='Марципановый домик'||name==='Л’Этуаль'||name==='Багет и Кофе'||name==='Блинница'){
        for(let k=-1;k<=1;k++){
          b(k*1.35,.49,-.13,1.27,.727,.62,color,8);
          for(let n=-2;n<=2;n++){
            round(k*1.35+n*.219,.86,-.1,.078,.073,.22,n%2?brass:glass,8);
            round(k*1.35+n*.219,1.08,-.1,.04,.04,.071,bone,8);
          }
        }
      }else{
        // Winter coats on a chrome rail, seen behind closed grilles.
        line([-2,2.29,-.23],[2,2.29,-.23],.047,steel);
        for(let x of [-1.97,1.97])b(x,2.55,-.23,.052,.56,.052,steel);
        for(let k=-3;k<=3;k++){
          const u=k*.55,h=1.23+.46*rand(),c=k%2?color:k%3?0x9c897a:0xbab5a5;
          line([u,2.29,-.23],[u,2.11,-.23],.023,brass);
          b(u,2.09-h/2,-.22,.427,h,.21,c,5);
          for(let s of [-1,1])line([u,2.12,-.22],[u+s*.224,1.95,-.22],.121,c);
          b(u,2.09-h/2,-.104,.022,h,.018,brass);
        }
      }
      for(let k=0;k<8;k++)b(0,2.76-k*.07,.106,w,.035,.071,steel,10);
      m.at(0,0,0,base);
    }
    const steel=0x97928c;
    for(const [i,[left,right,end]] of floors.entries()){
      base=i*deck;m.at(0,0,0,base);
      if(i){occluders=[];overhead=[];extra.set(base,{occluders,overhead})}
      const tile=(x,z,w,d)=>{
        flat(x,0,z,w,d,0xe6cfb0,268,w/3,d/3);
        if(i)b(x,-.139,z,w,.27,d,pearl,6);
      };
      for(let s of [-1,1]){
        tile(s*(W+edge)/2,mid,W-edge,len);
        band(s*W,mid,.52,len+.4);
        for(let j=0;j<4;j++)boutique(s*W,S-(j+.5)*len/4,-s*pi/2,len/4,(s<0?left:right)[j],j+(s>0?4:0));
        for(let x of [2.28,5.86])flat(x*s,.009,mid,.172,len,bronze,11,1,9);
        for(let j=0;j<5;j++){
          const z=S-1.42-j*4.86;
          b(s*4.12,deck-.183,z,3.87,.1,.146,i===1?0xd4eafa:0xffe6bc,-1);
          light(s*4,deck-.35,z,6.84,i===1?0xc2defc:warm,0);
        }
        b(s*4.26,deck-.09,mid,4.98,.17,len,pearl,6);
        b(s*edge,deck-.26,mid,.22,.52,len,ivory);
      }
      tile(0,(S+foot)/2,2*edge,S-foot);
      tile(0,(N+landing)/2,2*edge,landing-N);
      
      for(let z of [N,S]){
        band(0,z,2*W+.24,.21);
        b(0,deck/2,z,2*W+.21,deck,.2,z===S&&i===2?0x492127:pearl,6);
      }
      // Edge barriers are continuous up the two stacked runs. Only
      // the lowest back and highest front need a transverse rail.
      for(let x of [-edge,0,edge])band(x,(landing+foot)/2,.135,foot-landing,deck);
      if(i!==1){
        const z=i?foot:landing;
        band(0,z,edge*2,.158,1.06);
        for(let x=-1.68;x<1.8;x+=.56)b(x,.53,z,.053,1.06,.062,steel);
        for(let y of [.11,.43,.72,1.04])b(0,y,z,edge*2,.064,.093,rail);
      }
      if(i<2){
        for(let j=0;j<steps;j++){
          const z=foot-(j+.5)*pitch,y=deck*(j+1)/steps;
          b(0,y-.098,z,edge*2,.196,pitch,iron,10);
          flat(0,y+.004,z+pitch/2-.022,2*edge,.043,0xf2bb46);
          for(let s of [-1,1])for(let k=1;k<=11;k++)
            flat(s*edge*k/12,y+.002,z,.017,pitch,k===1||k===11?0xe2b945:black);
        }
        for(let x of [-edge,0,edge]){
          for(let [y,w,c] of [[-.16,.35,bronze],[.19,.137,steel],[.98,.113,rail]])
            line([x,y,foot],[x,y+deck,landing],w,c);
          for(let j=0;j<=8;j++)b(x,.54+j*deck/8,foot-(foot-landing)*j/8,.054,.91,.057,steel);
          for(let j of [.28,.87])line([x,j,foot],[x,deck+j,landing],.043,brass);
        }
      }
      for(let s of [-1,1]){
        for(let z of [foot+1,landing-1]){
          b(s*2.7,.014,z,1.25,.025,.62,rail);
          flat(s*2.7,.033,z,.99,.43,0x9a8b76,10);
        }
        // Glazing above the entrance, small open shops at the far end.
        if(i<2)for(let j=0;j<4;j++){
          const x=s*(1.97+1.25*j);
          b(x,1.94,S-.123,1.22,3.85,.04,0x48677f,27);
          b(x-.62,1.94,S-.18,.051,3.87,.074,steel);
        }
      }
      if(i===0){
        door(0,'exit','ВЫХОД',false,S,2.59);
        flat(0,.016,6.49,3.39,1.74,0x423e41,5);
        // Backlit printed running order, facing the entrance.
        b(-3.92,1.26,2.51,1.63,2.52,.226,iron);
        band(-3.92,2.51,1.69,.32,2.52);
        for(const [j,label] of ['КАРО   •   3 ↑','01.01','ПОРТ   00:20','СНЕГ   01:45','ОТЛИВ   03:10','—   06:13'].entries())
          sign(-3.92,2.21-j*.329,2.683,1.55,.309,label,'#fff0c7',j===0?'#80252b':'#242530',0,'flap');
        light(-3.92,2.31,2.98,3.48,warm,0);
        action('story',-3.92,2.83,[-3.92,1.49,2.72],0,{id,viewCos:.78,label:'Прочитать афишу'});
      }else if(i===1){
        for(let j=0;j<24;j++)b(0,.074+j*.136,S-.179,3,.126,.069,j%2?steel:iron);
        sign(0,3.49,S-.244,3.11,.42,'2   •   DNS','#ffffff','#b24c25',pi);
        // A watch kiosk at the turn. The middle clock points back to the cinema.
        b(-3.24,.494,-10.65,2.49,.988,.91,oak,8);band(-3.24,-10.65,2.49,.91,1.06);
        for(let j=-1;j<=1;j++){
          const x=-3.24+j*.74;
          b(x,1.32,-10.6,.08,.72,.26,brass);
          disc(x,1.62,-10.53,.327,brass,10,20);
          disc(x,1.62,-10.5,.276,bone,0,20);
          for(let a of [3.23,1.36])line([x,1.62,-10.47],[x+(a>3?.137:.209)*sin(a),1.62+(a>3?.137:.209)*cos(a),-10.47],!j&&a<3?.063:.024,black);
        }
        sign(-3.24,.63,-10.169,2.12,.39,'РИТМ ВРЕМЕНИ');
        action('inspect',-3.24,-10.02,[-3.24,1.62,-10.42],0,{label:'Сверить часы',effect:'winder',line:'Крайние остановились в шесть тринадцать. На средних вместо минутной стрелки — полоска фотоплёнки.'});
      }else{
        // Cinema on the north end, bookshop and food court to the south.
        sign(0,3.22,S-.163,8.36,.86,'КИНО    КАРО ФИЛЬМ    ТЕАТР','#fff0d6','#621c24',pi);
        flat(0,.017,5.29,11.44,4.52,0x913339,5,4,2);
        for(let s of [-1,1]){
          const x=4.56*s;
          b(x,1.34,S-.22,2.31,2.68,.21,black);
          for(let k of [-1,1]){
            b(x+k*.536,1.28,S-.37,1.032,2.51,.091,red,8);
            b(x+k*.53,1.11,S-.43,.94,.062,.07,brass);
          }
          sign(x,2.94,S-.143,1.68,.36,s<0?'ЗАЛ 1':'ЗАЛ 2','#ffefcc','#36181d',pi);
          band(x,S-.24,2.32,.48,2.68);
        }
        for(let j=-12;j<=12;j++)b(j*.39,3.86,S-.202,.084,.085,.202,0xffca70,-1);
        b(0,.494,6.16,5.62,.988,1.03,red,8);
        b(0,1.033,6.16,5.74,.09,1.13,brass);
        band(0,6.16,5.74,1.13,1.075);
        for(let x of [-1.76,1.76]){
          b(x,1.26,6.29,.49,.37,.38,iron);
          b(x,1.51,6.29,.66,.42,.14,black);
          sign(x,1.51,6.208,.54,.27,'06:13','#ff944e','#151419',pi,'flap');
        }
        light(0,2.67,5.76,6.75,0xffac6c,0);
        const ticket=action('story',0,5.43,[0,1.103,5.763],pi,{id:id+'+',label:'Взять билет из кассы'});
        const mark=m.v.length;
        flat(0,1.081,5.763,.371,.186,ivory,14);
        flat(.105,1.084,5.763,.029,.185,red);
        looseSheet(mark,ticket,[0,base+1.096,5.763]);
        for(let x of [-3.63,3.63]){
          for(let z of [-11.46,-9.21]){
            b(x,.397,z,.25,.794,.25,iron);
            round(x,0,z,.34,.34,.083,iron);
            b(x,.78,z,1.075,.068,.142,iron);
            round(x,.789,z,.59,.59,.072,oak,18);
            band(x,z,2.47,1.21,.98);
            for(let s of [-1,1]){
              b(x+s*.952,.232,z,.54,.464,.73,red);
              b(x+s*1.179,.683,z,.112,.522,.73,red);
            }
            round(x,.862,z,.079,.102,.21,bone);
          }
        }
      }
      for(let j=-2;j<=2;j++){
        const x=j*2.52;
        b(x,1.37,N+.17,2.43,2.74,.141,iron);
        if(i<2){
          for(let k=0;k<17;k++)b(x,.084+k*.153,N+.274,2.39,.14,.08,k%2?0x727370:0x878884,10);
        }else{
          // Backlit menu strips, dishes and a stack of takeaway cups.
          const accent=j%2?0xa64c33:0x29615c;
          b(x,2.03,N+.3,2.34,1.28,.124,accent);
          for(let k=0;k<4;k++){
            const y=2.43-.222*k;
            b(x-.31,y,N+.369,1.44-.14*(k%3),.065,.017,ivory);
            b(x+.837,y,N+.369,.284,.065,.017,0xeca458);
            round(x-.81+k*.326,1.026,N+.79,.089,.147,.084,bone,12);
            round(x-.81+k*.326,1.11,N+.79,.126,.112,.032,k%2?bronze:red,12);
            round(x+.863,1.026+.057*k,N+.78,.091,.119,.149,ivory,12);
          }
          b(x,.512,N+.627,2.51,1.024,.972,bronze,8);
        }
      }
      band(0,N+.18,2*W,i===2?1.89:.36,2.8);
      sign(0,3.21,N+.139,10.43,.782,end,'#fff6d8',i===0?'#659529':i===1?'#383347':'#9e432a');
      b(0,2.41,N+.264,3.04,.397,.146,iron);
      sign(0,2.41,N+.349,3.01,.36,['1   •   КИНО ↑','2   •   КИНО ↑','3   •   ВЫХОД ↓'][i]);
      for(const [l,r] of [[-W,-edge],[edge,W]])cameraZone(l,r,landing,foot,[(l+r)/2,2.48,3.37],[(l+r)/2,2.46,-9.41]);
      for(let [n,s] of [[N,landing],[foot,S]])for(let k of [-1,1])cameraZone(k<0?-W:-1,k<0?1:W,n,s);
    }
    // Glazed ridge above the last flight, with exposed triangular trusses.
    for(let s of [-1,1]){
      const x=s*edge;
      q([x,H-.11,N],[0,H+1.14,N],[0,H+1.14,S],[x,H-.11,S],0x6382a2,27,2,9);
      for(let j=0;j<=12;j++){
        const z=N+j*len/12;
        line([x,H-.12,z],[0,H+1.14,z],.086,ivory);
        line([x,H-.12,z],[0,H+.03,z],.063,steel);
      }
      for(let z of [N,S])m.tri([0,H+1.14,z],[x,H-.11,z],[0,H-.11,z],glass,27);
    }
    occluders=ground.occluders;overhead=ground.overhead;base=0;m.at();
    const upper=extra.get(deck);extra.delete(deck);
    const onStairs=(x,z)=>abs(x)<edge&&z<foot&&z>landing;
    gallery={deck,upper,extra,onStairs,
      surface(x,z,y){
        if(!onStairs(x,z))return deck*Math.round(y/deck);
        const h=deck*Math.ceil((foot-z)/pitch)/steps;
        const level=Math.round((y-h)/deck);
        return level<0||level>1?null:level*deck+h;
      },
      stairView(x,z,y,c,fit){
        const flight=Math.round(y/deck-clamp((foot-z)/(foot-landing)));
        let lo=-Infinity,hi=Infinity;
        for(let j=1;j<=15;j++){
          const t=j/15,u=mix(x,c[0],t),v=mix(z,c[2],t);
          if(abs(u)>W-.31||v<N+.37||v>S-.31)return false;
          // Trace over the full flight including its flat landings.
          const floor=abs(u)<edge&&(onStairs(x,z)||onStairs(u,v))?
            deck*(flight+clamp((foot-v)/(foot-landing))):deck*Math.round(y/deck);
          if(floor>=0&&floor<=2*deck){
            lo=Math.max(lo,1.12+(floor+.14-y-1.12)/t);
            hi=Math.min(hi,1.12+(floor+deck-.4-y-1.12)/t);
          }
        }
        if(fit)c[1]=Math.max(lo,Math.min(hi,c[1]));
        return c[1]>=lo&&c[1]<=hi;
      }};
  }
  if(id==='plaza')plazaPlan();
  else if(visits[id])neighbourhoodPlan();
  else if(id==='church'){
    shell(6.8,-14.5,11,0xb7ac98,21,0xe3dece,null,6,8,3.8);
    // Heavy narthex doors open into a cross-ribbed nave with two side chapels.
    shot(-1.62,1.62,2.4,S,[1.34,1.28,7.23],[-1.28,1.72,7.18]);
    shot(-1.69,1.69,-4.01,2.4,[-1.82,2.17,5.51],[-1.03,1.68,-7.76]);
    shot(-1.66,1.66,-8.44,-4.01,[1.13,1.64,.34]);
    shot(-6.8,-1.69,4.69,S,[-1,2.52,6.8]);
    shot(-6.78,1.01,-14.45,-6.49,[.55,3.4,-5.43]);
    shot(1.02,6.78,-14.45,-6.49,[1.87,2.12,-6.39]);
    for(let s of [-1,1]){
      partition(5.77*s,-6.85,2.05,.32,0xad8066,0x6e513e,7,8,3.95);
      cross(5.87*s,2.16,-6.652,1.41,brass);
      block(5.83*s,-6.18,1.28,.82,.59,0x58432f,8);
      candles(5.83*s,-6.13,.828,7);
      for(let j=0;j<9;j++){
        b(s*.858,.022,-10.59+j*1.94,.27,.005,.056,0xbb976a);
        b(s*.858,.023,-10.59+j*1.94,.063,.005,.348,0xbb976a);
      }
    }
    // The concert board occupies the masonry pier beyond the window sill.
    board(6.46);cryptGate(4.7,N);
    // Folding city plan on a freestanding oak stand inside the narthex.
    block(-2.87,5.83,1.21,.93,.582,0x563925,8);
    b(-2.87,.954,5.83,1.29,.061,.686,0x855532,8);

    light(-2.87,1.99,5.896,2.61,0xffd697,0);
    flat(0,.014,-3.6,2.38,21.5,0x653a3a,5,2,12);
    for(let s of [-1,1]){
      flat(1.09*s,.017,-3.6,.044,21.5,brass);
      // Leave a cross aisle at the central column for the trip back.
      for(let j of [0,1,3,4,5])bench(s*3.052,3.62-j*1.85,2.91,0x684432);
      for(let z=4.25;z>N+1.57;z-=4.45){
        const x=s*5;
        wall(x,z,.85,.85,9);
        wall(x,z,1.18,1.18,.46);
        round(x,0,z,.62,.48,.46,0x746860,8);
        round(x,.45,z,.381,.36,5.25,0xdfd7c7,8);
        round(x,5.68,z,.44,.61,.41,0xb6a489,8);
        for(let i=0;i<6;i++)round(x+.31*cos(i*pi/3),.45,z+.31*sin(i*pi/3),.113,.113,5.21,0xc3b89f,5);
        const rib=[[x,5.96,z],[s*4.68,7.23,z],[s*3.49,8.68,z],[0,10.6,z]];
        wiring(rib,.27,0xd7cfba);
        wiring([[x,6.03,z],[x,7.34,z-1.6],[0,10.54,z-2.22]],.16,0xbab39e);
        b(0,10.56,z,.3,.3,.36,brass);
        if(s>0&&Math.abs(z-southAisle)<2.4)continue;
        const X=s*(W-.19);
        for(let i of [-1,0,1]){
          const Z=z+.86*i;
          side(X,4.41,Z,.76,4.72,0xe5edff,24,1,1);
          m.tri([X,6.77,Z-.38],[X,6.77,Z+.38],[X,7.81-.35*Math.abs(i),Z],0x8198a8);
          for(let a of [-1,1])wiring([[X,2.04,Z+.412*a],[X,6.79,Z+.412*a],[X,7.85-.35*Math.abs(i),Z]],.095,0xb0a18d);
        }
        b(X+.063*s,2,z,.378,.14,2.91,0xafa08b,7);
      }
    }
    for(let j of [-7,-2,3]){
      for(let k=0;k<4;k++){
        const c=[0x42241b,0x163146,0x302a1d,0x2b2541][k];
        const A=[-6.49,4.88,j+k*.47],B=[-6.49,4.88,j+k*.47+.42],C=[1.49,.044,j-2.37+k*.47+.65],D=[1.49,.044,j-2.37+k*.47];
        for(let p of [A,B,C,A,C,D])m.point?.(p,p===A||p===B?c:0,-2,0,0);
      }
    }
    // The concert organ has a gilded cornice, articulated pipe towers,
    // a red arch and two leaf-shaped consoles supporting the choir loft.
    block(0,N+.68,5.96,2.87,1.35,0x4c3025,8);
    b(0,2.62,N+1.15,7.41,.5,1.56,0x66371c,8);
    for(let i=0;i<29;i++){
      const x=-3.48+i*.249;
      b(x,3.08,N+1.9,.053,.83,.052,0xbc9456,10);
      if(i%4===0)b(x,3.39,N+1.91,.121,.156,.121,brass);
    }
    b(0,3.481,N+1.89,7.17,.063,.071,brass,10);
    for(let s of [-1,1]){
      for(let x of [1.01,2.74]){
        round(s*x,2.91,N+1.21,.471,.49,4.35,0x8d572d,9);
        for(let y of [2.91,3.59,6.91,7.21])round(s*x,y,N+1.21,.621,.557,.163,brass);
        round(s*x,7.365,N+1.21,.521,.02,.664,brass,8);
      }
      for(let i=0;i<12;i++){
        const a=i*pi/24,d=(i+1)*pi/24;
        const p=t=>[s*4.454*cos(t),5.41+4.46*sin(t),N+.61];
        line(p(a),p(d),.467,0xa34232);
      }
    }
    // Console and carved choir screen: the manuals sit on a projecting case.
    wall(0,N+1.708,2.66,.768,1.762);
    wall(0,N+1.42,6.17,.336,1.55);
    b(0,1.119,N+1.609,2.52,.118,.674,0x563325,8);
    b(0,1.074,N+1.927,2.57,.037,.036,brass,10);
    b(0,1.482,N+1.41,2.46,.513,.18,0x3e2418,8);
    for(let j of [-1,1]){
      for(let i=0;i<3;i++){
        const x=j*(1.465+i*.524);
        b(x,1.447,N+1.385,.473,2.1,.077,0x846045,8);
        face(x,1.447,N+1.427,.391,2.03,0x8c5f3d,26);
        for(let n of [-1,1])b(x+n*.238,1.454,N+1.448,.029,2.07,.043,brass,10);
      }
      b(j*1.193,.578,N+1.701,.132,1.13,.416,0x6e462e,8);
      for(let i=0;i<6;i++)disc(j*(.557+.11*i),1.497,N+1.51,.036,bone,0,6);
      face(j*.212,1.535,N+1.518,.404,.421,0xdbcda6,5);
      for(let i=0;i<15;i++)face(j*.212,1.392+Math.floor(i/5)*.117+i%5*.017,N+1.52,.332,.007,0x593f34);
    }
    for(let i=0;i<32;i++){
      b((i-15.5)*.069,1.21,N+1.689,.065,.044,.405,bone);
      if(i%7!==2&&i%7!==6)b((i-15.16)*.069,1.249,N+1.61,.043,.045,.211,black);
    }
    bench(0,N+2.35,2.62);
    occluders.push([-3,3,N,N+1.47,7.44]);
    b(0,5.372,N+1.048,6.091,4.32,.481,0x744125,8);
    for(let k=-3;k<=3;k++){
      const u=Math.abs(k),X=k*.917,top=[8.664,6.321,7.572,7.986][u],Z=N+1.697+.262*(u%2===0);
      for(let j=-4;j<=4;j++){
        const x=X+j*.102,z=Z+.114*cos(j*.39),h=top-3.54-.16*abs(j);
        round(x,3.419,z,.048,.048,h,0xd7d4be,9);
        face(x,4.086+.043*abs(j),z+.05,.067,.094,black);
        face(x-.021,3.47+h*.5,z+.053,.012,h-.131,0xfce6be);
        for(let y of [3.683,3.395+h])round(x,y,z,.056,.055,.063,brass,8);
      }
      b(X,top-.142,Z-.092,.73,.179,.69,oak,8);
      for(let y of [3.401,top-.073,top+.137]){
        round(X,y,Z-.169,.532,.574,.149,brass,16);
        round(X,y+.142,Z-.169,.579,.513,.071,0x8b542b,16);
      }
      for(let s of [-1,1]){
        for(let j=0;j<11;j++){
          const pt=i=>[X+s*(.424-.144*sin(i*pi/10)),top-.106-i*.093,Z+.22+.041*cos(i*.6)];
          line(pt(j),pt(j+1),.045,brass);
        }
      }
      if(u!==1){
       round(X,top+.312,Z-.183,.33,.06,.357,brass,12);
       round(X,top+.669,Z-.183,.059,.089,.19,bone,9);
      }
    }
    for(const y of [.29,2.71,3.18])b(0,y,N+1.42,6.15,.22,.33,brass,8);
    cross(0,4.58,N+1.997,2.16,brass);
    block(0,-11.1,3.36,.98,1.22,0xc3b89e,7);
    b(0,1.005,-11.1,3.55,.13,1.37,bone,6);
    b(0,.65,-10.475,.91,.85,.05,0x782d2b,5);
    cross(0,.64,-10.43,.57,brass);
    for(let s of [-1,1])candles(1.2*s,-11.12,1.08,6);
    note(-2.8,-8.25);paper(-1.9,-7.21,.024,4,.9);
    light(0,3.72,-10.9,7.88,0xffcb8b,0);
    light(4.23,2.22,-12.58,4.81,0xa0bfde,0);
    light(-4,3.61,.3,7,blue,0);
    for(let z of [4,-4.5]){
      line([0,4.818,z],[0,H,z],.05,iron);round(0,4.73,z,.89,.83,.16,brass,12);
      for(const s of [-1,1])line([0,5.51,z],[s*.86,4.81,z],.024,brass);
      for(let k=0;k<8;k++)candles(.77*Math.cos(k*pi/4),z+.77*Math.sin(k*pi/4),4.89,1);
      light(0,4.49,z,7.26,0xffd5a4,.31);
    }
  }else if(id==='cellar'){
    shell(4.56,-10.41,4.46,0x938872,21,0x936850,null,7);
    // A continuous nave. The reel and the ledger each belong to a small
    // side chapel, visible from high corners just beyond the closed doors.
    for(const a of [-1,1]){
      divider(1.48*a,-6.985,.79,[[-4.47,1.43],[-.43,1.52]],true);
      cameraZone(a<0?-W:1.55,a<0?-1.55:W,-2.62,.79,
        [a*3.59,2.6,.41],[a*1.88,2.43,.42],[a*3.59,2.43,-2.19]);
      cameraZone(a<0?-W:1.55,a<0?-1.55:W,-6.985,-3.46,
        [a*3.62,2.57,-3.78],[a*1.92,2.39,-3.78],[a*1.89,2.38,-6.45]);
    }
    // Marker lamps reveal the four latches from the axial tracking shot.
    for(const a of [-1,1])for(const z of [-4.47,-.43]){
      const x=a*1.36,Z=z-.984;
      b(x,1.89,Z,.172,.347,.158,iron,10);
      b(x-a*.092,1.89,Z,.041,.217,.132,a>0?0xffcf85:0xa7c0ca,-1);
      light(x-a*.19,1.87,Z,1.91,a>0?warm:blue,.16);
    }
    shot(-4.52,4.52,2.29,S,[1.99,2.22,7.21],[-1.88,1.29,7.31]);
    shot(-4.52,4.52,-2.14,2.29,[.48,1.87,-4.07],[1.84,2.49,4.64]);
    shot(-4.52,4.52,-10.41,-2.14,[.36,2.12,.86],[-.41,1.62,-9.6]);
    for(let s of [-1,1])overhead.push([s<0?-W:3.58,s<0?-3.58:W,N,S,2.93]);
    for(let s of [-1,1]){
      partition(2.93*s,1.21,3.25,.84,0x967158,0,7);
      partition(2.94*s,-3.04,3.26,.84,0x916a52,0,7);
      partition(2.92*s,-7.19,3.25,.41,0x987262,0,7);
      for(let z of [1.71,-2.54,-6.91]){
        for(let j=0;j<4;j++){
          const x=s*(2.18+.551*(j%2)),y=.76+.889*(j>>1);
          b(x,y,z-.052,.492,.748,.102,0x645c54,21);
          face(x,y,z,.49,.746,0x6e6862,21);
          cross(x,y,z+.011,.36,0xbb9a71);
        }
      }
      for(let i=0;i<14;i++){
        const a=i*pi/28,b=a+pi/28,p=(t,z)=>[s*4.56*cos(t),2.52+1.91*sin(t),z];
        q(p(a,S),p(b,S),p(b,N),p(a,N),0xb78368,7,.29,6.52);
      }
    }
    for(let z of [1.21,-3.04,-7.19])opening(0,z,2.57,2.52,false,0xb8a282,21);
    for(let i=0;i<10;i++){
      const a=i*2.39,x=(.48+rand()*.83)*sin(a),z=.12-i*.614;
      flat(x,.024,z,.21,.139,0x45231c,6,.52,.45,a);
    }
    wallTrace(-2.87,1.65,2.87,2.1,0x67392a);
    board(3.12);door(-1.46,'locked','РЕСТАВРАЦИЯ',true);serviceLock(2.53);
    // Paired heels and soles across the final bay. Water shading at this
    // grazing camera angle used to turn into a silver slab over the tiles.
    for(let j=0;j<5;j++){
      const x=.23+j*.409+(j%2?.101:-.11),z=-7.55-j*.396,a=-.72+(j%2?.13:-.13)
      flat(x,.024,z,.108,.153,0x48392f,6,.45,.53,a)
      flat(x-.115,.024,z+.124,.085,.081,0x554237,6,.36,.33,a)
    }
    for(let z=5.1;z>N+1;z-=4.13){
      for(const s of [-1,1]){
        block(s*3.76,z,.81,2.63,.69,0xb3947a,7);
        b(s*3.76,2.62,z,1.03,.22,.85,0xd1b898,7);
        wiring([[s*3.76,2.67,z],[s*3.23,3.56,z],[s*1.86,4.35,z],[0,4.7,z]],.38,0xc2a083);
      }
    }
    for(let z of [3.15,-.68,-5.1])for(let s of [-1,1]){
      if(z>0||s>0&&z< -4)continue;
      block(s*4.14,z,.79,.78,2.27,0x736962,7);
      b(3.91*s,.82,z,.52,.15,2.33,0xb1a296,6);
      b(4.47*s,1.83,z,.186,1.78,1.5,0x4f473e,21);
      side(4.38*s,1.83,z,1.5,1.78,0x675e55,6);
      b(4.33*s,1.92,z,.063,1.15,.109,0xbfa476,10);
      b(4.32*s,2.12,z,.086,.128,.64,0xbfa476,10);
      candles(s*3.87,z,.91,3);
    }
    for(let i=0;i<2;i++)tileStripe(-1.04,1.26+i*.16,0xad8750);
    for(let i=-1;i<=1;i++){
      const a=i*2*pi/3,p=t=>[1.21*Math.sin(t),.02,-1.04+1.21*Math.cos(t)];
      line(p(a),p(a+pi*2/3),.04,brass);
    }
    Object.assign(spot('inspect',-3.59,-.68,[-3.87,1.08,-.68],pi/2),{
      label:'Осмотреть свечи',line:'Воск стекает по камню вверх. У фитилей он уже застыл.'});
    Object.assign(spot('inspect',-2.59,-6.46,[-2.59,.963,-6.7]),{
      label:'Прочитать имя',line:'Альбрехт. Буквы вычищены до блеска, а весь камень в копоти.'});
    // Black and pale marble epitaph, recessed in the side of the crypt.
    const Z=-6.93;
    wall(-2.59,Z+.097,1.98,.383,3.36);
    b(-2.59,1.59,Z,1.96,3,.18,0x2a292c,21);
    b(-2.59,1.624,Z+.134,1.4,1.922,.119,0xd3c2a6,21);
    for(let j of [-1,1]){
      round(-2.59+j*.76,.346,Z+.247,.121,.104,2.57,0xb6ad9a,8);
      round(-2.59+j*.76,2.91,Z+.247,.181,.151,.117,brass,8);
      line([-2.59+j*.91,3.06,Z+.13],[-2.59,3.5,Z+.13],.116,brass);
    }
    cross(-2.59,1.742,Z+.241,.946,black);
    sign(-2.59,.963,Z+.223,.99,.232,'ALBRECHT','#d9c090','#222123');
    for(let j of [-1,1]){
      b(-2.59+j*.568,1.718,Z+.211,.036,1.69,.035,0x6b4a2d,10);
      b(-2.59,1.694+j*.874,Z+.216,1.16,.037,.052,0x93724b,10);
      b(-2.59+j*.76,.39,Z+.248,.338,.287,.329,0x312c29,21);
    }
    quatrefoil(-2.59,2.478,Z+.24,.139,brass);
    light(-2.81,2.04,-5.773,3.29,0xffc48a,0);
    light(2.48,1.786,-1.62,3.02,0x697894,0);
    note(2.99,-6.03,0x6d5749);paper(3.21,-4.58,.022,6,.72);
    for(let z of [4.1,-1.05,-8.4]){
      overhead.push([-.37,.37,z-.37,z+.37,2.73]);
      line([0,H,z],[0,3.05,z],.032,iron);
      round(0,2.89,z,.31,.06,.21,iron);
      b(0,2.82,z,.12,.17,.12,z>0?0xc2e2f2:warm,-1);
      light(0,2.7,z,4.9,z>0?blue:0xf7a364,.55);
    }
  }else if(id==='police'){
    shell(5.1,-10.8,3.67,0xc0b5a3,22,0xc7c8b4,0x4e6979,6,6);
    // Waiting room, police cage and a separate, restricted evidence room.
    shot(-5.1,5.1,1.34,S,[-1.56,1.71,7.23],[.5,1.72,6.99]);
    shot(-5.1,5.1,-4.71,1.34,[-1.27,1.77,-7.2],[-1.64,1.58,2.7]);
    shot(-5.1,5.1,N,-4.71,[1.34,2.89,-4.14],[-4.3,1.57,-5.61],[3.3,2.47,-9.6]);
    flat(0,.01,1.25,10.05,12.58,0x939fa1,9,3.56,4.52);
    for(let s of [-1,1])flat(.821*s,.016,1.37,.074,11.86,0x354256,10);
    partition(-3.42,-4.91,3.36,.29,0xa9aea9,0x455468,6,6);
    partition(2.94,-4.91,4.32,.29,0xa2aba8,0x455468,6,6);
    opening(-.48,-4.91,2.47,2.52,false,iron,10,true);
    sign(-.48,2.84,-4.715,2.25,.34,'ВЕЩДОКИ','#ddd5c1','#33485e',0,undefined,.1);
    counterLight(-.48,-4.58,1.95,.24);
    // Both leaves of a grille have telescoped into their side pockets.
    for(const s of [-1,1]){
      const X=-.48+s*1.72;
      for(let j=0;j<6;j++){
        const x=X-.373+j*.15;
        b(x,1.238,-5.17,.029,2.475,.029,iron,10);
        for(let i=0;i<3;i++)line([x,.088+.771*i,-5.191],[x+.151,.857+.771*i,-5.191],.027,0x585644,10);
      }
      for(let y of [.117,1.192,2.427])b(X,y,-5.169,.899,.058,.068,0x5c6768,10);
      b(X-s*.361,1.199,-5.189,.16,.193,.079,0x915e38,10);
    }
    for(let i=0;i<5;i++){
      const X=1.81+i*.633;
      block(X,-4.34,.619,2.11,.591,0x78838b);
      for(let j=0;j<6;j++){
        const Y=.206+j*.326;
        b(X,Y,-4.025,.551,.316,.044,0x8e958f,10);
        b(X,Y,-3.992,.216,.047,.044,black);
        b(X,Y+.082,-3.993,.23,.061,.036,bone);
      }
    }
    block(2.52,-1.23,.51,2.38,4.21,0x43536a,6);
    b(2.51,2.42,-1.23,.64,.14,4.36,0x8597a1,10);
    bench(-2.87,6.89,2.69,0x3e5772,-1);
    // CRT showing the key frame from a dashboard camera.
    block(-4.44,-7.4,.94,.842,2.69,0x4f5656);
    b(-4.42,1.24,-7.74,.81,.76,.98,0x232226,10);
    side(-4.004,1.28,-7.74,.796,.574,0x275978,-1);
    for(let i=0;i<11;i++)b(-3.987,1.04+i*.049,-7.74,.014,.009,.779,0x79a3ba,-1);
    light(-3.82,1.25,-7.68,3.02,0x709bff,.31);
    spot("monitor",-3.832,-7.74,[-3.97,1.26,-7.74],pi/2);
    board(3.35);door(2.94,'locked','СЛУЖЕБНОЕ',true);
    for(let z of [4.7,-.9,-7])tube(-.28,z,z!==-.9);
    // Security grille and service window
    block(3.4,1.9,3.4,1.03,.88,0x516277,6);
    b(3.4,1.04,1.9,3.58,.12,1,0x967456,8);
    for(let x=1.79;x<5;x+=.19)if(x<2.8||x>4.1)b(x,2.26,1.96,.032,2.4,.04,iron,10);
    b(3.41,2.42,1.96,3.37,.11,.14,iron,10);
    b(3.41,2.72,1.96,3.37,.49,.097,0x304364);
    sign(3.41,2.72,2.018,3,.32,'ДЕЖУРНАЯ ЧАСТЬ','#e6ce93','#304364');
    counterLight(3.41,2.077,2.31,.104);
    b(3.41,1.109,2.211,.738,.036,.276,0x7d8184,10);
    b(3.41,1.125,2.214,.639,.018,.201,0x232527,10);
    sign(3.417,.923,2.363,1.044,.141,'ДОКУМЕНТЫ','#d5dce1','#243953',0,'enamel');
    wall(4.486,2.52,.47,.36,1.2);
    telephone(4.486,1.104,2.084,0x8e3330,true);
    spot('handset',4.486,2.391,[4.474,.654,2.622]);
    spot('intercom',2.117,2.364,[2.117,1.24,2.243]);
    b(2.117,1.323,2.116,.271,.418,.133,0x525b65,10);
    for(let j=0;j<6;j++)face(2.117,1.316+.026*j,2.186,.184,.011,black);
    disc(2.117,1.219,2.187,.036,0xcbad85,10,9);
    m.glow(2.117,1.24,2.243,.17,0xef6431);
    light(3.529,2.237,2.446,3.91,0x99cae7,0);
    clock(3.41,3.212,1.912,.238);
    wall(3.4,1.9,3.4,.13,3.5);
    flag(4.2,.31);wall(4.2,.31,.23,.23,2.82);chair(2.7,.58,0x334052,-1);
    sign(3.41,.63,2.355,1,.43,'1 1 2','#f5eede','#8b2422');
    wall(-3.87,-2.3,2.46,5.1,3.6);
    for(let z=-4.8;z<.3;z+=.17)b(-2.68,H/2,z,.044,H,.043,iron,10);
    for(let z of [.23,-4.83]){
      for(let x=-5;x<-2.62;x+=.17)b(x,H/2,z,.044,H,.043,iron,10);
      for(let y of [.13,1.3,H-.18])b(-3.9,y,z,2.4,.068,.064,iron,10);
    }
    for(let y of [.13,1.3,H-.18])b(-2.68,y,-2.3,.07,.07,5.1,iron,10);
    b(-4.42,.42,-2.26,.78,.13,4,0x574637,8);
    for(const z of [-3.96,-.56])b(-4.42,.18,z,.663,.36,.078,iron,10);
    pane(1,-4.2,2.35);light(4,2.47,-4,5,blue,0);
    light(-.41,2.044,-4.037,4.261,0x76a6bb,0);
    rack(-2.45,N+.41,3.8,5);rack(.46,N+.41,1.81,5);
    note(-1.66,-7.96);chair(-1.6,-9.12,0x463c36,-1);
    paper(-1,-6.54);
    b(-.56,3.274,-4.718,2.086,.425,.106,0x263957,10);
    sign(-.56,3.271,-4.653,1.938,.337,'ПОЛИЦИЯ','#eddbb5','#283b61',0,undefined,.16);
  }else if(id==='school'){
    shell(6.41,-12.1,4.24,0xcba778,22,0xdac9b1,0x709987,6,6);
    // The skewed approach turns left through a classroom door. The room beyond
    // uses a different floor, ceiling, desk scale and natural light.
    shot(-1.7,6.37,1.21,S,[1.28,1.65,7.24],[.94,2.4,-1.41]);
    shot(-1.7,6.38,-2.16,1.21,[1.48,2.24,-4.26],[1.68,1.45,3.6]);
    shot(-2.71,5.85,-7.42,-2.16,[1.63,2.17,.54],[.74,2.24,-8.33]);
    shot(-6.34,-2.71,-7.42,-2.16,[-1.23,1.93,-2.99],[-4.86,2.47,-8.6]);
    shot(-6.36,2.46,N,-7.42,[-3.97,2.06,-6.31],[1.23,2.53,-6.27]);
    shot(2.46,6.34,N,-7.42,[4.17,2.52,-4.81]);
    flat(.45,.014,2.84,4.16,9.41,0xeccdb2,261);
    partition(-3.94,2.84,4.89,9.61,0xcabda6,0x658474,6,6);
    divider(2.48,-1.95,S,[[2.16,3.55,'АКТОВЫЙ ЗАЛ']],true);
    partition(-3.89,-1.95,5.01,.26,0xcabda6,0x658474,6,6);
    partition(4.35,-1.95,4.09,.26,0xcabda6,0x658474,6,6);
    opening(.46,-1.95,3.63,2.75,false,0x665144,8,true);
    sign(.46,3.22,-1.733,2.62,.39,'КЛАСС ФОРТЕПИАНО','#e5d9bb','#283e42',0,undefined,.12);
    sign(.46,3.662,-1.724,2.327,.323,'АКТОВЫЙ ЗАЛ →','#f6e5c7','#334f3c',0,'landing',.13);
    // Numbered hooks in the school corridor.
    wall(-1.35,.611,.34,3.231,1.7);
    b(-1.445,1.579,.611,.119,.226,3.231,0x754b36,8);
    for(let j=0;j<11;j++){
      const Z=2.078-j*.294;
      b(-1.346,1.539,Z,.162,.024,.021,brass,10);
      b(-1.275,1.573,Z,.024,.079,.023,brass,10);
      side(-1.376,1.65,Z,.083,.045,0xe7d8b8,0);
    }
    b(-1.273,1.559,1.202,.146,.148,.246,0x415968,5);
    for(const s of [-1,1]){
      const h=.643+s*.156;
      b(-1.231,1.56-h*.5,1.2+s*.079,.093,h,.133,0x455b6b,5);
      for(let j=0;j<2;j++)b(-1.227,1.652-h+.049*j,1.2+s*.079,.099,.022,.136,0xe4cda7,5);
    }
    sign(-1.491,2.307,.543,1.47,.289,'ТИШЕ, ИДЁТ УРОК','#825236','#e7d4a9',pi/2,'paper');
    for(const z of [5.96,-.84]){
      side(2.329,2.411,z,1.56,2.36,0xc6deeb,16);
      reveal(2.28,z,1.56,2.36,2.413,1,0x938a76);
      windowLight(2.328,2.411,z,1.56,2.36,-1);
      wall(2.274,z,.278,1.663,1.06);
      for(const j of [-1,1])b(2.361,.699,z+.492*j,.127,.072,.054,iron,10);
      b(2.281,1.195,z,.263,.093,1.663,bone);
      for(let i=0;i<11;i++)b(2.273,.785,z+(i-5)*.126,.196,.654,.092,0xb4b5aa,10);
    }
    light(1.94,2.42,5.92,5.35,0x7dc7e1,0);
    light(.63,2.48,-1.327,3.73,0xffcf9a,0);
    for(let i=0;i<13;i++){
      const a=i*.611,r=.15+rand()*.63;
      flat(.4+sin(a)*r,.026,1.04-i*.622,.103,.188,0x6d4c3a,6,1,1,a);
    }
    
    board(4.38,-1.41);door(3.96,'locked','КАБИНЕТ 13');
    for(let z=-3.96;z>N+1;z-=3.07)pane(-1,z,2.64,2.37,2.16);
    for(const z of [4,.28,-4,-8.4])tube(0,z,z!==.28&&z!==-8.4,3.56);
    light(-5.59,2.67,-7.44,6.13,0xbee7ff,0);
    for(let j=0;j<8;j++){
      const z=-3.12-j*.668,c=j%2?0x697f83:0x9eada6;
      block(5.95,z,.64,1.94,.61,c,10);
      for(let y of [1.73,1.79,.21])b(5.615,y,z,.022,.03,.35,iron);
      b(5.607,.94,z+.21,.068,.16,.046,black);
    }
    for(let x of [-3.82,-1.56,2.39])for(let z of [-4.33,-6.77]){
      desk(x,z,1.64,0xa97e52,.73);chair(x-.1,z+.98,0x916a45);
      paper(x,z,.739,3,.23);
      if(z< -6)stationery(x-.623,.735,z-.29,x>0?green:rust);
      else{
        pad(x+.55,.759,z-.189,.312,.049,.127,x< -2?green:rust,.024,308);
        line([x+.417,.786,z-.19],[x+.681,.786,z-.19],.008,brass);
        for(let i=0;i<3;i++)line([x-.61,.74,z+.03*i],[x-.423,.74,z+.06*i],.013,[rust,brass,green][i]);
      }
    }
    note(-1.56,-9.88);paper(-.16,-5.71);
    // A black upright with open fallboard and a score marked in red pencil.
    const PX=-4.53,PZ=-10.64;
    block(PX,PZ,1.77,1.361,.496,0x1d1b1b,8);
    b(PX,1.37,PZ,1.839,.085,.572,0x37221c,8);
    b(PX,.71,PZ+.366,1.763,.137,.41,0x211c1c,8);
    // A red telephone receiver wired into the kickboard beside the pedals.
    b(PX+.48,.163,PZ+.261,.414,.261,.027,black);
    for(let s of [-1,1])b(PX+.48+s*.124,.159,PZ+.313,.087,.119,.1,0x922721,10);
    b(PX+.48,.186,PZ+.357,.331,.064,.061,0x9b2b20,10);
    wiring([[PX+.64,.167,PZ+.315],[PX+.704,.076,PZ+.408],[PX+.571,.024,PZ+.441],[PX+.421,.043,PZ+.263]],.015,black);
    for(let j=0;j<52;j++){
      const x=PX+(j-25.5)*.03;
      b(x,.79,PZ+.399,.028,.03,.26,0xebdcbe);
      if(j%7!==2&&j%7!==6)b(x+.015,.823,PZ+.356,.019,.042,.183,0x1b1716);
    }
    for(let s of [-1,1]){
      b(PX+s*.804,.343,PZ+.463,.073,.712,.068,black);
      face(PX+s*.144,1.12,PZ+.256,.285,.358,0xf5ebca,14);
      b(PX+s*.059,.066,PZ+.353,.038,.063,.226,brass);
    }
    // Felt tabs identify just the five white keys used in the test.
    for(let i=0;i<5;i++){
      const x=PX+(i-1.5)*.03;
      b(x,.848,PZ+.267,.027,.049,.008,0x8b392e);
      sign(x,.848,PZ+.272,.023,.039,String(i+1),'#fff4d4','#8b392e',0,'paper');
    }
    wall(PX,PZ+.42,1.72,.291,.834);
    spot('piano',PX,PZ+.68,[PX,.81,PZ+.44]);
    light(PX,1.84,PZ+.69,2.33,0xffd692,0);
    // A seat left to the side, so a standing player can reach the keys.
    bench(PX-1.021,PZ+1.3,.824,0x362a29);
    b(-1.32,1.71,N+.1,4.6,1.73,.14,oak,8);
    face(-1.32,1.71,N+.18,4.42,1.57,0x35534a,6,2,1);
    sign(-1.82,2.119,N+.186,2.55,.406,'С  НОВЫМ  ГОДОМ!','#e4dfc6','#334e47',0,'paper');
    // The date in the margin is hand-drawn, with the same chalk as the house.
    const chalk=(u,path)=>wiring(path.map(([x,y])=>[u+x*.165+y*.018,1.965+y*.279+u*.026,N+.189]),.024,0xf6e9c9);
    const one=[[0,.71],[.85,1],[.72,0]];
    chalk(-.321,[[0,.87],[.4,1],[.88,.97],[1,.78],[.66,.58],[.18,.5],[.81,.49],[1,.36],[.83,.12],[.41,0],[0,.05]]);
    chalk(-.052,one);
    chalk(.163,[[0,.03],[.146,.06]]);
    chalk(.269,one);
    chalk(.529,[[0,.8],[.24,.975],[.72,1],[.954,.826],[.863,.58],[0,0],[.57,.046],[1,0]]);
    chalk(-.329,[[0,-.22],[2,-.18],[4,-.203],[6.42,-.19]]);
    for(let i=0;i<5;i++)face(-2.218,1.175+i*.141,N+.185,2.37,.011,0xbbbfa2,5);
    wall(-1.319,N+.19,4.582,.22,.97);
    b(-1.319,.851,N+.192,4.582,.07,.159,0x7c5e40,8);
    for(let j=0;j<3;j++)b(-.725+j*.112,.898,N+.236,.079,.021,.024,j===0?0xc89b78:bone,5);
    b(-3.137,.922,N+.241,.27,.078,.115,0x6a6e73,5);
    for(let j=0;j<13;j++)line([-2.36+j*.16,1.28,N+.2],[-2.27+j*.16,1.55,N+.2],.03,bone);
    for(const x of [-4.04,4.12])line([x,H,-3],[x,2.81+.032*x*x,-3],.019,black);
    for(let j=0;j<17;j++){
      const x=-4.04+j*.48,y=2.81+.032*x*x;
      line([x,y,-3],[x+.48,2.81+.032*(x+.48)**2,-3],.022,black);
      m.tri([x,y,-2.99],[x+.4,y,-2.99],[x+.2,y-.35,-2.99],[rust,brass,green][j%3],5);
    }
    light(-1.31,2.77,N+1.23,3.5,0xe5ca9e,0);
    b(-3.261,.749,-6.536,.207,.04,.579,0xae3022,5);
    b(-3.261,.479,-6.249,.207,.544,.041,0xc43e28,5);
    for(let j=0;j<8;j++)line([-3.355+.027*j,.213,-6.228],[-3.353+.026*j,.13-rand()*.052,-6.26],.012,0xc43e28);
    // A child's chalk drawing on the music board.
    wiring([[.187,1.22,N+.187],[.187,1.587,N+.187],[.444,1.853,N+.187],[.714,1.587,N+.187],[.714,1.22,N+.187],[.187,1.22,N+.187]],.017,bone);
    clock(-1.31,3.34,N+.232,.343,.24);
  }else if(id==='hospital'){
    shell(6.78,-11.6,3.72,0xc0c7c7,11,0xcdd1be,0x659184,20,11);
    // Inpatient wing beyond the reception lock. A strip of coloured flooring
    // turns away from registration towards the bed with the lifted receiver.
    shot(-1.9,1.71,1.71,S,[.86,1.34,7.237],[-1.18,2.52,6.85]);
    shot(-6.73,1.73,-3.15,1.71,[-1.87,2.151,-6.63],[-1.34,1.52,4.52]);
    shot(-6.67,1.81,N,-3.15,[-.46,2.53,-.91],[-1.08,1.35,-10.84]);
    shot(1.81,6.77,N,-.36,[.67,1.85,-3.71],[5.98,2.73,-1.11],[4.71,1.8,-10.11]);
    partition(-4.37,4.69,4.78,5.91,0x9ca99c,0x6da299,20);
    divider(1.97,-.04,S,[[3.71,2.52,'ПРОЦЕДУРНАЯ']],true);
    partition(1.97,-1.145,.24,2.218,0xb5c3b4,0x6da299,20);
    partition(1.97,-8.353,.24,6.544,0xb5c3b4,0x6da299,20);
    opening(1.97,-3.66,2.812,2.56,true,0xb7d2ca,10,true);
    sign(1.734,2.87,-3.66,1.617,.34,'ПАЛАТА 13','#e0e9dd','#366b61',-pi*.5,'clinic',.14);
    sign(-1.78,2.17,2.097,.61,.41,'13','#dbe7db','#366659',pi*.5,'enamel',.21);
    for(const a of [-1,1])b(4.968,.082,-9.62+a*.512,2.1,.048,.048,iron,10);
    b(-1.92,2.986,N+.109,1.592,.312,.063,black,10);
    sign(-1.92,2.99,N+.152,1.428,.236,'ВО ДВОР','#f1ffed','#165744',0,'clinic',.156);
    for(let a of [-1,1])b(-1.92+a*.732,2.987,N+.158,.05,.22,.042,0x80e7ab,-1);
    m.glow(-1.92,2.986,N+.26,.552,0x58eeaa);
    light(.104,1.893,N+1.115,3.246,0x90b9be,0);
    flat(.16,.019,2.06,.15,10.94,0x40655e);
    flat(2.28,.018,-3.485,4.31,.15,0x40655e);
    flat(4.37,.018,-5.431,.14,4.011,0x40655e);
    for(let i=0;i<22;i++){
      const a=i/22;flat(1.19-a*1.39+rand()*.32,.025,4.73-a*7.37,.19*rand()+.04,.23*rand()+.017,0x5f3930,6,1,1,rand());
    }
    for(const z of [6.22,1.31]){
      side(1.789,1.844,z,1.28,1.331,0xc2ded4,16);
      reveal(1.739,z,1.28,1.331,1.844,1,0xaab3af,true);
      b(1.661,1.112,z,.443,.083,1.342,0x718078,10);
      wall(1.661,z,.443,1.342,1.07);
      for(const j of [-1,1])b(1.804,1.824,z+.617*j,.179,1.349,.06,iron,10);
    }
    light(1.43,1.737,6.17,3.15,0x69c4cb,0);
    board(4.77,-1.88);door(-1.92,'passage','ВЫХОД',true).id=id;serviceLock(.41);
    plumbing(-1);
    for(let z of [5.4,.6,-4.2,-9.3])tube(.34,z,z!==.6);
    for(let z of [-2.89,-7.41])pane(1,z,2.71,1.98);
    light(5.89,2.35,-6.96,5.3,blue,0);
    for(let z of [.62,.01,-.61]){
      wall(-5.96,z,.61,.56,.91);
      pad(-5.96,.45,z,.53,.11,.53,0x437880,.053,308);pad(-6.23,.73,z,.112,.57,.53,0x437880,.052,308);
      b(-5.96,.23,z,.09,.46,.38,iron,10);
    }
    // A linen-covered stretcher and IV bottle.
    const X=-1.85,Z=-1.95;
    wall(X,Z,1.08,2.31,1.16);
    occluders.push([X+.38,X+.73,Z-.99,Z-.8,2.12]);
    for(const s of [-1,1]){
      for(const v of [-1,1]){
        const x=X+s*.44,z=Z+v*.93;
        b(x,.59,z,.046,1,.046,0x9fabad,10);
        hoop(x,.109,z,.093,black,.046,8);
      }
      b(X+s*.44,1.09,Z,.05,.05,1.99,0xb5b9b6,10);
      b(X+s*.44,.44,Z,.046,.046,1.92,iron,10);
      b(X,.92,Z+s*.93,.91,.051,.041,0xc8cec6,10);
    }
    b(X,.72,Z,.96,.08,2.22,iron,10);
    pad(X,.823,Z,.88,.14,2.07,0xc4c6b7,.064,308);pad(X,.95,Z-.7,.66,.15,.43,bone,.071,308);
    blanket(X,Z+.39,.996,1.32,.925,0x528180,true);
    b(X+.48,1.06,Z-.91,.034,2.12,.034,0xb6c1bd,10);
    b(X+.48,2.1,Z-.91,.49,.034,.034,0xb6c1bd,10);
    wall(X+.64,Z-.91,.16,.11,2.065);
    pad(X+.64,1.91,Z-.91,.153,.31,.087,0xaab8ad,.04,306);
    wiring([[X+.64,1.76,Z-.91],[X+.61,1.03,Z-.23],[X+.48,.49,Z+.26]],.013,0xb9c4bd);
    wall(3.05,-6.91,.48,.41,1.05);
    note(3.73,-7.51,0x82948b);
    // The pair of chairs closes off the recess behind the ward desk.
    for(const x of [3.09,3.73])chair(x,-8.51,0x427671,-1);
    block(3.52,N+.45,2.4,2.23,.72,0x9ca99e);
    for(let x of [2.91,4.13]){
      face(x,1.51,N+.823,1.03,1.14,0x6f8584,16);
      b(x,.5,N+.827,.36,.065,.037,black);
    }
    b(0,2.82,1,2.73,.59,.109,bone,10);
    overhead.push([-1.48,1.48,.88,1.13,2.46]);
    sign(.21,2.82,1.061,2.18,.41,'РЕГИСТРАТУРА','#303f47','#dbdecf');
    b(-1.09,2.82,1.074,.12,.38,.04,0xac2d24);b(-1.09,2.82,1.078,.38,.12,.04,0xac2d24);
    for(let s of [-1,1])b(s,3.43,1,.03,.68,.03,iron);
    paper(3.47,-5.58,.02,6,.87);
    // Numbered service windows and the LED queue display continue to run
    // even though the waiting chairs have long since emptied.
    for(let j=0;j<4;j++){
      const x=-4.89+j*1.092;
      block(x,-4.71,1.099,1.125,.709,0xa39982);
      wall(x,-4.661,1.114,1.004,1.15);
      b(x,1.114,-4.661,1.114,.072,1.004,0x7f6852,8);
      face(x,1.659,-4.653,1.063,.993,0xabc4cb,16);
      b(x-.532,1.658,-4.53,.042,1.036,.084,bone);
      b(x,2.286,-4.62,.84,.334,.084,0x294e70);
      sign(x,2.286,-4.567,.321,.251,String(j+1),'#f4f4ee','#294e70');
      b(x,2.724,-4.581,.879,.342,.088,0x242b2f,10);
      if(j===1){
        sign(x,2.7,-4.51,.761,.231,'A013','#fc4b34','#130f0a');
        m.glow(x,2.701,-4.47,.492,0xff4130);
      }else face(x,2.7,-4.523,.761,.233,0x0d1115,10);
      for(let a of [-1,1])b(x+a*.35,2.49,-4.6,.041,.211,.039,iron,10);
      wall(x,-4.636,1.09,.225,2.89);
    }
    // The vacant ward still has a sliver of green on its bedside monitor.
    b(4.884,1.655,-5.911,.493,.416,.237,0xb7bbb4,10);
    face(4.884,1.666,-5.784,.418,.312,0x141c20,10);
    const trace=[];
    for(let i=0;i<32;i++){
      const pulse=i===15?.111:i===16?-.077:i===20?.021:0;
      trace.push([4.692+i*.012,1.635+pulse,-5.78]);
    }
    for(let i=1;i<trace.length;i++)line(trace[i-1],trace[i],.006,0x7affbc,-1);
    line([4.884,.71,-5.91],[4.884,1.48,-5.91],.044,iron);
    m.glow(4.879,1.652,-5.746,.282,0x236954);
    for(let z of [-1.34,-5.32,-9.62]){
      wall(5.22,z,2.33,1.17,1.08);
      b(5.22,.466,z,2.33,.142,1.17,iron,10);
      pad(5.22,.645,z,2.26,.25,1.14,bone,.107,308);
      pad(5.894,.86,z,.514,.195,.84,0xebeee1,.095,308);
      blanket(4.846,z,1.482,1.273,.864,z< -7?0x51736f:0x538083);
      b(6.655,1.427,z,.09,.221,1.234,0xd3c7b1,10);
      for(let k=-1;k<2;k++)b(6.587,1.427,z+k*.194,.077,.111,.111,[green,rust,iron][k+1],10);
      wiring([[6.539,1.439,z],[6.523,1.248,z+.396],[6.458,.883,z+.519],[5.8,.785,z+.38]],.021,0x404c53);
      for(let i of [-1,1]){
        for(let a of [-1,1])b(5.22+i*1.135,.49,z+a*.54,.047,.98,.047,0xbbbdba,10);
        b(5.22+i*1.135,.964,z,.044,.036,1.114,0xb1b5b4);
      }
    }
    // A partition screen screens off one bed. Its hanging vinyl strips are crooked.
    wall(4.31,-8.85,2.63,.081,1.79);
    for(let i=0;i<25;i++){
      const x=3.04+i*.105,h=1.38+rand()*.09;
      b(x,1.81-h*.5,-8.85+.023*(i%2),.109,h,.036,i%2?0x739c97:0x9cb8b2,5);
    }
    b(4.31,1.819,-8.85,2.66,.038,.038,0xa9aea3);
    for(let i of [-1,1])b(4.31+i*1.324,.919,-8.85,.049,1.842,.049,iron,10);
    for(let z of [-6.83,-8.51]){
      block(-5.32,z,2.81,.81,1.66,0x5d756f);
      wall(-3.866,z,.38,.09,.69);
      hoop(-3.866,.493,z,.148,0x8c9c96,.087);
    }
    wallTrace(-2.87,N+.005,2.1,2.91,0x783c36);
  }else if(id==='market'){
    shell(6.46,-10.3,4.25,0xd2cbb8,11,0xe2dbbd,0x7d9168,6,11,4.6);
    shot(-6.4,6.4,2.48,S,[.81,1.188,7.243],[-1.53,2.04,7.18]);
    shot(-1.7,1.7,-4.51,2.48,[-.93,1.87,5.21],[.82,2.14,-5.63]);
    shot(-6.4,6.4,N,-4.51,[.94,2.83,-4.26],[4.92,1.31,-8.61]);
    // The chilled cases, security gates and conveyor form an offset till lane.
    for(let i of [-1,1]){
      flat(i*1.28,.014,-.68,.301,16.18,0xa15a46,11,1,32);
      wall(i*1.22,5.12,.114,.724,1.52);
      b(i*1.22,.169,5.12,.114,.338,.724,0x526158);
      for(const z of [4.801,5.439])b(i*1.22,.902,z,.114,1.201,.086,0x9ca8a4,10);
      b(i*1.22,1.47,5.12,.114,.091,.724,0x8b9289,10);
      for(const y of [.46,1.386])b(i*1.157,y,5.13,.028,.066,.542,0x8b9289,10);
      for(let z of [4.89,5.37])b(i*1.157,.74,z,.028,1.345,.061,0x8b9289);
      b(i*1.22,1.54,5.12,.14,.046,.387,0xec6c4e,-1);
    }
    wall(3.28,4.37,1.67,.88,1.17);
    for(let i of [-1,1]){
      const z=4.37+i*.385;
      for(let a of [-1,1]){
        hoop(3.27+a*.546,.121,z,.094,0x313336,.047,8);line([3.27+a*.546,.19,z],[3.27+a*.667,.87,z],.032,iron);
      }
      for(let j=0;j<5;j++)b(3.27,.421+j*.104,z,1.242+j*.04,.022,.021,0xbec5ba,10);
      for(let j=0;j<11;j++)b(2.679+j*.117,.62,z,.014,.43,.018,0xa8aea6,10);
      line([3.937,.831,z],[3.92,.973,z],.033,iron);
    }
    b(3.92,.973,4.37,.066,.061,.91,0xa02c24);
    b(3.25,.408,4.37,1.19,.052,.748,0x878c86,10);
    for(let i=0;i<3;i++)grocery(3.42+i*.151,.434,4.19,0,2);
    for(let x of [-4.62,-2.61,2.67,4.91])for(let z=-9;z<6.9;z+=2.82){
      b(x,4.11,z,.091,.156,2.816,iron);
      b(x,4.021,z,.058,.021,2.56,0xabc1be,-1);
    }
    // White ceiling grid, continuous green rails and yellow case trim
    // visible in the June 2026 photographs from Solnechny Boulevard.
    for(let i=-10;i<=10;i++)b(i*.604,4.21,-1.34,.024,.044,17.74,0xc3c7b9,10);
    for(let i=-14;i<=14;i++)b(0,4.21,-1.34+i*.604,12.76,.045,.021,0xc3c7b9,10);
    for(const s of [-1,1]){
      b(s*5.635,2.384,-.481,.067,.202,10.53,0x456637);
      b(s*5.606,2.281,-.481,.033,.039,10.53,0xe3b643);
      sign(s*5.8,2.733,-.69,3.21,.484,s>0?'НАПИТКИ':'МОЛОЧНЫЕ ПРОДУКТЫ','#fffeed','#3a6431',-s*pi/2,'shop',.59);
    }
    board(4.73,-5.51);door(3.42,'locked','СКЛАД',true);plumbing();
    // A continuous strip of aisle lighting and the cable trays above it.
    for(let s of [-1,1]){
      const x=s*4.29;
      b(x,3.83,-2.14,.229,.087,14.18,iron,10);
      for(let j=0;j<5;j++){
        const z=3.54-j*2.83;
        b(x,3.767,z,.143,.047,2.629,j===3||j===1&&s<0?0x747775:0xfff0cc,j===3||j===1&&s<0?10:-1);
        line([x,3.83,z],[x,H,z],.017,iron);
      }
      for(let j=0;j<3;j++)light(s*3.14,2.84,2.984-j*2.45,3.76,s<0&&j===0?0xffdda1:0xd9eee1,0);
    }
    for(let j=0;j<4;j++)b(0,4.087,3.027-j*3.13,12.41,.054,.072,0xb6b8af,10);
    // Refrigeration machinery and a service shutter above the goods door.
    b(3.42,3.396,N+.18,3.435,.539,.36,0x76807b,10);
    for(let i=0;i<6;i++)face(3.42,3.211+i*.068,N+.366,3.216,.026,black);
    for(let s of [-1,1]){
      const x=3.42+s*1.345;
      wall(x,N+.15,.1,.31,3.28);
      b(x,1.668,N+.17,.072,3.238,.182,green,10);
      for(let j=0;j<5;j++)b(x,.163+j*.189,N+.27,.089,.092,.057,j%2?0xd4a15b:black);
    }
    b(4.531,1.552,N+.138,.209,.421,.123,iron,10);
    face(4.531,1.643,N+.21,.13,.097,0xc85031,-1);
    sign(3.413,1.37,N+.242,.685,.168,'Только персонал','#742d2a','#efe6cc',0,'paper');
    light(3.407,2.861,N+.862,4.573,0xc2eadc,0);
    panelLogo();
    function panelLogo(){
      b(0,2.91,4.88,2.87,.583,.11,0x42633d,10);
      sign(0,2.91,4.819,2.68,.46,'ВИКТОРИЯ','#f9f4dc','#3a6431',pi);
      sign(0,2.91,4.946,2.68,.46,'ВИКТОРИЯ','#f9f4dc','#3a6431');
      overhead.push([-1.48,1.48,4.785,4.981,2.55]);
      for(let i of [-1,1])line([i,3.17,4.889],[i,H,4.889],.027,iron);
    }
    for(let x of [-2.18,2.18])for(let z of [4.05,-1.69,-7.9])tube(x,z,z!==-1.69||x<0,3.56);
    // Crop only the drink or dairy row and fit nine products per bay.
    // In a side case the right edge of a label points along +Z in the
    // east aisle and -Z in the west one.
    function chilled(p,i,type){
      const stock=packages[type];
      for(let j=0;j<4;j++){
        const y=.386+.464*j,k=2+(i*3+j)%6;
        wrap(p(-.646,y),p(.646,y),p(.646,y+.443),p(-.646,y+.443),stock[k]+2,stock[0]-3,stock[k+9]-2,stock[1],0xcce1ec);
        q(p(-.646,y-.021),p(.646,y-.021),p(.646,y),p(-.646,y),0xc9d2cc,10);
      }
    }
    for(let z of [1.9,-.55,-3])for(let s of [-1,1])rack(s*3.13,z,3.52,4,true);
    for(let s of [-1,1]){
      block(s*6.02,-.481,.72,2.49,10.53,0x6c7675);
      for(let i=0;i<7;i++){
        const X=s*5.648,Z=3.97-i*1.476;
        chilled((u,y)=>[X,y,Z+u*s],i,s>0?0:1);
        b(X-s*.019,2.23,Z,.038,.027,1.32,0xc0ebe9,-1);
        b(s*5.594,1.29,3.48-i*1.476,.046,.94,.051,bone);
        for(const y of [.86,1.72])b(s*5.631,y,3.48-i*1.476,.086,.029,.032,iron,10);
      }
    }
    for(let i=0;i<4;i++){
      const x=-4.25+1.59*i;
      block(x,N+.53,1.56,2.59,1.04,0x777e81);
      const Z=N+1.056;
      chilled((u,y)=>[x+u,y,Z],i,1);
      b(x+.56,1.25,N+1.11,.046,.98,.06,iron,10);
      for(const y of [.79,1.71])b(x+.56,y,N+1.079,.034,.024,.073,iron,10);
      b(x,2.43,N+1.071,1.52,.08,.04,0xb8e6e9,-1);
      shaft([x-.67,.025,N+1.088],[x+.67,.025,N+1.088],[x+.862,.025,N+3.822],[x-.58,.025,N+3.822],0x192f3b);
    }
    for(let s of [-1,1]){
      const x=s*2.62;
      b(x,2.69,2.17,2.27,.55,.09,0x31562a,10);
      overhead.push([x-1.189,x+1.189,2.04,2.26,2.33]);
      sign(x,2.69,2.225,2.14,.44,s<0?'ХЛЕБ   ·   ВЫПЕЧКА':'ЧАЙ   ·   КАКАО','#fffee3','#31562a');
      for(const a of [-1,1])b(x+a*.83,3.6,2.17,.028,1.57,.028,iron);
    }
    note(-1.62,-6.72,0x64726c);
    block(-3.66,-6.72,1.81,.85,1.06,0x527259);
    b(-3.66,.874,-6.72,1.771,.061,.893,black,10);
    sign(-3.66,.513,-6.174,1.414,.312,'КАССА   03','#faf0cb','#304639');
    for(let j=0;j<11;j++)b(-4.446+.149*j,.91,-6.72,.013,.012,.84,iron);
    paper(0,-3.5,.02,5,.9);
  }
  else if(id==='mall'){
    shell(7.76,-13.1,13.57,0xecdabe,11,0xf5ebd2,0xa88a67,0,11,5.63);
    // Warm buff tiling, shopfronts under the gallery and suspended white garlands.
    shot(-7.71,7.71,3.38,S,[1.411,.958,7.132],[-1.81,1.12,7.068]);
    shot(-2.01,7.34,-3.69,3.38,[1.78,1.45,5.53],[-.9,1.26,-4.43]);
    shot(-7.51,-2.01,-4.12,3.38,[-5.31,2.11,4.07],[-5.1,2.93,-5.51]);
    shot(1.69,7.34,N,-3.69,[4.62,1.41,.84],[3.78,3.42,-5.05]);
    shot(-7.48,1.69,N,-3.69,[-5.04,2.96,-2.84],[-5.37,1.77,-11.33]);
    for(const s of [-1,1]){
      flat(s*2.88,.006,-2.64,.886,20.31,0xb2a080,11,1,22.94);
      for(let j=0;j<16;j++){
        const z=6.9-j*1.27;
        flat(s*2.88,.008,z,.523,.523,0x786355,11,1,1,pi/4);
        flat(s*2.88,.009,z,.31,.31,0xf1dfc4,11,1,1,pi/4);
      }
    }
    // Twin black standards on the shop side of the curved gallery.
    function standard(x,z){
      const metal=0x302a28;
      wall(x,z,.389,.39,3.82);
      round(x,.013,z,.21,.172,.34,metal,12);
      round(x,.349,z,.163,.093,.198,metal,12);
      round(x,.533,z,.082,.061,2.652,metal,12);
      for(let h of [.46,.64,2.56,2.74,2.9])round(x,h,z,.107,.099,.063,h===2.56?brass:metal,12);
      for(let i of [-1,0,1]){
        const u=x+i*.371,y=i?2.91:3.156;
        line([x,2.639,z],[u,2.816,z],.054,metal);
        round(u,2.806,z,.038,.071,y-2.8,metal);
        round(u,y,z,.082,.154,.078,metal,6);
        m.cone(u,y+.078,z,.122,.184,.396,i<0?0x9d8e74:0xffdfac,6,i<0?0:-1);
        for(let k=0;k<6;k++){
          const a=k*pi/3;
          line([u+.122*sin(a),y+.077,z+.122*cos(a)],[u+.189*sin(a),y+.474,z+.189*cos(a)],.019,metal);
        }
        round(u,y+.471,z,.206,.055,.12,metal,6);
        round(u,y+.589,z,.046,.009,.074,metal,8);
        if(i>=0)m.glow(u,y+.262,z,.604,0xffcb76);
      }
      light(x,3.23,z,5.067,0xffd5a1,0);
    }
    standard(-6.19,.13);
    standard(4.936,2.96);
    standard(-4.859,-4.839);
    standard(4.884,-6.5);
    const vinyl=0xe0c7a6,trim=0x6a3829,pale=0xffedd5;
    // The London arcade. Alternate brick voussoirs around the bright
    // shop fronts, with limestone imposts at the top of the piers.
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const z=1.89-i*5.3,x=s*6.36;
      const p=(j,r,d)=>[x-s*d,2.735+(1.173+r)*sin(j*pi/21),z+(2.267+r)*cos(j*pi/21)];
      for(let j=0;j<21;j++){
        for(const a of [-1,1]){
          const A=p(j,0,.291*a),B=p(j+1,0,.291*a);
          q(A,B,p(j+1,.208,.291*a),p(j,.208,.291*a),j===10?0xffe6bf:j%2?0xa64c33:0xc16c4e);
          line(A,B,.055,0xffddb4);
          line(p(j,.205,.29*a),p(j+1,.205,.29*a),.046,pale);
        }
        q(p(j,0,.291),p(j+1,0,.291),p(j+1,0,-.291),p(j,0,-.291),j%2?0xab5a43:0x9b4838);
      }
      b(x,3.988,z,.645,.284,.265,pale);
      overhead.push([x-.36,x+.36,z-2.37,z+2.37,2.69]);
      light(s*6.09,3.29,z,3.87,i===1?0xffedc9:0xffcb93,0);
    }
    // Cream vinyl banquettes and small tables under the café gallery.
    for(let x of [-4.54,4.31]){
      wall(x,5.31,1.02,1.02,.87);
      round(x,.019,5.31,.284,.248,.085,iron);
      round(x,.096,5.31,.074,.074,.648,iron);
      b(x,.766,5.31,.953,.069,1.031,trim,8);
      b(x,.806,5.31,.959,.019,1.036,0xe7d3b1);
      for(let s of [-1,1]){
        const X=x+(s>0?.87:-.84),Z=s>0?5.77:4.9;
        wall(X,Z,.49,.5,.95);
        b(X,.207,Z,.461,.414,.533,0x8e7259);
        b(X,.46,Z,.529,.136,.578,vinyl);
        b(X+s*.211,.736,Z,.124,.585,.584,vinyl);
        b(X+s*.203,1.013,Z,.147,.05,.611,0xc0a37c);
      }
      if(x>0)round(x+.17,.816,5.35,.055,.076,.124,0xe0d5c1);
    }
    // Unlit exterior glazing beside the exit. A closed café menu remains.
    for(let s of [-1,1]){
      wall(4.09*s,S-.1,4.66,.2,3.4);
      for(let j=0;j<4;j++){
        const x=(2.349+1.151*j)*s;
        face(x,1.809,S-.111,1.14,3.246,0x67818f,17);
        b(x+.572*s,1.814,S-.141,.053,3.292,.09,0x536069,10);
      }
      b(4.09*s,2.528,S-.143,4.66,.067,.117,0x697077);
      b(4.09*s,3.617,S-.16,4.771,.45,.247,trim,8);
      face(5.582*s,1.77,S-.181,.734,.968,s===1?rust:green);
      for(let j=0;j<6;j++)face(5.582*s,1.487+j*.107,S-.194,j===4?.501:.3,.029,pale);
    }

    // Found property is posted on the end panel facing the main aisle.
    // The original corner poster was hidden by a column and the café tables.
    board(3.47,-2.36);
    block(-3.76,3.47,2.78,2.44,1.256,0x243331,10);
    for(let s of [-1,1]){
      for(let j=0;j<5;j++)for(let row=0;row<4;row++){
        const x=-4.85+j*.545,y=.392+row*.556,z=3.47+s*.644;
        const open=s===1&&row===2&&j===2;
        if(open){
          face(x,y,z,.523,.532,0x13181b);
          // Fold back against the neighbouring door. The paper remains
          // visible through the opening from both sides of the aisle.
          b(x-.49,y,z+.069,.49,.53,.044,0x6a8b86,10);
          for(let l=0;l<3;l++)face(x-.49,y+.12+l*.029,z+.094,.215,.012,0x283a3b)
          b(x-.25,y,z+.061,.043,.517,.072,0xadb3ae,10)
          face(x-.012,y-.176,z+.03,.378,.122,0xa9a096,5);
          wall(x-.094,z+.082,.286,.173,y);
          const start=m.v.length
          b(x-.094,y-.121,z+.082,.286,.026,.173,bone,5);
          spot('locker',x,z+.342,[x-.09,y-.108,z+.137]).id='locker'
          looseSheet(start,spots.at(-1),[x-.09,y-.1,z+.137])
        }else{
          b(x,y,z-.003*s,.526,.532,.042,(j+row)%3?0x5a7977:0x54716e,10);
          face(x-.145*s,y,z+.028*s,.051,.097,0xdac99a,10);
          for(let l=0;l<3;l++)face(x,y+.12+l*.029,z+.029*s,.215,.012,0x283a3b);
        }
      }
      b(-3.76,2.571,3.47+s*.599,2.778,.32,.088,0x244643);
      sign(-3.76,2.571,3.47+s*.651,2.504,.264,'КАМЕРА ХРАНЕНИЯ','#ebdfb9','#244643',s>0?0:pi,'way');
    }
    b(-3.76,2.443,3.47,2.801,.082,1.439,0xb6b0a7,10);
    sign(-2.328,2.571,3.47,1.203,.258,'НАХОДКИ','#ebdfb9','#244643',pi/2,'way');
    door(4.66,'locked','ЛИФТ',true,N,2.218);
    for(let s of [-1,1]){
      wall(4.66+1.878*s,N+.148,1.03,.28,3.28);
      b(4.66+1.878*s,1.642,N+.148,1.03,3.28,.24,0xb1a894,10);
      for(let j=1;j<=6;j++)face(4.66+1.879*s,j*.464,N+.283,1.022,.025,iron);
      b(4.66+1.277*s,1.673,N+.217,.042,3.128,.074,0xc8d4c6,-1);
    }
    b(4.66,3.132,N+.166,2.86,.133,.326,0x665954,10);
    // The atrium is a covered street. Both stopped escalators join the
    // same continuous balcony. Build the rim, parapet and collision from
    // the same contour, leaving two openings at the landing.
    const count=27,step=.29,deck=4.86,landing=-10.55,foot=landing+count*step;
    const edge=4.46,bridge=5.24,lane=1.72,ivory=0xffefd6,zinc=0x9ca5a6;
    const upper={occluders:[],overhead:[]};
    function guard(x,z,w,d,h=1.04){
      walls.push([x,z,w,d,h,deck]);
      if(h>1.08)upper.occluders.push([x-w/2,x+w/2,z-d/2,z+d/2,h]);
    }
    function rim(x,z,X,Z,rail=true){
      const length=hypot(X-x,Z-z),n=Math.ceil(length/1.1);
      const p=(u,v,r=0)=>[x+(X-x)*u+(Z-z)*r/length,deck+v,z+(Z-z)*u-(X-x)*r/length];
      q(p(0,-.7),p(1,-.7),p(1,0),p(0,0),ivory);
      if(!rail)return;
      guard((x+X)/2,(z+Z)/2,abs(x-X)+.11,abs(z-Z)+.11);
      line(p(0,-.59),p(1,-.59),.046,0xffde9b,-1);
      line(p(0,.99),p(1,.99),.086,0x302a2a,10);
      line(p(0,.925),p(1,.925),.026,brass,10);
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n;
        line(p(a,0),p(a,.98),.055,0x352f2d,10);
        if(length/n>.82){
          const u=(a+b)*.5;
          for(const s of [-1,1]){
            const v=u+.21*s/n;
            line(p(v,.13),p(v,.94),.021,0x312c29);
            for(const y of [.49,.75])line(p(u,y-.13),p(v,y),.023,0x413b32);
          }
          line(p(u,.36),p(u,.62),.041,brass);
        }
        // Open guard with thin stainless runners so the shops and the
        // character remain visible through the balustrade.
        for(const y of [.23,.75])line(p(a,y),p(b,y),.025,0x352f2d,10);
        line(p(a,.1),p(b,.1),.18,j%2?0x30543e:0x233d32);
        for(let k=0;k<5;k++){
          const u=(j+k/5)/n;
          line(p(u,.09),p(u,.11,-.115),.052,k%3?0xffd284:0xc49147,k%3?-1:0);
        }
        m.glow(...p(a,.11,-.136),.27,0xffbf65);
      }
    }
    function slab(x,z,w,d){
      b(x,deck-.36,z,w,.68,d,ivory);
      flat(x,deck,z,w,d,0xf5ebd6,268,w/4,d/4);
      overhead.push([x-w/2,x+w/2,z-d/2,z+d/2,deck-.74]);
    }
    slab(0,(bridge+S)/2,W*2,S-bridge);
    slab(0,(landing+N)/2,W*2,landing-N);
    rim(edge-1.42,bridge,1.42-edge,bridge);
    rim(-lane,landing,lane,landing,false);
    for(const s of [-1,1]){
      const mid=(bridge+landing)/2,len=bridge-landing;
      slab(s*(W+edge)/2,mid,W-edge,len);
      rim(s*edge,mid-s*(len/2-1.42),s*edge,mid+s*(len/2-1.42));
      rim(s<0?1.42-edge:lane,landing,s<0?-lane:edge-1.42,landing);
      // Rounded returns at the four corners of the well.
      for(const end of [-1,1]){
        const v=end<0?landing:bridge;
        const arc=(a,y)=>[s*(edge-1.42+1.42*sin(a)),deck+y,v-end*1.42*(1-cos(a))];
        for(let i=0;i<6;i++){
          const a=i*pi/12,b=a+pi/12,A=arc(a,0),B=arc(b,0);
          for(const y of [0,-.7])m.tri(arc(a,y),arc(b,y),[s*edge,deck+y,v],ivory);
          rim(A[0],A[2],B[0],B[2]);
        }
      }
      // Narrow transverse oak battens under the projecting white fascia.
      for(let i=0;i<94;i++){
        const z=landing+(i+.5)*len/94;
        b(s*5.87,4.114,z,2.77,.093,.092,i%3?0xa66030:0xc78345);
      }
      for(const z of [-8.71,-3.41,1.89]){
        b(s*5.8,4.045,z,2.18,.05,.083,0xffdeb1,-1);
        light(s*5.54,3.83,z,4.94,0xffdaae,0);
      }
      flat(s*5.16,deck+.004,mid,.28,len,0x956b44,11);
      if(s>0)guard(7.5,mid,.68,S-N,6);
      else for(const [lo,hi] of [[N,-10.96],[-6.2,-.62],[4.125,S]])guard(-7.5,(lo+hi)/2,.68,hi-lo,6);
      frames.push({l:s<0?-7.15:edge,r:s<0?-edge:7.15,n:landing,s:bridge,y:deck,views:[[s*5.43,2.1,5.98],[s*5.81,2.4,-11.63]]});
    }
    for(const z of [N+.12,S-.12])guard(0,z,2*W,.42,6);
    for(const [n,s] of [[N,landing],[bridge,S]])frames.push({l:-7.15,r:7.15,n,s,y:deck,views:[[-6.65,2.12,(n+s)/2],[6.65,2.12,(n+s)/2]]});
    for(let s of [-1,1]){
      const x=s*(W-.27);
      if(s<0)wall(x,-3.41,.63,5.51,4.07);
      for(let j=0;j<3;j++){
        const z=1.89-5.3*j;
        if(s<0&&j!==1)continue;
        if(s>0&&j!==2){
          for(let a of [-1,1]){
            const u=z+1.986*a;
            block(x,u,.54,3.38,1.035,trim,8);
            side(x-.274,1.8,u,.88,2.8,0x81aab9,17);
            b(x-.28,1.78,u,.031,3.12,.037,brass);
            wall(x-.396,z+1.519*a,.132,.093,1.67);
            b(x-.42,1.23,z+1.519*a,.07,.87,.071,brass);
            for(const y of [.87,1.59])b(x-.351,y,z+1.519*a,.166,.046,.048,brass);
          }
        }else{
        if(s>0)wall(x,z,.63,5.1,4.07);
        b(x,1.77,z,.21,3.54,5.1,iron,10);
        if(j===(s===1?2:1)){
          for(let k=0;k<23;k++)b(x-.141*s,k*.14+.097,z,.08,.112,4.87,k%2?0x767875:0x909290,10,3,.15);
          b(x-.156*s,.32,z,.09,.16,.3,iron,10);
        }else{
          side(x-.113*s,1.74,z,5.021,3.265,0x839fa1,17,1,1);
          for(let k=-2;k<=2;k++)b(x-.18*s,1.716,z+1.204*k,.089,3.199,.045,pale);
          for(let h of [.31,.9,1.443])b(x-.256*s,h,z,.239,.074,4.772,trim,8);
          // Recesses in the west arcade. Tins and crimped coffee bags at
          // the café, bolts of fabric and a tailor's form at the workshop.
          for(let row=0;row<2;row++)for(let k=0;k<19;k++){
            const X=x-.266*s,Z=z+(k-9)*.237,y=row?1.48:.937;
            if(k===6||k===13)continue;
            const c=[0x973b29,0x405e4e,0x535675,0xaf833e,0x52372b][(Math.floor(k/3)+row)%5];
            const h=.231+.085*sin(.75*k+row)**2;
            if(j===0&&k%6<3){
              m.cone(X,y,Z,.082,.082,h,c);
              m.cone(X,y+h,Z,.084,.084,.019,brass);
              side(X-.083*s,y+h*.54,Z,.098,.101,bone);
              side(X-.084*s,y+h*.56,Z,.073,.028,rust);
            }else if(j===0){
              turned(X,Z,[[y,.057,.081],[y+.033,.079,.089],[y+h-.048,.069,.086],[y+h,.009,.088]],c,10,306);
              b(X,y+h,Z,.019,.02,.181,brass);
              side(X-.078*s,y+.124,Z,.088,.085,0xdac797);
            }else{
              turned(X,Z,[[y,.081],[y+.013,.091],[y+h,.091],[y+h+.012,.082],[y+h+.008,.023]],c,12,319);
              m.cone(X,y+h+.006,Z,.027,.027,.012,oak);
              m.cone(X,y+h+.017,Z,.016,.016,.002,black);
            }
          }
          if(j===0){
            sign(x-.23*s,2.437,z,2.141,.51,'СВЕЖИЙ ПОМОЛ','#e9c691','#452622',-s*pi/2,'wood');
            for(const a of [-1,1])line([x-.237*s,2.694,z+.775*a],[x-.237*s,3.08,z+.775*a],.011,brass);
          }else{
            for(let a=-1;a<=1;a++){
              const u=x-.264*s,v=z+a*1.193;
              turned(u,v,[[1.48,.112,.14],[1.506,.112,.14],[1.531,.024],[2.013,.018]],brass,12,306);
              turned(u,v,[[1.95,.099,.156],[2.001,.115,.185],[2.137,.079,.124],[2.302,.122,.167],[2.423,.089,.224],[2.483,.072,.097],[2.581,.061,.068]],a===0?0x904635:bone,16,319);
              m.cone(u,2.581,v,.063,.029,.052,brass);
            }
          }
          b(x-.245*s,3.083,z,.068,.043,4.349,0xc2bbb1);
          b(x-.253*s,3.055,z,.057,.017,4.18,j?0xb5cddd:0xf5c379,-1);
          for(const k of [-1,1])light(x-.73*s,2.38,z+1.03*k,2.85,j?0xb0cbdf:0xf0bb77,0);
        }
        }
        b(x,3.61,z,.62,.75,5.13,j?0x3c3530:0x523c35);
        const shop=s<0?['КОФЕ','ПАРФЮМЕРИЯ','АТЕЛЬЕ']:['ОПТИКА','КНИГИ','ОБУВЬ'];
        sign(x-.32*s,3.61,z,3.72,.59,shop[j],'#f0d4ae','#35353c',-s*pi/2,(s<0?['wood','boutique','boutique']:['glass','shop','metal'])[j]);
      }
      for(let z=4.46;z>N;z-=5.3){
        const X=6.36*s;
        wall(X,z,.77,.75,4.33);
        b(X,.417,z,.756,.835,.744,0xc26448,7,1.485);
        b(X,.887,z,.801,.126,.816,pale);
        round(X,.94,z,.381,.349,.112,vinyl,12);
        b(X,2.384,z,.729,2.698,.729,0xbd6746,7,2.19);
        for(const y of [1.124,2.567,2.692,3.64])b(X,y,z,.795,.096,.792,pale);
        b(X-.378*s,2.32,z,.087,.249,.295,0x674431);
        b(X-.429*s,2.32,z,.032,.196,.231,brass,10);
        round(X,3.933,z,.36,.431,.237,pale);
        round(X,4.113,z,.416,.459,.093,vinyl);
        // A handful of lights still burn in each collar of spruce.
        round(X,3.744,z,.39,.501,.283,0x2b4736,12);
        for(let i=0;i<18;i++){
          const a=i*2*pi/18,u=X+.451*sin(a),v=z+.451*cos(a),h=3.814-.219*sin(7*a)**2;
          line([X+.376*sin(a),3.832,z+.377*cos(a)],[u,h,v],.042,0x776a42);
          b(u,h,v,.047,.052,.044,i%5===1?brass:0xffd690,i%5===1?0:-1);
        }
        m.glow(X-.41*s,3.774,z,.557,0xffc98d);
      }
      flat(s*1.35,.007,-2.66,.14,20.48,0xb18a5e,10);
      if(s<0)continue;
      const u=s*3.86;
      wall(u,3.63,2.85,.56,1);
      b(u,.221,3.63,2.84,.393,.523,0x9c7d60);
      for(let j of [-1,0,1]){
        b(u+.949*j,.444,3.63,.93,.124,.594,vinyl);
        b(u+.949*j,.762,3.415,.943,.562,.161,vinyl);
      }
    }
    // Shop houses beneath the glazed vault. Local +Z faces the street.
    // Cornice heights, arch widths, shutters and awnings vary by address.
    function house(x,z,yaw,w,i){
      m.at(x,z,yaw,deck);
      const plaster=[0xe99d77,0xf4daac,0xe7b490,0xc0cfb7,0xf1c6af][i%5];
      const frame=i%2?0x4e3a32:0x344452,h=5.63+.32*(i%3);
      b(0,h/2,-.12,w,h,.26,plaster,6,2);
      for(const s of [-1,1]){
        b(s*(w/2-.14),h*.5,.073,.25,h,.146,ivory);
        for(let j=0;j<9;j++)b(s*(w/2-.15),.19+.394*j,.161,.31,.351,.061,0xf7dfbf);
      }
      for(const [y,d] of [[.113,.19],[3.16,.19],[3.36,.27],[h-.23,.16],[h,.34]]){
        b(0,y,d/2,w,.14,d,ivory);
        b(0,y-.102,d*.48,w,.055,d*.94,0x966d52);
      }
      // Tall shop windows, fanlights and upper casements.
      function arch(u,y,r,k){
        face(u,y-k/2,.037,r*2,k,0x7293a6,17);
        for(let j=0;j<12;j++){
          const p=(j,d,t)=>[u+d*cos(j*pi/12),y+d*sin(j*pi/12),t];
          m.tri([u,y,.044],p(j,r,.044),p(j+1,r,.044),0x526576,17);
          q(p(j,r,.1),p(j+1,r,.1),p(j+1,r+.126,.1),p(j,r+.126,.1),j===5||j===6?0xfff1d8:0xe9ccab);
          if(j%3===0)line([u,y,.066],p(j,r,.066),.034,frame);
        }
        for(const a of [-1,0,1])b(u+a*r,y-k*.5,.075,.062,k,.098,frame);
        b(u,y,.091,2*r,.082,.084,frame);
        b(u,y-k,.092,2*r+.22,.099,.176,ivory);
        b(u,y+r+.05,.129,.19,.227,.107,ivory);
      }
      const span=(w-.58)/2;
      for(const s of [-1,1]){
        arch(s*span/2,1.874,Math.min(.972,span*.43),1.68);
        arch(s*span/2,h-1.11,.476,h-4.817);
        for(const a of [-1,1]){
          const u=s*span/2+.707*a;
          b(u,h-1.43,.133,.244,1.136,.064,frame,8);
          for(let k=0;k<8;k++)b(u,h-1.92+k*.133,.167,.225,.043,.046,0x857162);
        }
      }
      // Window interiors recess into the upper pilasters. One half is
      // lit and dressed, the adjacent closed leaf remains dark.
      const cafe=yaw===0&&x!==0,gelato=cafe&&x<0;
      const cinema=x>7&&abs(z)<1,coffee=x< -7&&abs(z)<1;
      const u=span*(i%2?.5:-.5),display=cafe?1.575:1.72;
      face(u,1.067,.114,display,1.574,cafe?0x553320:0x3e3736,8);
      b(u,.482,.162,display,.445,.151,frame,8);
      b(u,1.852,.148,display,.059,.142,0xffdc99,-1);
      for(const h of [.711,1.262]){
        b(u,h,.182,display,.052,.203,0xd99054,8);
        b(u,h+.024,.283,display,.029,.028,brass);
        if(gelato){
          for(let k=-2;k<=2;k++){
            const t=u+k*.295;
            b(t,h+.075,.186,.266,.091,.178,zinc,10);
            const c=[0xffcea9,0xc0c575,0x8d4932,0xdf907e,0xffedbd][k+2];
            turned(t,.184,[[h+.12,.121,.078],[h+.19,.107,.061],[h+.235,.017,.024]],c,8,319);
          }
        }else if(cafe){
          for(let k=-1;k<=1;k++){
            const t=u+k*.471;
            disc(t,h+.248,.157,.211,0xe6bc77,0,14);
            disc(t,h+.248,.162,.178,0xb3412a,0,14);
            for(let j=0;j<5;j++)disc(t+.108*cos(j*1.256),h+.248+.108*sin(j*1.256),.171,.037,0xf5c079,0,8);
          }
        }else if(cinema){
          // Lit programme cases below the cinema marquee. Frame a moon
          // over two silhouettes of the city, with a billing strip below.
          for(let k=-1;k<=1;k++){
            const t=u+k*.526;
            face(t,h+.28,.154,.436,.49,k===1?0x965130:0x365374);
            disc(t+.076*k,h+.361,.163,.099,k?0xffdda2:0xbce8eb,-1,12);
            for(let j=-3;j<=3;j++){
              const H=.194+.052*sin(k+j*4+h);
              b(t+j*.057,h+.031+H/2,.176,.059,H,.021,0x243137);
              if(j%2===0)face(t+j*.057,h+.14,.191,.026,.031,0xffd08d,-1);
            }
            for(let j=0;j<3;j++)face(t,h+.061+j*.028,.193,.349-j*.057,.014,bone);
          }
        }else if(coffee){
          for(let k=-2;k<=2;k++){
            const t=u+k*.318;
            m.cone(t,h+.026,.193,.081,.099,.163,ivory,10);
            m.cone(t,h+.188,.193,.086,.086,.006,trim,10);
            hoop(t+.097,h+.12,.19,.042,ivory,.015,8);
          }
        }else if(i%2){
          for(let k=-1;k<=1;k++){
            const t=u+k*.494;
            b(t,h+.047,.187,.412,.043,.174,brass);
            disc(t,h+.244,.174,.186,0x44332d,0,18);
            disc(t,h+.244,.185,.154,k===0?0x383232:ivory,0,18);
            for(let j=0;j<12;j++){
              const a=j*pi/6;
              face(t+.13*cos(a),h+.244+.13*sin(a),.196,.018,.024,brass);
            }
            line([t,h+.139,.199],[t,h+.244,.199],.021,brass);
            line([t,h+.244,.199],[t+.128,h+.267,.199],.016,brass);
          }
        }else{
          for(let k=-2;k<=2;k++){
            const t=u+k*.316,H=.23+.072*cos(k+i+h*11);
            const c=[0xb56837,0x854439,0xcfac74,0x52665c][(i+k+6)%4];
            turned(t,.194,[[h+.026,.081],[h+H-.09,.093],[h+H-.02,.088],[h+H,.041]],c,8,320);
            b(t,h+H+.027,.194,.079,.063,.078,brass,10);
            face(t,h+.124,.289,.099,.093,bone);
            face(t,h+.125,.292,.066,.029,trim);
          }
        }
      }
      for(const a of [-1,1])b(u+display*.5*a,1.072,.166,.057,1.636,.164,frame);
      const red=i%2?0x8c362e:0x24453c;
      for(let j=0;j<15;j++){
        const a=(w-.4)*(j/15-.5),d=(w-.4)/15,c=j%2?0xffe6bc:red;
        q([a,2.994,.14],[a+d,2.994,.14],[a+d,2.58,.85],[a,2.58,.85],c);
        b(a+d/2,2.493,.85,d,.18,.038,c);
      }
      b(0,2.37,.109,w-.66,.048,.161,0xffd69a,-1);
      b(0,h+.23,-.063,w,.38,.397,0x584741,8);
      m.at();
      light(x+.96*sin(yaw),deck+2.31,z+.96*cos(yaw),3.94,0xffcb8b,0);
      light(x+.71*sin(yaw)+u*cos(yaw),deck+1.54,z+.71*cos(yaw)-u*sin(yaw),2.26,gelato?0xffedcf:0xffcb8f,0);
    }
    for(const s of [-1,1]){
      if(s>0)for(let i=0;i<4;i++)house(s*7.42,N+(i+.5)*(S-N)/4,-s*pi/2,(S-N)/4,i+(s<0?0:3));
      for(let i=-1;i<=1;i++)house(i*4.92,s<0?N+.17:S-.17,s<0?0:pi,4.92,i+3+s);
    }
    for(const s of [-1,1]){
      sign(4.92*s,8.473,N+.46,3.83,.56,s<0?'GELATERIA ITALIA':'PIZZERIA ITALIA','#fff3d4',s<0?'#42332c':'#912e22',0,'boutique',.29);
      light(4.92*s,8.463,N+1.236,3.96,s<0?0xffce98:0xff9767,0);
      if(s>0)sign(s*7.07,8.476,-.13,3.96,.554,'DA VINCI','#ffecc9','#362529',-s*pi/2,'shop',.35);
    }
    // Café tables along the upper shop windows. Leave the entire inside
    // lane free between the chairs and the curved returns.
    for(const s of [-1,1])for(const z of [-8.16,2.38]){
      if(s<0)continue;
      const x=s*6.66;
      guard(x,z,.81,2.11,1);
      round(x,deck,z,.29,.26,.074,iron);
      round(x,deck+.07,z,.066,.059,.67,black);
      round(x,deck+.731,z,.398,.398,.071,trim,18);
      const underside=a=>[x+.398*sin(a),deck+.731,z+.398*cos(a)];
      for(let j=0;j<18;j++)m.tri([x,deck+.731,z],underside(j*pi/9),underside((j+1)*pi/9),trim);
      round(x,deck+.801,z,.386,.386,.021,ivory,18);
      for(const a of [-1,1]){
        const v=z+a*.744;
        for(const j of [-1,1])for(const k of [-1,1]){
          line([x+j*.213,deck,v+k*.193],[x+j*.175,deck+.46,v+k*.152],.041,trim);
        }
        m.cushion(x,deck+.463,v,.495,.118,.446,0x964832,.052);
        b(x,deck+.71,v+a*.213,.476,.505,.087,trim,8);
        b(x,deck+.74,v+a*.164,.412,.348,.061,0xb45939);
      }
      round(x-.098*s,deck+.822,z+.11,.099,.098,.018,ivory,12);
      round(x-.098*s,deck+.837,z+.11,.048,.065,.083,ivory);
      round(x-.098*s,deck+.921,z+.11,.053,.053,.005,trim);
      b(x+.137*s,deck+.959,z-.057,.033,.279,.183,0xecc988);
      b(x+.137*s,deck+.837,z-.057,.112,.03,.212,brass);
    }
    // A clock in the centre bay, stopped at 06:13.
    b(0,9.71,N+.41,3.03,2.23,.32,0xddb38d);
    disc(0,9.76,N+.59,.94,0xf9d9a2,-1,36);
    hoop(0,9.76,N+.61,.97,0x503931,.115,36);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      line([.706*sin(a),9.76+.706*cos(a),N+.64],[.88*sin(a),9.76+.88*cos(a),N+.64],.06,black);
    }
    for(const [a,r] of [[13*pi/30,.77],[pi+13*pi/360,.51]])
      line([0,9.76,N+.68],[r*sin(a),9.76+r*cos(a),N+.68],.071,black);
    sign(0,8.48,N+.64,3.59,.563,'Е В Р О П А','#ffe3ae','#633528',0,'shop',.31);
    light(0,9.46,-10.73,5.63,0xffcf9a,0);
    // Cold glass and ivory lattice against the early blue sky.
    const rib=(j,z,h=0)=>[7.41*Math.sin(j*pi/24),10.99+2.44*cos(j*pi/24)+h,z];
    for(let i=-12;i<12;i++){
      q(rib(i,N),rib(i+1,N),rib(i+1,S),rib(i,S),i%3?0x97c2e6:0xb4dcfc,-1);
      line(rib(i,N,-.04),rib(i,S,-.04),.079,ivory);
      for(let k=0;k<=12;k++){
        const z=N+(S-N)*k/12;
        line(rib(i,z,-.052),rib(i+1,z,-.052),k%3?.059:.155,ivory);
        if(k%3===0){
          line(rib(i,z,-.54),rib(i+1,z,-.54),.085,ivory);
          line(rib(i,z,i%2?-.54:0),rib(i+1,z,i%2?0:-.54),.059,ivory);
        }
      }
    }
    for(let z of [-8.98,-2.16,4.08]){
      light(0,10.38,z,10.51,0xc0dfff,0);
      for(const s of [-1,1])light(s*4.9,9.76,z,6.17,0xffd69a,0);
      // Scalloped strings of golden lamps between the two façades.
      const strand=(j,k)=>[j*.285,8.74+.003*j*j+.43*k,z+k*.36];
      for(let k=0;k<2;k++)for(let j=-26;j<26;j++){
        const p=strand(j,k);
        line(p,strand(j+1,k),.021,brass);
        b(...p,.046,.128,.046,0xffdc92,-1);
        if(j%3===0)m.glow(...p,.31,0xffc478);
      }
    }
    // White and gold ornaments hang in pairs over the void.
    for(const z of [-6.19,.04,3.54])for(const s of [-1,1]){
      const x=2.69*s,y=7.28+sin(z*s)*.56;
      line([x,13.4,z],[x,y+.39,z],.024,brass);
      round(x,y+.378,z,.094,.084,.12,brass);
      for(let j=0;j<10;j++){
        const a=j*pi/5;
        const p=k=>[x+.414*sin(k*pi/8)*cos(a),y+.414*cos(k*pi/8),z+.414*sin(k*pi/8)*sin(a)];
        for(let k=0;k<8;k++)line(p(k),p(k+1),.027,j%2?0xffdd94:brass,j%2?-1:0);
      }
      light(x,y,z,2.38,0xffcf81,.81);
    }
    // The survey plan is rotated so Paris is at the near end. Moscow is
    // left of the island, London at the fork, Berlin beyond the long mall.
    // These are survey coordinates in the same frame as the escalators.
    const extra=new Map(),lobby=-32,axis=-12.5;
    const floorName=['Паркинг','Галерея','Магазины','Фуд-холл «Лес»','Синема Парк'];
    const atLevel=i=>Math.round((i-1)*deck*100)/100;
    const bound=(x,z,w,d,h,y)=>{
      if(!y)return wall(x,z,w,d,h);
      if(y===deck)return guard(x,z,w,d,h);
      walls.push([x,z,w,d,h,y]);
      if(h>1.08)extra.get(y).occluders.push([x-w/2,x+w/2,z-d/2,z+d/2,h]);
    };
    function zone(l,r,n,s,y,...views){frames.push({l,r,n,s,y,views})}
    function strip(x,z,w,d,y,k=0xf2e5cc){
      flat(x,y,z,w,d,k,268,w/3.2,d/3.2);
      flat(x,y+4.16,z,w,d,0xf6efde,11,w/3,d/3);
    }
    function partitionAt(x,z,w,d,y,k=ivory){
      b(x,y+2.18,z,w,4.36,d,k,11,3);
      bound(x,z,w,d,4.36,y);
    }
    // A row of recessed displays. The directed baseline faces local +Z.
    function stores(x,z,X,Z,y,names){
      const length=hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),w=length/names.length;
      const n=abs(X-x)<.01||abs(Z-z)<.01?1:Math.ceil(length/.64);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        bound(mix(x,X,t),mix(z,Z,t),abs(X-x)/n+.78,abs(Z-z)/n+.78,4.16,y);
      }
      for(const [j,name] of names.entries()){
        const t=(j+.5)/names.length,u=mix(x,X,t),v=mix(z,Z,t);
        m.at(u,v,a,y);
        const dark=(j+Math.round(y/deck))%2===0;
        b(0,2.1,-.114,w+.01,4.2,.24,ivory);
        face(0,1.58,.018,w-.22,2.94,dark?0x503b33:0x84959a,17);
        b(0,.15,.18,w-.23,.29,.357,dark?trim:vinyl,8);
        for(let s of [-1,1])b(s*(w/2-.092),1.99,.153,.17,3.98,.32,pale);
        b(0,3.514,.173,w-.18,.868,.331,dark?0x292426:pale);
        sign(0,3.49,.35,Math.min(w-.37,3.74),.591,name,dark?'#fff5d8':'#332b29',dark?'#292426':'#eee6d9',0,'glass');
        b(0,3.041,.232,w-.24,.039,.266,0xffddb4,-1);
        // The small glazed cases, rails of winter clothing and shoe shelves
        // alternate between the broad anchor shops and the narrower units.
        const items=Math.min(8,Math.floor(w/.53));
        const shelving=/GEOX|ECCO|SOHO|PARA|BASCONI|EKONIKA|PEPPI|ТОГАС|РИВ ГОШ|MODI|Оптика|GLASSMAN|Л’Этуаль|Rieker|MIUZ|SOKOLOV|SUNLIGHT/.test(name);
        if(/ГРИЛЬ|ПЕКАРНЯ|КОФЕ|ВОК|ПИЦЦА|МОРОЖЕНОЕ|ЯКИТОРИЯ|Табаско|Вкусно/.test(name)){
          b(0,.554,.184,w-.31,1.08,.369,dark?0x794731:0x244137,8);
          b(0,1.105,.195,w-.28,.074,.406,ivory);
          for(let k=-1;k<=1;k++){
            const x=k*w*.282;
            b(x,2.38,.046,w*.252,.71,.082,black);
            disc(x-.284,2.38,.086,.238,0xd78b43,0,12);
            disc(x-.284,2.38,.097,.171,0x993822,0,12);
            for(let j=0;j<4;j++)face(x+.19,2.54-j*.109,.099,.26,.034,ivory);
            for(let j=0;j<3;j++){
              const u=x+(j-1)*.233;
              m.cone(u,1.14,.186,.067,.089,.192,j===1?rust:ivory,8);
              m.cone(u,1.332,.186,.094,.093,.017,black,8);
            }
          }
        }else if(/М.Видео|XIAOMI|BORK/.test(name)){
          for(const row of [0,1])for(const side of [-1,1]){
            const u=side*w*.215,h=1.02+row*1.12;
            b(u,h,.173,w*.372,.931,.193,black);
            face(u,h,.278,w*.341,.83,0x486570,17);
            face(u+.38,h-.443,.283,.034,.02,0xff6030,-1);
            b(u,h-.497,.166,w*.39,.083,.32,brass);
            b(u,h-.497,.06,.24,.078,.13,iron);
          }
        }else if(shelving){
          for(let row=0;row<3;row++){
            const h=.68+.553*row;
            b(0,h,.195,w-.43,.04,.32,brass);
            for(let i=0;i<items;i++){
              const U=(i-(items-1)/2)*(w-.49)/items;
              const k=[0x963c25,0xe6cc99,0x354347,0xc08651][(row+i+j)%4];
              if(/MIUZ|SOKOLOV|SUNLIGHT/.test(name)){
                b(U,h+.068,.178,.317,.103,.176,trim,8);
                b(U,h+.14,.169,.294,.083,.162,vinyl);
                hoop(U,h+.246,.201,.078,brass,.019,10);
                b(U,h+.335,.201,.054,.044,.047,ivory);
              }else if(/ТОГАС|MODI/.test(name)){
                for(let l=0;l<3;l++)b(U,h+.071+.1*l,.171,.39,.099,.228,l===1?ivory:k,8);
              }else if(/РИВ ГОШ|Л’Этуаль/.test(name)){
                b(U,h+.114,.188,.161,.183,.126,k);
                b(U,h+.245,.188,.084,.085,.081,brass);
                face(U,h+.122,.255,.108,.073,ivory);
              }else if(name==='Оптика'||name==='GLASSMAN'){
                b(U,h+.085,.183,.184,.131,.08,brass);
                for(const s of [-1,1])hoop(U+.077*s,h+.149,.229,.065,iron,.019,8);
                b(U,h+.162,.221,.053,.019,.016,iron);
              }else{
                b(U,h+.087,.192,.323,.135,.172,k,8);
                b(U-.081,h+.186,.192,.134,.116,.163,k);
                b(U,h+.047,.192,.334,.034,.181,pale);
              }
            }
          }
        }else{
          b(0,2.25,.182,w-.41,.039,.043,brass);
          for(const s of [-1,1])b(s*(w/2-.224),2.25,.095,.044,.044,.2,brass);
          for(let i=0;i<items;i++){
            const U=(i-(items-1)/2)*(w-.46)/items;
            const k=[0x7d3b2b,0x846045,0x344c50,0xdbc29a,0x454451][(j+i)%5];
            const h=.73+.24*sin(j+i);
            line([U,2.26,.181],[U,2.01,.181],.019,brass);
            b(U,2-h/2,.178,.296,h,.15,k,8);
            for(const s of [-1,1])line([U+s*.12,1.94,.18],[U+s*.193,1.39,.18],.091,k);
            face(U,1.872,.259,.076,.114,ivory);
          }
        }
        for(const s of [-1,1])b(s*w*.256,1.651,.348,.039,2.821,.03,iron);
        m.at();
        light(u+sin(a)*.89,y+2.72,v+cos(a)*.89,3.95,dark?0xffdda7:0xd9edff,0);
      }
    }
    function directory(x,z,a,y,text){
      m.at(x,z,a,y);
      for(const s of [-1,1])b(s*1.153,3.814,0,.022,.67,.022,iron);
      for(const s of [0,pi])sign(0,3.276,s?-.052:.052,3.4,.51,text,'#ffe5ac','#382b25',s,'glass');
      m.at();
    }
    // Stone pilasters, striped tile borders and the long opening towards
    // Berlin are common to both retail floors. Keep the two shop rows apart.
    for(const y of [0,deck]){
      const high=!!y;
      strip(-17.88,-3.41,20.24,15.46,y);
      partitionAt(-28.13,-3.41,.26,15.66,y);
      partitionAt(-22.5,-11.24,11.06,.22,y);
      partitionAt(-17.88,4.43,20.24,.22,y);
      partitionAt(-7.88,-11.94,.24,1.88,y);
      partitionAt(-7.88,4.124,.24,.397,y);
      stores(-27.94,-10.96,-17,-10.96,y,high?['ТОГАС','ECRU','DUB']:['РИВ ГОШ','SOKOLOV','Tezenis']);
      stores(-7.76,4.125,-27.94,4.125,y,high?['EKONIKA','OneSport','PARA','BASCONI','PEPPI']:['MODI','Splash','Вкусно и точка','XIAOMI','Ив Роше']);
      stores(-21.74,-2.36,-7.76,-.62,y,high?['SOHO','ECCO','BUGATTI']:['GLASSMAN','MIUZ','LIME']);
      stores(-7.76,-6.2,-21.74,-4.46,y,high?['PRIMIGI','PAMPA','Capsule']:['BORK','Incanto','LIU JO']);
      partitionAt(-21.8,-3.41,.2,2.14,y);
      bound(-22.07,-3.41,.31,2.3,4.16,y);
      for(const v of [-9.22,2.34]){
        for(let i=0;i<7;i++){
          const x=-25+2.55*i;
          m.cone(x,y+4.092,v,.163,.163,.068,0xffebbc,8,-1);
          if(!(i%2))light(x,y+3.99,v,4.95,0xffe9bd,.31);
        }
        flat(-16.53,y+.009,v,15.84,.216,0x926646,11,6,1);
        for(let i=0;i<10;i++)flat(-9.4-1.55*i,y+.012,v,.338,.338,0x704638,11,1,1,pi/4);
      }
      for(const v of [-7.46,.64]){
        for(const x of [-23.32,-17.71,-11.93]){
          const z=v+(x===-11.93?(v>0?.62:-.62):0);
          bound(x,z,.67,.67,4.17,y);
          round(x,y,z,.344,.344,.78,0x9b4838,12);
          for(let j=0;j<5;j++)round(x,y+.133*j+.064,z,.349,.349,.019,0xe4c393,12);
          round(x,y+.78,z,.382,.37,.11,ivory,12);
          round(x,y+.89,z,.318,.318,3.28,pale,14);
        }
      }
      // A brass star over Moscow, also visible on the way back from London.
      m.at(-21.95,-3.41,-pi/2,y);
      b(0,2.083,-.032,2.3,4.16,.22,0x833e34,7,2);
      for(const s of [-1,1])b(s*.976,2.04,.112,.129,4.08,.127,ivory);
      for(let j=0;j<10;j++){
        const point=k=>[sin(k*pi/5)*(k%2?.32:.744),2.46+cos(k*pi/5)*(k%2?.32:.744),.091];
        m.tri(point(j),point(j+1),[0,2.46,.243],j%2?brass:0xffe6a1);
      }
      sign(0,1.391,.122,1.73,.383,'МОСКВА','#ffe6ab','#69322a');
      m.at();
      zone(-27.93,-21.95,-10.95,4.08,y,[-25,2.33,-10.19],[-25,2.41,3.42]);
      for(const s of [-1,1]){
        const v=-3.41+s*5.31;
        zone(-25,-6.85,v-2.29,v+2.29,y,[-25.54,2.1,v],[-6.3,2.2,v]);
        directory(-9.41,v,pi/2,y,s>0?'МОСКВА   •   СКВЕР':'ЛОНДОН   •   БЕРЛИН');
        light(-24.77,y+3.89,v,6.32,warm,0);
      }
      if(!high){
        // The west exit looks along +X. Its passage through the mall
        // must never return the visitor to the opposite street.
        m.at(-28,-3.41,pi/2);
        for(const s of [-1,1]){
          b(s*.704,1.26,.132,1.38,2.52,.184,iron);
          face(s*.704,1.29,.237,1.26,2.3,0x73a3ae,17);
          b(s*.704,1.05,.271,1.329,.062,.047,ivory);
          b(s*.113,1.22,.316,.044,.674,.069,brass);
        }
        sign(0,2.84,.044,2.8,.34,'ВЫХОД   •   СКВЕР','#f5ffe7','#15534b');
        m.at();wall(-27.86,-3.41,.32,2.94,2.56);
        Object.assign(spot('exit',-27.52,-3.41,[-27.64,1.22,-3.41],pi/2),{portal:'moscow',entry:[-25.31,-3.41,pi/2],label:'Выйти · Сквер'});
        light(-26.73,2.83,-3.41,6.82,0xb7eaff,0);
      }else stores(-27.93,3.98,-27.93,-10.86,y,['Табаско','Оптика','VILET']);
      const left=-17,right=-8;
      if(!high){
        flat(axis,0,-21.57,9,20.86,ivory,268,3,7);
        for(const s of [-1,1])flat(axis+s*2.88,4.16,-21.57,3.24,20.86,ivory);
        for(const [a,b] of [[-32,-25.9],[-15.71,-11.14]])flat(axis,4.16,(a+b)/2,2.52,b-a,ivory);
      }
      else{
        for(const s of [-1,1]){
          flat(axis+s*2.88,deck,-21.57,3.24,20.86,ivory,268,1,7);
          rim(axis+s*1.26,-25.9,axis+s*1.26,-15.71);
        }
        for(const [a,b] of [[-32,-25.9],[-15.71,-11.14]])flat(axis,deck,(a+b)/2,2.52,b-a,ivory,268,1,2);
        for(const z of [-25.9,-15.71])rim(axis-1.26,z,axis+1.26,z);
        flat(axis,deck+4.16,-21.57,9,20.86,ivory,11,3,7);
      }
      stores(left,-11.14,left,lobby,y,high?['New Yorker','COLIN’S','HENDERSON','М.Видео']:['PINKO','Fashion House','GUESS','SUNLIGHT']);
      stores(right,lobby,right,-11.14,y,high?['М.Видео','Rieker','Kanzler','GEOX']:['Л’Этуаль','Амазонка','Lacoste','Calvin Klein']);
      partitionAt(axis,lobby-.12,9.25,.24,y);
      zone(left,right,-31.92,-25.87,y);
      zone(left,right,-15.71,-10.44,y);
      for(const s of [-1,1]){
        const x=axis+2.76*s;
        zone(x-1.49,x+1.49,-26,-15.61,y,[x,2.19,-27.34],[x,2.26,-14.01]);
        flat(x,y+.013,-21.57,.14,20.4,0xa78459,11);
      }
      for(let j=0;j<5;j++){
        const z=-13.46-j*4.02;
        if(high||j===0||j===4)b(axis,y+4.132,z,8.64,.077,.118,0xffdb94,-1);
        light(axis,y+3.79,z,6.72,warm,0);
      }
      directory(axis,-28.02,0,y,'БЕРЛИН   •   ЭТАЖ '+(high?2:1));
      directory(axis,-13.49,0,y,high?'БЕРЛИН   •   КИНО ↑':'БЕРЛИН   •   ПАРКИНГ ↓');
    }
    // The enclosed stair doors in Berlin are separate from the scripted
    // lift at Paris. Every landing has its own floor, walls and camera.
    b(axis,5.24,lobby-.135,8.75,20.23,.22,iron);
    for(let i=0;i<5;i++){
      const y=atLevel(i);
      if(i!==1&&i!==2){
        extra.set(y,{occluders:[],overhead:[]});
        const west=i===0?-26:i===3?-21:-19,east=i===0?0:i===3?-8.45:-6,end=i===3?-8:-16;
        strip((west+east)/2,(lobby+end)/2,east-west,end-lobby,y,i?ivory:0x858889);
        for(const z of [lobby-.1,end+.1])partitionAt((west+east)/2,z,east-west+.4,.2,y,i?trim:iron);
        for(const x of [west-.1,east+.1])partitionAt(x,(lobby+end)/2,.2,end-lobby,y,i?trim:iron);
        zone(west,east,lobby,end,y);
        for(let z=-29;z<end;z+=5)for(let x=west+3;x<east;x+=5){
          b(x,y+4.133,z,2.1,.07,.159,i===4?0xffb965:0xf9edce,-1);
          light(x,y+3.86,z,6.69,i===0?0xbfdeff:warm,0);
        }
        if(i===0){
          // Colour-coded parking aisles and a shuttered Familia.
          for(const [j,x] of [-23,-17,-9,-3].entries()){
            const color=[0x788749,0x5384a9,0xc2833e,0x9b5779][j];
            for(const z of [-27,-20]){
              bound(x,z,.78,.78,4.16,y);
              b(x,y+2.08,z,.76,4.16,.76,0xbfb9b1,6,2);
              b(x,y+1.53,z,.78,1.97,.78,color);
              sign(x,y+1.85,z+.401,.635,.55,'P'+(j+1),'#ffffff','#253d52');
              for(let k=0;k<4;k++)b(x,y+.135+k*.137,z,.793,.129,.793,k%2?black:0xf5c54e);
            }
            for(let k=-1;k<=1;k++)for(const z of [-28.8,-19.2])flat(x+k*2.52,y+.007,z,.085,5.25,bone);
            b(x,y+3.758,-24,.114,.122,16,0x8e3728);
          }
          for(let j=0;j<20;j++)b(-5,y+.08+j*.143,end-.033,7.09,.135,.064,j%2?0x655f60:0x757477);
          sign(-5,y+3.31,end-.088,5.8,.724,'Familia','#fff9ec','#7d387d',pi);
          directory(axis,-27,pi,y,'0   •   ВХОД В ТРЦ');
        }else if(i===3){
          stores(west,-16,west,lobby,y,['ПЕКАРНЯ','КОФЕ','ГРИЛЬ']);
          stores(east,lobby,east,-16,y,['ВОК','ПИЦЦА','МОРОЖЕНОЕ']);
          stores(east,end,west,end,y,['Спортмастер','Спортмастер']);
          directory(axis,-17.33,0,y,'ЛЕС   •   ФУД-ХОЛЛ');
          for(const x of [-17.79,-10.51])for(const z of [-26,-22,-18]){
            bound(x,z,1.07,2.59,1.02,y);
            m.cone(x,y+.735,z,.564,.564,.036,oak,16);
            round(x,y,z,.3,.071,.76,iron);
            round(x,y+.76,z,.583,.583,.084,0xd19a5c,16);
            for(const s of [-1,1]){
              b(x,y+.24,z+s*.997,.8,.48,.54,0x254338);
              b(x,y+.704,z+s*1.223,.8,.53,.098,0x315645);
            }
          }
          for(let j=0;j<20;j++)b(west+.36+j*.62,y+4.09,-22,.097,.171,18.86,0x95623b,8);
          for(const x of [-18.16,-10.55]){
            bound(x,-13.75,.97,.97,4.13,y);
            round(x,y,-13.75,.47,.47,.613,trim);
            round(x,y+.61,-13.75,.163,.133,3.54,oak);
            for(let j=0;j<7;j++){
              const a=j*2*pi/7;
              line([x,y+2.03,-13.75],[x+1.56*sin(a),y+3.91,-13.75+1.56*cos(a)],.123,oak);
            }
          }
        }else{
          // Red cinema foyer, luminous programme boxes and nine doors.
          flat(axis,y+.014,-24,5.11,15.92,0x823438,5,2,6);
          sign(axis,y+3.27,end-.046,6.93,.84,'СИНЕМА ПАРК','#fff6cf','#4d2633',pi);
          for(const s of [-1,1]){
            bound(axis+s*6.395,-24,.21,16,3.55,y);
            m.at(axis+s*6.5,-24,-s*pi/2,y);
            for(let j=-2;j<=2;j++){
              const u=j*3.1;
              b(u,1.39,.039,1.91,2.78,.094,black);
              for(const k of [-1,1])b(u+k*.439,1.33,.102,.858,2.56,.055,0x792733,8);
              for(let k of [-1,1])b(u+k*.448,1.22,.171,.806,.076,.049,brass);
              const number=(s<0?3:8)+j;
              sign(u,3.02,.044,1.61,.393,number===10?'IMAX':'ЗАЛ '+number,'#fcebb4','#311c28');
              for(let k=-3;k<=3;k++)b(u+.213*k,3.368,.116,.061,.061,.057,0xffcb74,-1);
            }
            m.at();
          }
          b(axis,y+.536,-18.48,5.13,1.071,.86,0x65262c,8);
          b(axis,y+1.09,-18.48,5.22,.083,.941,brass);
          bound(axis,-18.48,5.22,.941,1.16,y);
          for(const x of [-14,-11])b(x,y+1.38,-18.48,.61,.471,.173,black);
        }
      }
      for(const dir of [-1,1]){
        const to=i+dir;
        if(to<0||to>4)continue;
        const x=axis+dir*1.93;
        b(x,y+1.32,lobby+.109,2.28,2.64,.226,iron);
        for(const s of [-1,1]){
          b(x+s*.517,y+1.26,lobby+.24,1.006,2.49,.082,0x48615e,10);
          face(x+s*.517,y+1.73,lobby+.29,.65,1.067,0x829fae,17);
          b(x+s*.15,y+1.06,lobby+.336,.052,.477,.132,brass);
        }
        sign(x,y+2.9,lobby+.044,3.26,.432,(dir>0?'↑ ':'↓ ')+to+'  '+floorName[to],'#ffeec7','#30453d');
        bound(x,lobby+.164,2.31,.353,2.67,y);
        Object.assign(spot('mallStair',x,lobby+.51,[x,1.49,lobby+.41]),{
          y,label:(dir>0?'Подняться':'Спуститься')+' · '+to+' · '+floorName[to],
          destination:[axis-dir*1.93,lobby+2.64,pi,atLevel(to)]});
      }
    }
    stores(-7.42,-.62,-7.42,-6.2,deck,['ЯКИТОРИЯ']);
    for(const y of [0,deck]){
      directory(-18.02,-8.84,-pi/2,y,'ЛОНДОН   •   ПАРИЖ');
      directory(-18.02,2.14,-pi/2,y,'ПАРИЖ   •   ЛЕНИНСКИЙ');
    }
    for(const z of [-8.71,1.89]){
      b(-7.56,4.51,z,.45,.72,5.1,ivory);
      b(-7.56,9.23,z,.45,.54,5.1,ivory);
    }
    // The treads, collision surface and planted boots use one pitch.
    const onFlight=(x,z)=>abs(x)<lane&&z<foot&&z>landing;
    const elevation=z=>deck*Math.min(count,Math.ceil((foot-z)/step))/count;
    function inWell(x,z){
      const dx=Math.max(0,abs(x)-edge+1.42),dz=Math.max(0,z-bridge+1.42,landing+1.42-z);
      return dx*dx+dz*dz<1.42*1.42;
    }
    gallery={
      deck,upper,extra,onStairs:onFlight,
      surface(x,z,y){
        if(extra.has(y))return y;
        if(onFlight(x,z))return elevation(z);
        if(y<deck/2)return 0;
        return inWell(x,z)||abs(x-axis)<1.26&&z>-25.9&&z< -15.71?null:deck;
      },
      stairView(x,z,y,c,fit){
        // Keep the lens above the teeth and on the correct side of the
        // balcony slab, including a manual orbit across the landing.
        if(extra.has(y))return c[1]<3.97;
        let lo=-Infinity,hi=13-y;
        for(let i=1;i<=16;i++){
          const t=i/16,u=mix(x,c[0],t),v=mix(z,c[2],t);
          if(y>0&&(u>7.16||u>=-7.16&&v<N+.33||v>S-.33))return false;
          if(u< -7.16&&y===deck)hi=Math.min(hi,3.98);
          let h=0;
          if(onFlight(u,v))h=elevation(v)+(Math.min(abs(u),lane-abs(u))<.17?1.06:.17);
          if(!inWell(u,v)){
            if(y>=deck/2)h=deck+.18;
            else hi=Math.min(hi,1.12+(3.91-y-1.12)/t);
          }
          if(h)lo=Math.max(lo,1.12+(h-y-1.12)/t);
        }
        if(fit)c[1]=Math.max(lo,Math.min(hi,c[1]));
        return c[1]>=lo&&c[1]<=hi;
      }
    };
    for(let i=0;i<count;i++){
      const z=foot-i*step,y=deck*(i+1)/count;
      b(0,y-.095,z-step/2,lane*2,.19,step,0x535756,10);
      flat(0,y+.004,z-.017,lane*2,.033,0xe6b54d);
      for(const s of [-1,1]){
        for(let j=1;j<=9;j++)flat(s*lane*j/10,y+.002,z-step/2,.017,step,0x282e31);
        flat(s*(lane-.125),y+.004,z-step/2,.04,step,0xedc349);
      }
    }

    wall(0,landing-.056,2*lane,.116,deck-.21);
    b(0,(deck-.22)/2,landing-.053,lane*2,deck-.22,.112,0x615849,10);
    for(const x of [-lane,0,lane]){
      // Only the two sides and centre divider are solid, even at the
      // lower comb. No invisible box spans the two paths.
      wall(x,foot+.31,.193,.62,1.04);
      walls.push([x,landing-.31,.193,.62,1.04,deck]);
      for(let j=0;j<count;j++){
        const z=foot-(j+.5)*step,h=deck*(j+1)/count+1;
        wall(x,z,.193,step,h);
      }
      for(const s of [-1,1]){
        const u=x+s*.083;
        if(abs(u)>lane)m.tri([u,0,foot],[u,0,landing],[u,deck,landing],0x75848b,10);
        q([u,0,foot],[u,deck,landing],[u,deck+.93,landing],[u,.93,foot],0x9cadb5,10,5,1);
        line([u,.193,foot],[u,deck+.193,landing],.068,zinc,10);
        line([u,.792,foot],[u,deck+.792,landing],.025,0xffefd0,-1);
      }
      line([x,.966,foot],[x,deck+.966,landing],.17,0x171a20,10);
      for(const [z,y,s] of [[foot,0,1],[landing,deck,-1]]){
        b(x,y+.422,z+.247*s,.202,.846,.502,0x63717b,10);
        b(x,y+.896,z+.196*s,.205,.157,.394,black);
        for(let j=0;j<6;j++){
          const p=i=>[x,y+.726+.23*cos(i*pi/6),z+s*(.393+.23*sin(i*pi/6))];
          line(p(j),p(j+1),.162,black);
        }
        b(x,y+.4,z+.511*s,.128,.057,.024,0xf24025,-1);
      }
    }
    for(const [z,y,s] of [[foot,0,1],[landing,deck,-1]]){
      flat(0,y+.009,z+.402*s,2*lane,.804,zinc,10);
      for(let j=0;j<12;j++)flat(0,y+.011,z+(.06+j*.06)*s,2*lane,.017,0x55595a);
    }
    light(0,4.24,-4.13,5.86,0xffdbac,0);
    light(0,7.36,-9.21,6.42,0xffe6c6,0);
    // Two recessed display cases fill the bays on the lift wall.
    for(const x of [-5.03,.22]){
      const w=x<0?3.92:3.34;
      wall(x,N+.18,w,.36,3.54);
      b(x,1.76,N+.14,w,3.51,.27,trim,8);
      face(x,1.68,N+.287,w-.21,2.94,0x95adbe,17);
      for(const a of [-1,0,1])b(x+a*(w/2-.117),1.69,N+.317,.061,3.071,.054,brass);
      b(x,3.27,N+.29,w-.1,.059,.09,0xffe6be,-1);
      light(x,2.83,N+.74,3.67,0xffcf9a,0);
    }
    // A stranded holiday display, a few bulbs still burning.
    const X=-3.68,treeZ=-1.93;
    wall(X,treeZ,2.66,2.66,4.67);
    wall(X,treeZ,3.16,1.35,1.47);
    wall(X,treeZ,1.35,3.16,1.47);
    for(let i=0;i<6;i++){
      const h=.29+rand()*.21,x=X+sin(i*1.047)*.977,z=treeZ+cos(i*1.047)*.977;
      b(x,h/2,z,.444,h,.44,i%2?rust:green);
      b(x,h/2,z,.071,h+.017,.45,brass);
      b(x,h/2,z,.46,h+.011,.061,brass);
    }
    round(X,0,treeZ,.59,.79,.78,rust,12);
    for(let i=0;i<5;i++){
      const r=1.42-.22*i,y=.73+i*.69;
      round(X,y,treeZ,r*.857,.048,1.53,0x364b44,13);
      for(let j=0;j<23;j++){
        const a=i*.525+j*2*pi/23;
        const p=(u,v,h)=>[X+v*r*cos(a+u),y+h,treeZ+v*r*sin(a+u)];
        const d=sin(j*3.477)*.123;
        m.tri(p(-.23,.81,.206),p(0,1+d,-.074+d),p(.18,.337,1.043),0x334841);
        m.tri(p(.23,.813,.206),p(0,1+d,-.074+d),p(.18,.337,1.043),0x405549);
      }
      for(let j=0;j<9;j++){
        const a=j*.697+i*.4,x=X+r*.85*Math.cos(a),z=treeZ+r*.85*Math.sin(a);
        m.cushion(x,y+.24,z,.162,.162,.162,j%2?0xeeddb1:brass,.077);
        if(j%3===0)m.glow(x,y+.25,z,.21,0xff9842);
      }
    }
    for(let i=0;i<148;i++){
      const a=i*.34,y=.88+i*.025,r=1.28-.264*(y-.88);
      const u=X+r*sin(a),v=treeZ+r*cos(a);
      b(u,y,v,.052,.054,.054,i%4?0xffd99d:0xfef1db,-1);
      if(i%3===0)m.glow(u,y,v,.235,0xffc270);
    }
    for(let j=0;j<10;j++){
      const tip=k=>[X+sin(k*pi/5)*(k%2?.14:.328),4.97+cos(k*pi/5)*(k%2?.14:.328),treeZ];
      m.tri([X,4.97,treeZ],tip(j),tip(j+1),0xffcf78,-1);
    }
    m.glow(X,4.97,treeZ+.05,.62,0xffc572);
    light(X+.61,2.05,treeZ+.64,4.46,0xffbd63,0);
    light(-2,4.04,5.28,7.1,blue,0);light(.59,5.15,-9,8,blue,0);
    light(5.86,3.128,1.57,5.129,0xffdca9,0);
    note(3.47,-2.67,0x635d5a);paper(2.89,-1.47,.023,7,.98);
    light(4.66,2.68,-12.2,4.9,0xbdd2d7,0);
  }else if(id==='hall'){
    shell(7.31,-13.61,6.27,0xc0ad8e,22,0xc7b99d,0x775944,6,8,4.85);
    shot(-7.3,7.3,2.58,S,[2.07,1.81,7.21],[-2.44,3.42,6.94]);
    shot(-7.3,7.3,-4.6,2.58,[-1.41,2.54,4.64],[1.04,1.62,-6.49]);
    shot(-7.3,2.41,N,-4.6,[-2.8,2.15,-3.54],[-4.59,2.27,-12.49]);
    shot(2.41,7.31,N,-4.6,[1.43,2.27,-3.24],[3.75,1.83,-11.29]);
    flat(0,.01,2.69,14.4,9.79,0xc5b29d,21,3.19,2.18);
    // Rotunda around the meeting room. A rope bars one flight of stairs.
    for(let s of [-1,1]){
      partition(s*4.274,-3.91,6.022,.42,0xbaaa92,0x754a31,6,8);
      for(let n=0;n<3;n++){
        const x=s*(1.9+n*1.24);
        sign(x,2.597,-3.502,.573,.381,String(s<0?3-n:n+4),'#fbf2da','#252525');
      }
    }
    opening(0,-3.91,2.526,3.23,false,oak,8,true);
    sign(0,3.619,-3.624,2.89,.44,'ЗАЛ ЗАСЕДАНИЙ','#e9d8b7','#5c3520');
    // The oak information hall is separated by six numbered counter bays.
    for(let s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(1.9+j*1.24);
        b(x,1.661,-3.676,1.198,1.556,.138,0x653e2c,8);
        face(x,1.701,-3.598,1.056,1.27,0x728a92,16);
        face(x,1.48,-3.591,.87,.119,black,10);
        b(x,.553,-3.554,1.204,1.087,.271,0x573828,8);
        face(x,.591,-3.413,1.039,.769,0x836049,26);
        b(x,1.067,-3.46,1.239,.091,.491,0x9c7550,8);
        b(x,1.139,-3.323,.606,.026,.186,0x947544,10);
        b(x,1.156,-3.311,.548,.016,.141,0x48342c,10);
        b(x,2.389,-3.575,1.178,.121,.208,0x5a3926,8);
        b(x,2.594,-3.559,.681,.466,.084,0xac885c,10);
      }
      wall(s*3.13,-3.487,3.702,.535,2.36);
      for(let j=0;j<4;j++){
        const X=s*(1.276+j*1.24);
        b(X,1.424,-3.552,.083,2.816,.219,0x855b3b,8);
        b(X,1.883,-3.41,.03,1.448,.064,brass,10);
      }
      sconce(2.839*s,-3.664,3.481,0xffcf88);
      b(s*1.081,3.299,-3.563,.311,.176,.354,0x835530,8);
      line([0,4.676,-3.514],[s*1.683,3.988,-3.514],.095,brass,10);
      line([0,4.521,-3.552],[s*1.672,3.876,-3.552],.143,0x735139,8);
      b(s*3.411,4.19,-3.636,3.492,.071,.203,0x92724d,8);
    }
    b(0,3.901,-3.579,3.478,.137,.302,0x592f24,8);
    clock(0,4.213,-3.426,.251);
    wall(5.98,.888,2.35,6.91,4.62);
    for(let i=0;i<21;i++)b(5.98,.079+i*.174,4.056-i*.312,2.37,.168,.321,0xaba493,21);
    line([4.94,1.11,4.191],[4.94,4.617,-2.28],.082,oak,8);
    for(let i=0;i<11;i++)b(4.94,.584+.346*i,4.086-.624*i,.074,1.029,.073,iron);
    wall(5.97,4.48,2.32,.09,1.06);
    for(const x of [4.85,7.09])b(x,.529,4.48,.083,1.058,.083,brass);
    wiring([[4.85,1.01,4.48],[6.02,.76,4.49],[7.09,1.01,4.48]],.054,rust);
    
    door(0,'locked','ПРИЁМНАЯ');board(4.72);
    for(let s of [-1,1]){
      for(let z of [3.05,-2.87,-8.79]){
        if(z===3.05&&s>0)continue;
        const x=s*4.85;
        wall(x,z,.81,.81,H);
        wall(x,z,1.18,1.18,.42);
        round(x,0,z,.61,.53,.42,0x907b69);round(x,.42,z,.39,.33,4.72,0xc8beac,12);
        round(x,5.11,z,.41,.69,.52,0xc0b29e);
        pane(s,z-1.82,2.29,3.15,3.05);
        for(const a of [-1,1])wall(s*(W-.28),z-1.82+a*1.52,.09,.78,4.94);
        for(let a of [-1,1])for(let i=0;i<5;i++){
          const X=s*(W-.281-.041*cos(i*pi)),Z=z-1.82+a*1.321;
          q([X,.486,Z+a*i*.118],[X,.469,Z+a*(i+1)*.118],[X,4.937,Z+a*(i-2.11)*.097],[X,4.937,Z+a*(i-3.11)*.097],i%2?0x5e3134:0x874746,5,.25,3);
        }
      }
      b(4.86*s,5.94,-1.75,1.42,.66,18.75,0x94836c,7);
      if(s<0)for(let z of [2.67,.66,-1.33])bench(2.89*s,z,2.14,0x594638,1);
      flat(1.37*s,.019,1.73,.049,11.38,0xc3a877);
      flag(1.77*s-.25,N+.83);
      rack(s*4,N+.43,2.89,4);
    }
    flat(0,.014,1.73,2.87,11.38,0x60332e,5,4,21);
    for(let s of [-1,1]){
      for(let i=0;i<3;i++){
        const z=-8.16-i*1.247,x=s*2.56;
        desk(x,z,2.59,0x61432b);
        chair(x+s*1.57,z,0x503731,-1);
        line([x,.851,z],[x+.173*s,1.139,z-.2],.019,iron);
        b(x+.193*s,1.139,z-.2,.09,.047,.061,black);
        paper(x-.641*s,z,.854,2,.132);
        b(x+.471*s,.866,z+.266,.404,.027,.273,rust,5);
        b(x+.478*s,.888,z+.258,.231,.011,.132,bone);
        b(x-.101*s,.867,z-.284,.366,.022,.211,black,10);
        b(x-.101*s,1.001,z-.386,.366,.253,.03,black,10);
        face(x-.101*s,1.001,z-.364,.342,.223,i%2?0x233541:0x384f52,10);
      }
    }
    note(2.62,-6.87);
    desk(-2.51,-6.87,2.83);paper(-2.3,-6.87,.848,8,.35);paper(-.21,-4.76,.024,6,.86);
    desk(0,-10.463,2.49);chair(1.11,-11.831,0x553b32,-1);
    telephone(0,.841,-10.46);
    for(let s of [-1,1])b(.824*s,.865,-10.46,.41,.026,.29,rust,5);
    b(0,3.97,N+.061,6.64,1.322,.112,0x8c704d,8);
    sign(0,3.96,N+.17,6.13,.794,'АДМИНИСТРАЦИЯ','#d2b686','#4c362f',0,'wood');
    for(let s of [-1,1]){
      sconce(s*3.873,N+.028,3.363);
      light(s*3.638,3.252,N+1.105,4.53,0xffb77a,0);
    }
    for(let z of [4.67,-2.52,-8.23]){
      line([0,H,z],[0,4.14,z],.081,brass);
      round(0,3.88,z,.7,.42,.33,brass);
      m.cone(0,3.863,z,.699,.697,.023,brass,24);
      for(let i=-1;i<=1;i++)b(i*.39,3.82,z,.19,.15,.23,0xffe6ac,-1);
      light(0,3.51,z,8.4,0xffdda6,.78);
    }
    light(-4,3.49,-5.71,6,blue,0);
  }else if(id==='bunker'){
    shell(4.91,-13.21,3.15,0x928779,21,0x998e7e,0x6a6859,6,6);
    // Based on the museum's close concrete passage with deep numbered rooms,
    // a heating main under the soffit and the duty desk in a side cell.
    shot(-1.39,1.39,1.12,S,[.926,1.55,7.178],[-.44,2.14,-1.34]);
    shot(-1.39,1.39,-5.39,1.12,[.816,1.28,-7.42],[-.62,2.35,2.4]);
    shot(-4.91,-1.39,-7.64,-.51,[.239,1.81,-3.56],[-1.62,2.16,-1.61]);
    shot(1.39,4.91,-7.64,-.51,[-.11,1.72,-3.56],[2.03,1.67,-6.84]);
    shot(-4.91,4.91,N,-5.39,[-.73,2.22,-3.61],[.22,1.84,-7.41],[-2.79,1.77,-11.42]);
    door(1.88,'down','ШЛЮЗ  13',true,N,1.45);
    board(3.62,-1.184);
    // Ceramic insulators, fabric wiring and the alarm on the pressure side.
    for(let i=0;i<4;i++){
      const X=.384+i*.124;
      wiring([[X,1.948,N+.172],[X,2.486,N+.172],[X-.274,2.76,N+.17],[X-.274,3.134,N+.172]],.026,i===2?rust:black);
      for(let y of [2.089,2.379])b(X,y,N+.113,.071,.075,.133,0xd4c9ad,11);
    }
    bell();
    function bell(){
      wall(3.151,N+.18,.33,.32,1.43);
      disc(3.141,2.195,N+.128,.225,black,0,18);
      disc(3.141,2.195,N+.143,.199,0x983f2e,0,18);
      disc(3.141,2.195,N+.157,.04,brass,0,9);
      wiring([[3.149,1.997,N+.117],[3.149,.93,N+.117],[4.817,.93,N+.117]],.044,iron);
      b(3.151,1.21,N+.111,.326,.449,.197,0x52483d,23);
      b(3.151,1.21,N+.26,.14,.061,.159,rust,10);
    }
    for(let a of [-1,1]){
      const x=a*3.12;
      if(a>0){
        partition(x,.512,3.58,2.847,0xb6ab91,0x6c6654,6,6);
        partition(x,5.684,3.58,3.966,0xb6ab91,0x6c6654,6,6);
        opening(1.52,2.82,1.77,2.31,true,0x6f6552,23);
        sign(1.28,2.556,2.82,1.68,.22,'FERNSPRECHER','#352e24','#c8bc9e',-pi/2,'enamel',.15);
      }else partition(x,3.38,3.58,8.58,0xb6ab91,0x6c6654,6,6);
      partition(x,-7.63,3.58,1.12,0xb6ab91,0x6c6654,6,6);
      partition(a*1.52,-1.676,.39,1.57,0xb6ab91,0x6c6654,6,6);
      partition(a*1.52,-5.91,.39,2.336,0xb6ab91,0x6c6654,6,6);
      opening(a*1.52,-3.61,2.23,2.31,true,0x6f6552,23,true);
      for(let j=0;j<3;j++){
        const z=5.81-j*2.995;
        if(j===1)continue;
        wall(a*1.23,z,.23,1.15,2.24);
        b(a*1.29,1.09,z,.095,2.18,1.03,0x605f4d,23);
        b(a*1.213,1.003,z-.291,.134,.063,.24,brass);
        b(a*1.209,1.051,z-.39,.069,.29,.097,0x8a6e4a,10);
        side(a*1.232,1.479,z,.468,.282,0x172125,10);
        for(let s of [-1,1]){
          b(a*1.238,1.09,z+s*.53,.15,2.237,.087,0x3e382f,23);
          b(a*1.231,1.09+s*.872,z,.097,.083,1.021,0x554e3e,23);
          b(a*1.181,1.09+s*.604,z+.448,.081,.178,.102,0x8c7c67,10);
          b(a*1.196,1.479,z+s*.126,.038,.291,.039,0x76664e,10);
          b(a*1.209,1.479+s*.154,z,.064,.043,.55,iron,10);
        }
        b(a*1.259,2.203,z,.125,.129,1.134,iron,23);
        const nr=(a<0?1:2)+j*2;
        sign(a*1.235,2.46,z,.38,.352,String(nr),'#fbf2da','#252525',-a*pi*.5);
        if(nr===6||nr===2)sign(a*1.174,1.812,z,.736,.153,nr===6?'LÜFTUNG':'FERNSPRECHER','#352e24','#c8bc9e',-a*pi*.5,'enamel',.087);
        if(a>0){
          const Z=z-1.233;
          b(a*1.273,1.592,Z,.109,1.041,.769,0x433e31,8);
          side(a*1.207,1.592,Z,.701,.974,0xc8bc97,5);
          side(a*1.196,1.543,Z,.576,.679,0xcfc3ab,14);
          side(a*1.19,1.839,Z,.577,.261,0x665643,7);
        }
      }
      sign(a*1.22,2.576,-3.61,.39,.39,a<0?'7':'8','#fbf2da','#252525',-a*pi*.5,undefined,.21);
      for(const j of [0,1]){
        const u=(.914-j*.253)*a;
        b(u,2.796,-2.78,.147,.147,20.88,j?0x5c5145:0x9d7060,23);
        for(let z=6.9;z>N;z-=2.35)b(u,2.796,z,.187,.187,.116,0x534539,23);
      }
    }
    for(const z of powerRow){
      bulb(0,z,2.647,z===-6.89?0xf66b45:0xffe6bc,z===-6.89?2.23:4.84);
    }
    // A wall-size field map and a disused telephone switchboard exhibition.
    b(4.858,1.708,-3.95,.113,2.394,3.752,oak,8);
    side(4.799,1.656,-3.95,3.66,1.99,0xb7ad8b,14);
    sign(4.7,2.76,-3.93,2.83,.24,'KÖNIGSBERG   1945','#bcb398','#363631',-pi/2,undefined,.216);
    floorMap();
    function floorMap(){
      const X=3.721,z=-4.31;
      desk(X,z,1.77);
      flat(X,.844,z,1.47,.84,0xc0ad8e,14);
      for(let j=0;j<7;j++){
        const x=X-.41+rand()*.82,Z=z-.33+rand()*.66;
        b(x,.946,Z,.01,.216,.012,black);
        face(x+.045,1.012,Z,.092,.057,j%2?rust:green);
      }
      for(let i=0;i<2;i++)chair(X+i*.61-.41,-5.3,0x47372d,-1);
    }
    wallTrace(-2.87,-8.171,2.31,2.8,0x56372d);
    for(let x of [-2.87,-1.94,-1.01]){
      block(x,N+.51,.89,2.34,.83,green,10);
      const z=N+.947;
      for(let i=0;i<9;i++)for(let j of [-1,0,1]){
        b(x+j*.23,.66+i*.16,z,.115,.084,.085,black);
        if(rand()<.2)b(x+j*.23,.66+i*.16,z+.047,.037,.036,.014,0xffaa4d,-1);
      }
      sign(x,2.133,z,.59,.181,'LINIE','#312419','#b6ab8e');
      b(x,.335,z,.256,.256,.071,iron,10);
      dial(x,.335,z+.033,.177);
      wall(x,z+.14,.54,.28,1.68);
      wiring([[x+.2,1.65,z+.06],[x+.25,1.07,z+.21],[x-.03,.74,z+.26],[x-.21,1.13,z+.06]],.034);
    }
    note(-3.281,-5.374,0x72604a);chair(-3.53,-6.383,0x554331,-1);paper(-3.311,-4.203,.026,6,.74);
    light(1.68,2.33,-12.33,3.18,0xed5437,.23);
    wiring([[.58,1.677,N+.287],[.58,2.72,N+.287],[-1.48,2.72,N+.287],[-1.48,2.075,N+.53]],.055,iron);
  }else if(id==='lab'){
    shell(5.63,-11.72,4.53,0x899493,23,0x728683,0x667474,23,23);
    shot(-1.93,1.93,1.69,S,[.91,1.32,7.28],[-1.03,2.97,7.11]);
    shot(-5.61,5.61,-2.63,1.69,[-.84,2.36,3.94],[1.08,1.46,-4.21]);
    shot(-5.61,-1.24,-10,-2.63,[-.46,2.641,.18],[-4.82,1.67,-6.42]);
    shot(-1.24,5.61,-10,-2.63,[1.34,1.713,-.52],[2.84,2.91,-1.07]);
    board(4.123,-1.65);plumbing();plumbing(-1);
    // A separate airlock feeds into the recording chamber. Pressure piping,
    // engineering paint and worn brass studs define the transition.
    for(let a of [-1,1]){
      partition(3.69*a,4.476,3.89,6.35,0x596668,0x495456,23,23);
      b(1.739*a,1.32,4.441,.061,.092,6.11,0x8e5142);
      flat(1.428*a,.019,-.385,.106,15.92,0xbda361);
      b(1.613*a,1.479,1.34,.097,2.88,.18,0x934135,23);
      b(1.572*a,2.312,1.34,.044,.735,.138,0xfe6445,-1);
      m.glow(1.492*a,2.16,1.34,.823,0xfa4938);
      for(let j=0;j<5;j++)b(1.69*a,2.845,2.16+j*1.046,.137,.61,.094,iron,10);
    }
    opening(0,1.34,3.31,3.09,false,iron,23);
    // Paired emergency luminaires throw red spill along the steel door track.
    for(let s of [-1,1]){
      for(let j=0;j<4;j++){
        const x=s*(1.422-j*.048);
        line([x,2.901,1.508],[x-.192*s,3.026,1.508],.048,j%2?brass:iron,10);
      }
      light(1.411*s,2.166,1.567,3.738,s<0?0xcf422c:0xed5d42,0);
      b(1.672*s,2.066,4.031,.076,.948,.47,0x353c3a,10);
      if(s>0){
        side(1.628,2.132,4.031,.358,.668,0x8c7c62,23);
        for(let i=0;i<4;i++){
          b(1.597,1.884+.153*i,4.061,.066,.074,.122,0x544d42,10);
          b(1.547,1.921+.153*i,4.061,.083,.045,.089,i===2?rust:black,10);
        }
        sign(1.56,2.631,4.035,.688,.18,'СЕТЬ  220 В','#efd799','#5a2c20',-pi/2,'metal');
        wiring([[1.646,1.581,4.012],[1.646,.377,4.012],[1.646,.377,1.459]],.028);
      }
    }
    for(let j=0;j<16;j++)line([-1.61+.184*j,.031,1.04],[-1.32+.184*j,.031,1.64],.074,j%2?0xa48951:0x333333);
    sign(0,3.36,1.54,2.921,.336,'КОНТУР • XIII','#fff3ca','#782e22',0,undefined,.11);
    
    tube(.37,4.38,true,3.59);tube(.37,-2.44,false,3.59);
    const Z=-8.94;
    // Keep the service space behind the tape drives inaccessible.
    wall(0,(Z+N)/2,10.22,Z-N,4.18);
    function deck(x,z,w,reels){
      block(x,z,w,2.64,.86,iron,10);
      const f=z+.432;
      b(x,1.87,f,w-.18,1.24,.058,0x9b9e91,10);
      if(reels){
        for(let a of [-1,1]){
          const X=x+.41*a;
          b(X,1.95,f+.06,.144,.146,.119,iron,10);
          disc(X,1.95,f+.083,.329,0x35403e,10,14);
          disc(X,1.95,f+.092,.173,0x776a57,10,9);
          hoop(X,1.95,f+.11,.364,black,.085,16);
          for(let i=0;i<3;i++){
            const t=2*pi*i/3;
            line([X,1.95,f+.1],[X+.34*Math.cos(t),1.95+.34*Math.sin(t),f+.1],.056,0xb7a381);
          }
          b(X,1.95,f+.163,.118,.118,.06,iron);
          line([X-.221*a,1.729,f+.114],[x-.095*a,1.311,f+.114],.026,0x37291b,10);
        }
        face(x,1.309,f+.122,.396,.105,0x21211e);
        for(let j=-1;j<2;j++)face(x+j*.109,1.317,f+.127,.061,.092,j===0?0x9a5c3c:0xc2b7a4);
      }else{
        b(x,1.89,f+.049,w-.31,.96,.04,black);
        const wave=[];
        for(let j=0;j<39;j++)wave.push([x+(j/38-.5)*(w-.38),1.88+Math.sin(j*.72)*(rand()*.32+.042),f+.081]);
        wiring(wave,.021,0x83fbd8);
        m.glow(x,1.9,f+.12,.68,0x4adbaf);
      }
      for(let i=0;i<4;i++){
        b(x,.43+i*.2,f,w-.24,.154,.068,black,10);
        for(let j=0;j<7;j++){
          const on=rand()<.37;
          b(x+(j-3)*(w-.51)/7,.43+i*.2,f+.046,.067,.057,.032,on?0xff7b45:0x748e87,on?-1:0);
        }
      }
    }
    for(let x of [-3.88,-1.94,0,1.94,3.88])deck(x,Z,1.88,x!==0);
    block(0,Z+1.09,3.41,.84,1.24,0x465958,10);
    b(0,.881,Z+1.08,3.53,.1,1.32,0x848782,10);
    for(let i=-3;i<=3;i++){
      b(i*.44,.955,Z+1.14,.121,.09,.65,black);
      b(i*.44,1.046,Z+.98+rand()*.29,.16,.067,.079,0x9da795);
    }
    b(0,2.799,Z+.11,1.51,.39,.39,black,10);
    sign(0,2.796,Z+.321,1.33,.32,'00 : 13','#ff643d','#240e05');
    // One empty spindle, opposite the take-up reel.
    const F=Z+1.49;
    b(0,1.239,F,1.47,.707,.121,iron,23);
    b(0,1.241,F+.067,1.34,.61,.019,0x87908a,10);
    for(const s of [-1,1]){
      const x=.363*s;
      disc(x,1.285,F+.081,.246,0x2d3536);
      hoop(x,1.285,F+.102,.259,0xc2b598,.021);
      if(s>0)for(let j=0;j<3;j++){
        const a=j*2*pi/3;
        line([x,1.285,F+.116],[x+.222*cos(a),1.285+.222*sin(a),F+.116],.047,0xe6dbbc);
      }
      b(x,1.285,F+.133,.058,.058,.086,brass,10);
    }
    b(-.362,1.285,F+.191,.041,.041,.046,0xe75136,-1);
    m.glow(-.363,1.285,F+.241,.427,0xff4633);
    spot('final',0,Z+1.72,[-.363,1.285,F+.216]);
    light(0,2.32,Z+1.41,5.23,0x6bf2ce,0);
    for(let s of [-1,1]){
      for(let z of [.99,-3.83])deck(s*4.31,z,1.61,z<0);
      b(s*4.41,2.89,Z+.33,.31,.47,.29,0xff492b,-1);
      light(s*4.41,2.84,Z+.66,4.61,0xff3519,.75);
      for(let j=0;j<3;j++)wiring([[s*(3.92+j*.22),2,Z],[s*(3.92+j*.22),H-.65,Z],[s*(3.92+j*.22),H-.65,1],[s*(3.92+j*.22),2.52,1]],.083,j===1?rust:black);
      wiring([[s*4,.059,Z+.49],[s*3.24,.059,-5],[s*4.27,.059,-2],[s*2.36,.059,.86],[s*4.11,.059,1.66]],.065);
    }
    note(-1.78,-3.04,0x6b7778);paper(-1.47,-1.53,.026,8,1);
    tileStripe(1.92,1.43,0x934135);tileStripe(1.92,1.54,0x934135);
    sign(0,3.47,Z-.102,4.1,.622,'K Ö N I G S B E R G    XIII','#f0c4ae','#57241d',0,undefined,.11);
    b(0,3.47,Z-.15,4.19,.84,.06,iron,10);
    for(let s of [-1,1])b(s*1.68,(H+3.8)/2,Z-.15,.05,H-3.8,.05,iron,10);
  }else if(id==='tower'){
    shell(4.18,-8.67,8.9,0xb19478,8,0xb9a892,0x664c39,6,8);
    shot(-4.1,4.1,2.03,S,[-.62,1.23,7.34],[1.459,1.588,7.201]);
    shot(-4.1,4.1,-3.1,2.03,[.36,2,-5.95],[-1.17,3.48,4.03]);
    shot(-4.1,4.1,N,-3.1,[-.65,3.53,.81],[-.53,2.15,-8.2]);
    for(let s of [-1,1])for(let f of [-1,1]){
      const z=f===1?S:N;
      const A=[s*W,0,z-f*1.55],B=[s*(W-1.55),0,z];
      q(A,B,[B[0],H,z],[A[0],H,A[2]],0x947e65,8,1,4.2);
      for(let i=0;i<5;i++){
        const w=i*.31;
        wall(s*(W-w*.5-.13),z-f*(1.55-w-.155),w+.29,.31,H);
      }
      for(let h of [.111,1.35,4.33])line([A[0],h,A[2]],[B[0],h,z],.121,iron);
    }
    // A brass pelorus and the cable from the lamp end at the chart table.
    round(-3.12,0,-1.13,.389,.137,.97,0x6c5135);
    round(-3.12,.97,-1.13,.39,.39,.12,brass);
    round(-3.12,1.09,-1.13,.338,.338,.014,0x303638);
    for(let j=0;j<16;j++)line([-3.12+.226*cos(j*pi/8),1.116,-1.13+.226*sin(j*pi/8)],[-3.12+.31*cos(j*pi/8),1.116,-1.13+.31*sin(j*pi/8)],.019,bone);
    wall(-3.12,-1.13,.75,.75,1.17);
    wiring([[1.81,.043,.81],[.481,.043,-.27],[.18,.043,-2.67],[-1.54,.043,-4.4]],.068);
    for(let i=0;i<18;i++)line([2.11+.589*cos(i*pi/9),1.08,1.29+.589*sin(i*pi/9)],[2.11+.589*cos(i*pi/9),2.07,1.29+.589*sin(i*pi/9)],.032,brass);
    
    board(3.91);door(-1.04,'locked','ФОНАРНЫЙ ЗАЛ');plumbing(-1);
    arch(-1.04,2.211,N+.282,1.05,.752,.199,0x8c6f4a,21,12);
    sconce(-2.482,N+.088,2.198);
    light(-2.309,2.186,N+.923,4.11,0xfab46e,0);
    pane(-1,-1.24,2.32,2.81,2.61);
    for(let s of [-1,1])for(let z of [3.96,-2.44,-6.33])pane(s,z,1.51,2.73,6.62);
    light(3.13,2.73,3.91,6,blue,0);light(-3.13,2.62,-1.24,6,blue,0);
    const X=2.46,Z=-3.96;
    wall(X,Z,3.4,3.4,H);
    // Brass-painted wayfinding and a rescue buoy at the staircase landing.
    for(const s of [-1,1])line([X+s*.742,2.684,Z+1.487],[X+s*.742,4.67,Z+1.487],.024,iron,10);
    b(X,2.487,Z+1.484,2.072,.434,.088,0x4c3a2a,8);
    sign(X,2.487,Z+1.547,1.978,.354,'СМОТРОВАЯ   ↑','#e9d8b7','#244a50',0,'landing');
    hoop(2.02,1.068,Z+1.548,.401,0xcd4822,.14,18);
    for(let i=0;i<4;i++){
      const a=i*pi*.5;
      line([2.02+.399*cos(a-.176),1.068+.399*sin(a-.176),Z+1.565],[2.02+.399*cos(a+.176),1.068+.399*sin(a+.176),Z+1.565],.158,0xe5e0c3,5);
    }
    b(2.02,.739,Z+1.484,.072,1.471,.071,iron,10);
    light(2.386,2.699,Z+2.01,3.654,0xc0e1e9,0);
    round(X,0,Z,.17,.17,H,iron,10);
    for(let i=0;i<42;i++){
      const t=i*.347,y=.193*i+.13;
      const p=(a,r,h)=>[X+Math.cos(a)*r,h,Z+Math.sin(a)*r];
      q(p(t,.12,y),p(t,1.54,y),p(t+.37,1.54,y),p(t+.37,.12,y),0x726759,10);
      line(p(t,.11,y),p(t,1.55,y),.077,iron,10);
      line(p(t,1.52,y),p(t,1.52,y+.93),.044,iron);
      line(p(t,1.52,y+.93),p(t+.347,1.52,y+1.123),.088,0x7f5235);
    }
    // The spiral can also be approached from the far door and the desk.
    spot('gallery',X,Z+1.82);
    spot('gallery',X-1.72,Z-.28);
    spot('gallery',X,Z-1.72);
    round(X,8.14,Z,1.72,1.69,.13,iron,18);
    note(-1.85,-4.67);chair(-1.87,-5.86,0x463c36,-1);
    paper(-1.2,-3.41,.026,5,.79);
    rack(-2.96,1.47,2.08,4);
    wall(2.11,1.29,1.44,1.44,2.66);
    round(2.11,0,1.29,.75,.49,.98,0x575955,12);
    for(let i=0;i<9;i++)round(2.11,1+i*.123,1.29,.56,.45,.118,0xf5c384,16);
    round(2.11,2.12,1.29,.69,.16,.32,0x65554a);
    for(let s of [-1,1])b(2.11+s*.56,1.57,1.29,.063,1.26,.075,brass,10);
    light(1.71,1.69,1.86,4.97,0xffb95d,.58);
    light(.15,4.49,-5.54,7.1,blue,0);
    for(let z of [5.43,-1.14,-7.71])b(0,4.61,z,2*W,.27,.25,0x735745,8);
    for(let s of [-1,1]){
      b(s*(W-.27),4.419,-.45,.24,.188,13.967,0x5d402c,8);
      for(let z of [5.43,-1.14,-7.71]){
        line([s*(W-.29),3.292,z],[s*(W-1.42),4.554,z],.145,0x6a4833,8);
        b(s*(W-.29),3.877,z,.231,1.469,.228,0x654a36,8);
      }
    }
  }else throw new Error('Неизвестный интерьер: '+id);
  // Coordinate, span, plaque and optional facing for each open doorway.
  // Emit the same solid spans for drawing, camera clipping and walking.
  function divider(axis,lo,hi,doors=[],vertical=false){
    const [,,top,lower,ft]=wing;
    const wood=['school','mall','hall','tower','church'].includes(id);
    const span=(a,b)=>{
      if(b-a<.003)return;
      const c=(a+b)/2;
      partition(vertical?axis:c,vertical?c:axis,vertical?.2:b-a,vertical?b-a:.2,
        top,lower,id==='lab'?23:id==='cellar'?7:id==='mall'?11:6,wood&&id!=='school'?8:ft===11?11:6);
    };
    for(const [u,w,name,s=vertical?-1:1] of doors){
      span(lo,u-w*.5);
      const x=vertical?axis:u,z=vertical?u:axis,h=2.47;
      // Keep the mall arcade, the broad school corridor and the vaulted
      // second tunnel continuous. Only enclosed rooms have usable leaves.
      const aisle=vertical&&axis===W+.1&&['mall','school','cellar'].includes(id)||id==='cellar'&&!vertical;
      opening(x,z,w,h,vertical,wood?0x624732:iron,wood?8:10,!aisle,0,1,id==='cellar'?0x694430:undefined);
      if(name)sign(x+(vertical?.165*s:0),h+.294,z+(vertical?0:.165*s),
        Math.min(w+.24,name.length*.175+.38),.309,name,'#f3e5c9',wood?'#583c31':'#2f504e',
        vertical?s*pi/2:s<0?pi:0,finish[id]);
      lo=u+w*.5;
    }
    span(lo,hi);
  }
  function buildWing(){
    const [R,,,,floor]=wing;
    const mid=(W+R)/2,d=S-N;
    flat(mid,0,(S+N)/2,R-W,d,...floorFinish(floor===23?0x838981:floor===21?0x918672:floor===11?0xc0c1ae:0xb99772,floor),(R-W)/3,d/3);
    flat(mid,H,(S+N)/2,R-W,d,0x928d82,6,(R-W)/2,d/2);
    divider(R,N,S,[],true);
    divider(N,W,R);
    divider(S,W,R);
    const vertical=(x,n,s,...doors)=>divider(x,n,s,doors,true);
    const horizontal=(z,l,r,...doors)=>divider(z,l,r,doors);
    const inspect=(x,z,line,y=1.1,glow=.18)=>{
      const item=spot('inspect',x,z,[x,y,z]);item.line=line;
      if(id==='market')item.yaw=pi;
      if(id==='market'&&y===1.54){item.focus=[x,y,-6.43];item.read=true}
      if(id==='school')item.yaw=pi/2;
      light(x,y+.31,z+.1,1.58,0xffcf90,glow);
      return item;
    };
    // Give each bay its own views on the inside of the sill.
    function bay(l,r,n,s,dir=1){
      const x=(l+r)*.5,z=(n+s)*.5,w=r-l;
      const a=dir>0?s-.42:n+.42,f=dir>0?n+.47:s-.47;
      shot(l,r,n,s,[x-.19*w,2.1,a],[x+.28*w,2.4,a],[x+.23*w,2.56,f],[l+.53,2.13,z]);
    }
    function corridor(l,r,z,width){
      shot(l,r,z-width/2,z+width/2,[l+.3,1.82,z+.29],[r-.47,2.23,z-.32]);
      for(let x=l+1.79;x<r;x+=4.2)tube(x,z,true,Math.min(3.41,H-.33));
    }
    function windowBay(z,w){
      for(const a of [-1,1])b(R-.17,.536,z+a*.463,.236,.065,.064,iron,10);
      wall(R-.236,z,.283,w+.24,1.02);
      side(R-.129,2.02,z,w,1.994,0xb6d0de,16);
      reveal(R-.158,z,w,1.99,2.02,1,0x978c79);
      b(R-.244,.989,z,.269,.08,w+.24,bone,8);
      for(let i=0;i<9;i++)b(R-.229,.58,z+(i-4)*.154,.17,.58,.118,0xaaaca1,10);
      for(const y of [.35,.811])b(R-.209,y,z,.052,.054,1.306,iron,10);
      windowLight(R-.124,2.02,z,w,1.99,-1);
      light(R-.81,2.25,z,4.76,0x9edbff,0);
    }
    function lockers(x,z,count,c){
      for(let i=0;i<count;i++){
        const X=x+(i-(count-1)/2)*.556,C=i%3?tint(c,.87):c;
        if(id==='school'&&x===8.47&&i===3){
          wall(X,z,.55,.72,1.95);
          b(X,.976,z-.223,.55,1.95,.084,0x202c2e);
          for(let a of [-1,1])b(X+a*.259,.976,z,.031,1.95,.524,C);
          for(let y of [.04,.88,1.93])b(X,y,z,.514,.052,.509,C);
          spot('cloak',X,z+.39,[X,1.12,z+.211]);
          light(X,1.798,z+.91,2.76,0xffd492,0);
          continue;
        }
        block(X,z,.549,1.95,.524,C);
        pad(X,1.022,z+.269,.51,1.79,.038,tint(C,1.08),.016,306);
        disc(X-.184,1.003,z+.295,.023,brass,0,10);
        face(X-.184,1.003,z+.296,.006,.02,black);
        b(X-.184,1.14,z+.312,.033,.183,.09,iron,10);
        for(let y of [.21,.27,.33,1.67,1.73,1.79]){
          face(X,y,z+.291,.346,.019,black);
          line([X-.178,y+.012,z+.297],[X+.178,y+.012,z+.297],.014,tint(C,1.42));
        }
        face(X,1.468,z+.291,.152,.073,bone);
      }
    }
    // Coplanar mirrors share a single clipped camera, including both sinks.
    function mirror(x,y,z,w,h,l=x-3,r=x+3,s=z+4){
      face(x,y,z,w,h,0xa9bbc0,271);
      const bank=mirrors.find(g=>g.z===z&&g.y===y);
      if(bank){
        const left=Math.min(bank.x-bank.w/2,x-w/2),right=Math.max(bank.x+bank.w/2,x+w/2);
        bank.x=(left+right)/2;bank.w=right-left;
      }else mirrors.push({x,y,z,w,h,l,r,s});
    }
    function washstand(x,z,l,r,s){
      wall(x,z,.88,.622,.89);
      const glaze=0xb6c1bd,chrome=0x72838a;
      // Wall-hung porcelain, rolled lip, concave bowl and recessed strainer.
      turned(x,z,[[.616,.063,.06,.47],[.64,.144,.123,.65],[.698,.261,.195,.84],[.775,.374,.274,.94],[.834,.416,.297,1],[.872,.418,.299,1],[.895,.399,.282,1.06],[.896,.353,.229,1.03,.024],[.88,.327,.205,.91,.034],[.827,.297,.179,.77,.036],[.738,.214,.132,.67,.036],[.699,.137,.085,.66,.03],[.683,.038,.038,.51,.022]],glaze,32);
      turned(x,z+.022,[[.685,.044],[.687,.034],[.678,.019]],chrome,16,306);
      m.cone(x,.671,z+.022,.026,.026,.007,black,12);
      pad(x,.838,z-.223,.689,.107,.157,glaze,.036,320);
      for(const a of [-1,1]){
        const X=x+a*.121;
        m.cone(X,.883,z-.216,.03,.021,.081,chrome);
        pad(X,.957,z-.216,.089,.022,.031,chrome,.009,306);
        m.cone(X,.964,z-.216,.013,.013,.009,a<0?rust:0x355d91);
        line([X,.827,z-.24],[X,.326,z-.24],.021,iron);
        line([X,.334,z-.24],[X,.334,z-.336],.021,iron);
        line([x+.243*a,.533,z-.309],[x+.243*a,.769,z-.014],.026,iron);
      }
      turned(x,z-.218,[[.885,.049],[.91,.042],[.923,.027],[1.028,.024]],chrome,14,306);
      loft(Array.from({length:15},(_,j)=>j*pi/14),10,(a,t)=>{
        const radius=.101+.018*sin(t);
        return [x+.018*cos(t),1.028+radius*sin(a),z-.117-radius*cos(a)];
      },()=>chrome,306);
      m.cone(x,.994,z-.016,.024,.021,.047,iron);
      turned(x,z+.022,[[.277,.037],[.298,.062],[.47,.058],[.49,.036],[.657,.036]],chrome,12,306);
      line([x,.392,z+.023],[x,.392,z-.326],.065,chrome);
      pad(x+.276,.912,z-.162,.094,.038,.066,0xe6b995,.017,320);
      pad(x,1.674,z-.286,.799,.989,.047,iron,.02,306);
      mirror(x,1.674,z-.257,.762,.956,l,r,s);
      pad(x,2.194,z-.247,.709,.057,.127,iron,.018,306);
      b(x,2.178,z-.184,.662,.033,.031,0xc0e5e9,-1);
      light(x,2.109,z+.045,1.31,0x6a8f9b,0);
    }
    function washroom(l,r,n,s){
      bay(l,r,n,s,-1);
      const x=(l+r)/2,small=s-n<3;
      flat(x,.008,(n+s)/2,r-l,s-n,0xc1ccca,262);
      // Glaze the wet side up to the exact inner edges of the architraves.
      const west=l+(l===W?.239:.139),east=r-.139,front=n+.139,back=s-.139;
      for(const u of [west,east]){
        side(u,1.105,(back+front)/2,back-front,2.07,0xc8dedb,264);
        b(u,2.134,(back+front)/2,.035,.063,back-front,0x385956,10);
      }
      face((west+east)/2,1.105,back,east-west,2.07,0xd1e4df,264);
      b((west+east)/2,2.134,back,east-west,.063,.035,0x385956,10);
      const [door,half]=id==='school'?[11.37,.905]:id==='hospital'?[14.29,.865]:[l+2.176,1.031];
      for(const [a,end] of [[west,door-half-.038],[door+half+.038,east]])if(end>a){
        face((a+end)/2,1.105,front,end-a,2.07,0xc3dcd9,264);
        b((a+end)/2,2.134,front,end-a,.063,.032,0x385956,10);
      }
      for(let i=0;i<(small?1:2);i++){
        const split=id==='hall'||id==='police';
        washstand(split?(i?r-.734:l+.617):l+.794+i,n+.457,l,r,s);
        const X=r-.844-i*1.41,Z=s-.753,glaze=0xd1dcd6;
        wall(X,s-.62,.55,.85,.39);
        turned(X,Z,[[.009,.193,.241,.51,.058],[.042,.193,.241,.88,.058],[.069,.154,.206,.93,.055],[.171,.119,.168,.75,.043],[.233,.141,.201,.81,.012],[.306,.206,.259,.94],[.383,.222,.29,1],[.411,.217,.289,1],[.413,.179,.238,.97],[.382,.171,.221,.76],[.298,.139,.174,.67],[.222,.087,.102,.45,.041],[.199,.045,.054,.39,.051]],glaze,28);
        m.cone(X,.201,Z+.045,.081,.081,.01,0x475f61,18);
        turned(X,Z,[[.418,.18,.245,.79],[.421,.225,.291,.93],[.449,.228,.292,1.04],[.461,.215,.282,1.09],[.461,.169,.217,1],[.446,.151,.208,.88],[.42,.156,.211,.72]],0xa8aaa1,28);
        pad(X,.362,s-.381,.336,.182,.314,glaze,.069,320);
        pad(X,.649,s-.289,.485,.465,.246,glaze,.069,320);
        pad(X,.881,s-.289,.5,.05,.262,0xadbab4,.019,320);
        m.cone(X,.906,s-.289,.036,.034,.014,iron,14);
        for(const a of [-1,1]){
          line([X+.114*a,.422,Z+.24],[X+.114*a,.442,Z+.309],.028,iron);
          m.cone(X+.139*a,.032,Z,.014,.013,.031,iron,8);
        }
        const u=X-.69;
        pad(u,1.08,s-1,.042,1.86,1.81,0x51736f,.019,306);
        wall(u,s-1,.057,1.81,2.06);
        for(const j of [s-1.876,s-.242]){
          m.cone(u,.008,j,.026,.022,2.033,iron);
          m.cone(u,.008,j,.047,.047,.051,iron);
          pad(u,.817,j,.081,.126,.041,iron,.014,306);
        }
        line([u,2.019,s-1.89],[u,2.019,s-.136],.038,iron);
        line([u+.01,.797,s-1.112],[u+.117,.797,s-1.112],.023,iron);
        m.at(u+.086,s-1.112,0,base+.797);
        loft([[-.069,.025],[-.069,.079],[.069,.079],[.069,.025]],16,([d,r],a)=>[r*cos(a),r*sin(a),d],()=>bone,309);
        m.at(0,0,0,base);
        face(u+.086,.739,s-1.184,.138,.152,bone);
      }
      tube(x,n+1.41,true,3.01);
      wiring([[l+.24,0,s-.3],[l+.24,2.6,s-.3],[r-.21,2.6,s-.3],[r-.21,0,s-.3]],.066,iron);
    }
    function cabinet(x,z,w,n,caseTint=oak){
      wall(x,z,w,.54,2.17);
      b(x,1.085,z-.241,w,2.17,.056,caseTint,8);
      for(const a of [-1,1])b(x+a*(w*.5-.034),1.085,z,.067,2.17,.54,caseTint,8);
      pad(x,2.136,z,w+.041,.067,.57,tint(caseTint,1.19),.019);
      b(x,.064,z,w-.051,.127,.487,tint(caseTint,.76),8);
      for(let j=0;j<5;j++){
        const y=.32+.408*j;
        face(x,y,z-.209,w-.139,.368,0x292424);
        for(let i=0;i<n;i++){
          const dx=(w-.168)/n,X=x+dx*(i-(n-1)/2);
          if(rand()<.13)continue;
          const h=.19+.159*rand(),c=[0x8e3932,0xa69153,0x6a6d68,0x465f56,0xbe9a72,0x44567b][Math.floor(rand()*6)];
          const depth=.309+.061*cos(i*7.8+j),Z=z-.122+depth;
          b(X,y-.161+h/2,Z-depth*.5,.92*dx,h,depth,c,8);
          flat(X,y-.16+h,Z-depth*.51,dx*.81,depth-.024,0xb7aa92,6);
          face(X,y-.034,Z+.002,.66*dx,.052,0xe0c897);
          face(X,y-.031,Z+.004,.53*dx,.007,iron);
          face(X,y-.098,Z+.003,.86*dx,.008,brass);
          if(id==='police'||id==='hall')disc(X,y-.126,Z+.004,.013,black,0,8);
        }
        b(x,y-.185,z,w,.042,.557,tint(caseTint,1.17),8);
      }
    }
    function workdesk(x,z,c,phone=false){
      desk(x,z,2.36,c);
      chair(x-.26,z-1.08,c,-1);
      paper(x+.21,z,.846,6,.243);
      stationery(x+.94,.844,z-.14);spectacles(x-.302,.845,z+.28);
      if(phone)telephone(x-.79,.847,z+.11,0x90372f);
      else {
        b(x-.728,.892,z,.528,.092,.381,green,5);
        flat(x-.728,.944,z,.182,.098,bone);
      }
    }
    function dressing(l,r,n,s){
      bay(l,r,n,s);
      lockers(l+1.285,s-.478,4,0x728889);
      wall(r-.716,n+.195,.83,.39,2.41);
      b(r-.716,1.53,n+.16,.82,1.752,.308,oak,8);
      mirror(r-.716,1.53,n+.321,.756,1.665,l,r,s);
      for(let i=0;i<5;i++)for(let a of [-1,1])b(r-.716+a*.373,.931+.298*i,n+.358,.067,.067,.055,0xffd697,-1);
      light(r-1,1.75,n+1.02,3.78,0xfac37d,.32);
      bench(l+1.56,s-1.621,2.22,0x845236);
      b(l+1.658,.629,s-1.651,.446,.295,.277,0x56352c,5);
      line([l+1.55,.804,s-1.653],[l+1.747,.804,s-1.653],.047,black);
    }
    if(id==='church'){
      // The south entrance crosses the choir library straight into the nave.
      const exit=door(R-.1,'exit','ВЫХОД',false,southAisle,1.94,true);
      Object.assign(exit,{portal:'south',entry:[R-2.85,southAisle,-pi/2],label:'Выйти · Южный портал'});
      sign(W-.13,2.81,southAisle,.96,.26,'ВЫХОД','#fff4d8','#165744',-pi/2,undefined,.145);
      light(R-1.11,2.72,southAisle,4.35,0xffd697,0);
      flat(R-1.02,.026,southAisle,.948,1.93,0x272727,5);
      for(let j=0;j<10;j++)flat(R-.61-j*.088,.028,southAisle,.026,1.855,0x4a4640,10);
      horizontal(-4.99,W,R,[10.56,2.38,'НОТНАЯ БИБЛИОТЕКА']);
      horizontal(3.84,W,R,[11.79,1.93,'РИЗНИЦА',-1]);
      bay(W,R,-4.99,3.84);
      bay(W,R,N,-4.99);
      bay(W,R,3.84,S,-1);
      const x=10.63;
      for(let z of [1.71,-2.87,-11.83]){
        const X=R-.137;
        wall(X-.09,z,.287,2.65,1.44);
        for(let i of [-1,0,1]){
          const Z=z+.814*i;
          side(X,3.713,Z,.735,4.52,0xc0d9eb,24);
          m.tri([X,5.973,Z-.368],[X,5.973,Z+.368],[X,6.884-.319*abs(i),Z],0xa7cec9);
          for(let a of [-1,1])line([X,1.46,Z+a*.383],[X,5.981,Z+a*.383],.064,iron);
        }
        for(const y of [1.343,5.949])b(X-.09,y,z,.287,.189,2.65,0xaf927a,21);
        light(X-.86,2.947,z,4.884,0x93bedf,0);
        line([X,6.241,z],[x,9.424,z],.342,0xbaa696,7);
        line([W,6.241,z],[x,9.424,z],.342,0xbaa696,7);
        shaft([X-.19,.022,z-1],[X-.19,.022,z+1],[X-4.9,.022,z+.79],[X-4.9,.022,z-1.42],0x293853,0x0d0911);
      }
      flat(x,.007,-.44,2.866,6.541,0x542a2d,5,3,7);
      for(let z of [-3.6,.083,3.458])for(let a of [-1,1]){
        const X=x+a*1.632+(z>3&&a>0?1.12:0);
        wall(X,z,.67,.67,H);
        round(X,0,z,.386,.267,.441,0x8c715c,8);
        round(X,.442,z,.213,.197,5.731,0xb9a894,8);
        round(X,6.17,z,.281,.387,.52,0xb0977c,8);
        line([X,6.641,z],[x,8.631,z],.277,0xcfb394,21);
        b(X,5.93,z,.51,.073,.51,brass);
        cross(X,2.01,z+.224,.584,brass);
      }
      for(let j=0;j<3;j++)cabinet(8.229+j*2.39,N+.434,2.354,11,0x755137);
      desk(x,-10.64,3.125,0x825534);
      paper(x,-10.64,.853,9,.315);
      for(let a of [-1,1])candles(x+1.164*a,-10.66,.85,3);
      light(x,2.376,-10.641,5.636,0xffcf88,0);
      bench(x,-8.961,3.092);
      inspect(x,-10.164,'На партитуре дата первого января. Все партии на тринадцатом такте обрываются.',.986).study=[x,.856,-10.64,.42,.71,-.18];
      for(let a of [-1,1]){
        const X=x+2.165*a;
        block(X,S-.667,2.414,1.212,.886,0x654434,8);
        b(X,1.277,S-.667,2.577,.14,.993,0xa58257,8);
        candles(X,S-.667,1.35,6);
        cross(X,2.519,S-.141,1.373,brass);
        light(X,1.762,S-.772,3.544,0xffbc6d,.311);
      }
      line([x,3.56,-1.47],[x,H,-1.47],.048,iron);
      round(x,3.49,-1.47,.459,.157,.478,0xbb915b);
      light(x,3.449,-1.47,6.34,0xffd996,.517);
    }
    if(id==='cellar'){
      // An excavated side tunnel, a workroom, and a collapsed end beyond
      // the last open arch. The lamp cable follows the route on the wall.
      const x=7.49;
      horizontal(.442,W,R,[x,2.57]);
      horizontal(-4.88,W,R,[x,2.57]);
      bay(W,R,.442,S);
      bay(W,R,-4.88,.442);
      bay(W,R,N,-4.88);
      for(let i=0;i<20;i++){
        const p=(j,z)=>[x+2.84*cos(pi*j/20),2.6+1.772*sin(pi*j/20),z];
        q(p(i,S),p(i+1,S),p(i+1,N),p(i,N),0xa87a5d,7,.21,6.239);
      }
      for(let a of [-1,1]){
        const X=x+a*2.113;
        for(let z of [-2.143,a<0?5.86:4.873]){
          block(X,z,1.179,.75,2.791,0x8b7b6a,21);
          b(X,.814,z,1.261,.139,2.845,0xa58f77,21);
          b(X,.915,z,.091,.077,1.831,0x59483c);
          b(X,.915,z-.461,.758,.077,.089,0x59483c);
        }
        line([x+a*2.426,2.481,S],[x+a*2.426,2.481,N],.077,black);
        for(let z of [2.523,-3.819,-8.28]){
          line([x+a*2.426,2.481,z],[X,2.391,z],.042,black);
          line([X,2.391,z],[X,1.964,z],.037,black);
          wall(X,z,.147,.147,2.03);
          b(X,1.892,z,.147,.283,.147,a>0?0xffc699:0x463930,a>0?-1:10);
          if(a>0)light(X,1.892,z,4.12,warm,.376);
        }
      }
      desk(x,-8.158,2.139,0x614835);
      paper(x,-8.171,.856,7,.314);
      for(let j=0;j<8;j++){
        const X=x+(j-3.5)*.568;
        for(let k=0;k<4;k++)b(X,.231+k*.459,N+.713+rand()*.453,.539,.452,.746,0x997861,7);
        b(X,1.13,N+.23,.088,2.26,.092,iron);
      }
      round(x-.779,.861,-8.155,.171,.171,.223,0xb2a685,12);
      round(x-.779,1.09,-8.155,.086,.07,.084,0x726651);
      wall(x,N+.889,5.253,1.636,1.887);
      inspect(x-.698,-7.658,'Срез кабеля свежий. На изоляции осталась печать лаборатории.',1.077).study=[x-.779,1.083,-8.155,.82,.39];
    }
    if(id==='tower'){
      // Keeper's room and a plotting room back to back with the stair.
      const x=6.76;
      horizontal(.448,W,R,[x,1.938,'РАДИОРУБКА']);
      bay(W,R,.448,S);
      bay(W,R,N,.448);
      windowBay(3.16,2.934);
      windowBay(-4.227,2.773);
      for(let z of [-5.347,.462,6.115]){
        b(x,3.734,z,5.229,.234,.237,0x795133,8);
        for(let a of [-1,1])line([x+a*2.429,2.627,z],[x+a*1.42,3.714,z],.132,0x845d3a,8);
      }
      block(8.524,5.864,1.125,.48,2.863,0x6a4833,8);
      pad(8.524,.547,5.864,1.121,.177,2.711,bone,.061,308);
      blanket(8.524,6.314,1.124,1.81,.654,green,true);
      lockers(4.975,1.084,2,0x54716f);
      bench(5.916,6.958,2.248,0x6c5135);
      block(8.587,1.307,.946,.889,.994,0x654332,8);
      b(8.587,.921,1.307,1.05,.076,1.051,0x9e7957,8);
      round(8.571,.957,1.32,.128,.083,.37,brass);
      round(8.571,1.324,1.32,.037,.14,.189,brass);
      round(8.571,1.327,1.32,.247,.127,.259,green);
      light(8.57,1.331,1.325,4.426,0xffcb84,.44);
      workdesk(x,-5.511,0x61442d,true);
      b(x+.514,1.121,-5.602,.951,.552,.514,0x343b3c,10);
      face(x+.514,1.231,-5.341,.712,.118,0xf6d387,-1);
      for(let j=0;j<7;j++)disc(x+.148+.121*j,.989,-5.328,.043,brass);
      light(x,2.313,-5.012,4.823,warm,0);
      face(x,1.851,N+.151,3.525,2.541,0xdacda5,14);
      for(let a of [-1,1])b(x,1.851+a*1.262,N+.158,3.62,.074,.065,0x61442d,8);
      inspect(x+.493,-4.982,'Батарейный отсек пуст, а шкала светится. Стрелка застряла на одной частоте.',1.191).study=[x+.514,1.183,-5.33,1.06,.08,.105,'tuner'];
    }
    if(id==='school'){
      // The foyer branches before the first classroom. Concert hall and
      // cloakroom have a second internal connection along the stage wall.
      corridor(2.48,R,2.16,3.65);
      horizontal(.331,W,R,[8.48,1.85,'ГАРДЕРОБ'],[14.97,2.72,'АКТОВЫЙ ЗАЛ']);
      horizontal(4,W,R,[11.37,1.81,'ТУАЛЕТ',-1],[16.61,1.89,'ГРИМЁРНАЯ',-1]);
      vertical(14.21,4,S);
      vertical(10.47,N,.331,[-8.026,1.77]);
      dressing(14.21,R,4,S);
      washroom(W,14.21,4,S);
      windowBay(2.16,2.23);
      for(let x of [7.05,17.59]){
        const v=x<9?-1:1;
        b(x,1.759,.473,.77,1.312,.047,oak,8);
        face(x,1.759,.501,.681,1.208,0xdbbc8b,14);
        line([x-.212,1.611,.51],[x+.194,1.91,.51],.064,v<0?rust:green);
      }
      for(let a of [-1,1])flat(12.98,.016,2.16+a*1.139,R-W,.076,0x744132,8,7,1);
      // A low ticket counter tucked into the old window bay.
      bay(2.48,W,4,S,-1);
      block(4.02,4.584,2.87,.98,.673,0x895938,8);
      b(4.02,1.017,4.584,2.972,.081,.743,0xaa764e,8);
      // A severed lead, left at the porter's station.
      spot('lineTest',3.423,4.09,[3.55,1.135,4.48],pi);
      wiring([[3.47,1.089,4.46],[3.16,1.084,4.327],[3.12,1.077,4.39],[2.99,1.078,4.38]],.017);
      for(const a of [-1,1])line([2.99,1.078,4.38],[2.93,1.09,4.38+a*.026],.008,0xd39860);
      chair(4.362,5.74,0x825132,-1);
      paper(4.663,4.57,1.065,5,.134);
      sign(4.018,.734,4.228,1.487,.296,'ВАХТА','#f1e0b6','#37291f',pi);
      light(4.58,2.19,5.06,3.3,0xffba70,0);
      // Garment rails and numbered hooks along the left wall.
      bay(W,10.47,N,.331);
      lockers(8.47,N+.431,6,0x5a7974);
      tube(8.387,-4.26);
      for(let i=0;i<2;i++){
        const z=-2.61-i*5.16;
        wall(6.96,z,.55,3.76,1.98);
        line([7.015,1.954,z-1.866],[7.015,1.954,z+1.866],.037,brass);
        for(const a of [-1,1]){
          const v=z+1.806*a;
          m.cone(7.015,.031,v,.032,.024,1.948,iron);
          pad(7.015,.049,v,.486,.072,.126,iron,.033,306);
          m.cone(7.015,1.943,v,.044,.031,.083,brass);
        }
        for(let j=0;j<5;j++){
          const Z=z+(j-2)*.713,style=(j+i*3)%4;
          const c=[0x804638,0x365471,0x435246,0xa4743d,0x473b45][(j+2*i)%5];
          const yaw=1.36+.19*sin(3.82*j+i);
          m.at(7.015,Z,yaw);
          for(let k=0;k<8;k++){
            const p=t=>[0,1.937+.049*sin(t*.58),.049*cos(t*.58)];
            line(p(k),p(k+1),.008,brass);
          }
          line([0,1.89,0],[0,1.814,0],.011,brass);
          for(const a of [-1,1])line([0,1.815,0],[.198*a,1.678,0],.019,oak);
          coat(7.015,Z,1.846,yaw,c,style,true);
        }
      }
      light(7.83,2.37,-2.61,3.41,0xffd69d,0);
      inspect(7.37,-2.61,'На всех пальто один и тот же номерок. Даже царапина в одном месте.',1.51,0).study=[7.015,1.47,-2.61,1.31,.11,pi/2];
      // Full-height velvet pleats, gold hem and a lit proscenium.
      bay(10.47,R,N,.331);
      const X=15.161;
      wall(X,N+.23,9.1,.28,4.24);
      flat(X,.016,-4.21,1.714,8.64,0x832f32,5,2,7);
      for(let a of [-1,1])flat(X+.792*a,.018,-4.21,.039,8.64,brass);
      for(let j=0;j<42;j++){
        const x=X+(j-20.5)*.216,z=N+.243+.053*sin(j*2.7);
        b(x,2.128,z,.222,4.224,.14,j%2?0x7d222f:0x9c3938,5);
        face(x,.163,z+.073,.221,.067,brass,5);
      }
      for(let a of [-1,1]){
        const x=X+3.68*a;
        block(x,-9.821,.978,3.88,.401,0x632431,5);
        for(let i=-2;i<=2;i++)b(x+i*.17,1.922,-9.587-.039*(i%2),.171,3.84,.086,i%2?0x863736:0x743135,5);
        for(let i=0;i<4;i++){
          const z=-1.482-1.514*i;
          bench(X+a*2.493,z,2.59,0x763230);
          for(let j=-1;j<=1;j++){
            const u=X+a*2.493+.831*j;
            b(u,.528,z,.793,.087,.468,0xa74c38,5);
            b(u,.812,z+.299,.786,.423,.059,0x903335,5);
          }
        }
        for(let z of [-2.4,-5.7])tube(X+a*2.51,z,z< -3,3.91);
        for(let j=1;j<=3;j++){
          const x=X+a*j*1.239;
          line([x,3.841,-8.69],[x,3.441,-8.81],.108,black);
          round(x,3.186,-8.81,.171,.09,.282,0x343032);
          m.glow(x,3.174,-8.81,.284,j===1?0xffdda1:0x9b6946);
        }
      }
      b(X,3.93,-9.74,8.02,.52,.392,0x882836,5);
      b(X,3.69,-9.54,8.04,.057,.086,brass);
      line([X-4.39,3.88,-8.69],[X+4.39,3.88,-8.69],.094,iron);
      for(const a of [-1,1]){
        const u=X+3.68*a;
        line([u,3.88,-8.69],[u,H,-8.69],.057,iron);
        line([u,3.88,-8.69],[u,3.32,-9.821],.052,iron);
      }
      for(let z of [-1.637,-4.561,-7.494])windowBay(z,1.944);
      // The test sheet is mounted on the conductor's stand at eye height.
      const z=-9.523;
      wall(X,z,.824,.701,1.589);
      round(X,.014,z,.285,.175,.057,black);
      b(X,.67,z,.052,1.345,.052,iron);
      b(X,1.389,z,.752,.723,.049,black,8);
      face(X,1.39,z+.026,.532,.661,0xf9e6c1,5);
      for(let [i,t] of ['ПРОБА 13','① + ③','② + ⑤','① + ③'].entries())
        sign(X,1.599-i*.131,z+.035,.431,.091,t,i?'#392c27':'#922721','#f6e5c1',0,'paper');
      b(X,1.799,z,.024,.193,.026,black);
      b(X,1.883,z+.066,.024,.021,.149,black);
      b(X,1.883,z+.141,.381,.043,.082,iron);
      b(X,1.858,z+.141,.35,.013,.067,0xffdda1,-1);
      light(X,2.735,z+.564,4.913,0xffca88,0);
      spot('score',X,z+.356,[X,1.39,z+.04]);
      sign(8.97,2.93,3.86,2.799,.345,'КЛАСС ФОРТЕПИАНО  →','#eee2b8','#3d5745',pi,'landing');
    }
    if(id==='market'){
      // Under the green lamps of the deli the aisle splits. One end leads
      // past the ovens and the other through a cold store to the loading bay.
      bay(W,R,N,-4.78);
      horizontal(-4.78,W,R,[9.06,2.1,'ПЕКАРНЯ',-1],[15.51,2.15,'ХОЛОД',-1]);
      vertical(12.37,-4.78,1.32);
      horizontal(1.32,W,R,[10.82,1.98,'ПРИЁМКА',-1],[13.93,1.94]);
      bay(W,12.37,-4.78,1.32,-1);
      bay(12.37,R,-4.78,1.32,-1);
      bay(W,12.37,1.32,S,-1);
      bay(12.37,R,1.32,S,-1);
      for(const x of [9.18,13.19,16.18]){
        tube(x,-8.02,x!==13.19,3.126);
        block(x,N+.49,2.26,2.54,.824,0x646e60);
        wall(x,N+.95,2.26,x===13.19?.67:.24,1.97);
        for(let i=0;i<4;i++){
          const y=.53+i*.514;
          face(x,y,N+.921,2.15,.465,0x262724);
          // The reserved tin sits in front of the cartons under the deli sign.
          const reserved=x===13.19&&i===2;
          if(reserved){
            b(x,y-.237,N+1.068,2.25,.04,.418,0xa9aaa4);
            sign(x,y-.25,N+1.284,.57,.113,'КИЛЬКА  13,00','#362a26','#ffe4a3',0,'paper');
            b(x,y+.244,N+.977,1.2,.039,.212,iron,10);
            b(x,y+.22,N+1.024,1.16,.024,.083,0xffedc4,-1);
            light(x,y+.14,N+1.36,1.34,0xbc9967,0);
          }else b(x,y-.237,N+.963,2.25,.04,.203,0xa9aaa4);
          for(let j=0;j<7;j++){
            const X=x+(j-3)*.286,h=.193+.164*rand();
            if(rand()<.21||reserved&&j===3)continue;
            const kind=x<10?3:2;
            grocery(X,y-.216,N+.978,kind,(i*3+Math.floor(j/3))%11,.94+h*.38);
          }
        }
      }
      for(const x of [11.314,14.206]){
        block(x,-6.499,2.866,.856,1.212,0x5c806b,11);
        b(x,.863,-6.5,2.881,.05,1.219,0xb1b5b0,10);
        for(let a of [-1,1]){
          b(x+1.384*a,1.175,-6.8,.047,.661,.052,iron);
          b(x+1.384*a,1.475,-6.549,.047,.059,.61,iron);
        }
        b(x,1.489,-6.8,2.82,.094,.084,0xd4eec5,-1);
        for(let i=-1;i<=1;i++){
          const X=x+.886*i;
          b(X,.91,-6.48,.779,.081,.873,0x586365,10);
          const fish=x>13;
          b(X,.956,-6.48,.716,.017,.813,fish?0xc8d7dc:0x623728,fish?11:10);
          for(let j=0;j<4;j++){
            const Z=-6.48+(j-1.5)*.198;
            if(fish){
              // Tapered silver flanks on ice, dark backs and forked tails.
              const u=X+.264,point=([k,r],a)=>[X+k,.997+.032*r*cos(a),Z+.069*r*sin(a)];
              loft([[-.318,.03],[-.256,.71],[-.127,1],[.039,.924],[.174,.496],[.233,.27]],8,point,
                (_,a)=>sin(a)<-.45?0x3e5863:0xa8bec4,320);
              for(const s of [-1,1])m.tri([u-.042,.998,Z],[u+.068,.969,Z+s*.072],[u+.029,.97,Z],0x52636d);
              m.cone(X-.248,1.016,Z-.029,.013,.013,.006,black,7);
            }else for(let k=-1;k<=1;k++){
              const U=X+.226*k,shade=[0xb76232,0xc17b34,0x965138][i+1];
              turned(U,Z,[[.964,.074,.051,.63],[.993,.101,.072,1],[1.046,.081,.061,.94],[1.064,.018,.012,.81]],shade,8);
              for(const s of [-1,1])line([U-.039+s*.032,1.057,Z-.034],[U+.019+s*.032,1.058,Z+.029],.009,0x5e341f);
            }
          }
          face(X,.763,-7.112,.352,.131,bone,5);
        }
      }
      for(const s of [-1,1]){
        const u=12.82+2.42*s;
        b(u,2.952,N+.147,4.84,.778,.263,s<0?0x557638:0x28646a);
        b(u,2.598,N+.287,4.84,.072,.036,0xe5b94c);
        sign(u,2.969,N+.331,3.98,.518,s<0?'ГОТОВАЯ ЕДА':'СВЕЖАЯ РЫБА','#f8e9be',s<0?'#476453':'#335e64',0,'shop');
        light(u,1.355,-6.611,2.286,s<0?0xffdaa4:0xcaeeff,0);
      }
      // A torn scroll still emerges from a powered electronic scale.
      b(12.312,.957,-6.512,.621,.27,.54,0xc6c5aa,10);
      b(12.312,1.211,-6.37,.054,.542,.056,iron);
      b(12.312,1.512,-6.37,.69,.204,.095,black);
      sign(12.312,1.51,-6.425,.637,.159,'−0,013','#d9ffad','#1d342e',pi,'glass');
      b(12.312,.904,-6.904,.176,.01,.37,bone);
      b(12.312,.728,-7.118,.174,.344,.014,bone);
      inspect(12.312,-7.133,'Минус тринадцать граммов. Весы показывают это даже с пустой чашей.',1.54);
      for(let j=0;j<3;j++){
        const X=7.132,Z=-3.737+j*1.572;
        block(X,Z,.903,2.36,1.529,0x777e81);
        for(let i=0;i<3;i++){
          const y=.616+i*.591;
          side(X+.457,y,Z,1.273,.426,0x262421);
          side(X+.461,y,Z,1.224,.226,i===1&&j===0?0xc47138:0x474142,i===1&&j===0?-1:10);
          b(X+.501,y+.219,Z,.078,.063,1.17,black);
        }
      }
      tube(9.18,-1.424,true,3.127);
      block(9.477,-.81,2.56,.91,1.061,0x949c91);
      b(9.477,.931,-.81,2.67,.074,1.13,0xc4bc9e,8);
      // Three sheet pans on the cooling table. The loaves share the
      // crust and scoring of the racks beyond the stockroom door.
      for(let j=-1;j<=1;j++){
        const x=9.477+j*.824;
        b(x,.978,-.81,.787,.018,.928,iron,10);
        for(let s of [-1,1])b(x+.387*s,.997,-.81,.016,.046,.928,iron,10);
        for(let i=0;i<4;i++){
          if(i===2&&j===0)continue;
          if(j===0)loaf(x,.987,-1.13+.216*i,0,i);
          else if(j>0)for(let k=-1;k<=1;k++)loaf(x+.242*k,.987,-1.128+.214*i,2,3*i+k);
          else for(let k of [-1,1])if(i<3)loaf(x+.17*k,.987,-1.11+.301*i,1,5*i+k);
        }
      }
      b(10.826,2.411,-4.681,1.26,.444,.054,0x614733,8);
      sign(10.826,2.411,-4.652,1.231,.417,'ХЛЕБ','#fff9d8','#385a37',0,'paper');
      light(8.17,1.18,-3.736,2.28,0xffab5b,0);
      // PVC strip curtain has been pushed open only in the middle.
      for(let i=-7;i<=7;i++){
        const x=15.51+i*.13,h=abs(i)<5?.42+.071*cos(i):2.299;
        b(x,2.4-h*.5,-4.803,.127,h,.027,i%2?0x627f86:0x7b9196,17);
        if(h>1)wall(x,-4.803,.127,.027,2.4);
      }
      for(let z of [-3.61,-1.86,-.11]){
        block(16.925,z,.928,2.61,1.711,0x8e9fa8,10);
        for(let j=0;j<5;j++)side(16.454,.42+j*.471,z,1.564,.398,j%2?0x5c6872:0x66696d,10);
        b(16.435,1.379,z+.58,.052,.552,.047,bone);
      }
      // Air cooler and drain line on the exposed wall by the loading door.
      b(12.761,2.741,-1.932,.549,.764,2.32,0xc0c9cd,10);
      for(const s of [-1,1]){
        const v=-1.932+s*.556;
        side(13.04,2.74,v,.893,.666,black);
        for(let i=0;i<9;i++)b(13.064,2.465+.069*i,v,.043,.036,.925,iron,10);
      }
      wiring([[12.81,2.585,-.907],[12.81,2.412,-.367],[12.528,2.301,-.367],[12.528,.04,-.367]],.051,iron);
      light(14.51,2.65,-1.566,4.35,0x7fb8f7,0);
      tube(14.803,-1.57,false,2.977);
      for(let x of [8.17,11.38,14.51,16.141])for(let j=0;j<2+(x>14);j++){
        const z=5.56+(x<11?-.7:.3),y=.37+.728*j;
        b(x,y,z,1.35,.72,1.15,0x856347,8);
        for(let a of [-1,1])b(x+a*.35,y,z,.074,.731,1.167,0x4a4b41);
        face(x,y,z-.589,.391,.254,bone,14);
        wall(x,z,1.35,1.15,y+.369);
      }
      for(let x of [8.24,15.021]){
        light(x,2.846,4.574,4.874,0xf5c186,0);
        tube(x,3.496,false,3.272);
        for(let i=0;i<19;i++)b(x,.156+i*.161,S-.146,3.154,.153,.083,i%2?0x777d7a:0x757675,10);
      }
      inspect(8.17,4.246,'На ящике штемпель Кёнигсберга. Адрес получателя вырезан ножом.',1.026).study=[8.17,1.098,4.27,1.09,.19,pi];
    }
    if(id==='mall'){
      // Two real shops on the atrium. The back door of the bookshop opens
      // into a reading room. A workshop connects both shops in a loop.
      horizontal(-.756,W,R,[18.06,2.193]);
      horizontal(-6.326,W,R,[10.65,2.14,'ЧИТАЛЬНЫЙ ЗАЛ'],[17.37,2.11]);
      vertical(15.29,-6.326,S,[-2.81,1.94],[4.02,2.08,'МАСТЕРСКАЯ']);
      bay(W,15.29,-6.326,-.756);
      bay(W,15.29,-.756,S,-1);
      bay(15.29,R,-6.326,-.756);
      bay(15.29,R,-.756,S,-1);
      bay(W,R,N,-6.326);
      for(let x of [9.24,12.39,15.54,18.69])cabinet(x,N+.417,3.07,15,0x674430);
      for(let x of [11.23,17.92]){
        tube(x,-10.387,true,3.29);
        desk(x,-9.396,3.62,0x866143);
        paper(x,-9.396,.855,8,.296);
        for(let a of [-1,1]){
          chair(x+.91*a,-8.388,0x633333);
          b(x+.93*a,.855,-9.396,.092,.057,.137,brass);
          b(x+.93*a,1.094,-9.396,.022,.508,.023,brass);
          b(x+.93*a,1.343,-9.396,.38,.023,.023,brass);
          round(x+.93*a,1.235,-9.396,.241,.15,.166,0x28624d);
          light(x+.93*a,1.221,-9.296,1.95,warm,.263);
        }
      }
      windowBay(-9.098,3.58);
      for(let z of [-5.91,-3.86,-1.75])cabinet(13.13,z,3.101,17);
      tube(9.947,-3.52,true,3.271);
      tube(13.531,-4.77,false,3.271);
      cabinet(19.674,-5.921,2.68,13,0x754533);
      workdesk(18.86,-3.224,0x93633d,true);
      tube(18.308,-3.193,true,3.419);
      inspect(18.881,-2.681,'Заказы на одну книгу. Названия нет, только инвентарный номер XIII.',.891).study=[18.86,.877,-3.22,.55,.91];
      // A column of readers' lenses in backlit cases and a Snellen board.
      for(let x of [9.524,12.93]){
        block(x,.041,2.776,2.423,.763,0x54352e,8);
        face(x,1.448,.43,2.539,1.76,0xb7b8a4,10);
        for(let j=0;j<4;j++){
          const y=.825+j*.39;
          b(x,y-.139,.477,2.419,.046,.169,brass);
          for(let i=-2;i<=2;i++){
            const X=x+.443*i;
            b(X,y,.444,.217,.024,.042,iron,10);
            for(let a of [-1,1])disc(X+.068*a,y,.461,.061,j%2?0x64493f:0x394147,0,8);
            face(X,y,.474,.068,.017,black);
          }
        }
        b(x,2.371,.46,2.461,.056,.069,0xffe6c6,-1);
        light(x,1.921,.811,3.641,warm,0);
      }
      tube(12.126,4.57,true,3.4);
      bench(10.462,6.98,3.825,0x7b4636);
      desk(12.23,3.712);
      paper(12.663,3.71,.851,5,.217);
      washstand(16.246,-.34);
      tube(18.941,3.76,true,3.21);
      windowBay(4.888,2.802);
      const chartX=20.12;
      wall(chartX,-.55,1.13,.14,2.54);
      b(chartX,1.753,-.573,1.119,1.563,.112,bone);
      for(const [j,t] of ['Ш Б','М Н К','Ы М Б Ш','Б К Ы Ш Н','И Н Ш М К'].entries())
        sign(chartX,2.248-.307*j,-.509,.788,.279-j*.038,t,'#292929','#e3dfd1',0,'paper');
      chair(18.538,4.32,0x683836);
      inspect(chartX,-.316,'Нижнюю строчку заклеили магнитной лентой.',1.142).study=[chartX,1.55,-.499,1.87,.05];
      b(chartX,1.017,-.498,.883,.122,.016,0x322621,5);
    }
    if(id==='hospital'){
      // A staff corridor with glass medicine cabinets, treatment suite,
      // changing rooms and a second ward under the fractured strip light.
      corridor(1.97,R,3.713,2.573);
      horizontal(2.415,W,R,[9.276,2.034,'ПЕРЕВЯЗОЧНАЯ'],[14.14,2.1,'ПАЛАТА 12']);
      vertical(11.714,N,2.415,[-7.662,1.97]);
      horizontal(-4.121,W,11.714,[9.99,1.821,'СТЕРИЛИЗАЦИЯ']);
      horizontal(5.031,W,R,[9.15,1.956,'РАЗДЕВАЛКА',-1],[14.29,1.73,'ТУАЛЕТ',-1]);
      vertical(11.714,5.031,S);
      bay(W,11.714,-4.121,2.415);
      bay(W,11.714,N,-4.121);
      bay(11.714,R,N,2.415);
      bay(W,11.714,5.031,S,-1);
      lockers(10.594,7.263,3,0x7d978b);
      bench(8.42,7.045,1.951,green);
      tube(9.368,6.411,true,3.285);
      washroom(11.714,R,5.031,S);
      block(3.91,.488,2.813,1.64,.742,0x9ca99e);
      for(let x of [3.27,4.55])face(x,1.139,.865,1.113,.864,0x89a6b0,16);
      paper(5.444,3.693,.024,5,.563);
      for(let j=0;j<3;j++){
        const z=-.681-j*4.227;
        windowBay(z,2.316);
        block(14.936,z,2.206,.584,1.032,iron);
        pad(14.936,.693,z,2.228,.224,1.046,bone,.095,308);
        pad(15.565,.862,z,.539,.186,.774,0xf2f1e7,.062,308);
        blanket(14.652,z,1.665,1.24,.863,0x427575);
        b(16.122,1.114,z,.151,.078,1.262,0x7d8383);
        for(let a of [-1,1])b(16.117,.826,z+.507*a,.051,.568,.063,iron);
        block(16.036,z+1.298,.564,.858,.581,0xa0aaa3);
        vial(15.91,.86,z+1.19,0x70401e);
        vial(16.066,.86,z+1.154,green,iron);
        turned(16.084,z+1.38,[[.86,.065],[.985,.071],[.992,.069],[.992,.063],[.905,.06]],bone,12);
      }
      tube(13.461,-4.716,true,3.25);
      for(let j=0;j<2;j++){
        const x=8.072+j*2.311;
        block(x,N+.542,2.031,2.31,.831,0x748584);
        for(let i=0;i<5;i++){
          face(x,.518+i*.378,N+.962,1.811,.326,0x456668,16);
          b(x+.811,.518+i*.378,N+1.004,.126,.041,.046,iron);
        }
      }
      tube(9.33,-8.591);
      desk(8.426,-7.653,2.21,0x79968c);
      for(let i=0;i<8;i++){
        const x=7.712+i*.193;
        vial(x,.853,-7.543,i%3?0x819694:0x80563a,i%2?iron:bone);
      }
      inspect(8.41,-7.142,'На ампулах написано «Тишина». Срок хранения истёк в апреле сорок пятого.',1.051).study=[8.41,.97,-7.543,.97,.18,.27];
      washstand(7.514,-3.678);
      block(10.71,-1.078,1.095,.804,2.523,0x636e6f);
      pad(10.71,.884,-1.078,1.115,.182,2.592,0x73998f,.078,308);
      const pivot=[10.781,2.741,-1.08];
      line([8.625,H,-1.08],[8.625,2.82,-1.08],.077,iron);
      line([8.625,2.82,-1.08],pivot,.071,iron);
      round(10.781,2.421,-1.08,.458,.128,.336,0x566868);
      round(10.781,2.394,-1.08,.4,.401,.036,0xeaf0de);
      light(10.781,2.34,-1.08,4.42,0xcff8df,.675);
    }
    if(id==='police'||id==='hall'){
      const police=id==='police',M=police?10.37:12.03;
      const front=police?-5.501:-5.767;
      bay(W,R,N,front);
      horizontal(front,W,R,[M-1.947,2.07,police?'ДОПРОСНАЯ':'ПРИЁМНАЯ',-1],[M+2.7,1.916,'АРХИВ',-1]);
      vertical(M,front,S,[-1.668,1.839]);
      horizontal(2.01,W,R,[M-1.992,1.925,'СЕКРЕТАРЬ',-1],[M+2.176,2.062,'ТУАЛЕТ',-1]);
      bay(W,M,front,2.01,-1);
      bay(M,R,front,2.01,-1);
      bay(W,M,2.01,S,-1);
      washroom(M,R,2.01,S);
      for(let i=0;i<3;i++){
        const x=W+1.675+i*(R-W)/3;
        cabinet(x,N+.462,(R-W)/3-.112,13,police?0x62747d:0x683f24);
      }
      tube(M,-8.34,true,3.392);
      tube(M-2.27,-1.618,true,3.347);
      windowBay(-8.27,2.99);
      windowBay(.05,2.911);
      windowBay(4.012,2.429);
      const X=M-2.354;
      if(police){
        desk(X,-1.761,2.199,0x52646b);
        for(let s of [-1,1])chair(X,-1.761+s*1.153,0x47535d,s);
        b(X,.941,-1.766,.489,.194,.341,black,10);
        for(let a of [-1,1]){
          disc(X+.113*a,.96,-1.59,.074,0xa6a6a2);
          disc(X+.113*a,.96,-1.583,.024,black);
        }
        m.glow(X+.169,1.04,-1.57,.108,0xff361b);
        inspect(X,-1.531,'Кассета с допросом. В графе «Фамилия» стоит частота передатчика.',1.01).study=[X,.963,-1.59,.78,.197,-.18];
        side(W+.131,1.67,-3.138,2.586,1.592,0x535f64,17);
      }else{
        workdesk(X,-1.762,0x704125,true);
        bench((W+M-3.23)/2,1.477,M-W-3.621,0x883428);
        clock(M-.55,2.338,2.129,.29);
        flag(W+.621,.712);
        inspect(X,-1.144,'Распоряжение об эвакуации подписано завтра. Печать ещё влажная.',.901,0).study=[X,.88,-1.76,.49,1.06];
        // Brass library lamp beside the papers. Only the underside emits.
        const u=X+.862,v=-1.876;
        turned(u,v,[[.843,.137],[.864,.138],[.884,.091],[.896,.044],[.969,.021],[1.226,.016],[1.246,.039]],brass,16,306);
        for(const a of [-1,1]){
          line([u,1.203,v],[u+a*.191,1.279,v],.012,brass);
          line([u+a*.191,1.279,v],[u+a*.191,1.279,v+.105],.013,brass);
        }
        loft([[-.182,.035],[-.176,.076],[-.143,.106],[.143,.106],[.176,.076],[.182,.035]],18,([d,r],a)=>[u+d,1.272+r*cos(a),v+.119+r*sin(a)],()=>0x23604a,320);
        pad(u,1.184,v+.119,.302,.038,.143,0xffe6aa,.018,320);
        b(u,1.161,v+.119,.259,.019,.108,0xffd697,-1);
        light(u,1.117,v+.128,1.19,0xffc284,.123);
        b(M,3.424,-9.41,7.716,.072,.062,brass);
        for(let x of [M-2.782,M,M+2.782]){
          line([x,3.424,-9.41],[x,H,-9.41],.037,brass);
          round(x,3.046,-9.41,.349,.144,.387,0x977447);
          light(x,2.992,-9.41,5.12,warm,.446);
        }
      }
      for(let j=0;j<3;j++)cabinet(R-1.355,front+1.487+2.071*j,2.127,11,police?0x72787d:0x785034);
      tube(M+1.09,-2.116,true,3.29);
      paper(M+1.625,-1.776,.019,12,.73);
      workdesk(X,4.738,police?0x5b686e:0x835630,true);
      tube(X,4.739,true,3.294);
      for(let j=0;j<3;j++){
        const x=W+.644+j*.676;
        block(x,S-.51,.631,1.92,.641,police?0x637277:0x856348);
        for(let i=0;i<4;i++){
          const y=.275+.448*i;
          face(x,y,S-.837,.56,.395,0x5d6160,10);
          face(x,y+.059,S-.842,.231,.086,0xd4c4a4,5);
          b(x,y-.054,S-.888,.193,.037,.089,iron);
        }
      }
    }
    if(id==='lab'||id==='bunker'){
      const lab=id==='lab',M=(W+R)/2;
      const split=lab?-3.26:.619;
      horizontal(split,W,R,[M-2.024,2.091,lab?'КАМЕРА 13':'FUNKRAUM'],[M+2.185,1.932]);
      vertical(M,N,split,[N+3.478,1.929]);
      bay(W,M,N,split);
      bay(M,R,N,split);
      bay(W,R,split,S);
      horizontal(lab?1.217:4.683,W,R,[M+.986,2.11,lab?'ЗАПИСЬ':'KABEL',-1]);
      bay(W,R,lab?1.217:4.683,S,-1);
      const X=(W+M)/2, Y=(R+M)/2;
      // Wall of patch bays with two leads still plugged in.
      for(let x of [M+.972,Y,Y+1.31]){
        block(x,N+.628,1.198,2.62,.952,0x374242,23);
        const z=N+1.116;
        for(let j=0;j<6;j++){
          const y=.36+j*.398;
          face(x,y,z,1.047,.339,0x677076,10);
          for(let k=0;k<6;k++){
            const u=x-.421+k*.169;
            face(u,y+.041,z+.007,.084,.093,black);
            face(u,y-.074,z+.009,.069,.024,(k+j)%5?bone:0xe65727);
          }
        }
        wall(x,z+.11,.57,.23,1.93);
        wiring([[x-.24,1.594,z],[x-.222,.806,z+.147],[x,.633,z+.21],[x+.224,.795,z+.154],[x+.276,1.912,z]],.029,rust);
      }
      tube(Y,N+3.828,true,H-.31);
      tube(X,N+4.822,false,H-.33);
      light(X,2.38,N+3.514,4.704,lab?0xff7350:0xfbc078,.48);
      inspect(Y,N+1.28,lab?'Фишки «ПРИЁМ» и «ПЕРЕДАЧА» закорочены куском провода. Выходит, станция слушает саму себя.':'На розетках номера зданий. Собор, маяк, школа… Сюда сходятся линии со всего города.',1.629).study=[Y,1.44,N+1.12,1.64,.18];
      if(lab){
        // Wedges of dark acoustic foam; a lone mic in a circle of paint.
        wall(W+2.402,N+.22,4.61,.44,3.8);
        for(let i=0;i<12;i++)for(let j=0;j<9;j++){
          const x=W+.29+i*.384,y=.395+j*.401,z=N+.116;
          const p=[x,y,z+.322];
          const v=[[x-.185,y-.193,z],[x+.185,y-.193,z],[x+.185,y+.193,z],[x-.185,y+.193,z]];
          for(let a=0;a<4;a++)m.tri(v[a],v[(a+1)%4],p,[0x263336,0x394244,0x475253,0x303935][a],5);
        }
        const z=N+3.839;
        for(let j=0;j<25;j++){
          const p=i=>[X+.927*cos(i*2*pi/25),.025,z+.927*sin(i*2*pi/25)];
          line(p(j),p(j+1),.027,0xece4bc);
        }
        round(X,.014,z,.211,.125,.061,black);
        b(X,.819,z,.034,1.611,.034,iron);
        line([X,1.598,z],[X+.241,1.743,z+.065],.076,iron);
        round(X+.235,1.726,z+.061,.063,.071,.168,black);
        wall(X,z,.417,.381,1.827);
        inspect(X,z+.211,'Микрофон направлен в пустой угол. Вся пена вокруг обгорела.',1.748).study=[X+.18,1.743,z+.065,.85,.13,-.62];
        for(let j=0;j<2;j++)lockers(W+1.786+j*6.582,1.68,5,0x637371);
        desk(Y,4.53,2.421,0x495458);
        for(let a of [-1,1]){
          const x=Y+a*.43;
          round(x,.839,4.469,.352,.351,.11,black);
          round(x,.959,4.469,.25,.25,.057,0xabab96);
          round(x,1.02,4.469,.077,.077,.041,iron);
        }
        tube(Y,4.576,true,3.328);
        tube(X,5.16,true,3.321);
      }else{
        workdesk(X,N+2.219,0x705543,true);
        for(let z of [N+5.059,N+8.177,N+10.918]){
          block(W+.659,z,.878,.59,2.31,0x484739);
          pad(W+.659,.654,z,.863,.17,2.28,0x887853,.052,308);
          blanket(W+.649,z+.269,.907,1.553,.742,0x5a5a36,true);
        }
        bulb(X,-2.182,2.653,0xffde9d,4.278);
        desk(Y,-3.19,2.112,0x725742);
        for(let i=0;i<3;i++)telephone(Y+(i-1)*.612,.849,-3.19,i===1?rust:black);
        bulb(Y,-3.642,2.66,0xffdf9f,4.715);
        lockers(W+2.058,5.132,6,0x677060);
        light(M,2.541,6.37,4.841,0xffdd98,.389);
      }
      for(let i=0;i<4;i++){
        const z=split+.451+i*.238;
        line([W,H-.21,z],[R,H-.21,z],.095,i===2?rust:iron,23);
      }
      tube(M,split+1.915,true,H-.48);
    }
  }
  // The reading room and workshops retain their original ceiling.
  if(id==='mall')H=7.99;
  if(wing)buildWing();

  // The automatic camera composes still shots from these room bounds.
  const ceiling=Math.min(id==='lab'?3.19:id==='hall'?3.5:id==='mall'?3.74:3.58,H-.72);
  // The keyway, fuse holder and empty spindle each get an over-shoulder cut.
  if(id==='church'){
    for(const a of [-1,0,1])cameraZone(a*4.44-2.22,a*4.44+2.22,N,S);
  }
  if(id==='cellar')cameraZone(-1.08,1.08,-7.44,S,[0,2.1,7.21],[0,2.1,3.45],[0,2.1,-.66]);
  // The door-end view keeps the route into the building ahead of Ilya.
  if(!residential)cameraZone(-1.6,1.6,1.1,S,[-1.16,2.36,7.36],[1.16,2.36,7.36]);
  const closeups=({
    school:{piano:[[-3.56,1.94,-7.84],[-5.48,2.12,-7.81]],score:[[13.84,1.88,-7.04],[16.77,2.02,-7.38]]},
    church:{down:[[6.12,1.68,-9.59],[3.82,1.77,-9.77]],note:[[-.06,2.08,-5.22]]},
    bunker:{down:[[.09,1.58,-9.31]],note:[[-4.5,1.84,-1.29],[-1.76,1.84,-1.45]]},
    lab:{final:[[-2.64,1.89,-3.04]], note:[[.69,2.15,.016]]},
    cellar:{note:[[3.97,2.53,-3.77],[1.92,2.64,-3.79]]},
    hall:{note:[[.04,2.39,-4.63],[5.87,1.75,-4.69]]},
    mall:{note:[[1.02,1.67,.63],[5.83,1.79,1.02]]}
  })[id]||{};
  const featured=spots.filter(p=>closeups[p.kind]).map(p=>({
    l:p.x-1.42,r:p.x+1.42,n:p.z-.32,s:p.z+2.24,views:closeups[p.kind]
  }));
  if(id==='cellar')featured.push(
    {l:-.984,r:4.5,n:N,s:-7.435,views:[[-1.077,1.657,-6.302],[-.723,1.931,-5.411],[-.82,1.81,-7.984]]},
    {l:1.58,r:3.83,n:-2.36,s:.6,views:[[3.51,2.57,.45],[1.89,2.64,.42]]}
  );
  if(id==='hospital')featured.push({l:-.734,r:1.743,n:N,s:-8.88,views:[[-2.034,1.721,-7.028],[1.293,1.586,-6.786]]});
  let zone=null,current=null,aisleSide=0;
  function camera(x,z,yaw,dt=.016,y=0){
    const {occluders,overhead}=lensSpace(y);
    function contains(s,pad=0){return x>=s.l-pad&&x<=s.r+pad&&z>=s.n-pad&&z<=s.s+pad}
    function tripod(c){
      c.tripod=true;
      return c;
    }
    // Hold the model, chest and exit aisle in the same frame while the
    // player turns. The high corner leaves the catwalk clear of the rafters.
    if(id==='loft'&&z>1.41&&z<5.53&&abs(x)<4.12){
      const c=[-1.48,3.33,7.13];
      if(abs(x)<1.76&&z<3.42)c.frame=[0,1.02,2.1];
      if(clear(c,1.66))return tripod(c);
    }
    // From the corner above the basins, a turn between the stalls
    // and the door does not need to squeeze past the partitions.
    if(id==='school'&&x>6.55&&x<12.36&&z>4.22){
      const c=[7.13,2.67,7.18];
      if(clear(c,1.64))return tripod(c);
    }
    // Along the crypt the three arches share a sightline. Run the lens
    // on that axis, independent of turns in the passage.
    if(id==='cellar'&&abs(x)<1.07&&z<4.96&&z>-7.44)
      return [0,2.13,Math.min(7.21,z+4.38)];
    // The nave opens into the narthex. Ease sideways near the entrance.
    if(id==='church'&&z> -6.21&&Math.abs(x)<3.08){
      const u=Math.max(0,Math.min(1,(z-3.21)/3.43)),ease=u*u*(3-2*u);
      if(!u)aisleSide=0;
      else if(!aisleSide)aisleSide=x>1?-1:1;
      const side=Math.max(-4.33,Math.min(4.33,x+3.62*aisleSide));
      const lens=[mix(-.38,side,ease),3.15-.87*ease,Math.min(7.21,z+4.747)-1.143*ease];
      if(clear(lens,1.96))return lens;
    }
    const preferred=featured.find(s=>contains(s));
    if(preferred&&zone!==preferred||!zone||!contains(zone,.23)){
      zone=preferred||shots.find(s=>contains(s))||null;
      current=null;
    }
    function clear(c,limit=2.24){
      const dx=c[0]-x,dz=c[2]-z,dy=c[1]-1.12;
      if(dx*dx+dz*dz<limit*limit||c[0]<-W+.21||c[0]>(multi?stairEast:wing?.[0]||W)-.21||c[2]<N+.27||c[2]>S-.24)return false;
      if(residential&&!stairView(x,z,y,c)||doors.blocked(x,z,y,dx,dz))return false;
      for(const set of [occluders,overhead]){
        for(const [l,r,n,s,h] of set){
          const ax=(l-.115-x)/(dx||.0001),bx=(r+.115-x)/(dx||.0001);
          const az=(n-.115-z)/(dz||.0001),bz=(s+.115-z)/(dz||.0001);
          const lo=Math.max(0,Math.min(ax,bx),Math.min(az,bz)),hi=Math.min(1,Math.max(ax,bx),Math.max(az,bz));
          if(lo>hi)continue;
          if(set===overhead?1.12+hi*dy>h-.11:1.12+lo*dy<h+.207)return false;
        }
      }
      return true;
    }
    const pan=c=>{
      const dx=c[0]-x,dz=c[2]-z,t=Math.min(.966,6.51/(hypot(dx,dz)||1));
      return [x+t*dx,c[1],z+t*dz];
    };
    if(Number.isFinite(yaw)){
      if(zone&&featured.includes(zone)){
        for(const view of zone.views)if(clear(view))return tripod(view.slice());
      }
      const c=[x-3.73*sin(yaw+.105),Math.min(ceiling,2.46),z+3.73*cos(yaw+.105)];
      c.aim=[x+.91*sin(yaw),1.19,z-.91*cos(yaw)];
      return c;
    }
    // Static survey views without a player heading.
    if(current&&clear(pan(current)))return pan(current);
    if(zone)for(const c of zone.views)if(clear(pan(c))){current=c;return pan(c)}
    // When the actor gets behind a prop, prefer a high lateral cut from the
    // same side of the action. Narrow passages can require a closer angle.
    const from=current?Math.atan2(current[0]-x,current[2]-z):0;
    for(let d of [4.23,3.04,2.4,1.77,1.27]){
      for(let i=0;i<16;i++){
        const a=from+(i%2===0?i:-i-1)*pi/16;
        const c=[x+d*sin(a),d>3.1?ceiling:Math.min(ceiling,2.37),z+d*cos(a)];
        if(clear(c,d*.92)){current=c;return c}
      }
    }
    return [x,ceiling,z+(z>0?-.18:.18)];
  }
  // Match the runners and entrance grilles placed above. The hall and
  // police station both change material across the central passage.
  function tread(x,z,y=0){
    if(residential&&(x>W||y<0))return "stone";
    if(residential&&y>1)return z>2?"tile":"wood";
    if(id==='plaza')return gallery.onStairs(x,z)?'steel':y===2*gallery.deck&&z>3?'rug':'tile';
    if(visits[id]){
      if(residential)return z>2?'tile':abs(x)<.84&&z>-7.65?'rug':'wood';
      return ['keysdesk','skipper','seam','etude','stacks','loft'].includes(id)?'wood':['gilding','beacon'].includes(id)?'stone':'tile';
    }
    if(!['cellar','lab','bunker'].includes(id)&&abs(z-S+.881)<.49&&
       abs(x)<(id==='mall'||id==='market'?1.29:.965))return 'mat'
    if(id==='school'&&x>W&&x<14.21&&z>4)return 'tile';
    if(id==='market'&&x>W&&z>1)return 'stone';
    if(gallery&&gallery.onStairs(x,z))return 'steel';
    if(gallery&&x>W)return 'wood';
    if(id==='church'&&abs(x-wing[0]+1.02)<.49&&abs(z-southAisle)<.965)return 'mat'
    if(id==='church')return abs(x)<1.19&&abs(z+3.6)<10.75?'rug':'stone'
    if(id==='hall')return abs(x)<1.435&&abs(z-1.73)<5.69?'rug':z> -2.2?'stone':'wood'
    if(id==='police')return z> -5.04?'linoleum':'wood'
    if(id==='bunker'||id==='cellar')return 'stone'
    if(id==='lab')return 'steel'
    if(id==='school'||id==='tower')return 'wood'
    return 'tile'
  }
  // A cabinet can be inspected from either side. A wall between two
  // rooms must not let an interaction reach into the neighbouring room.
  function visible(P,s){
    if(gallery&&abs((P.y||0)-(s.y||0))>.32)return false;
    if(residential&&abs((P.y||0)-s.y)>.32)return false;
    const dx=s.x-P.x,dz=s.z-P.z;
    if(doors.blocked(P.x,P.z,s.y,dx,dz,s))return false;
    for(const [l,r,n,b,h] of lensSpace(s.y||0).occluders){
      if(h<2.1)continue;
      const X=(l-P.x)/(dx||1e-8),U=(r-P.x)/(dx||1e-8);
      const Z=(n-P.z)/(dz||1e-8),V=(b-P.z)/(dz||1e-8);
      if(Math.max(0,Math.min(X,U),Math.min(Z,V))<Math.min(.94,Math.max(X,U),Math.max(Z,V)))return false;
    }
    return true;
  }
  let latest=[],lx=-99,lz=-99,ly=0;
  function lightsAt(P){
    if(lights.length<=8)return lights;
    if(abs(lx-P.x)+abs(lz-P.z)+abs(ly-(P.y||0))<.24)return latest;
    lx=P.x;lz=P.z;ly=P.y||0;
    const dist=a=>((a[0]-lx)**2+(a[2]-lz)**2+1+(residential||gallery?3*(a[1]-ly-1.82)**2:0))/(a[3]*a[3]);
    return latest=lights.slice().sort((a,b)=>dist(a)-dist(b)).slice(0,8);
  }
  const acoustics=id==='plaza'?'mall':visits[id]?(residential?'study':id==='berth'||id==='trains'?'hall':id==='beacon'?'tower':id==='gilding'?'cellar':'school'):id;
  return {walls,domesticViews,screens,mirrors,powerRow,passages,sight:roomSight(m.v),frames:frames.concat(featured,shots),acoustics,doors:doors.leaves.length?doors:null,lostKeys,...(multi?{surface,onStairs,stairView,storey,lowest}:gallery||{}),sources:lights,lights:lightsAt({x:0,z:5}),lightsAt,spots,camera,lensSpace,tread,visible};
}


// Behind the -13 display. A separate shot, cached only after someone calls
// the lift. The existing room, position and collision world remain intact.
function parkingDeck(m){
  const zinc=0x9b9f9e,metal=0x333735,red=0x8e261d,ink=0x161719,plaster=0xa79c89
  m.flat(0,-.013,-4,19,23,0x64666a,21,3.8)
  m.flat(0,3.132,-5,19,19,0x777576,6)
  m.box(0,1.51,-12.1,19,3.4,.51,0x878677,6,3)
  m.box(0,1.124,-11.82,19,1.152,.02,red,6,2.4)
  m.label(0,1.45,-11.782,3.72,.584,'ПАРКОВКА   −13','#f6ddbb','#7e2a21',0,'office')
  for(const s of [-1,1]){
    m.box(s*8.9,1.54,-6,.43,3.3,14,0x57534c,6)
    for(const z of [-2.21,-6.76,-10.65]){
      m.box(s*3.21,1.517,z,.652,3.187,.671,plaster,6)
      m.box(s*3.21,1.374,z,.665,.84,.686,red,10)
      m.label(s*3.21,1.46,z+.349,.518,.297,'13','#f6dfc9','#94362a',0,'enamel')
      for(let j=0;j<4;j++)m.box(s*3.21,.185+j*.201,z+.349,.62,.139,.031,j%2?metal:0xc38d36)
      m.shadow(3.21*s,.014,z,2.93,2.26)
      m.box(0,2.96,z,18,.283,.541,zinc,6)
    }
    for(const x of [1.874,2.01,4.811,5.02])m.flat(s*x,.003,-5.7,.065,5.331,0xcac49f,3)
    m.flat(s*1.351,.004,-3.039,1.176,.062,0xd4cfa8)
    for(let i=0;i<5;i++){
      const x=s*(2.326+i*.258),y=2.588+(i%2)*.084
      m.beam([x,y,.119],[x,y,-11.8],i===3?.187:.106,i%3?metal:red)
    }
    for(const z of [-1.6,-4.2,-8.6]){
      m.box(s*2.813,2.398,z,1.417,.058,.081,metal)
      m.box(s*2.321,2.724,z,.049,.714,.043,metal)
    }
  }
  for(const z of [-2.86,-7.42]){
    m.box(0,2.765,z,2.301,.144,.352,metal)
    for(const k of [-.079,.079])m.box(0,2.655,z+k,2.074,.039,.045,z<-6?0xa9d1c9:0xf9eac9,-1)
  }
  // Returns, button strip, stainless jamb, lit slot and two floor guides.
  m.flat(0,.01,1.524,5,3.08,0x494744,5)
  for(const s of [-1,1]){
    m.box(s*2.564,1.437,.202,2.93,2.914,.419,0x5d584e,6)
    m.box(s*1.207,1.325,.157,.211,2.671,.554,zinc,10)
    m.box(s*1.364,1.31,.418,.061,2.694,.055,metal,10)
    m.box(s*1.535,1.33,.429,.027,2.62,.038,0xac9268)
    m.box(s*1.12,1.23,.444,.034,2.47,.028,ink)
    m.box(0,.032,.144+s*.051,2.27,.048,.045,metal,10)
  }
  m.box(0,2.742,.23,4,.526,.427,zinc,10)
  m.box(0,2.466,.379,2.2,.045,.112,ink)
  m.label(0,2.698,.466,.411,.212,'−13','#ff5937','#210c08',0,'glass')
  m.box(1.574,1.304,.48,.201,.524,.071,metal,10)
  m.box(1.574,1.39,.527,.082,.08,.019,0xfe562a,-1)
  m.glow(1.574,1.39,.571,.29,0xfa4629)
  m.shadow(.31,.023,-5.72,3.53,7.37)
  sedan(m.at(.37,-5.976,-.036,.025),false,0,0x533334)
}
function liftShot(m,t,lights){
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
  const gap=ease((t-1.026)/1.44)*(1-ease((t-6.57)/.791))
  const strike=1-ease(abs(t-7.35)*5),flare=1-ease(abs(t-3.041)*5.5)
  for(const s of [-1,1]){
    const x=s*(.552+1.128*gap)
    m.at(x,0)
    m.box(0,1.25,.134,1.102,2.474,.126,0x939e9d,10,1.52)
    for(let i=0;i<5;i++)m.box((i-2)*.218,1.253,.203,.213,2.427,.012,i%2?0x8d9594:0x9da2a0,10,1.67)
    m.box(-s*.537,1.251,.218,.019,2.45,.025,0x202320)
  }
  const blink=(t>3.432&&t<3.672||t>5.04&&t<5.277)
  lights.push([.45,2.346,1.664,2.71,0xffddb3])
  if(!blink){
    lights.push([.37,2.526,-3.15,5.92,0xbadad3],[.58,2.414,-7.94,5.12,0x96aacc])
  }
  if(gap>.01){
    const glow=ease((t-2.85)*6)*(.58+flare*.42)
    m.at(.37,-5.976,-.036,.025)
    for(const s of [-1,1]){
      m.box(s*.683,.789,2.28,.315,.138,.074,glow>.01?0xfb3b16:0x641d17,glow>.01?-1:10)
      if(glow>.01)m.glow(s*.683,.787,2.39,.74*glow,0xff3411)
    }
    if(glow>.01)lights.push([.38,.672,-3.223,3.356*glow,0xf63513])
    // First, the familiar back and scarf. The figure walks towards the
    // opening while the viewer backs away. It never follows into the atrium.
    const u=clamp((t-4.126)/2.77),pivot=ease((t-3.12)/1.32),angle=PI*pivot
    const x=-1.047+.893*u*u,z=-4.89+4.04*u
    m.at(x,z,angle,.035)
    m.shadow(0,.011,0,1.037,1.298)
    drawActor(m,(u*6+pivot*4)*PI,1.61*ease(u*8)+.53*sin(angle),t,-.7*sin(angle),0,-1,null)
  }
  const pan=ease(t/5.24),shy=ease((t-5.973)/1.604)
  const camera=[.164-.451*pan+.295*shy,1.56-.226*pan+.311*shy+.022*strike*sin(71*t),2.59-1.561*pan+1.173*shy]
  const at=[-.609*pan+.49*shy,1.291+.216*pan+.029*strike+1.027*(1-ease(t/2.483)),-3.361]
  return {camera,at,fov:1.817+.548*pan-.492*shy}
}
