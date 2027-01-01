// Closed doors stay solid on both sides. A crossing under black moves the
// driver across the sill without changing the address or the return stack.
function roomDoors(residential,id){
  const steel=['bunker','lab','service','police','market'].includes(id)
  const glazed=['school','hospital','lecture','stacks','etude'].includes(id)
  const office=['hall','bureau','berth','trains'].includes(id)
  const enamel={school:0x719081,hospital:0xc2cec2,lecture:0x77533b,stacks:0x3e6453,etude:0x925c45,
    police:0x475861,market:0x668178,service:0x556063,bunker:0x514f41,lab:0x395055,
    hall:0x603d2a,bureau:0x713b29,trains:0x41536a,berth:0x35585a}[id]
  const address=[...id].reduce((n,c)=>n+c.charCodeAt(0),0)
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
    const pattern=(address+(d.number||Math.round(Math.abs(s.x)*3)))%4
    const brass=steel?0x9ca5a6:0xc3985b,iron=0x392925
    const wood=enamel??(outer?[0x50342e,0x354953,0x5b4633,0x39544b][pattern]:d.wood)
    box(c,(d.height+.02)/2,0,w,d.height-.02,.084,wood,steel?10:8)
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
      }else if(steel){
        box(c,.21,side*.048,w-.08,.32,.022,0x495052,10)
        for(let j=0;j<5;j++)box(c,.55+j*.06,side*.062,w*.52,.032,.046,0x28353a,10)
        for(const x of [.065,w-.065])for(const y of [.12,.32,2.18])
          box(x,y,side*.064,.029,.029,.025,brass,10)
      }else if(glazed||office){
        const pane=glazed?w-.28:w*.42
        box(c,1.66,side*.052,pane+.075,.86,.036,0x483a32,8)
        box(c,1.66,side*.073,pane,.79,.023,glazed?0x9cafa9:0x997651,glazed?16:8)
        if(glazed)for(const y of [1.52,1.79])box(c,y,side*.093,pane,.039,.028,wood,8)
        else box(c,1.49,side*.096,pane*.64,.049,.026,brass,10)
        box(c,.16,side*.05,w-.083,.219,.026,office?0x9c7744:0x7d8881,10)
      }else if(residential&&pattern===1){
        for(let j=0;j<5;j++){
          box(c,.298+j*.427,side*.049,w-.231,.368,.019,tint(wood,.63),8)
          box(c,.298+j*.427,side*.061,w-.29,.318,.017,tint(wood,1.16),8)
        }
      }else if(residential&&pattern===2){
        for(let j=1;j<=4;j++)box(w*j/5,1.16,side*.05,.032,2.07,.024,tint(wood,.7),8)
        box(c,.124,side*.054,w-.063,.139,.028,0x5e4940,10)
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
  const doors=roomDoors(residential,id),lostKeys=[];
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
  function lensSpace(y,x,z){
    if(gallery?.space)return gallery.space(y,x,z);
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
    if(id==='plaza'&&style!=='flap')style='plaza';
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
    const gate=spot('down',x,z+.46,[x+.141,1.019,f+.166]);
    // The arch sign identifies the same gate if Ilya covers its keyhole.
    gate.display=[x,2.466,f+.101];
    gate.openLeaf=(mesh,amount)=>leaf(mesh,-1,1.48*amount);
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
    if(sideExit){m.at(X,Z,kind==='exit'?pi/2:-pi/2);x=z=0}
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
      return spot(kind,X-.46,Z,[X-v*pos[2],pos[1],Z+v*pos[0]],-pi/2);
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
    // Worn parquet in the reading rooms, cool terrazzo at the counters,
    // small ceramic tiles in food preparation and clinical areas.
    if(t===22||t===8||t===11||t===257){
      const floor={
        stacks:[0xe3b990,261],bureau:[0xbab9ad,262],hall:[0xf8ddbb,262],school:[0xb88862,261],
        police:[0x9badaa,262],lecture:[0xc39a70,261],hospital:[0xb0cac6,268],market:[0xc6bca3,268],
        etude:[0xf5c686,261],berth:[0x98b0bc,262],trains:[0xcebaaa,268],keysdesk:[0xab7459,261],
        skipper:[0xbfa088,8],sweet:[0xf3cfb6,268],seam:[0xb98a6e,261],pantry:[0xcebd9b,268]
      }[id]
      if(floor)return floor
    }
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
    if(closed==='sealed'){
      // Static service doors have no crossing, landing or interaction.
      const panel=(u,y,v,w,k,d,col)=>b(x+(across?v:u),y,z+(across?u:v),across?d:w,k,across?w:d,col,tex);
      wall(x,z,across?.17:width,across?width:.17,h);
      const finish=wood??c;
      panel(0,(h-.116)/2,0,width-.11,h-.116,.15,finish);
      for(const a of [-1,1]){
        for(const y of [.53,1.66])panel(0,y,a*.078,width-.29,.85,.025,tint(finish,.87));
        panel(0,1.11,a*.105,.395,.098,.053,iron);
        panel(0,1.026,a*.144,.139,.17,.074,brass);
        panel(0,1.025,a*.183,.028,.068,.011,black);
      }
    }else if(closed){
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
      // Cast pedestal with five spokes and rubber glides.
      turned(x,z,[[.048,.081],[.087,.076],[.12,.044],[.352,.044],[.414,.134]],iron,10,306);
      for(let j=0;j<5;j++){
        const dx=sin(j*2*pi/5),dz=cos(j*2*pi/5);
        line([x,.079,z],[x+.224*dx,.045,z+.224*dz],.054,iron,10);
        b(x+.224*dx,.019,z+.224*dz,.065,.038,.065,black,10);
      }
      pad(x,.449,z,.535,.127,.508,leather,.058,308);
      pad(x,.735,z+s*.222,.513,.548,.123,leather,.058,308);
      for(const a of [-1,1]){
        const u=x+.25*a;
        line([u,.396,z+.141*s],[u,.664,z+.19*s],.026,iron);
        line([u,.415,z-.177*s],[u,.66,z-.151*s],.026,iron);
        b(u,.668,z,.065,.047,.399,id==='hall'?0x58402f:iron,id==='hall'?8:10);
        b(u,.692,z,.068,.018,.403,id==='hall'?oak:black,id==='hall'?8:10);
        for(let i=0;i<3;i++)disc(x+a*.113,.593+i*.149,z+s*.158,.012,black,0,8);
      }
      return;
    }
    for(let i of [-1,1]){
      const u=x+i*.194
      for(const j of [-1,1]){
        const X=u+.023*i,Z=z+.21*j;
        line([u,.41,z+j*.19],[X,.016,Z],.032,iron,10);
        b(X,.017,Z,.047,.034,.047,black,10);
      }
      if(pupil)line([u,.14,z-.199],[u,.14,z+.199],.026,iron,10);
      line([u,.403,z+.176*s],[u,.89,z+.25*s],.032,iron,10)
    }
    pad(x,.461,z,.496,pupil?.058:.104,.49,c,.046,pupil?307:308)
    if(pupil)line([x-.206,.14,z+.201*s],[x+.206,.14,z+.201*s],.026,iron,10);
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
      const frame=soft?iron:clr;
      b(X,.277,z,.109,.53,.374,frame,soft?10:8)
      b(X,.058,z,.157,.117,.603,tint(frame,.82),soft?10:8)
      if(soft){
        b(X,.702,z+.22*s,.061,.477,.093,iron,10);
        b(X,.632,z,.11,.056,.503,iron,10);
        b(X,.672,z,.119,.024,.512,black,10);
      }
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
      if(church){
        b(x,.45,z,w,.092,.539,clr,8);
        b(x,.781,z+s*.24,w,.563,.092,clr,8);
      }else{
        // Separate seat boards and a slatted back on two uprights.
        const stain=tint(clr,.76);
        for(let i=0;i<3;i++){
          b(x,.45,z+(i-1)*.178,w,.092,.17,tint(clr,.94+.06*i),8);
          b(x,.664+i*.162,z+s*.24,w,.145,.076,tint(clr,1.04-.04*i),8);
        }
        for(const a of [-1,1]){
          const X=x+a*(w*.5-.089);
          b(X,.746,z+s*.194,.084,.631,.053,stain,8);
          for(let i=0;i<3;i++)flat(X,.497,z+(i-1)*.178,.026,.026,iron,10);
        }
        b(x,.193,z,w-.19,.092,.077,stain,8);
      }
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
          b(X,h-.157,z+a*.448,w/2-.229,.124,.037,tint(wood,1.16),8);
          face(X,h-.157,z+a*.468,w/2-.266,.086,tint(wood,.82),8);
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
      for(const s of [-1,1]){
        const X=x+s*(w/2-.138);
        b(X,.264,z,.042,.049,.731,iron,10);
        flat(X,h+.003,z+.332,.027,.027,iron,10);
      }
      return
    }
    b(x,h/2,z+.33,w-.11,h-.1,.1,wood,8)
    for(const i of [-1,1]){
      const X=x+i*(w/2-.219)
      b(X,h/2,z,.36,h-.082,.82,wood,8)
      b(X,.024,z,.322,.048,.741,tint(wood,.63),8)
      for(let j=0;j<3;j++){
        const Y=h*(.2+.276*j)
        b(X,Y,z+.422,.341,h*.245,.062,tint(wood,1.03-.04*j),8)
        face(X,Y,z+.455,.299,h*.245-.045,tint(wood,.87),8);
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
      stacks:[0x466555,'books','study','books','study','books'],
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
    // Entrance finishes, mailbox banks and landing furniture by address.
    // The numbered compartments always follow the same reading order.
    const entrance=home&&{
      postbox:[0xd9caad,0x53756b,0xb7bbb1,262,5,0x4f706b,0],
      flatsea:[0xbacdc9,0x405d75,0x829fb2,268,4,0x39536d,1],
      shiphome:[0xe7dcbf,0x905738,0xc79962,261,6,0x705038,2],
      plants:[0xbec49e,0x50663c,0xa8b579,268,5,0x6a764a,3],
      redroom:[0xd2c1b4,0x813c38,0xc69b90,262,4,0x753b36,4],
      train:[0xccb597,0x554331,0xc39359,261,6,0x784c35,1],
      hive:[0xf5df9e,0x9b692b,0xe3bc78,268,4,0xad7441,3],
      bulbs:[0xccd6a5,0x74835f,0xb2c28e,262,5,0x456750,0],
      chess:[0xe6ded0,0x423e3d,0xc5c2bb,268,6,0x373b42,2],
      stage:[0xe4c094,0x8e3542,0xa44944,261,5,0x9b3b40,4],
      weave:[0xd0b7bc,0x785369,0xb58d92,262,4,0x65415d,2],
      clocks:[0xb5c9b8,0x405e56,0x76a798,268,6,0x426760,1],
      scope:[0xc3cfdd,0x465b77,0x9aadc6,262,4,0x607790,4],
      cases:[0xd9c38b,0x6f5842,0xbda16d,261,5,0x544c38,1],
      paint:[0xf0d2b2,0x46595b,0xe8a970,268,6,0x347271,3],
      fish:[0xadd0d0,0x35646b,0x6fa5ae,268,5,0x32727c,2],
      boats:[0xb9c9de,0x507491,0x93afc0,262,4,0x536d8f,0],
      shells:[0xf0d8c0,0xa97252,0xc4835c,261,6,0xab653f,3],
      pots:[0xece1c4,0xb76834,0xd4ac7d,268,4,0x975139,4],
      preserves:[0xdbca87,0x5d633e,0xb2a568,262,5,0x7d803b,0]
    }[single||id];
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
      if(home){
        const shape=(home[0]+Math.round(w*10))%5;
        const edge=tint(tone,.69),field=tint(tone,1.23);
        const band=(u,v,W,D,c,h=.021)=>flat(x+u,h,z+v,W,D,c,5);
        if(shape===0){
          // Oval braided rug. The concentric rows share their edge vertices.
          const ring=(j,i)=>[x+w*.5*j*cos(i*pi/24),.018,z+d*.5*j*sin(i*pi/24)];
          for(let i=0;i<48;i++){
            const widths=[0,.18,.51,.63,.79,.87,.93,1];
            for(let j=1;j<widths.length;j++){
              const a=widths[j-1],b=widths[j],ink=[cream,tone,edge,field,cream,edge,tone][j-1];
              if(j===1)m.tri(ring(0,i),ring(b,i+1),ring(b,i),ink);
              else q(ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i),ink,5);
            }
          }
        }else{
          band(0,0,w,d,edge,.018);
          band(0,0,w-.08,d-.08,cream,.019);
          band(0,0,w-.14,d-.14,field,.02);
          if(shape===1||shape===3){
            const count=Math.floor(w/.2);
            for(let i=0;i<count;i++){
              const u=(i-(count-1)/2)*(w-.2)/count;
              band(u,0,.063,d-.18,i%3?edge:cream);
            }
            if(shape===3)for(const a of [-1,1])band(0,a*(d/2-.17),w-.18,.095,edge,.022);
          }else{
            const count=Math.max(1,Math.floor(w/.78)),size=Math.min((w-.2)/count,d-.2)*.61;
            for(let i=0;i<count;i++){
              const u=(i-(count-1)/2)*(w-.17)/count;
              for(let j=0;j<3;j++)
                flat(x+u,.021+j*.001,z,size*(1-j*.28),size*(1-j*.28),[edge,cream,shape===2?rust:tone][j],5,1,1,pi/4);
            }
          }
        }
        // Keep the furnishing sequence independent of rug shape.
        for(let i=0;i<84;i++)rand();
        return;
      }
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
      for(const [u,w=1.61,name,dir=1,sealed=false] of openings){
        span(l,u-w*.5);l=u+w*.5;
        const x=vertical?axis:u,z=vertical?u:axis;
        const number=home&&name?Number(name.slice(4)):0;
        const wood=number?[walnut,0x744631,0x664234,0x40514d][number%4]:home?tint(tone,1.14):walnut;
        opening(x,z,w,2.4,vertical,old?brass:walnut,8,sealed?'sealed':home?w<2:w<2.6,number,dir,wood);
        if(name)sign(x,2.72,z+.147,Math.min(w+.08,Math.max(.4,name.length*.15)),.24,name,'#ffe7c0','#3d5152');
        if(number&&spots.at(-1).leaf?.key){
          const X=x-dir*(w/2+.24);
          b(X,1.451,z+.142,.12,.19,.075,iron);
          disc(X,1.46,z+.188,.039,bone);
          const start=m.v.length;
          face(X,1.204,z+.156,.254,.222,cream,14);
          face(X,1.31,z+.161,.079,.053,0xb1996e);
          looseSheet(start,spots.at(-1).leaf,[X,base+1.204,z+.168]);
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
      m.vessel(x,y,z,.215*size,.315*size,0xc5825e,0xae6848,0x302119);
      for(let i=0;i<18;i++){
        const a=i*2.39,h=.54+rand()*.57,r=.1+rand()*.33,u=r*cos(a),v=r*sin(a);
        const mid=p(u*.82,h,v*.82),tip=p(u*1.3,h-.14,v*1.3),root=p(u*.48,h-.17,v*.48);
        left=Math.min(left,u*1.3);right=Math.max(right,u*1.3);
        near=Math.min(near,v*1.3);far=Math.max(far,v*1.3);
        line(p(0,.27,0),root,.012*size,0x4b6235);
        const edge=s=>p(u*.85+s*.071*sin(a),h-.042,v*.85-s*.071*cos(a));
        m.blade(root,edge(-1),mid,edge(1),tip,i%3?0x749752:0x96a35c);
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
        if(!base){
          const cup={
            sweet:'Между чашками три миндальных печенья. От них пахнет горьким миндалём.',
            skipper:'Под носиком чайника на столе тёмное пятно. Чайник качается, как на волне.',
            pantry:'На ручке чашки белый отпечаток пальца. Мука ещё сыплется на стол.'
          }[id];
          if(id==='skipper')flat(x+.31,.847,mid+.46,.162,.09,0x56362a);
          if(id==='pantry')disc(x+.366,.938,mid+.72,.018,cream);
          inspect(x,mid+.92,cup||'Чай ещё обжигает. В обеих чашках по три куска сахара.','ceramic','Потрогать чашку').focus=[x+.28,1,mid+.72];
        }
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
        if(!base&&kind==='books'){
          const volume=id==='stacks'?(n>0?0:x<0?1:2):({lecture:3,gilding:4,bureau:5,beacon:6})[id]??7;
          const [mark,text]=[
            ['Г','У «Сказок Гофмана» на корешке золотая буква. От страниц пахнет кофе.'],
            ['I','Первый том путеводителя по городу. На форзаце карандашом обведён один только остров.'],
            ['II','Второй том путеводителя. Все мосты на плане перечёркнуты, кроме Медового.'],
            ['π','На корешке учебника мелом выведено π. На полях кто-то подсчитал длину круглой клумбы.'],
            ['З','Тетрадь позолотчика. Золотой лист прилип к странице с рецептом клея.'],
            ['13','Тринадцатый том протоколов. К последней странице подшит чертёж скамейки на шестерых.'],
            ['С','На корешке лоции буква «С». Страница про северный ветер вся в соляных разводах.'],
            ['М','В альбоме макетчика между страницами лежит тонкая полоска картона. На ней нарисованы три окна.']
          ][volume];
          const y=.1+3*2.18/6;
          b(x,y+.168,n+.703,.153,.286,.091,[red,green,green,iron,brass,walnut,blue,oak][volume],8);
          sign(x,y+.186,n+.751,.137,.107,mark,'#322b22','#eedcb6');
          inspect(x,z+.31,text,'paper','Рассмотреть книгу').focus=[x,y+.18,n+.752];
        }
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
          if(!base){
            const [mark,text]=id==='berth'?['Р','На ступице выбито «Р». Повернул на один румб. Внизу плеснула вода.']:
              id==='skipper'?['К','На ступице буква «К». За спиной скрипнула кровать, будто каюта накренилась.']:
              x<0?['С','На ободе метка «С». Повернул штурвал, а стрелка осталась на севере.']:
              ['Ю','У метки «Ю» обод отполирован до блеска. Дальше штурвал не идёт.'];
            sign(x,1.35,z+.41,.164,.128,mark,'#fff0c4','#443529');
            inspect(x,z+.89,text,'hinge','Повернуть штурвал').study=[x,1.35,z+.35,1.96,.21,-.19];
          }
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
      const [plaster,paint,stone]=entrance;
      // The landing slab stops at the first nosing. No invisible floor
      // or ceiling across the well, including on the middle storey.
      b(spine,-.104,(start+S)/2,width,.208,S-start,0xcabda6,257,2.4);
      b(spine,storey-.105,(start+S)/2,width,.21,S-start,0x9d9787,6);
      if(f===2)b(spine,H+.1,2,width,.2,6,0xbfb8a9,6);
      for(const [x,z,w,d] of [[spine,-1.1,width,.2],[stairEast+.1,3.325,.2,8.65],[spine,S+.1,width,.2]]){
        partition(x,z,w,d,plaster,paint,6,6,storey);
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
        // The hall partition occupies W through W+.2. Seat the flight
        // against its stair face, leaving the first tread full at the opening.
        const wallFace=W+.2;
        for(let i=0;i<10;i++){
          const z=Z+dir*(i+.5)*run,y=h+(i+1)*rise;
          const inset=!j&&i?wallFace-W:0;
          b(X+inset/2,y-.146,z,half-inset,.292,run+.002,stone,21);
          b(X+inset/2,y-.016,z-dir*(run/2-.022),half-inset,.032,.066,0x766650,10);
          line([R,y-.06,z],[R,y+.92,z],.033,iron);
          if(i%3===0)line([R,y+.27,z],[R,y+.73,z+dir*.33],.022,tone);
        }
        for(const a of [-1,1]){
          const x=!j&&a<0?wallFace+.09:X+a*(half/2-.059);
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
      // The top edge remains visible over the driver at the near corner.
      if(kind==='stage'||kind==='hive')spots.at(-1).display=[x,base+1.952,z+.39];
      if(kind==='weave'||kind==='lace')spots.at(-1).display=[x,base+2.17,z+.098];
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
    function daybed(x,z,a,cloth,cushion=cream){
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
      pad(-.514,.747,.003,.576,.355,.318,cushion,.113,308);
      m.at(0,0,0,base);
    }
    // A solid partition behind the door keeps the hall closed on both
    // sides.
    function sealedDoor(l,r,n,s,x,bath=false){
      const z=bath?n:s,dir=bath?-1:1;
      divide(z,l,r,[]);
      const finish=bath?0xc7c6b5:tint(tone,1.14);
      b(x,1.146,z+dir*.116,1.12,2.25,.04,finish,8);
      for(const a of [-1,1])b(x+a*.595,1.175,z+dir*.136,.086,2.35,.094,walnut,8);
      b(x,2.31,z+dir*.136,1.27,.086,.094,walnut,8);
      for(const y of [.515,1.638]){
        b(x,y,z+dir*.142,.92,.873,.023,tint(finish,.87),8);
        b(x,y,z+dir*.157,.835,.79,.014,finish,8);
      }
      b(x+.43,1.083,z+dir*.15,.093,.233,.021,iron);
      b(x+.39,1.114,z+dir*.186,.165,.035,.057,brass);
      b(x+.43,1.025,z+dir*.164,.016,.038,.011,black);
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
          face(X,.436,.33,.442,.316,0x323d40,16);
          for(let j=0;j<4;j++){
            const u=X+(j%2-.5)*.266,v=((j>>1)-.5)*.287;
            m.cone(u,.92,v,.102,.102,.021,iron);
            m.cone(u,.941,v,.073,.073,.007,0x575958);
            const k=X+(j-1.5)*.122;
            disc(k,.794,.317,.039,iron);
            b(k,.792,.326,.019,.057,.024,cream);
          }
          m.cone(X+.132,.941,.143,.106,.114,.137,rust);
          m.cone(X+.132,1.078,.143,.123,.082,.026,bone);
          m.cone(X+.132,1.104,.143,.035,.035,.026,black);
        }else if(i===2){
          // An inset enamel sink with a rolled edge, strainer and twin taps.
          const metal=0x9ea8a4;
          pad(X,.939,0,.55,.047,.515,metal,.02);
          turned(X,.039,[[.961,.227,.197],[.969,.222,.19],[.966,.208,.18],[.953,.191,.157],[.953,.034,.032]],0x586b6a,24,306);
          m.cone(X,.954,.039,.037,.037,.008,iron,14);
          for(const a of [-1,1]){
            m.cone(X+a*.148,.963,-.207,.035,.023,.086,metal,12);
            b(X+a*.148,1.051,-.207,.087,.021,.03,metal);
            m.cone(X+a*.148,1.062,-.207,.019,.019,.007,a<0?blue:rust);
          }
          m.cone(X,.963,-.207,.038,.023,.093,metal);
          wiring([[X,1.04,-.207],[X,1.203,-.207],[X,1.244,-.168],[X,1.244,-.021],[X,1.202,.024],[X,1.16,.024]],.027,metal);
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
      }else if(kind==='books'){
        bookcase(x,N+.867,w-.5,kind);
        inspect(x,N+1.33,'Все корешки выцвели, кроме «Сказок Гофмана». Страницы пахнут кофе.').focus=[x,1.34,N+1.21];
        daybed(x+side*(w/2-.62),s-1.397,-side,tone);
      }else if(kind==='nautical'){
        furnish(kind,x,N,s,w,true);
        daybed(x+side*(w/2-.62),s-1.397,-side,tone);
        return;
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
      // A low cabinet beside the work table closes the narrow gap
      // along the sofa wall without blocking the view of the keepsake.
      if(w>3.4){
        const width=Math.min(1.09,w/2-1.19),X=x+side*(w/2-.105-width/2);
        const back=Z-.35,front=Math.min(-4.52,couch-1.11);
        const depth=front-back,mid=(front+back)/2;
        wall(X,mid,width,depth,.67);
        b(X,.31,mid,width-.045,.62,depth-.044,tone,8);
        pad(X,.638,mid,width,.064,depth,oak,.022);
        for(const a of [-1,1]){
          b(X+a*width*.239,.34,mid+depth/2-.016,width*.45,.491,.032,tint(tone,1.23),8);
          disc(X+a*.082,.451,mid+depth/2+.018,.029,brass);
        }
        if(variant%2){
          for(let j=0;j<4;j++)b(X,.691+j*.046,mid+.127,.36,.046,.273,[green,walnut,cream,rust][j],8);
        }else{
          m.cone(X,.67,mid+.129,.163,.192,.242,0xb18450,16);
          for(let j=0;j<5;j++)m.cone(X,.691+j*.047,mid+.129,.171+j*.006,.173+j*.006,.014,walnut,16);
        }
      }
      // The white cushion used to outshine the loom in the entry shot.
      daybed(sofa,couch,-side,tone,kind==='lace'?0x68434a:cream);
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
        if(['sleep','radio','sew'].includes(use)){
          sealedDoor(left,right,N,s,x);
          continue;
        }
        divide(s,left,right,[[x,1.36,'',side]]);
        const facing=variant%2?side:-side;
        cameraZone(left,right,N,s,[x+facing*((right-left)/2-.247),2.643,s-.269],[x-facing*((right-left)/2-.276),2.511,N+.497]);
        if(use==='cook'){
          frames.at(-1).galley=side;
          galley(left,right,s,side,variant);
        }
        else if(use==='salon')sitting(left,right,s,facing,variant,kind);
        else bedroom(left,right,s,facing,use,variant);
      }
      sealedDoor(Math.min(wet,wallEdge),Math.max(wet,wallEdge),front,2,(wet+wallEdge)/2+side*.079,true);
      divide(wallEdge,front,2,[],true);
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
    function landingFinish(){
      const [plaster,paint,stone,tile,,,style]=entrance;
      const thick=style===2?1.67:style===3?.92:1.28;
      flat(0,.01,4.87,2*W,5.43,stone,tile,2*W/1.82,3.3);
      if(!single)flat(spine,.01,(start+S)/2,stairEast-W,S-start,stone,tile,2,2);
      for(const a of [-1,1]){
        const x=a*(W-.15);
        if(!single&&a>0)continue;
        side(x,(H+thick)/2,4.825,S-2,H-thick,plaster,6);
        side(x,thick/2,4.825,S-2,thick,paint,style===2?8:style===3?264:269);
        b(x,thick,4.825,.08,.063,S-2,tint(paint,.72),8);
        if(style===2||style===4)for(let j=0;j<7;j++)
          b(x,thick/2,2.4+j*.79,.09,thick,.052,tint(paint,.78),8);
        if(style===1||style===3){
          // A shallow recess in the lining, with a sill or notice board.
          const z=4.83;
          b(x-a*.043,2.1,z,.078,1.36,2.01,tint(paint,.85),8);
          side(x-a*.086,2.1,z,1.84,1.2,style===1?0xffffff:0xc39a62,style===1?260:8);
          for(const j of [-1,1])b(x-a*.096,2.1,z+j*.91,.13,1.29,.061,bone,8);
          b(x-a*.11,1.42,z,.17,.081,2.11,bone,8);
          if(style===1)b(x-a*.1,2.1,z,.058,1.26,.051,bone,8);
          else for(let j=-1;j<=1;j++){
            side(x-a*.092,2.08,z+j*.49,.336,.49,cream,14);
            b(x-a*.108,2.29,z+j*.49,.034,.033,.03,rust);
          }
        }
      }
      if(style!==0&&id!=='homechess')for(const a of [-1,1]){
        const x=a*(W-.36);
        flat(x,.013,4.87,.154,5.43,tint(paint,.83),8,1,6);
        if(style===4)flat(x-a*.155,.013,4.87,.063,5.43,cream,8,1,6);
      }
      if(style===0||id==='homechess'){
        const count=Math.floor(2*W/.47);
        for(let i=0;i<count;i++)for(let j=0;j<10;j++)
          flat((i-(count-1)/2)*.47,.012,2.71+j*.47,.468,.468,(i+j)%2?stone:paint,268);
      }
    }
    function landingFurniture(side){
      const [,,stone,,,,style]=entrance;
      // The upper return shot looks diagonally from the far corner.
      if(base&&(id==='plants'||id==='shiphome')){
        bench(-4.83,6.99,2.41,id==='plants'?0x526447:walnut,-1);
        return;
      }
      const x=-side*(W-1.36),z=6.92;
      if(style===0||style===2)bench(x,z,style===0?1.8:2.27,style===0?oak:walnut,-1);
      else if(style===1)chair(x,z,stone,-1);
      else if(style===3){
        ivy(x-side*.67,.03,z,1.6);
        ivy(x+.27*side,.03,z+.11,.98);
      }else{
        block(x,z,1.18,.843,.53,walnut,8);
        pad(x,.85,z,1.23,.061,.57,oak,.02);
        for(const a of [-1,1])b(x+a*.277,.439,z-.266,.52,.71,.036,tint(stone,.84),8);
      }
      if(single&&style!==0&&style!==3)ivy(-side*(W-.54),.03,5.91,1.18);
    }
    function vestibule(){
      const side=Math.sign(flats[single][2]);
      cameraZone(-W,W,2,S,[-side*(W-.38),2.52,7.16],[side*(W-.38),2.52,7.16]);
      landingFinish();
      letterRack(-side*(W-1.58),2.394);
      lamp(-side*.65,4.17);
      landingFurniture(side);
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
        landingFinish();
        landingFurniture(1);
        wall(-W+.35,3.65,.35,.1,3.26);
        for(let j=0;j<3;j++)b(-W+.23+j*.127,1.63,3.65,.076,3.26,.092,j?iron:rust,10);
        sign(.24,1.93,S-.119,1.56,.32,'ЛЕСТНИЦА  ←','#ffe9c9','#364943',pi,'landing',.124);
      }
      m.at();base=0;
    }
    function letterRack(x,z){
      const [,,,,cols,metal,style]=entrance;
      const rows=Math.ceil(20/cols),dx=2.14/cols,dy=1.208/rows;
      const cell=number=>[x+((number-1)%cols-(cols-1)/2)*dx,1.344+((rows-1)/2-Math.floor((number-1)/cols))*dy];
      wall(x,z,2.18,.37,1.93);
      b(x,1.344,z,2.193,1.23,.329,tint(metal,.6),10);
      for(const a of [-1,1])b(x+a*.863,1.344,z-.223,.094,1.1,.194,iron);
      let mail
      for(let number=1;number<=20;number++){
        const [X,Y]=cell(number);
        b(X,Y,z+.177,dx-.012,dy-.011,.037,number===home[0]?tint(metal,1.42):tint(metal,rand()*.32+.82),style===2?8:10);
        face(X,Y+.079,z+.198,dx-.09,.035,0x151b1c);
        disc(X+dx*.35,Y-.048,z+.206,.024,brass,0,9);
        if(style===1||style===4)b(X,Y-.103,z+.203,dx*.6,.019,.019,iron);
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
        const rack=inspect(x,z+.39,traces[single],'paper','Заглянуть в ящик № '+home[0]);
        rack.study=[...cell(home[0]),z+.199,.72,.07,.14];
        // The top row stays visible when a shoulder covers the centre.
        rack.display=[x,1.9,z+.2];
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
      landingFinish();
      landingFurniture(1);
      if(id==='postbox')ivy(-3.84,.032,6.67,1.31);
      lamp(-1.6,4.11);tube(2.93,4.81);
      neighbours();
    }else{
      const spine=station?-.06:1.04,back=spine-(station?3.48:2.86);
      const ends=[-W,W];
      const width=2*W/3;
      const titles={bags:'БАГАЖ',radio:'СВЯЗЬ',study:'ЧИТАЛЬНЯ',clock:'ДЕЖУРНЫЙ',cook:'КУХНЯ',books:'ФОНД',office:'КАБИНЕТ',sleep:'НОМЕР 13',pantry:'СКЛАД',lab:'ПРИБОРЫ',lens:'ОПТИКА',files:'АРХИВ',sew:'РАСКРОЙ',photo:'ФОТО',art:'МАСТЕРСКАЯ',wings:'КОСТЮМЕРНАЯ',cakes:'ЦЕХ',nautical:'ВАХТА',living:'САЛОН',music:'КЛАСС',cloth:'ТКАНИ'};
      const portal=station||old?3.21:2.28;
      const twin=hotel||id==='service'||id==='seam';
      divide(spine,-W,W,twin?[[-2.19,1.87],[2.19,1.87]]:[[0,portal]]);
      // Only public rooms with an inspection need an open route behind
      // the service corridor. The central room always holds the second find.
      const accessible=kind=>['books','cook','nautical'].includes(kind);
      const branches=[-1,0,1].filter(a=>!a||accessible(plan[4+a]));
      divide(back,-W,W,[-1,0,1].map(a=>[a*width,station?2.45:1.82,titles[plan[a+4]],a<0?-1:1,!branches.includes(a)]));
      const windowCenter=a=>a*W*.669;
      for(let a of [-1,1]){
        const X=a*width;
        if(branches.includes(a)){
          divide(X*.5,N,back,(a<0?hotel||old||id==='stacks':station||id==='sweet'||id==='lecture')?[[(N+back)*.5,2.13]]:[],true);
          if(long)radiatorWindow(windowCenter(a),N);
        }else{
          divide(X*.5,N,back,[],true);
          // Leave enough room to turn in front of the lost property desk.
          const desk=Object.values(apartmentKeys).some(info=>info.site===id&&info.side===a);
          const limit=X*.5+a*(desk?1.39:twin?.82:0);
          ends[a<0?0:1]=limit;
          divide(limit,back,spine,[],true);
        }
        if(id==='bureau'&&a>0){
          const x=5.39,z=spine+.37;
          block(x,z,3.8,1.63,.66,walnut,8);
          for(let row=0;row<5;row++)for(let col=0;col<9;col++){
            const u=x+(col-4)*.411,y=.314+row*.287;
            pad(u,y,z+.34,.391,.269,.048,oak,.016);
            if(row===4&&col===4)sign(u,y+.041,z+.37,.192,.12,'Ё','#322617','#ffebc1');
            else face(u,y+.041,z+.366,.174,.085,cream);
            b(u,y-.059,z+.39,.119,.034,.057,brass);
          }
          tube(x,spine+1.18,true,3.2);
        }else if(id==='stacks'&&a>0){
          // Leave the central approach clear and light each reading place.
          for(const z of [3.1,5.48]){
            const x=4.62;
            desk(x,z,3.76,oak);
            for(const offset of [-.96,.96]){
              chair(x+offset,z+.98,tone);
              flat(x+offset,.853,z+.12,.54,.36,cream,14);
              b(x+offset,.864,z+.12,.018,.022,.36,walnut);
            }
            line([x,.85,z],[x,1.31,z],.028,brass);
            b(x,1.31,z,1.01,.058,.154,brass);
            b(x,1.273,z,.96,.025,.121,cream,-1);
            light(x,1.22,z,2.52,0xffd982,0);
          }
        }else furnish(plan[a<0?1:2],a*W*.636,spine,S,W*.624);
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
      cameraZone(...ends,back,spine);
      for(let a=-1;a<=1;a++){
        const u=a*width;
        cameraZone(u-width/2,u+width/2,spine,S);
        if(!branches.includes(a))continue;
        cameraZone(u-width/2,u+width/2,N,back);
        if(!a&&id==='stacks'){
          desk(0,N+1.29,3.48,oak);
          b(.73,.879,N+1.32,.42,.077,.56,0x275947,8);
          flat(.73,.92,N+1.32,.36,.48,cream,13);
          lamp(0,N+2.03);
          lamp(0,back-1.42);
        }else furnish(plan[4+a],u,N+(long&&a?2.23:0),back,width,!a,long&&a?windowCenter(a):undefined);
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
          const text=rail?(a<0?'До Светлогорска в 06:13. На табло дрожит только последняя цифра.':'У Калининграда вместо времени три прочерка. Обратного поезда сегодня нет.'):
            a<0?'На гравюре над рекой горят два окна. В одном виден силуэт кораблика.':'От Преголи до острова Канта ровно час. У порта время не указано.';
          if(rail&&a<0)face(x+2.39,3.126,spine+.37,.031,.285,brass);
          inspect(x,spine+2.32,text,'paper',!rail&&a<0?'Рассмотреть гравюру':'Проверить расписание').focus=[x,2.4,spine+.37];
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
        if(!twin&&id!=='stacks'&&id!=='bureau'){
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
      if(hotel||id==='bureau')runner(0,(spine+back)*.5,2*W-1.08,1.81);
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
      if(hotel||id==='bureau')runner(0,3.87,1.62,3.76);
      if(station){
        for(let i=-5;i<=5;i++){
          const x=i*1.78;
          line([x,H-.38,spine],[x,H-.38,S],.119,iron);
          if(i%2)bulb(x,4.2,3.86,warm,6.32);
        }
      }
    }
  }
  // Metric plans at Leninsky 30. X points across the gallery, +Z to
  // Wagner. See survey/leninsky.md for the registered floor stations.
  function plazaPlan(){
    W=5.35;N=-96;H=4.32;
    const deck=H,foot=-18,steps=24,pitch=.32,landing=foot-steps*pitch,edge=1.79;
    const ramp=-48,pit=ramp-steps*pitch,steel=0x97928c;
    const pearl=0xefd9bb,bronze=0xad794c,rail=0x272731,ivory=0xffefcf,red=0x922c29;
    const extra=new Map(),ground={occluders,overhead};
    const band=(x,z,w,d,h=deck)=>{walls.push([x,z,w,d,h,base]);if(h>1.08)occluders.push([x-w/2,x+w/2,z-d/2,z+d/2,h])};
    const action=(kind,x,z,pos,yaw,fields)=>Object.assign(spot(kind,x,z,pos,yaw),{y:base,viewCos:.45},fields);
    const reset=()=>m.at(0,0,0,base);
    function floor(i){
      base=i*deck;reset();
      if(!i){occluders=ground.occluders;overhead=ground.overhead}
      else{occluders=[];overhead=[];extra.set(base,{occluders,overhead})}
    }
    function solid(x,z,w,d,h,c,t=8){
      // Stop within the slab so wall caps cannot flicker through the carpet above.
      const top=h===deck?h-.07:h;
      b(x,top/2,z,w,top,d,c,t);band(x,z,w,d,h);
    }
    function across(z,l,r,c=pearl){solid((l+r)/2,z,r-l+.08,.2,H,c,base<0?6:0)}
    function along(x,n,s,c=pearl){solid(x,(n+s)/2,.2,s-n+.08,H,c,base<0?6:0)}
    function tiles(l,r,n,s,c=0xe6d6c0,t=268,ceiling=milk){
      const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n;
      flat(x,0,z,w,d,c,t,w/3,d/3);
      b(x,H-.12,z,w,.16,d,base<0?0x777878:ceiling,base<0?6:273);
      cameraZone(l,r,n,s);
    }
    function lamp(x,z,c=warm,w=2.36){
      b(x,H-.266,z,w,.132,.21,steel,10);
      b(x,H-.34,z,w-.1,.036,.16,c===warm?ivory:0xd9eeff,-1);
      light(x,H-.46,z,7.79,c,0);
    }
    function gate(x,z,a,w,name,color='#403640'){
      m.at(x,z,a,base);
      b(0,1.63,-.18,w,3.26,.14,0x211d26,8);
      b(0,3.54,0,w,.99,.43,steel,10);
      sign(0,3.49,.239,Math.min(w-.18,6),.73,name,'#fff5dc',color,0,'glass');
      const n=Math.ceil(w/.245);
      for(let j=0;j<=n;j++)b(w*(j/n-.5),1.5,.04,.031,3,.047,steel,10);
      for(let j=0;j<14;j++)b(0,.068+j*.226,.062,w,j%4?.028:.062,.071,iron,10);
      b(0,.09,.078,w,.18,.146,steel,10);
      b(0,.32,.142,.159,.219,.103,brass);
      reset();
      const side=abs(sin(a))>.5;
      band(x,z,side?.48:w,side?w:.48);
    }
    // The local positive Z axis faces the shopper. Bounds are pixels on
    // the Plaza sheet, independent of the shared street sign atlas.
    const milk=0xf5f2e7,navy=0x202c58,honey=0xe6b563,orange=0xe66a21;
    const random=rng(301613);
    function print(x,y,z,w,h,u,v,U,V,c=0xffffff,lean=0){
      const X=x+w/2,Y=y+h/2;
      for(const [a,d] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
        m.point([a?X:x-w/2,d?Y:y-h/2,z-d*lean],c,272,(a?U:u)/1024,(d?v:V)/512);
    }
    function cover(x,y,z,w,h,i){
      const u=(i%4)*256;
      print(x,y,z,w,h,u+2,258,u+254,510);
    }
    function card(x,y,z,w=.16){
      face(x,y,z,w,.071,0xffe6a9);
      face(x,y+.012,z+.002,w*.7,.009,iron);
      face(x+w*.16,y-.013,z+.002,w*.39,.018,black);
    }
    function till(x,y,z){
      b(x,y+.039,z,.34,.078,.36,rail);
      b(x,y+.19,z,.058,.33,.06,steel);
      b(x,y+.387,z,.52,.33,.052,black);
      face(x,y+.387,z+.027,.476,.282,0x28444c);
      for(let j=0;j<4;j++)face(x-.054,y+.316+.041*j,z+.03,.17+.021*j,.013,0xb5cfc4);
      b(x+.31,y+.094,z+.14,.12,.188,.161,rail);
      b(x+.31,y+.192,z+.14,.107,.012,.09,0x439d83);
    }
    function gift(x,y,z,w,h,d){
      b(x,y,z,w,h,d,navy,5);
      b(x,y,z,w*.095,h+.009,d+.009,honey,10);
      b(x,y,z,w+.009,h*.092,d+.011,brass,10);
      for(const s of [-1,1]){
        const a=[x+w*s*.154,y+h*.14,z+d*.52];
        line([x,y,z+d*.51],a,.027,honey);
        line(a,[x+w*s*.169,y-h*.017,z+d*.53],.028,brass);
        line([x+w*s*.169,y-h*.017,z+d*.53],[x,y,z+d*.52],.029,honey);
        line([x,y,z+d*.52],[x+w*s*.099,y-h*.22,z+d*.54],.035,honey);
      }
    }
    function chocolate(x,y,z,j){
      const u=j%8*64,w=j%3?.142:.192,h=j%3?.247:.216;
      b(x,y+h/2,z,w,h,.064,j%2?0xa34533:brass);
      print(x,y+h/2,z+.033,w,h,u+1,130,u+63,254);
    }
    // These are fixed observations. Keep the point for the E prompt on
    // the near face, separate from the centre of its close-up.
    function observe(pos,yaw,study,label,line,effect){
      return action('inspect',pos[0],pos[2],pos,yaw,{study,label,line,effect});
    }
    // Shared seven-segment displays on the lift, pagers and gate machine.
    function display(x,y,z,text,r,c){
      for(let j=0;j<text.length;j++){
        const X=x+(j-(text.length-1)/2)*r*1.56;
        if(text[j]===':'){
          for(let a of [-1,1])face(X,y+r*.49*a,z,r*.21,r*.21,c,-1);
          continue;
        }
        const mask=[63,6,91,79,102,109,125,7,127,111][+text[j]];
        for(let i=0;i<7;i++)if(mask&(1<<i)){
          const h=i===0||i===3||i===6;
          face(X+r*(h?0:i<3?.5:-.5),y+r*[1,.5,-.5,-1,-.5,.5,0][i],z,
            (h?.865:.154)*r,(h?.15:.821)*r,c,-1);
        }
      }
    }
    function lift(){
      // Same cabin on both landings. The camera crosses the threshold
      // during the ride only. A closed gate always bounds free movement.
      across(S,-W,-1.52);across(S,1.52,W);
      const up=base===deck;
      flat(0,0,9.21,3.54,3.62,iron,10);
      b(0,3.24,9.21,3.62,.12,3.62,rail);
      b(0,3.15,9.27,1.37,.05,1.71,ivory,-1);
      light(0,2.91,9.16,4.14,0xffdbac,0);
      for(let i=-2;i<=2;i++)b(i*.71,1.61,10.96,.695,3.22,.14,steel,10);
      b(0,.94,10.77,3.54,.06,.085,pearl,10);
      for(let a of [-1,1]){
        for(let i=0;i<5;i++)b(a*1.78,1.61,7.89+i*.69,.14,3.22,.68,steel,10);
        b(a*1.61,.94,9.27,.086,.06,3.34,pearl,10);
        b(a*1.61,1.45,7.64,.24,2.9,.45,rail);
      }
      b(0,3.02,7.65,3.3,.46,.39,rail);
      b(0,2.991,7.859,1.08,.369,.04,black);
      m.at(0,S-.13,pi,base);
      b(0,3.032,.135,4.52,.476,.26,rail);
      for(let a of [-1,1]){
        b(a*1.88,1.396,.135,.76,2.792,.26,rail);
        b(a*1.569,1.411,.326,.153,2.822,.151,bronze,10);
      }
      b(0,2.784,.397,3.33,.059,.127,ivory,-1);
      b(0,3.023,.276,.842,.372,.058,black);
      display(0,3.027,.307,'13',.136,0xff6532);
      b(-1.91,1.493,.281,.456,1.079,.086,steel,10);
      b(-1.91,1.83,.327,.389,.286,.018,black);
      display(-1.91,1.83,.339,up?'13':'02',.097,0xff5733);
      for(let i=0;i<2;i++){
        const y=1.48-i*.293;
        disc(-1.91,y,.337,.119,black);disc(-1.91,y,.344,.094,i===+up?steel:0xff9d36,i===+up?10:-1);
        const d=i?-.043:.043;
        for(let k of [-1,1])line([-1.91,y+d,.351],[-1.91+k*.053,y-d,.351],.017,rail);
      }
      reset();band(0,S-.302,4.55,.59,3.28);
      light(.76,2.632,S-1.11,4.78,warm,0);
      action('inspect',1.91,S-.605,[1.91,1.64,S-.605],pi,{
        id:up?'plazaUp':'plazaDown',label:up?'Лифт · подняться на 13-й этаж':'Лифт · вернуться на 2-й этаж'
      });
    }
    function thirteenth(){
      floor(12);
      const tar=0x25232a,zinc=0x777675,paint=0xedd4a1;
      tiles(-W,W,-13.6,S,0x645f61,6,0x534b4a);
      lift();across(-13.6,-W,W,tar);
      // Road markings run out of the lift and under the damaged car.
      for(let i=0;i<6;i++)flat(0,.007,6-i*3.1,.105,1.48,paint,6);
      for(let a of [-1,1]){
        along(a*W,-13.6,S,tar);
        flat(a*2.35,.007,-3,.118,20.5,paint,6);
        for(let i=0;i<48;i++){
          const z=5.8-i*.29,x=a*.73+.19*sin(z*.56);
          flat(x,.009,z,.153,.279,0x282527,6);
          flat(x+.095,.009,z,.021,.252,iron,6);
        }
        // Six locked display bays per side, each carrying a coat on a stand.
        solid(a*4.29,-3,2.12,21,.29,iron,10);
        band(a*4.29,-3,2.12,21);
        b(a*4.29,3.62,-3,2.12,1.23,21,tar,6);
        for(let j=0;j<=6;j++){
          const z=7.5-j*3.5;
          b(a*4.29,1.65,z,2.12,2.74,.092,rail);
          b(a*3.22,1.65,z,.083,2.74,.112,bronze,10);
          if(j===6)break;
          const Z=z-1.75;
          b(a*3.74,2.98,Z,.17,.04,1.42,0xc2d7d0,-1);
          light(a*3.42,2.73,Z,3.24,j%2?0xa9d6ec:0xffcf9a,0);
          m.at(a*3.73,Z,-a*pi/2,base);
          m.cone(0,.29,0,.37,.31,.06,zinc,20);
          m.cone(0,.35,0,.033,.033,1.49,steel);
          const wool=[0x4c3b39,0x333038,0x695344][j%3];
          m.cone(0,.72,0,.284,.194,.67,wool,16);
          m.cone(0,1.39,0,.194,.242,.38,wool,16);
          m.cone(0,1.77,0,.242,.121,.121,wool,16);
          m.cone(0,1.85,0,.126,.118,.089,red,16);
          for(let k of [-1,1]){
            line([k*.19,1.719,0],[k*.307,1.056,.067],.145,wool);
            m.cushion(k*.202,1.715,0,.18,.18,.194,wool,.071);
            line([k*.117,1.847,.115],[0,1.48,.216],.049,tar);
          }
          for(let i=0;i<5;i++)b(0,1.58-i*.163,.228+i*.011,.026,.026,.033,brass);
          reset();
        }
        // The bridge parapet folds into the back wall.
        for(let i=0;i<19;i++){
          const x=a*(.17+i*.16),z=-12.94+.55*cos(x);
          line([x,0,z],[x+.22*a,1.09,z+.16],.042,iron);
          line([x+.22*a,1.09,z+.16],[x+.38*a,1.09,-12.78+.55*cos(x+.16*a)],.108,zinc);
        }
      }
      for(let z of [3,-4,-10]){
        b(0,3.98,z,6.51,.34,.273,rail,10);
        for(let a of [-1,1])b(a*.93,3.53,z,.026,.73,.021,zinc);
        b(0,3.18,z,2.15,.095,.193,steel,10);
        b(0,3.121,z,2.06,.04,.157,0xf5caaa,-1);
        light(0,2.97,z,5.63,z===-10?0xff7850:0xc2d4eb,0);
      }
      m.at(0,-10.59,pi,base);sedan(m,true);reset();
      band(0,-10.59,2.21,4.82,1.58);
      band(0,-12.825,6.52,1.55,1.17);
      m.at(0,-13.47,0,base);
      b(0,2.45,0,2.46,.86,.081,black);
      display(0,2.45,.045,'06:13',.29,0xff3f18);
      reset();
      // A tethered remote, left on the same road stripe as the car.
      m.at(0,-6.47,0,base);
      m.cone(0,0,0,.366,.317,.066,steel,24);
      m.cone(0,.066,0,.064,.064,.901,bronze,16);
      m.cone(0,.967,0,.313,.318,.074,steel,24);
      m.cone(0,1.041,0,.293,.293,.014,red,24);
      m.cushion(0,1.077,0,.104,.044,.166,black,.019);
      m.cone(.228,1.055,.056,.019,.019,.022,brass);
      for(let i=0;i<12;i++){
        const point=j=>[.019*j,1.067,-.076-.061*sin(j*.36)];
        line(point(i),point(i+1),.012,brass);
      }
      reset();band(0,-6.47,.685,.685,1.045);
      action('inspect',0,-6.47,[0,1.103,-6.47],0,{id:'plazaFob',label:'Нажать на брелок'});
      light(0,1.54,-6.32,1.78,warm,0);
    }
    function marzipan(end,z){
      // Three illuminated display walls, with drawers under the shelves.
      const cabinet=(x,v,a,count)=>{
        m.at(x,v,a,base);
        const w=count*1.41;
        b(0,1.42,.156,w,2.84,.31,0xb42831);
        b(0,1.6,.32,w-.22,2.32,.031,0xe8edeb);
        b(0,3.47,.14,w,1.31,.28,milk);
        for(let i=0;i<5;i++)b(0,2.97+i*.25,.285,w,.114,.041,0xc83536);
        for(let i=0;i<=count;i++)b(i*1.41-w/2,1.42,.437,.052,2.84,.493,i===0||i===count?red:milk);
        for(let i=0;i<count;i++){
          const X=i*1.41-w/2+.705;
          for(let s of [-1,1]){
            b(X+.347*s,.324,.48,.682,.648,.327,milk);
            b(X+.081*s,.53,.667,.124,.026,.067,rail);
          }
          for(let k=0;k<4;k++){
            const Y=.674+k*.52;
            face(X,Y+.25,.339,1.353,.495,0x988977,-1);
            b(X,Y,.476,1.38,.049,.424,milk);
            b(X,Y+.482,.576,1.36,.026,.137,0xfff1cc,-1);
            for(let j=0;j<6;j++){
              const u=X+(j-2.5)*.216;
              if(!k&&j<3&&i%2===0)continue;
              if(k===1&&j%3===0){
                // Heart-shaped marzipan in a red paper cup.
                round(u,Y+.025,.569,.085,.097,.083,brass,8);
                for(let l of [-1,1])disc(u+l*.046,Y+.231,.568,.056,red,0,10);
                m.tri([u-.099,Y+.21,.569],[u+.099,Y+.21,.569],[u,Y+.105,.569],red);
              }else chocolate(u,Y+.025,.518+.075*sin(j*4),k*3+i*5+Math.floor(j/2));
              if(j%3===0)card(u,Y,.695);
            }
          }
          b(X,2.739,.469,1.4,.109,.421,milk);
        }
        reset();
        band(x+sin(a)*.35,v+cos(a)*.35,abs(sin(a))>.5?.7:w,abs(sin(a))>.5?w:.7,2.83);
      };
      cabinet(end+.11,z,pi/2,5);
      cabinet(-10.52,z+3.89,pi,6);
      cabinet(-10.52,z-3.89,0,6);
      for(const x of [-13,-9])for(const s of [-1,1])light(x,2.2,z+2.72*s,3.47,0xffecdf,0);
      // Rounded fluted counter and a little wicker basket by the till.
      const x=-12.57,v=z+.63;
      m.at(x,v,pi/2,base);
      b(0,.531,0,2.11,1.062,.968,0xc18a52,8);
      b(0,1.089,0,2.11,.055,.994,milk);
      for(let s of [-1,1]){
        round(1.055*s,0,0,.484,.484,1.062,0xbb804c,16);
        round(1.055*s,1.062,0,.497,.497,.055,milk,16);
        for(let k=-8;k<=8;k++)b(s*(1.055+.479*cos(k*pi/16)),.543,.479*sin(k*pi/16),.048,1.041,.048,honey,8);
        for(let k=-11;k<=11;k++)b(k*.09,.538,s*.489,.047,1.04,.029,honey,8);
      }
      till(.61,1.117,0);
      round(-.64,1.117,0,.138,.212,.149,bronze);
      hoop(-.64,1.254,0,.183,bronze,.019,14);
      for(let j=0;j<6;j++)round(-.78+j*.051,1.21,.02,.039,.037,.112,j%2?red:honey,6);
      // Sugar model on a sheet of blue icing. One railing folds around
      // the nose of a car, like the opening scene on Honey Bridge.
      b(0,1.134,.115,.674,.034,.518,navy);
      b(0,1.156,.115,.645,.016,.493,0x6bb2c3);
      for(let u of [-.23,.23])b(u,1.2,.12,.099,.085,.245,honey);
      b(0,1.253,.12,.634,.032,.222,0xf5c584);
      for(let a of [-1,1])for(let i=-6;i<=6;i++){
        const X=i*.05,V=.12+a*.103+(a>0&&i===2?.069:0);
        b(X,1.295,V,.011,.061,.012,bronze);
        if(i<6)line([X,1.324,V],[X+.05,1.324,.12+a*.103+(a>0&&i===1?.069:0)],.013,bronze);
      }
      for(let a of [-1,1])for(let k of [-1,1])b(.1+a*.049,1.287,.155+k*.063,.023,.035,.038,rail);
      b(.1,1.309,.155,.095,.044,.182,red);
      b(.1,1.345,.139,.081,.034,.092,navy);
      b(.1,1.365,.139,.085,.009,.087,red);
      for(let a of [-1,1])b(.1+a*.03,1.31,.248,.021,.015,.006,ivory);
      observe([x+.413,1.32,v],pi/2,[x+.11,1.32,v,.57,.45,1.22],
        'Рассмотреть марципановый мост','Медовый мост. Даже перила смяты в том же месте.','ceramic');
      reset();band(x,v,1.028,3.12,1.12);
      // Hanging navy parcels, tied with gold ribbon, float above the clear aisle.
      for(let j=0;j<9;j++){
        const X=-6.03-(j%3)*.51,V=z-3.19+j*.801,Y=2.69+.206*sin(4*j);
        line([X,4.12,V],[X,Y,V],.012,brass);
        m.at(X,V,pi/2+.24*sin(j),base);
        overhead.push([X-.29,X+.29,V-.43,V+.43,Y-.32]);
        gift(0,Y,0,.59+.14*sin(j),.484+.13*cos(j),.355);reset();
      }
      for(const s of [-1,1]){
        m.at(-5.84,z+2.89*s,pi/2,base);
        for(let j=0;j<3;j++)gift(0,.297+.594*j,0,.738,.59,.56);
        reset();band(-5.84,z+2.89*s,.58,.75,1.79);
      }
      round(-6.01,0,z-2.03,.168,.061,.79,milk);
      for(let j=0;j<7;j++){
        const p=[-6.01,.79,z-2.03],a=[-6.01+.123*sin(j*5),1.22,z-2.03+.122*cos(j)];
        line(p,a,.018,oak);line(a,[a[0]+.119*sin(j),1.52+.33*cos(j),a[2]+.147*sin(j*4)],.012,bronze);
      }
      band(-6.01,z-2.03,.34,.34,.81);
    }
    function books(end,z){
      const titles=['Детектив','Путешествия','История','Сказки'];
      function shelf(count,j){
        const w=count*1.16;
        b(0,1.016,0,w,2.032,.094,0x444242);
        for(let i=0;i<=count;i++)b(i*1.16-w/2,1.046,0,.054,2.092,.762,milk);
        for(let k=0;k<6;k++){
          const y=.161+.373*k;
          b(0,y,0,w,.047,.773,milk);
          if(k===5)break;
          for(let a of [-1,1])for(let i=0;i<count;i++){
            const x=i*1.16-w/2+.58,u=256*((j+i+k*3+(a+1)*.5)%4);
            const h=.28+.032*sin(4*i+j+k);
            // Set each run back by a different amount. Wrap the visible
            // fore edges and stand selected covers out from the spines.
            const d=.247+.044*cos(7*i+k*j);
            b(x,y+.024+h/2,a*(d+.048)/2,1.096,h,d-.048,0xc3ac91);
            print(x,y+.024+h/2,a*(d+.002),a*1.099,h,u+1,2,u+254,127);
            if((i+j+k)%3===0){
              const X=x+.24*sin(j+k);
              b(X,y+.175,a*.328,.213,.305,.058,0x613337);
              cover(X,y+.176,a*.36,.21*a,.302,(i+k)%3);
            }
          }
        }
        b(0,2.174,0,1.13,.27,.12,0x486439);
        for(let s of [-1,1]){
          sign(0,2.177,.074*s,1.1,.234,titles[j%4],'#fff9e4','#4d7335',s>0?0:pi);
          for(let i=0;i<2;i++){
            const y=1.03+.49*i;
            b(s*(w/2+.062),y,0,.094,.041,.687,steel,10);
            for(let a of [-1,1]){
              const x=s*(w/2+.058),v=a*.164,u=256*((i+j+(a+1)/2)%3);
              b(x,y+.211,v,.065,.38,.28,iron);
              const X=x+s*.034;
              for(const [l,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
                m.point([X,y+.021+.38*t,v+s*(.5-l)*.28],0xffffff,272,(u+3+250*l)/1024,.994-.49*t);
            }
          }
        }
      }
      for(let j=0;j<4;j++){
        const X=end+1.26+3.06*j;
        m.at(X,z,pi/2,base);shelf(4,j);reset();band(X,z,.8,4.87,2.32);
        const v=z+3.01;
        solid(X,v,1.31,1.08,.76,milk,0);
        for(let i=0;i<4;i++)for(let h=0;h<3;h++){
          const x=X-.45+i*.298,V=v+(h-1)*.327,t=.042*(1+(j+i*3+h)%5),u=256*((j+i+h)%3);
          b(x,.76+t/2,V,.249,t,.31,pearl);
          for(let n=0;n<t-.01;n+=.042)flat(x,.76+t-n+.002,V,.258,.319,rail);
          const y=.764+t;
          for(const [a,d] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
            m.point([x+(a-.5)*.251,y,V+(.5-d)*.312],0xffffff,272,(u+a*250+3)/1024,.994-.49*d);
        }
      }
      for(let s of [-1,1]){
        m.at(-12.4,z+s*4.99,s>0?pi:0,base);
        shelf(11,s+1);reset();band(-12.4,z+s*4.99,13.04,.81,2.32);
      }
      // An altered book in a display cradle on the last end panel.
      // Its pages have been cut into the descending rows of a tiny cinema.
      const X=end+1.26,V=z-2.435;
      m.at(X,V,pi,base);
      b(0,1.129,.097,.766,.071,.334,oak,8);
      b(0,1.518,.054,.662,.708,.062,navy);
      b(0,1.511,.098,.623,.659,.034,pearl);
      b(0,1.49,.118,.518,.562,.014,rail);
      b(0,1.638,.129,.444,.206,.014,ivory,-1);
      for(let j=0;j<4;j++){
        const Y=1.402-j*.063,Z=.14+j*.047;
        b(0,Y-.042,Z,.514,.064,.059,ivory);
        for(let i=-3;i<=3;i++)if(i)b(i*.068,Y,Z,.057,.061,.035,j===1&&i===3?navy:red);
      }
      for(let a of [-1,1])for(let j=0;j<6;j++)
        b(a*(.275+.006*j),1.49,.124+j*.013,.023,.617,.019,j%2?ivory:pearl);
      reset();band(X,V-.14,.78,.31,1.91);
      light(X,1.97,V-.47,1.68,0xffd898,0);
      observe([X,1.54,V-.31],pi,[X,1.54,V-.177,.868,.313,pi-.16],
        'Заглянуть в книгу','Из страниц вырезали кинозал. На крайнем кресле что-то синее.','rustle');
      for(let x=-18;x<-6;x+=3.07){
        b(x,3.54,z,.071,.074,10.38,iron);
        for(let k of [-1,1])b(x,3.85,z+4.9*k,.031,.62,.031,iron);
        for(let k=-2;k<=2;k++)b(x,3.481,z+2*k,.124,.057,1.54,milk,-1);
      }
    }
    function garment(x,y,v,j){
      const C=[0x963c37,0x414257,0xbe916a,0xe6d7bd,0x435f5a,0x364167][j%6],h=j%3?.86:1.16;
      b(x,y-.089,v,.028,.178,.028,brass);
      for(let a of [-1,1]){
        line([x,y-.122,v],[x+a*.298,y-.216,v],.035,bronze);
        line([x+a*.238,y-.243,v],[x+a*.365,y-.805,v+.058],.132,C,5);
      }
      const p=(s,k,d)=>[x+s*[.126,.285,.216,.32][k],y-[.125,.213,.631,h][k],v+d*.068];
      for(let k=0;k<3;k++)for(let s of [-1,1]){
        q(p(-1,k,s),p(1,k,s),p(1,k+1,s),p(-1,k+1,s),C,5);
        q(p(s,k,-1),p(s,k,1),p(s,k+1,1),p(s,k+1,-1),tint(C,.77),5);
      }
      for(let s of [-1,1])line(p(s,0,1),[x,y-.412,v+.077],.044,tint(C,1.19),5);
      b(x,y-.603,v+.078,.468,.049,.026,tint(C,.68));
    }
    function fashion(end,z){
      for(const s of [-1,1]){
        const v=z+s*3.49;
        band(-12.02,v,11.67,.88,2.41);
        m.at(-12.02,v,s===1?pi:0,base);
        for(let j=-5;j<=5;j++){
          b(j,2.195,0,1.01,.058,.562,milk);
          b(j,.167,0,1.01,.089,.701,oak,8);
          b(j-.481,1.12,-.17,.053,2.24,.072,brass,10);
          line([j,2.17,0],[j,1.919,.24],.042,iron);
          garment(j,1.961,.194,Math.floor((j+5)*.52)+(s+1));
          for(let i=0;i<3;i++)b(j,.259+i*.101,.057,.597,.095,.396,i===0?red:i===1?ivory:rail,5);
        }
        reset();
      }
      for(let X of [end+1.56,end+5.52]){
        band(X,z,1.08,4.34,2.04);
        for(let s of [-1,1]){
          b(X,.086,z+s*2,.992,.172,.177,rail);
          b(X,1,z+s*2,.06,2,.06,steel);
        }
        b(X,2,z,.05,.06,4.09,brass);
        for(let j=-7;j<=7;j++)garment(X,2,z+j*.243,Math.floor((j+7)/3));
      }
      for(let j=0;j<2;j++){
        const X=-8.78,v=z+1.72*(j?1:-1);
        solid(X,v,1.73,1.15,.793,rail,0);
        b(X,.803,v,1.81,.056,1.23,bronze,8);
        for(let k=-1;k<=1;k++)for(let a of [-1,1])for(let i=0;i<3;i++){
          const x=X+.558*k,y=.881+.104*i,V=v+a*.284;
          m.cushion(x,y,V,.484,.107,.462,[red,0x2d3e51,milk,0xaa7744,0x566859][(k+j+a+5)%5],.038,307);
          if(i===2)b(x,y+.055,V,.063,.01,.459,pearl);
        }
        band(X,v,1.84,1.24,1.151);
      }
      // Car keys hang from the shoulders on the last rail.
      const rear=end+1.56;
      m.at(rear,z,pi/2,base);
      for(let j=-2;j<=2;j++){
        const u=j*.409,y=1.48+.084*cos(2*j);
        line([u,2,0],[u,1.74,.499],.021,brass);
        line([u,1.74,.499],[u,y+.055,.499],.019,red);
        hoop(u,y,.499,.055,brass,.012,12);
        b(u,y-.108,.499,.11,.134,.043,black);
        b(u,y-.11,.525,.046,.048,.011,steel);
        b(u,y-.231,.5,.035,.126,.012,brass);
        for(let k=0;k<4;k++)b(u+.019,y-.19-k*.024,.5,.024,.016,.012,brass);
        b(u+.101,y-.062,.501,.068,.142,.023,red);
        for(let k=0;k<3;k++)b(u+.102,y-.029-k*.032,.515,.044,.009,.006,ivory);
      }
      reset();light(rear+1,2.14,z,2.97,warm,0);
      observe([rear+.555,1.42,z],pi/2,[rear+.49,1.447,z,1.216,.127,1.39],
        'Осмотреть вешалки','К каждому пальто пришили ключ от машины. Все брелоки одинаковые.','key');
      // Fitting room curtains, gathered into vertical folds.
      for(let j=0;j<3;j++){
        const v=z+(j-1)*1.84;
        b(end+.29,2.58,v,.51,.08,1.82,brass);
        for(let k=0;k<15;k++)round(end+.313,.046,v+(k-7)*.119,.09,.062,2.514,k%2?0xa28574:0x866952,7);
      }
      band(end+.295,z,.61,5.62,2.63);
      b(end+.256,2.974,z,.51,.5,3.21,oak);sign(end+.514,2.97,z,3.14,.41,'ПРИМЕРОЧНЫЕ','#362920','#ebd9c3',pi/2);
      for(let s of [-1,1]){
        const x=-5.97,V=z+s*2.85;
        b(x,.109,V,.77,.218,1,milk);band(x,V,.8,1,1.93);
        m.at(x,V,pi/2+s*.48,base);
        for(let a of [-1,1])line([a*.133,.22,0],[a*.094,1.08,0],.122,pearl);
        round(0,.92,0,.176,.234,.669,pearl);
        garment(0,1.76,0,s+2);
        round(0,1.53,0,.086,.099,.206,ivory);
        round(0,1.711,0,.118,.074,.211,ivory);
        reset();
      }
    }
    function electronics(end,n,s){
      const z=(n+s)/2;
      for(let x=7;x<end;x+=2.16)for(let v=n+1.9;v<s;v+=2.27)
        b(x,4.103,v,.925,.039,.873,0xe3edff,-1);
      for(let k of [-1,1]){
        m.at((end+W)/2,z+k*9.67,k>0?pi:0,base);
        b(0,2.966,0,23.28,1.137,.57,orange);
        b(0,3.546,.257,23.22,.034,.06,milk,-1);
        b(0,2.369,.253,23.22,.039,.06,milk,-1);
        b(0,.353,.257,23.22,.706,.55,milk);
        for(let j=-5;j<=5;j++){
          const x=j*2.087;
          for(let l=0;l<3;l++)print(x,.974+l*.554,.067,2.071,.55,513,130,1022,254);
          b(x-1.034,1.5,.123,.072,1.7,.133,steel);
        }
        sign(0,2.967,.299,5.361,.709,k>0?'Смартфоны':'Аксессуары','#ffffff','#e46718');
        reset();band((end+W)/2,z+k*9.481,23.33,.79,3.56);
      }
      for(let j=0;j<6;j++){
        const v=n+2.056+j*3.1;
        m.at(end-.333,v,-pi/2,base);
        b(0,1.65,0,.2,3.3,.52,iron);
        b(0,1.831,.193,2.839,1.66,.171,black);
        cover(0,1.831,.282,2.752,1.566,j%3);
        if(j===3){
          // A test pattern on one demo set. The lead terminates on the
          // counter in two exposed prongs, clear of the wall.
          for(let k=0;k<7;k++)face((k-3)*.39,1.952,.295,.391,1.25,
            [milk,0xedc844,0x64ded1,0x77b167,0xc35187,red,navy][k],-1);
          face(0,1.166,.296,2.73,.326,rail);
          for(let k=0;k<19;k++)face((k-9)*.137,1.163,.298,.065,.185,k%2?steel:milk);
          let p=[.746,1.036,.257];
          for(let k=1;k<=28;k++){
            const t=k/28,q=[.746-1.47*t,.854+.182*(1-t)**9,.489+.192*sin(10*t)-.232*(1-t)**8];
            line(p,q,.027,black);p=q;
          }
          b(-.821,.884,p[2],.203,.096,.124,black);
          for(let a of [-1,1])b(-.965,.884,p[2]+a*.037,.103,.015,.015,brass);
        }
        b(0,.38,.27,2.86,.76,1,orange);
        b(0,.798,.27,2.89,.076,1,milk);
        reset();band(end-.58,v,1.16,2.898,2.8);
      }
      const tv=n+2.056+3*3.1;
      light(end-1.44,2.013,tv,4.76,0xbbf4ff,0);
      observe([end-1.168,1.43,tv],-pi/2,[end-.952,1.591,tv,2.069,.498,-1.34],
        'Проверить телевизор','Тестовая таблица. А вилка вон, на полке лежит.','interference');
      for(let u=0;u<3;u++)for(let j=0;j<3;j++){
        const X=W+5+u*6,v=n+3.83+j*6;
        band(X,v,1.69,3.72,1.54);
        for(let a of [-1,1]){
          m.at(X,v,pi/2*a,base);
          b(0,.432,.39,3.66,.864,.78,orange);
          b(0,.479,.787,3.48,.67,.029,0x8298a7,27);
          b(0,.766,.815,3.43,.055,.036,0xe3eeff,-1);
          for(let k=-1;k<=1;k++)b(k,.465,.81,.039,.68,.054,milk);
          if(u===0){
            for(let l=0;l<2;l++){
              const Y=.865+l*.347,d=.78-.344*l;
              b(0,Y,d-.21,3.67,.059,.424,ivory);
              q([-1.83,Y,d],[1.83,Y,d],[1.83,Y+.35,d-.34],[-1.83,Y+.35,d-.34],rail);
              for(let k=-5;k<=5;k++){
                const x=.312*k;
                if((j+2*k+l)%11===0)continue;
                line([x,Y+.053,d-.009],[x,Y+.299,d-.25],.165,k%4?black:milk);
                print(x,Y+.194,d+.081,.136,.191,257,260,510,509,k%3?0x314453:0x9caab3,.188);
                card(x,Y,d+.011,.18);
              }
            }
          }else{
            b(0,.901,.413,3.71,.089,.836,milk);
            for(let k=-2;k<=2;k++){
              const x=k*.672;
              b(x,.968,.45,.571,.041,.392,steel,10);
              for(let p=0;p<4;p++)flat(x,.99,.387+p*.036,.5,.031,rail);
              b(x,1.172,.25,.57,.415,.038,black);
              cover(x,1.172,.27,.54,.381,(j+2+k)%3);
              card(x,.906,.837);
            }
          }
        }
        reset();
        if(j===1){
          for(let k=0;k<24;k++){
            const t=k*pi/12,p=k=>[X+1.52*cos(k),3.29,v+1.52*sin(k)],a=p(t),b=p(t+pi/12);
            q(a,b,[b[0],3.84,b[2]],[a[0],3.84,a[2]],k<12?orange:milk);
          }
          for(let s of [-1,1])line([X+1.52*s,3.84,v],[X+1.52*s,4.12,v],.025,steel);
        }
      }
    }
    const shops=[];
    function bay(side,n,s,depth,name,bg,goods){
      shops.push({side,n,s,y:base});
      const w=s-n,z=(n+s)/2,x=side*W,end=side*(W+depth);
      const l=Math.min(x,end),r=Math.max(x,end),sweet=goods==='sweet',tech=goods==='tech',coat=goods==='coat';
      const fascia=sweet?0xb12932:tech?orange:coat?0x736658:rail;
      tiles(l,r,n,s,coat?0x88868b:tech?0xc2a984:0xd9d3c7,coat||sweet?11:268,tech?0x464854:milk);
      along(end,n,s);across(n,l,r);across(s,l,r);
      m.at(x,z,-side*pi/2,base);
      b(0,3.54,0,w,1.14,.49,fascia);
      sign(0,3.48,.29,Math.min(w-.23,5.19),.79,name,'#fff6e8',bg);
      b(0,2.946,.118,w,.052,.233,steel,10);
      b(0,2.882,.022,w,.038,.071,milk,-1);
      for(const k of [-1,1]){
        const span=(w-3.54)/2,u=(w-span)/2*k;
        // Slim mullions and transoms leave the window display in view.
        for(let v of [-1,1])b(u+v*(span/2-.06),1.51,.01,.091,3.02,.16,steel,10);
        b(u,.083,.012,span,.166,.136,steel,10);
        b(u,2.354,.031,span,.046,.069,steel,10);
        b(u,.863,.029,span,.022,.041,steel,10);
        b(u,1.28,0,.036,2.56,.04,steel,10);
        band(x,z+u*side,.29,span);
      }
      reset();
      for(let u=2.57;u<depth;u+=4.68)for(let v=n+2.19;v<s;v+=4.56){
        if(sweet){
          round(x+side*u,4.059,v,.158,.185,.07,steel);
          round(x+side*u,4.043,v,.136,.136,.018,ivory);
          light(x+side*u,3.54,v,5.75,0xffedd7,0);
        }
        else if(!tech&&goods!=='book')lamp(x+side*u,v,0xffe6c6,1.24);
        else light(x+side*u,3.46,v,6.31,0xe1efff,0);
      }
      if(tech)electronics(end,n,s);
      else if(coat)fashion(end,z);
      else if(sweet)marzipan(end,z);
      else books(end,z);
    }
    function planter(x,z){
      m.vessel(x,0,z,.425,.722,0xb49675,brass,0x362a23);
      for(let i=0;i<24;i++){
        const a=i*2.39,u=cos(a),v=sin(a),h=.44+.74*random(),w=.247+.29*random();
        const p=(s,k,r)=>[x+u*r+v*s,.727+h*k,z+v*r-u*s];
        const C=[0x417045,0x6a9250,0x94b255,0x598750][i%4];
        const rise=.76+.13*sin(i*1.72),width=.064+.036*cos(i*4);
        m.blade(p(0,-.12,.036),p(-width,rise-.054,w*.47),p(0,rise,w*.5),
          p(width,rise-.07,w*.51),p(.04*sin(i),1.15-w,w),C,true);
      }
      band(x,z,.856,.856,1.581);
    }
    function shopfront(s,n,z,name,j){
      const w=z-n,clothes=/zolla|Love|Glenfield|Clasna|KIDS|Дефиле|Chantelle|Milavitsa/.test(name);
      const gems=name==='Sunlight',tech=name==='KDmarket',shoes=name==='MANAS';
      const back=gems?0x853032:tech?0x2a414b:clothes?0x9b816d:0x62685f;
      m.at(s*W,(z+n)/2,-s*pi/2,base);
      band(s*W,(z+n)/2,.5,w);
      b(0,1.94,-.66,w,3.88,.15,back);
      b(0,.134,-.24,w,.268,1,0x4c4141,10);
      b(0,3.46,-.14,w,1.26,.67,clothes?0x463836:pearl);
      sign(0,3.35,.24,Math.min(w*.88,6.8),.64,name,'#fff4d8',gems?'#a8272b':tech?'#253844':name==='РИГЛА'?'#3e7954':'#392f34');
      b(0,2.81,-.15,w-.19,.041,.19,0xffdb94,-1);
      for(let k of [-1,1])b(k*(w/2-.068),2,0,.138,4,.46,pearl);
      const count=Math.floor(w/1.53);
      for(let k=0;k<count;k++){
        const x=(k+.5)*w/count-w/2;
        if(clothes){
          b(x,2.137,-.282,1.65,.05,.058,brass);
          b(x,2.137,-.421,.045,.054,.394,brass);
          garment(x,2.136,-.235,(j+k)%6);
          b(x,.374,-.137,1.252,.218,.622,ivory);
          for(let l=0;l<3;l++)b(x,.549+l*.116,-.143,.63,.131,.391,[red,navy,pearl][(j+l+k)%3],5);
        }else if(gems){
          b(x,.57,-.13,1.35,.714,.62,0x483a37,8);
          round(x,.927,-.22,.153,.273,.36,ivory,10);
          round(x,1.287,-.22,.273,.098,.16,ivory,10);
          for(let t of [-1,1])line([x+t*.186,1.39,-.07],[x,1.12,.012],.026,brass);
          disc(x,1.09,.016,.047,brass);
        }else if(tech){
          b(x,1.514,-.528,1.492,1.123,.133,black);
          cover(x,1.514,-.451,1.42,1.049,k%3);
          b(x,.557,-.16,1.46,.583,.618,milk);
          for(let l=-2;l<3;l++)b(x+.239*l,1,-.162,.173,.307,.041,l%2?black:steel);
        }else{
          for(let l=0;l<4;l++){
            const y=.479+.475*l;
            b(x,y,-.264,w/count,.052,.615,ivory);
            for(let t=-2;t<=2;t++){
              const C=[glass,ivory,bronze,red,green][(k+t+2+j+l)%5];
              const X=x+t*.278;
              if(shoes){
                b(X,y+.097,-.216,.201,.154,.402,C,5);
                b(X,y+.048,-.213,.212,.049,.424,rail);
                b(X,y+.224,-.301,.178,.157,.21,C,5);
              }else{
                round(X,y+.026,-.156,.087,.089,.224,C,6);
                b(X,y+.277,-.156,.096,.064,.091,brass,10);
                face(X,y+.14,-.066,.143,.091,milk);
              }
            }
          }
        }
      }
      // A shutter covers the entrance. Leave the displays visible through
      // the narrower window frames on either side.
      const gateWidth=Math.min(w,3.72);
      for(let k=0;k<15;k++)b(k*gateWidth/14-gateWidth/2,1.445,.107,.035,2.89,.046,steel);
      for(let k=0;k<=14;k++)b(0,2.76-k*.19,.131,gateWidth,.038,.071,steel,10);
      for(let a of [-1,1]){
        const u=(w+gateWidth)*a/4;
        b(gateWidth*.5*a,1.46,.11,.08,2.92,.133,steel,10);
        b(u,1.46,.11,.062,2.92,.082,iron,10);
        for(let y of [.29,1.6,2.72])b(u,y,.113,(w-gateWidth)*.5,.034,.054,steel,10);
      }
      reset();
      for(let v=n+2;v<z;v+=5)light(s*(W-.67),2.52,v,3.66,clothes?0xffcc97:0xd9eeff,0);
    }
    // Overturned display case, shelving against the grille, a sofa and
    // the trail of boxes protrude into the first-floor gallery.
    function wreck(){
      m.at(-W,-8,pi/2,0);
      b(0,-.045,-.87,8,.09,1.88,steel);
      b(0,2,-1.7,7.99,4,.2,0x231e21);
      b(0,3.54,0,8,1.14,.49,pearl,0);
      sign(0,3.47,.29,5.94,.76,'MIDITI','#fff3df','#333740',0,'glass');
      for(let j=0;j<28;j++)b(-3.92+j*.29,1.46,-1.01,.04,2.92,.052,iron);
      for(let j=0;j<13;j++)b(0,.15+j*.217,-.95,8,.04,.05,steel);
      // A bookcase leaning across the opening. The shelves share the same tilt.
      const pt=(u,v,d)=>[.48+.864*u-.503*v,.06+.503*u+.864*v,d];
      for(const d of [-.51,.06]){
        for(let u of [0,1.3])line(pt(u,0,d),pt(u,2.54,d),.133,oak,8);
        for(let v=0;v<=2.55;v+=.5)line(pt(0,v,d),pt(1.3,v,d),.102,bronze);
      }
      for(let v=0;v<=2.55;v+=.5)for(let u of [0,1.3])line(pt(u,v,-.51),pt(u,v,.06),.099,oak);
      for(let j=0;j<2;j++){
        const x=-2.56+j*.64,h=.84+j*.86;
        b(x,h-.41,.11,2.28,.86,.96,j?0x744636:0x9b593c,8);
        for(let k of [-1,1]){
          b(x+k*.557,h-.41,.611,1.033,.724,.045,0xaa7753,8);
          b(x+k*.557,h-.41,.67,.193,.031,.083,brass);
        }
      }
      b(2.4,.51,-.14,2.84,1.01,1.34,0x703535,5);
      b(2.38,1.34,-.53,2.75,.71,.29,red,5);
      // Overturned table, legs pointing out of the doorway.
      b(.22,.58,.64,2.44,1.15,.122,oak,8);
      for(const x of [-.87,1.31])for(let y of [.123,1.047])line([x,y,.64],[x-.12,y-.048,1.58],.115,bronze);
      for(let j=0;j<14;j++){
        const x=-1.85+rand()*3.7,d=1.02+rand()*1.14;
        b(x,.087,d,.344,.174,.26,j%2?red:ivory,5);
        b(x,.18,d,.371,.038,.29,bronze);
      }
      for(let j=0;j<41;j++){
        const x=rand()*5-2.5,d=1.02+rand()*2.49;
        m.tri([x,.026,d],[x+.094,.022,d-.154],[x-.092,.016,d-.09],j%3?glass:bone,27);
      }
      reset();
      band(-5.41,-8,1.65,8,3.2);
      band(-4.03,-8,.98,4.14,1.18);band(-3.43,-8,.72,4.14,.27);
      light(-3.09,2.96,-8,5.6,0xffbd76,0);
    }
    // The rear rank shares the photographed pantry labels. Break the
    // silhouette with individual folded cartons, jars and necks in front.
    function stockRow(x,y,z,w,type,variant,scale=1){
      const row=packages[type],h=[.361,.304,.194,.265][type]*scale;
      const count=Math.ceil(w/1.76);
      for(let j=0;j<count;j++){
        const a=x+w*(j/count-.5),d=a+w/count;
        const i=variant%3+2;
        wrap([a,y,z],[d,y,z],[d,y+h,z],[a,y+h,z],row[i],row[0],row[row.length-1-variant%2],row[1],0xe8e5de);
      }
    }
    function gondola(x,z,type){
      const green=0x638d3c,trim=0xebdfcc;
      band(x,z,1.51,10.64,1.954);
      b(x,.103,z,1.382,.206,10.51,iron,10);
      b(x,.969,z,.12,1.938,10.43,0x353934);
      for(let j=-3;j<=3;j++)b(x,.976,z+j*1.733,1.38,1.952,.061,steel,10);
      for(let s of [-1,1]){
        m.at(x,z,s*pi/2,base);
        for(let l=0;l<=4;l++){
          const y=.207+.426*l,d=.72-.036*l;
          b(0,y,d/2,10.41,.044,d,trim,10);
          b(0,y,d,10.41,.064,.03,l?bone:green,10);
          if(l===4)break;
          for(let j=0;j<6;j++){
            const t=type===1&&l<2?3:type;
            const X=(j-2.5)*1.733;
            stockRow(X,y+.023,d-.29,1.664,t,j+l,1.035);
            if(t===0){
              // Profiles instead of a continuous solid across the necks.
              for(let k=-5;k<=5;k++){
                if((j+2*k+l)%9===0)continue;
                const u=X+.144*k,Y=y+.023,Z=d-.091-.062*random(),row=packages[t],i=2+(j+l+Math.floor((k+5)/4))%12;
                const a=[u-.061,Y,Z],e=[u+.061,Y,Z],g=[u+.061,Y+.231,Z],f=[u-.061,Y+.231,Z];
                const D=[u-.026,Y+.325,Z-.026],C=[u+.026,Y+.325,Z-.026];
                wrap(a,e,g,f,row[i]+2,126,row[i+1]-2,346);
                wrap(f,g,C,D,row[i]+2,39,row[i+1]-2,126);
                for(const sign of [-1,1]){
                  const A=sign>0?e:a,B=sign>0?g:f,E=sign>0?C:D;
                  const pt=[u+.052*sign,Y+.231,Z-.093];
                  q(A,B,pt,[pt[0],Y,pt[2]],0x675441);
                  q(B,E,[u+.018*sign,Y+.325,Z-.077],pt,0x765735);
                }
                b(u,Y+.339,Z-.051,.056,.029,.053,l%2?honey:red,10);
              }
              card(X,y,d+.02,.21);
              continue;
            }
            for(let k=-1;k<=1;k++){
              const u=X+k*.54;
              if((l+2*j+k)%7===0)continue;
              const h=[.33,.292,.202,.269][t];
              b(u,y+.023+h/2,d-.166,.504,h,.194,0x5c5140);
              const row=packages[t],i=2+(j+l*3+(k+1))%10;
              const Z=d-.066,Y=y+.023;
              wrap([u-.252,Y,Z],[u+.252,Y,Z],[u+.252,Y+h,Z],[u-.252,Y+h,Z],row[i],row[0],row[i+4],row[1]);
              if(!k)card(X,y,d+.02,.21);
            }
          }
        }
        // End-cap displays face both cross aisles.
        m.at(x,z+s*5.015,s<0?pi:0,base);
        b(0,1.019,.107,1.344,1.962,.121,green);
        for(let j=0;j<4;j++){
          const Y=.199+j*.426;
          b(0,Y,.232,1.386,.053,.29,trim,10);
          stockRow(0,Y+.028,.179,1.3,type,j);
          for(let k=-3;k<=3;k++){
            if(random()<.18)continue;
            grocery(k*.169,Y+.027,.292,type,2*j+k+4,.96);
          }
          card(0,Y,.382,.206);
        }
        reset();
      }
    }
    function apples(x,z){
      band(x,z,1.936,7.88,1.327);
      b(x,.437,z,1.72,.874,7.72,oak,8);
      b(x,.13,z,1.779,.26,7.763,rail);
      for(let s of [-1,1]){
        m.at(x,z,s*pi/2,base);
        for(let j=0;j<7;j++){
          const X=(j-3)*1.11;
          const c=[0xc14929,0xbccb4e,0xffac20,0xa52025,0x7ca438,0xefcb4e,0xe4722a][j];
          b(X,.845,.477,1.076,.164,.88,0x533624,8);
          for(let k of [-1,1]){
            b(X,.92,.477+k*.426,1.091,.267,.048,bronze,8);
            b(X+k*.525,.934,.477,.047,.298,.88,0xcd965b,8);
          }
          // Humped piles, with gaps at the corners of the crates.
          for(let v=0;v<5;v++)for(let u=0;u<6;u++){
            const a=X+(u-2.5)*.165+random()*.021,d=.158+v*.154;
            const r=.079+.015*random(),h=.996+.113*sin(pi*u/5)*sin(pi*v/4)+.037*random();
            if(u===0&&!v&&j%2)continue;
            const C=tint(c,.87+.23*random());
            loft([[-1,.35],[-.35,.916],[.46,1],[.938,.49],[.81,.004]],6,
              ([t,w],q)=>[a+r*w*cos(q),h+t*r,d+r*w*sin(q)],([t],q)=>tint(C,.774+.198*t+.116*cos(q+u)),309);
            if((u+v)%4===0)line([a,h+.067,d],[a+.018,h+.124,d],.011,green);
          }
          if(j%2){
            b(X,1.22,.366,.022,.623,.023,steel);
            b(X,1.538,.381,.458,.27,.031,black);
            m.label(X,1.545,.4,.44,.234,['','ЯБЛОКИ  65','','ГАЛА  84','','ГРУШИ  99'][j],'#fff4d7','#1e2826',0,'plaza');
          }
        }
        reset();
      }
      band(x,z,1.21,5.24,1.71);
    }
    function bakery(x,z){
      band(x,z,1.64,9.264,1.91);
      for(let s of [-1,1]){
        m.at(x,z,pi/2*s,base);
        b(0,.944,0,9.162,1.888,.16,0x6e4226,8);
        for(let j=-3;j<=3;j++)b(1.509*j,.938,.394,.071,1.876,.782,bronze,8);
        for(let k=0;k<4;k++){
          const Y=.218+.424*k;
          b(0,Y,.391,9.11,.072,.781,oak,8);
          b(0,Y+.071,.767,9.11,.122,.041,bronze,8);
          for(let j=-3;j<3;j++){
            const X=(j+.5)*1.51;
            for(let i=-1;i<=1;i++)if(random()>.24)loaf(X+i*.45,Y+.037,.57+.053*cos(i+j),k===2?1:k===3?2:0,k+7*j+i);
            card(X,Y+.058,.791,.204);
          }
        }
        b(0,1.883,.39,9.112,.116,.786,bronze,8);
        b(0,1.816,.647,9.07,.03,.096,0xffcc79,-1);
        reset();
      }
    }
    function coldCase(w,j){
      b(0,1.285,0,w,2.57,.79,rail,10);
      b(0,.193,.578,w,.386,.421,steel,10);
      b(0,2.437,.517,w,.32,.6,0xbac7c7,10);
      b(0,2.32,.831,w,.037,.04,0xc0eaff,-1);
      for(let i=0;i<5;i++){
        const y=.391+.368*i;
        b(0,y,.594,w,.04,.371,bone,10);
        stockRow(0,y+.021,.584,w-.069,1+(i+j)%3,i);
        for(let k=-1;k<=1;k++)card(k*w*.323,y,.78);
      }
      for(let i=0;i<=3;i++){
        const u=(i/3-.5)*w;
        b(u,1.284,.783,.074,2.02,.087,iron,10);
        if(i){
          for(let s of [-1,1])b(u-.054,1.33+s*.328,.824,.137,.037,.083,steel,10);
          b(u-.098,1.33,.862,.037,.716,.083,steel,10);
        }
      }
      for(let i=0;i<4;i++)b(0,.071+i*.071,.796,w-.12,.023,.019,iron);
    }
    function trolley(x,z,a){
      m.at(x,z,a,base);
      for(let s of [-1,1]){
        for(let v of [-.314,.347]){
          disc(s*.218,.071,v,.071,rail,0,9);
          line([s*.218,.064,v],[s*.218,.228,v],.052,steel,10);
        }
        line([s*.218,.182,-.397],[s*.218,.182,.394],.044,iron);
        line([s*.218,.193,.292],[s*.241,.937,.514],.047,steel,10);
        line([s*.218,.208,-.321],[s*.224,.498,-.267],.035,steel);
        for(let k=0;k<4;k++){
          const y=.441+k*.122,w=.22+.015*k;
          line([s*w,y,-.479],[s*w,y,.381],.023,steel,10);
          line([-.22,y,s<0?-.479:.381],[.22,y,s<0?-.479:.381],.021,steel,10);
        }
        for(let k=0;k<9;k++){
          const v=-.471+.105*k;
          line([s*.218,.447,v],[s*.267,.816,v],.012,steel,10);
        }
      }
      b(0,.444,-.049,.463,.023,.839,steel,10);
      b(0,.931,.516,.548,.055,.061,0x82a434);
      grocery(.087,.456,.208,1,1);grocery(-.097,.456,.128,0,4);
      reset();band(x,z,.991,1.311,.984);
    }
    function marketHall(){
      const mint=0x7b9f3c;
      tiles(-20,11,N,-58,0xbfc4b6,11);
      tiles(-20,-W,-58,-50,0xbfc4b6,11);
      tiles(W,11,-58,-50,0xbfc4b6,11);
      across(N,-20,11);along(-20,N,-50);along(11,N,-50);
      across(-50,-20,-W);across(-50,W,11);
      b(0,3.52,-50,10.7,1.12,.47,mint);
      sign(0,3.51,-49.73,6.45,.87,'ВИКТОРИЯ','#e8f4cd','#558337');
      for(const [x,i] of [[-17,1],[-12.6,2],[-7.9,3],[7.9,4]]){
        band(x,-54.5,1.57,5,1.548);
        m.at(x,-54.5,0,base);
        b(0,.481,0,1.372,.962,4.846,mint);
        b(0,.15,0,1.397,.3,4.9,iron,10);
        b(0,.956,0,1.43,.078,4.951,steel,10);
        b(0,1.004,-.82,1.297,.03,3.124,rail);
        for(let s of [-1,1])b(s*.684,1.016,0,.057,.118,4.894,steel,10);
        till(.206,.998,1.08);
        b(-.53,2.015,1.5,.049,2.103,.049,steel,10);
        b(-.53,2.862,1.5,.526,.591,.176,mint);
        sign(-.53,2.862,1.61,.451,.474,String(i),'#ffffff','#568a37');
        for(let j=0;i>1&&j<i;j++)grocery(j*.207-.295,1.019,-.907+.262*sin(4*j),j%4,i*2);
        reset();band(x-.53,-53,.525,.25,3.16);
      }
      sign(0,3.51,-50.269,6.45,.87,'ВЫХОД ↑','#fff6df','#333034',pi);
      for(const x of [-14.45,-9.76,8.225]){
        b(x,2.027,-50.159,4.14,3.844,.131,green);
        sign(x,3.27,-50.259,3.38,.568,'ВИКТОРИЯ','#e8f4cd','#558337',pi);
        for(let j=0;j<5;j++){
          const X=x+(j-2)*.753;
          b(X,1.371,-50.395,.744,2.741,.453,steel,10);
          for(let k=0;k<4;k++){
            const Y=.382+k*.664;
            b(X,Y,-50.642,.695,.63,.064,(k+j)%4?0xdbdfd5:mint);
            b(X+.261,Y,-50.692,.061,.14,.046,black);
            card(X,Y+.178,-50.676,.192);
          }
        }
        band(x,-50.365,4.19,.751,3.94);
        light(x,2.62,-51.715,5.51,0xc0e5ff,0);
      }
      for(let x of [-12.22,-11.31,-10.4])trolley(x,-58.63,.028);
      trolley(-4.83,-60.142,-.37);
      trolley(5.61,-75.12,.42);
      for(let x=-17;x<11;x+=6)for(let z=-92;z< -50;z+=7)lamp(x,z,0xd3e9ff,3.8);
      for(let j=0;j<6;j++)for(const z of [-85,-68]){
        const x=[-16,-11,-6,-1,4,8][j],fresh=x===-6&&z===-68,bread=x===4&&z===-68;
        const t=[2,3,1,0,3,1][j],label=fresh?'ФРУКТЫ':bread?'ХЛЕБ':['КОНСЕРВЫ','БАКАЛЕЯ','МОЛОКО','НАПИТКИ','ЧАЙ','СОКИ'][j];
        if(fresh)apples(x,z);
        else if(bread)bakery(x,z);
        else gondola(x,z,t);
        for(const s of [-1,1]){
          const v=z+s*4.76;
          b(x,3.073,v,2.421,.522,.113,mint);
          for(const k of [-1,1])b(x+k,3.67,v,.04,.924,.04,iron);
          sign(x,3.089,v+.068*s,2.39,.449,label,'#fffada','#56742e',s===1?0:pi);
          sign(x,3.089,v-.068*s,2.39,.449,label,'#fffada','#56742e',s===1?pi:0);
          overhead.push([x-1.23,x+1.23,v-.11,v+.11,2.8]);
        }
      }
      for(let j=0;j<10;j++){
        m.at(-18.45+3.1*j,N+.545,0,base);coldCase(3.069,j);
      }
      reset();band(-4.5,N+.741,31,1.483,2.6);
      b(-4.5,3.28,N+.308,30.791,1.29,.34,mint);
      for(let j=0;j<3;j++)sign(-15+j*10.47,3.28,N+.497,5.26,.727,['МОЛОКО','СЛИВОЧНОЕ МАСЛО','СЫРЫ'][j],'#fff5d7','#769733');
      for(let s of [-1,1]){
        const x=s>0?-19.454:10.454;
        for(let j=0;j<11;j++){
          const v=-92.57+3.111*j;
          m.at(x,v,pi/2*s,base);
          coldCase(3.086,j);
          b(0,3.244,-.052,3.11,1.411,.206,j%2?mint:green);
          if(j%2)cover(0,3.26,.058,2.82,1.231,3);
        }
        reset();band(x+.19*s,-77.01,1.49,34.232,2.671);
      }
    }
    function marketTraces(){
      // The first checkout has a full belt of the same jar. The last
      // jar in each row is open, with the three lids stacked by the rail.
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)grocery(-17.21+j*.213,1.019,-55.72+k*.23,2,1);
      for(let j=0;j<3;j++){
        const x=-16.592,v=-55.72+j*.23;
        round(x,1.019,v,.064,.064,.18,0x8c512e);
        round(x,1.199,v,.059,.059,.014,honey);
        round(x,1.213,v,.054,.054,.003,0xb16919,16);
        for(let k=0;k<8;k++){
          const a=k*.291;
          line([x+.031*cos(a),1.22,v+.031*sin(a)],[x+.031*cos(a+.291),1.22,v+.031*sin(a+.291)],.013,0x542511);
        }
        for(let k of [-1,1])flat(x+.083,1.021,v+k*.024,.031,.011,honey);
        round(-16.56,1.019+j*.019,-55.94,.068,.068,.019,brass);
      }
      observe([-16.38,1.193,-55.61],pi/2,[-16.84,1.22,-55.49,.89,.73,1.32],
        'Осмотреть кассовую ленту','Три банки открыли. В каждой одинаковый след от пальца.','scanner');
      // One fogged pane in the dairy cabinet. An open palm and five
      // streaks run down its inner surface.
      const x=.15,z=N+1.403;
      b(x,1.334,z,.898,1.839,.021,0x8fb8bf,6);
      for(let j=0;j<27;j++){
        const h=.08+.21*abs(sin(j*2.7));
        b(x-.428+j*.033,2.25-h/2,z+.014,.032,h,.008,0xd1e4dc,6);
      }
      for(let a of [-1,1]){
        const u=x+a*.209,y=1.56+a*.087;
        disc(u,y,z+.024,.085,0x1e3943,6);
        for(let i=0;i<5;i++){
          const w=(i-2)*.046*a,h=[.048,.166,.196,.183,.143][i];
          const X=u+w*1.37;
          line([u+w*.65,y+.02,z+.026],[X,y+h,z+.026],.032,0x233d47);
          disc(X,y+h,z+.042,.016,0x233d47);
          b(u+w*.72,y-.18,z+.021,.012,.33+.17*cos(i),.006,0x59818e);
        }
      }
      light(x,2.28,z+.52,2.14,0x99ecff,0);
      observe([x,1.56,z+.058],0,[x,1.584,z,.99,.14,-.12],
        'Приглядеться к инею','С моей стороны стекло сухое. Ладони отпечатались изнутри.','glass');
    }
    function foodCourt(){
      tiles(-19,12,-82,-64);
      tiles(-W,W,-64,-53);
      across(-82,-19,12);along(-19,-82,-64);along(12,-82,-64);
      across(-64,-19,-W);across(-64,W,12);
      along(W,-64,-53);
      // Narrow access to the bookstore in the return of the food court.
      bay(-1,-64,-53,14,'БУКВОЕД','#1e202b','book');
      for(let x=-16;x<12;x+=6)for(let z=-78;z< -54;z+=7)if(abs(x)<=W||z<-64)lamp(x,z);
      for(let j=0;j<5;j++){
        const x=-15.54+j*5.96;
        for(let k=-7;k<=7;k++)b(x+k*.382,.564,-79.661,.294,.973,.057,j%2?bronze:rust,8);
        till(x+1.904,1.119,-80.287);
        b(x,3.042,-81.445,5.893,.114,.877,oak,8);
        b(x,2.971,-81.116,5.73,.038,.071,ivory,-1);
        light(x,2.743,-80.416,5.31,0xffcd94,0);
        // Security shutters behind the counter leave the menus visible.
        for(let j=0;j<7;j++)b(x,1.16+j*.176,-81,5.91,.083,.061,steel,10);
        for(let k of [-1,0,1])b(x+k*2.88,1.73,-81,.081,1.39,.069,iron);
        solid(x,-80.8,5.94,2.24,1.03,j%2?oak:0xa44e32);
        b(x,1.074,-80.8,5.95,.088,2.34,bronze);
        b(x,2.16,-81.84,5.8,1.91,.132,0x283336);
        sign(x,3.36,-81.8,5.63,.69,['Багет и Кофе','Китайский вкус','WOKmania','Блинница','Пышка'][j],'#fff4d6',j%2?'#a43e2a':'#345647');
        for(let k=-2;k<=2;k++){
          b(x+k,2.24,-81.733,.92,1.42,.09,k%2?green:rust);
          disc(x+k,2.46,-81.67,.31,ivory);disc(x+k,2.46,-81.658,.23,bronze);
          for(let r=0;r<3;r++)b(x+k,1.71+r*.116,-81.67,.67,.048,.025,bone);
          round(x+k,1.118,-80.02,.08,.157,.117,ivory,10);
        }
      }
      // A single pager off the charging stack is still lit.
      const pager=-16.72;
      b(pager-.29,1.16,-79.95,.421,.084,.359,black);
      for(let i=0;i<7;i++){
        const y=1.204+i*.064;
        b(pager-.29,y+.033,-79.95,.35,.064,.24,rail);
        b(pager-.29,y+.034,-79.822,.319,.026,.014,red);
        display(pager-.29,y+.034,-79.811,'0'+(7-i),.023,milk);
      }
      b(pager+.14,1.165,-79.813,.342,.094,.233,red);
      b(pager+.14,1.298,-79.896,.291,.214,.055,black);
      display(pager+.14,1.302,-79.863,'00',.067,0xff7034);
      for(let i=-1;i<=1;i++)round(pager+.14+i*.089,1.212,-79.76,.021,.021,.017,0xff5232);
      light(pager,2.16,-79.43,2.67,warm,0);
      observe([pager,1.29,-79.653],0,[pager-.058,1.366,-79.84,.878,.236,.13],
        'Проверить пейджер','Нулевой заказ готов. А у окошка с той стороны решётка.','pager');
      // The tables keep the cross aisle clear on the way to the food court.
      for(const x of [-15,-10,-5,4,9])for(const z of [-76,-72,-68]){
        const c=[0xb4452b,0x557662,0xcc882b][(x-z)%3];
        round(x,0,z,.35,.35,.08,iron);b(x,.409,z,.177,.818,.177,steel);
        b(x,.814,z,1.31,.088,1.31,bronze,8);
        b(x,.861,z,1.32,.014,1.32,pearl);
        for(let s of [-1,1]){
          const X=x+s*1.04;
          for(let a of [-1,1])for(let u of [-1,1])
            line([X+a*.269,0,z+.269*u],[X+a*.199,.478,z+.208*u],.047,iron);
          m.cushion(X,.487,z,.59,.117,.679,c,.054);
          m.cushion(x+s*1.29,.732,z,.115,.611,.624,c,.052);
        }
        if(x===4&&z===-76){
          // Twelve settings around one saucer. The teaspoons are hands.
          for(let k=0;k<12;k++){
            const a=k*pi/6,u=x+.484*sin(a),v=z-.484*cos(a);
            round(u,.869,v,.103,.119,.022,ivory,16);
            round(u,.891,v,.058,.081,.123,milk,16);
            round(u,1.014,v,.067,.067,.003,0x492c1d,16);
            hoop(u+.075,.956,v,.039,milk,.015,10);
          }
          round(x,.869,z,.133,.178,.028,navy,16);
          for(const [a,d] of [[3.254,.266],[1.361,.359]]){
            line([x,.92,z],[x+sin(a)*d,.932,z-cos(a)*d],.024,steel);
            round(x+sin(a)*d,.925,z-cos(a)*d,.042,.032,.018,steel,12);
          }
          observe([x,.984,z+.589],0,[x,.982,z,.51,1.47,.05],
            'Заглянуть в чашки','Двенадцать чашек по кругу. Ложки показывают то же время, что часы внизу.','ceramic');
        }else if((x-z)%3!==0){
          flat(x,.873,z,.74,.487,red,0,1,1,.13);
          round(x-.128,.875,z,.128,.173,.042,milk);
          round(x+.18,.875,z-.053,.059,.084,.173,random()>.5?red:ivory);
          round(x+.18,1.046,z-.053,.088,.087,.027,milk);
          line([x+.18,1.073,z-.053],[x+.209,1.21,z-.039],.011,red);
        }
        band(x,z,2.71,1.38,.98);
      }
      for(let x of [-15,-5,4,9])for(let z of [-76,-68]){
        const y=2.93+.126*sin(x+z);
        b(x,(4.12+y)/2,z,.031,4.12-y,.031,iron);
        round(x,y,z,.431,.135,.343,0xb9562e,14);
        round(x,y-.026,z,.404,.41,.026,ivory);
        light(x,y-.067,z,3.98,0xffd294,0);
        overhead.push([x-.44,x+.44,z-.44,z+.44,y-.03]);
      }
      for(let v of [-76,-68]){
        planter(-17.72,v);
        m.at(-18.837,v,pi/2,base);
        b(0,2.193,0,5.46,2.56,.127,oak,8);
        cover(0,2.193,.069,5.21,2.33,v===-76?2:0);reset();
      }
      for(let k=0;k<57;k++)b(11.844,1.989,-81.68+k*.31,.096,3.978,.119,bronze,8);
      for(let v of [-78,-73,-69,-65])planter(11.051,v);
    }
    function cinemaSeat(x,z,row,number,coat){
      const shell=0x24212a,trim=0x43202a,velour=0xa22739;
      const dry=hallPhoto.bare[row].includes(number);
      // The back wraps around the shoulders. Its profile includes the
      // lumbar roll, a recessed seam and the cushioned headrest.
      const contour=[[-1,0],[-.91,-.76],[-.66,-1],[0,-1],[.66,-1],[.91,-.76],
        [1,0],[.88,.75],[.56,1],[0,1],[-.56,1],[-.88,.75]];
      const rings=[
        [.34,.19,.076,-.206], [.49,.301,.104,-.245], [.83,.328,.13,-.242],
        [1.01,.336,.105,-.303], [1.034,.329,.099,-.306],
        [1.087,.34,.123,-.316], [1.245,.34,.128,-.345],
        [1.321,.306,.102,-.357], [1.347,.241,.077,-.358], [1.36,.002,.001,-.358]
      ];
      const surface=(profile,[u,v])=>{
        const [h,w,d,offset]=profile;
        return [x+u*w,h,z+offset+d*v+.062*u*u];
      };
      for(let j=1;j<rings.length;j++){
        for(let i=0;i<contour.length;i++){
          const a=contour[i],c=contour[(i+1)%contour.length];
          const color=j===4?trim:j>=8&&!dry?0xceeaeb:i<6?shell:coat?0x28333b:velour;
          q(surface(rings[j-1],a),surface(rings[j-1],c),surface(rings[j],c),surface(rings[j],a),color,j>=8&&!dry?6:i<6?10:5);
        }
      }
      // A low pedestal and a padded waterfall edge leave the gap under
      // the seat open. The brass lock rests on the aisle arm at .616 m.
      b(x,.056,z,.478,.112,.48,shell,10);
      b(x,.234,z,.291,.29,.327,rail,10);
      m.cushion(x,.476,z+.069,.632,.149,.576,coat?0x28333b:velour,.067,5);
      b(x,.399,z+.06,.601,.062,.522,trim,10);
      for(const side of [-1,1]){
        const u=x+.365*side;
        b(u,.297,z+.023,.043,.594,.288,shell,10);
        m.cushion(u,.583,z+.049,.098,.066,.542,0x44333b,.031,10);
        b(u,.541,z+.049,.087,.019,.517,bronze,10);
      }
      // White flecks follow the curved crown and stop at the seam.
      if(!dry)for(let i=0;i<7;i++){
        const u=(i-3)*.075;
        const Z=z-.358+.49*u*u;
        const h=1.365-.13*u*u;
        m.tri([x+u-.036,h,Z-.019],[x+u+.032,h,Z+.016],[x+u,h+.014+.009*sin(row+number+i),Z],0xe8f7ff,6);
      }
    }
    function auditorium(){
      // Foyer and screen 6. The centre block has six seats on one
      // side of the walking aisle, seven on the other. Nine rows.
      const velvet=0x5e2029;
      tiles(W,11,-16,S,velvet,5);
      tiles(11,26,-16,S,0x3e2732,5);
      across(S,W,26,velvet);across(-16,W,26,velvet);
      along(26,-16,S,velvet);
      along(11,-16,-13.7,velvet);along(11,-10.65,S,velvet);
      gate(8.15,-16,0,5.63,'ЗАЛ  7');
      b(8.13,3.42,-10.51,4.3,.73,.11,velvet);
      sign(8.13,3.42,-10.59,4.18,.66,'←   ЗАЛ  6','#ffdb84','#612225',pi);
      sign(8.13,3.42,-10.43,4.18,.66,'ЗАЛ  6   →','#ffdb84','#612225');
      for(let x of [6.38,9.88])b(x,3.98,-10.51,.049,.46,.05,brass);
      sign(10.91,3.04,-12.18,3.18,.68,'ЗАЛ  6','#ffdb84','#612225',-pi/2);
      for(let z of [-12,-6,0,5])lamp(8,z,warm);
      b(11,3.55,-12.18,.28,1.53,3.22,velvet);
      // Lobby light boxes carry the same three films as the programme.
      for(let j=0;j<3;j++){
        const z=-8.19+j*5.31;
        m.at(10.764,z,-pi/2,base);
        b(0,1.933,0,2.081,2.773,.281,brass,10);
        b(0,1.933,.148,2.024,2.715,.028,black);
        cover(0,1.933,.168,1.875,2.571,j);
        for(let s of [-1,1])b(s*.976,1.933,.176,.022,2.642,.017,ivory,-1);
        reset();band(10.789,z,.41,2.11,3.36);
        light(10.066,2.36,z,4.7,0xffc692,0);
      }
      for(let z of [-5.59,-.193,5.04]){
        b(10.33,.218,z,1.081,.436,2.694,rail);
        m.cushion(10.731,.81,z,.325,.906,2.73,red,.106);
        for(let k=-1;k<=1;k++)m.cushion(10.168,.493,z+.9*k,.843,.209,.897,red,.079);
        band(10.319,z,1.204,2.747,1.302);
      }
      band(18.5,7.36,12.76,.49);
      b(18.5,2.1,7.36,12.76,4.07,.31,black);
      b(18.5,2.22,7.18,11.46,3.29,.061,0xbacbce,6);
      // Light reaches the blank cloth only once the seat drops.
      b(18.5,2.22,7.135,11.38,3.21,.021,0x354854,10);
      for(const x of [11.25,25.75]){
        band(x,-1.34,.46,17.4);
        const side=x<15?1:-1;
        // Pleated acoustic curtains with a dark lower rail and brass trim.
        for(let j=0;j<100;j++){
          const z=-10.04+j*.174;
          const p=(i,y)=>[x+side*(.064+.117*cos(i*pi*.5)),y,z+(i-j)*.174];
          q(p(j,0),p(j+1,0),p(j+1,4.31),p(j,4.31),j%4<2?0x762537:0x471727,5);
        }
        b(x+side*.173,.122,-1.34,.097,.244,17.4,rail,10);
        b(x+side*.173,3.853,-1.34,.079,.047,17.4,brass,10);
        for(let j=0;j<6;j++){
          const z=-9+j*2.7;
          b(x+side*.163,.426,z,.112,.373,.414,rail,10);
          b(x+side*.224,.415,z,.021,.224,.267,0xff9936,-1);
          b(x+side*.23,.539,z,.072,.054,.469,brass,10);
          light(x+side*.81,.69,z,4.2,0xe68853,0);
        }
      }
      for(const x of [12.42,24.58]){
        b(x,2.1,7.035,.668,4.18,.24,velvet,5);
        b(x+(x<18?.328:-.328),2.1,6.897,.022,4.18,.031,brass,10);
      }
      b(18.5,.329,7.09,11.44,.218,.25,rail,10);
      for(const x of [17.36,19.624])flat(x,.018,-2.14,.051,17.8,0xc17b4a,5);
      for(let j=0;j<9;j++){
        const z=2.93-j*1.52;
        for(let k=0;k<13;k++){
          const x=12.92+k*.786+(k>=6?1.64:0);
          const coat=j===5&&k===12;
          cinemaSeat(x,z,j,k+1,coat);
          if(coat){
            // Wet lapels and a belt draped over the back of seat 13.
            const cloth=(u,[h,d,w])=>[x+u*w,h,z+d+.072*u*u+.021*cos(u*13+h*3)];
            const folds=[[.49,-.51,.335],[.76,-.48,.312],[1.16,-.495,.337],
              [1.32,-.472,.318],[1.386,-.392,.263],[1.378,-.29,.223],
              [1.26,-.176,.287],[1.06,-.153,.304],[.71,-.085,.319],[.536,.062,.28]];
            for(let i=1;i<folds.length;i++)for(let v=0;v<12;v++){
              const a=v/6-1,c=a+1/6;
              q(cloth(a,folds[i-1]),cloth(c,folds[i-1]),cloth(c,folds[i]),cloth(a,folds[i]),
                tint(0x384d59,.94+.15*cos(v*2)),5);
            }
            for(const s of [-1,1]){
              const u=x+s*.273;
              m.cushion(u,.965,z-.423,.147,.798,.168,0x2d3e49,.069,5);
              m.cushion(u,.552,z-.488,.116,.112,.156,0x526576,.035,5);
              const collar=[x+s*.135,1.39,z-.392];
              q(collar,[x+s*.224,1.32,z-.444],[x+s*.19,1.198,z-.529],[x+s*.039,.976,z-.524],0x526875,5);
              line(collar,[x+s*.039,.976,z-.524],.018,0x283b47);
            }
            b(x,.76,z-.501,.62,.062,.084,0x536269,5);
            b(x+.06,.76,z-.551,.127,.072,.036,brass);
            for(let v=0;v<3;v++)disc(x,.94-v*.156,z-.54,.021,brass,10,8);
          }
        }
        // Keep a passable gap between rows.
        band(14.885,z-.02,4.72,.736,1.38);
        band(21.634,z-.02,5.52,.736,1.38);
      }
      light(18.4,2.51,6.42,10.48,0xb8dffa,0);
      light(24.68,2.62,-5.6,4.35,0xc0e1fb,0);
      light(18.2,2.8,-11.2,6.81,0xa88b90,0);
      light(18.4,3.3,-4.42,8.48,0x7187b3,0);
      for(let x of [14,18.48,23])b(x,2.95,-15.86,1.51,.64,.19,black);
      light(18.52,2.73,-15.42,7.95,0x98b7cf,0);
      b(18.48,2.95,-15.72,.31,.29,.12,0x354350,10);
      // The service shelf under the left projection port.
      b(14,1.064,-15.58,2.26,2.128,.574,rail);
      band(14,-15.493,2.26,.786,2.13);
      b(14,1.386,-15.274,2.08,1.268,.079,0x566062,10);
      for(let a of [-1,1]){
        const x=14+.506*a;
        disc(x,1.463,-15.212,.412,steel,10,32);
        disc(x,1.463,-15.207,.386,iron,10,32);
        for(let i=0;i<6;i++){
          const t=i*pi/3;
          line([x,1.463,-15.192],[x+.386*sin(t),1.463+.386*cos(t),-15.192],.059,steel,10);
        }
        disc(x,1.463,-15.154,.121,brass,10);
        disc(x,1.463,-15.147,.062,black);
        // Both leaders wind outward instead of passing through the gate.
        const end=x+.398*a;
        b(end,.733,-15.136,.122,1.463,.022,0x352021);
        for(let j=0;j<15;j++){
          const y=.05+.098*j;
          face(end,y,-15.122,.086,.084,0x905e37);
          for(let k of [-1,1])face(end+k*.052,y,-15.121,.012,.029,pearl);
        }
      }
      // A hooded strip catches the rims of both reels from the doorway.
      b(14,2.16,-15.21,2.15,.095,.34,rail,10);
      b(14,2.122,-15.054,1.96,.041,.045,0xffcb82,-1);
      light(14,2.066,-14.77,3.96,0xffc981,0);
      observe([14,1.42,-15.11],0,[14,1.298,-15.192,2.19,.259,-.078],
        'Осмотреть катушки','Оба конца плёнки на полу. А за стеклом что-то крутится.','reel').display=[13.494,base+1.846,-15.19];
      action('inspect',24.99,-4.67,[24.29,1.22,-4.78],pi/2,{id:'cinemaSeat',viewCos:.055,display:[23.87,base+1.39,-5.02],label:'Проверить карман плаща'});
    }
    function parking(){
      floor(-1);
      const grey=0x878884,amber=0xeaa339;
      // Keep the angled edge of the parking bays. The exit grille closes
      // the nine-metre opening here, before the long return behind СИН.
      const slope=.407,side=z=>7+(z-N)*slope,turn=pit;
      const end=side(turn),exit=end-4.5;
      tiles(-21,7,N,turn,grey,6);
      along(-21,N,turn,grey);across(N,-21,7,grey);
      across(turn,-21,-edge,grey);across(turn,edge,end,grey);
      gate(-10,turn-.12,pi,7.6,'СИН');
      q([7,0,turn],[end,0,turn],[7,0,N],[7,0,N],grey,6,4,(turn-N)/4);
      q([7,H-.2,N],[7,H-.2,N],[end,H-.2,turn],[7,H-.2,turn],0x686966,6,4,(turn-N)/4);
      cameraZone(7,end,N,turn);
      const mid=(N+turn)/2,length=(turn-N)*hypot(1,slope);
      m.at(side(mid),mid,Math.atan(slope),base);
      b(0,2.06,0,.24,4.12,length+.16,grey,6);
      b(0,1.05,0,.26,.39,length,amber);
      reset();
      const count=Math.ceil((turn-N)/.69),d=(turn-N)/count;
      for(let j=0;j<count;j++){
        const z=N+(j+.5)*d;
        band(side(z),z,.26+slope*d,d);
      }
      gate(exit,turn-.19,pi,8.7,'ВЫЕЗД ЗАКРЫТ','#942e23');
      // Reflective strip on the grille and a stop line on the concrete.
      b(exit,1.16,turn-.31,8.54,.22,.06,red,10);
      for(let i=-5;i<=5;i++)b(exit+i*.78,1.16,turn-.345,.39,.2,.014,ivory);
      flat(exit,.014,turn-1.11,7.5,.23,ivory);
      for(let z=-91;z<turn;z+=6.4){
        const x=side(z)-4.5;
        lamp(x,z,blue,3.72);
        flat(x,.012,z,.127,2.66,ivory,0,1,1,-Math.atan(slope));
      }
      for(let x of [-18,-11,-4,3,9])for(let z=-92;z< -56;z+=7.8){
        if(x>side(z)-1.5)continue;
        lamp(x,z,blue);
      }
      // Marked 2.6 x 5 m bays around a through aisle. No moving vehicles.
      for(let x of [-17.6,-4.72,1.04]){
        for(let j=0;j<=12;j++){
          const z=-92+j*2.6;
          flat(x,.014,z,5,.099,ivory);flat(x+2.45,.013,z,0.1,2.63,ivory);
          if(j%4===0){
            const u=x-2.27;
            b(u,2.06,z,.66,4.12,.66,grey,6);b(u,1.41,z,.69,1.65,.69,amber);
            for(let k=0;k<=3;k++)b(u,.77+.38*k,z,.705,.181,.705,rail);
            band(u,z,.71,.71);
          }
        }
      }
      for(const [x,z,c,plate] of [[-17.6,-90.7,0xa3a5a9,'Е 671 АУ  39'],[-4.72,-80.3,0x4c5a6c,'С 964 ТР  39'],[1.04,-67.3,0x803633,'Р 236 СО  39']]){
        m.at(x,z,x< -10?pi/2:-pi/2,base);
        sedan(m,false,0,c,plate);line([-.42,.82,-.8],[-.425,.88,-.49],.043,rail);reset();
        band(x,z,4.71,2.22,1.53);
      }
      for(let x of [-13,-9,5])for(let k of [0,1])b(x+k*.31,3.42,-75,.21,.23,37,k?iron:rust,10);
      for(let z=-93;z<-57;z+=5)b(-6,3.71,z,29.9,.86,.46,grey,6);
      // Twin tread marks lead from the closed exit to the far bay. At
      // the back wall they turn straight up, without a gap at the skirting.
      for(let a of [-1,1]){
        const x=5.7+a*.743;
        for(let i=0;i<80;i++){
          const t=i/80,v=N+.139+34.8*t,u=x+11*t**3;
          flat(u,.025,v,.241,.413,0x211e24,0,1,1,-Math.atan(.947*t*t));
        }
        b(x,1.966,N+.107,.241,3.932,.012,0x211e24);
        for(let j=0;j<20;j++){
          const y=.098+.194*j;
          for(let k of [-1,1])line([x,y,N+.113],[x+k*.108,y+.065,N+.113],.035,0x544e4c);
        }
      }
      light(5.7,2.52,N+1.97,5.91,blue,0);
      observe([5.7,1.31,N+.132],0,[5.7,1.245,N+.121,2.81,.81,-.15],
        'Проследить колею','Следы шин по стене уходят под самый потолок.','hum');
      gate(-10,N+.25,0,7,'ЛЕНИНСКИЙ  •  ВЪЕЗД');
      // Entry dispenser on the gate, with a continuous accordion of passes.
      const unit=-11.9;
      b(unit,1.12,N+.632,.76,2.24,.42,amber);
      b(unit,1.631,N+.861,.631,.916,.063,rail);
      b(unit,1.82,N+.902,.512,.24,.048,0x244348);
      display(unit,1.82,N+.931,'06:13',.055,0xbcf59f);
      b(unit,1.419,N+.927,.357,.07,.092,black);
      for(let i=0;i<9;i++){
        const y=1.414-i*.149,z=N+.971+i*.033;
        const u=.092*(i%2),v=.092-u;
        q([unit-.112,y,z+u],[unit+.112,y,z+u],[unit+.112,y-.149,z+.033+v],[unit-.112,y-.149,z+.033+v],i%2?pearl:milk);
        for(let k of [-1,1])b(unit+.082*k,y-.074,z+.071,.015,.069,.021,red);
        for(let k=-5;k<=5;k++)b(unit+k*.011,y-.074,z+.071,k%3?.004:.008,.029,.022,rail);
      }
      for(let k=0;k<8;k++)flat(unit+.064*sin(k),.013+k*.009,N+1.37+.061*k,.21,.139,ivory,0,1,1,.62*sin(k));
      band(unit,N+.714,.78,.573,2.24);
      band(unit,N+1.191,.32,.52,1.42);
      light(unit,2.56,N+1.69,4.87,warm,0);
      observe([unit,1.389,N+1.196],0,[unit,1.437,N+.941,1.389,.223,.182],
        'Проверить автомат на въезде','Талоны слиплись гармошкой. На всех один штрихкод.','ticket');
      sign(0,3.27,pit-.16,3.32,.56,'↑  В ТОРГОВЫЙ ЦЕНТР','#ffefcc','#32594c',pi);
      b(0,3.33,pit-.09,3.58,1.63,.18,steel);
      action('inspect',-8.76,-80.3,[-7.42,.53,-80.3],-pi/2,{label:'Заглянуть под бампер',line:'Талая вода ещё капает с бампера. До выезда тянется только одна колея.'});
      for(let k of [-1,1])for(let j=0;j<24;j++)flat(-10.4+k*.72,.018,-94+j*.59,.181,.52,0x484748);
    }
    // Reuse the same 24 risers for the mesh and the collision profile.
    // The parking stair rises in the opposite direction from the escalators.
    function flight(parking){
      const start=parking?pit:foot,dir=parking?1:-1,end=start+dir*pitch*steps;
      for(let j=0;j<steps;j++){
        const z=start+dir*(j+.5)*pitch,y=deck*(j+1)/steps;
        b(0,y-.098,z,edge*2,.196,pitch,parking?steel:iron,10);
        flat(0,y+.004,z-dir*(pitch/2-.022),2*edge,.043,0xf2bb46);
        if(!parking)for(let s of [-1,1])for(let k=1;k<=11;k++)
          flat(s*edge*k/12,y+.002,z,.017,pitch,k===1||k===11?0xe2b945:black);
      }
      for(let x of [-edge,0,edge]){
        for(let [y,w,c] of [[-.16,.24,bronze],[.19,.137,steel],[.98,.113,rail]])
          line([x,y,start],[x,y+deck,end],w,c);
        for(let j=0;j<=8;j++)b(x,.54+j*deck/8,start+(end-start)*j/8,.054,.91,.057,steel);
        for(let j of [.28,.87])line([x,j,start],[x,deck+j,end],.043,brass);
      }
    }
    function railEnd(z){
      band(0,z,edge*2,.158,1.06);
      for(let x=-1.68;x<1.8;x+=.56)b(x,.53,z,.053,1.06,.062,steel);
      for(let y of [.11,.43,.72,1.04])b(0,y,z,edge*2,.064,.093,rail);
    }
    parking();
    along(-edge,pit,ramp,steel);along(edge,pit,ramp,steel);solid(0,ramp,edge*2,.18,deck-.46,steel,6);
    band(0,(pit+ramp)/2,.135,ramp-pit);
    flat(0,0,(pit+ramp)/2,edge*2,ramp-pit,steel,10);
    flight(true);
    for(let i=0;i<3;i++){
      floor(i);
      const n=[-58,-46,-53][i];
      // The central void separates two uninterrupted walking aisles.
      tiles(-W,-edge,n,S);tiles(edge,W,n,S);
      tiles(-edge,edge,foot,S);
      tiles(-edge,edge,i?n:ramp,landing);
      if(!i){
        flat(0,0,(landing+foot)/2,edge*2,foot-landing,steel,10);
        b(0,H/2,landing+.07,edge*2,H,.14,iron,10);
        for(let x of [-edge,edge])m.tri([x,0,foot],[x,H,landing],[x,0,landing],steel,10);
        tiles(-edge,edge,n,pit);
        b(0,H-.12,(ramp+pit)/2,edge*2,.16,ramp-pit,pearl,0);
        railEnd(pit);
        band(0,(ramp+pit)/2,.144,ramp-pit+.1,1.06);
        for(let x of [-edge,edge]){
          band(x,(ramp+pit)/2,.15,ramp-pit,1.06);
          for(let j=0;j<11;j++)b(x,.54,pit+j*.766,.061,1.08,.063,steel);
          for(let h of [.28,.59,1.04])b(x,h,(ramp+pit)/2,.087,.07,ramp-pit,rail);
        }
        b(0,3.54,ramp,3.64,1.19,.16,iron);
        sign(0,3.37,ramp+.109,3.56,.64,'↓  −1   ПАРКИНГ','#fffbe1','#28557d');
        light(0,.71,-53,5.71,blue,0);
      }
      for(let s of [-1,1]){
        for(const x of [2.28,5])flat(x*s,.009,(S+n)/2,.156,S-n,bronze,11,1,25);
        for(let z=S-2.51;z>n;z-=5.81)lamp(s*3.4,z,i===1?blue:warm,3.41);
        for(const z of [-14,-30,i===1?-37.61:-41]){
          const x=s*4.82;
          b(x,2.06,z,.55,4.12,.53,pearl);
          for(let y of [.642,1.612,2.592,3.54])b(x,y,z,.561,.024,.541,brass,10);
          b(x,.3,z,.6,.6,.6,bronze);
          band(x,z,.61,.61);
        }
      }
      // Travertine piers with a kick plate, cornices and recessed downlights.
      for(let s of [-1,1]){
        const d=S-n;
        b(s*4.771,3.918,(S+n)/2,1.103,.398,d,0xd1c2ac);
        b(s*4.202,3.813,(S+n)/2,.057,.058,d,brass,10);
        b(s*4.293,3.707,(S+n)/2,.088,.031,d,0xffdfad,-1);
        for(let v=n+1;v<S;v+=2.21)round(s*4.61,3.694,v,.114,.122,.037,milk);
        for(let v of [-12.94,-29.02,i===1?-36.51:-39.96])planter(s*4.596,v);
      }
      for(let x of [-edge,0,edge])band(x,(landing+foot)/2,.135,foot-landing);
      if(i===2)for(let x of [-edge,edge]){
        for(let j=0;j<=8;j++)b(x,.54,landing+j*.96,.061,1.08,.063,steel);
        for(let h of [.28,.59,1.04])b(x,h,(foot+landing)/2,.087,.07,foot-landing,rail);
      }
      if(i!==1)railEnd(i?foot:landing);
      if(i<2){
        flight(false);
        for(let z of [foot+.58,landing-.58])flat(0,.018,z,edge*2,1.15,steel,10);
      }else{
        for(let s of [-1,1]){
          const x=s*edge;
          q([x,H-.11,landing],[0,H+1.14,landing],[0,H+1.14,foot],[x,H-.11,foot],0x6382a2,27,2,9);
          for(let j=0;j<=6;j++){
            const z=landing+j*(foot-landing)/6;
            line([x,H-.12,z],[0,H+1.14,z],.086,ivory);
            line([x,H-.12,z],[0,H+.03,z],.063,steel);
          }
          for(let z of [landing,foot])m.tri([0,H+1.14,z],[x,H-.11,z],[0,H-.11,z],glass,27);
        }
      }
      for(let z of [-16,-28]){
        b(0,3.46,z,3.52,.68,.141,iron);
        for(let s of [-1,1])b(s,3.93,z,.04,.47,.04,steel);
        sign(0,3.47,z+.1,3.48,.63,['ВИКТОРИЯ   •   −1  P ↑','ЧАСЫ   •   ZARINA ↑','ФУД-КОРТ   •   КНИГИ ↑'][i]);
        sign(0,3.47,z-.1,3.48,.63,['ВЫХОД ↑','DNS ↑','КАРО   •   КАССЫ ↑'][i],'#fff6df','#333034',pi);
      }
      if(i!==1)across(S,-W,W,i===2?0x492127:pearl);
      if(i===0){
        marketHall();marketTraces();
        shopfront(-1,-4,S,'Sunlight',2);
        wreck();
        shopfront(-1,-22,-12,'MANAS',3);
        shopfront(-1,-32,-22,'KDmarket',0);
        bay(-1,-40,-32,10.2,'Марципановый домик','#aa222b','sweet');
        gate(-W,-45,pi/2,10,'585 • Золотой');
        shopfront(1,-13,S,'zolla',0);
        shopfront(1,-22,-13,'Л’Этуаль',2);
        gate(W,-27,-pi/2,10,'KDLINZA.RU');
        shopfront(1,-41,-32,'Lady Collection',3);
        shopfront(1,-50,-41,'РИГЛА',4);
        for(let s of [-1,1])for(let j=0;j<3;j++){
          const x=s*(2+1.33*j);
          b(x,1.94,S-.123,1.31,3.85,.04,0x48677f,27);
          b(x-.66,1.94,S-.18,.051,3.87,.074,steel);
        }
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
        lift();gate(0,n,0,2*W,'СНЕЖНАЯ  КОРОЛЕВА');
        shopfront(-1,-18,S,'Love Republic',3);
        gate(-W,-23.5,pi/2,11,'Это Ты');
        shopfront(-1,-38,-29,'Дефиле',4);
        bay(-1,-46,-38,12.86,'ZARINA','#332a33','coat');
        bay(1,-12,S,23.5,'DNS','#c2551c','tech');
        shopfront(1,-21,-12,'Milavitsa',1);
        gate(W,-24,-pi/2,6,'ALBA');
        shopfront(1,-36,-27,'Glenfield',3);
        shopfront(1,-46,-36,'Clasna',1);
        // A watch kiosk at the turn. The middle clock points back to the cinema.
        b(0,.494,-42.65,2.49,.988,.91,oak,8);band(0,-42.65,2.49,.91,1.06);
        for(let j=-1;j<=1;j++){
          const x=0+j*.74;
          b(x,1.32,-42.6,.08,.72,.26,brass);
          disc(x,1.62,-42.53,.327,brass,10,20);
          disc(x,1.62,-42.5,.276,bone,0,20);
          for(let a of [3.23,1.36])line([x,1.62,-42.47],[x+(a>3?.137:.209)*sin(a),1.62+(a>3?.137:.209)*cos(a),-42.47],!j&&a<3?.063:.024,black);
        }
        sign(0,.63,-42.169,2.12,.39,'РИТМ ВРЕМЕНИ');
        action('inspect',0,-42.02,[0,1.62,-42.42],0,{label:'Сверить часы',effect:'winder',line:'Крайние остановились в шесть тринадцать. На средних вместо минутной стрелки — полоска фотоплёнки.'});
      }else{
        // Cinema on the north end, bookshop and food court to the south.
        b(5.4,3.4,-12.1,.19,.86,3.88,0x5e2029);
        for(let v of [-10.45,-13.75])b(5.4,3.99,v,.059,.52,.056,steel);
        sign(5.28,3.4,-12.1,3.71,.76,'ЗАЛ  6','#fff4d8','#621c24',-pi/2);
        sign(0,3.22,S-.163,8.36,.86,'КИНО    КАРО ФИЛЬМ    ТЕАТР','#fff0d6','#621c24',pi);
        flat(0,.017,5.29,11.44,4.52,0x913339,5,4,2);
        for(let s of [-1,1]){
          const x=4.56*s;
          b(x,1.34,S-.22,2.31,2.68,.21,black);
          for(let k of [-1,1]){
            b(x+k*.536,1.28,S-.37,1.032,2.51,.091,red,8);
            b(x+k*.53,1.11,S-.43,.94,.062,.07,brass);
          }
          for(let j=-5;j<=5;j++)b(x+j*.215,1.32,S-.51,.036,2.64,.045,steel);
          for(let j=0;j<11;j++)b(x,.068+j*.25,S-.51,2.27,.048,.061,steel);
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
        for(let j=-1;j<=1;j++){
          m.at(1.81*j,S-.165,pi,base);
          b(0,1.924,0,1.596,1.628,.134,brass,10);
          cover(0,1.924,.07,1.487,1.551,j+1);reset();
        }
        for(let k=-12;k<=12;k++)b(k*.214,.521,5.633,.131,.881,.037,bronze,8);
        const ticket=action('story',0,5.43,[0,1.103,5.763],pi,{id:id+'+',label:'Взять билет из кассы'});
        const mark=m.v.length;
        flat(0,1.081,5.763,.371,.186,ivory,14);
        flat(.105,1.084,5.763,.029,.185,red);
        looseSheet(mark,ticket,[0,base+1.096,5.763]);
        foodCourt();auditorium();
        gate(-W,-2.175,pi/2,19.65,'ЗАЛЫ  1 – 5');
        shopfront(-1,-20,-12,'Chantelle',2);
        shopfront(-1,-27,-20,'Water planet',0);
        gate(-W,-34,pi/2,14,'Квик');
        shopfront(-1,-53,-41,'Mon plaisir',3);
        shopfront(1,-26,-16,'Цвет волос',3);
        shopfront(1,-37,-26,'KIDSMAX',0);
        gate(W,-45,-pi/2,16,'Наследник');
      }
    }
    thirteenth();
    atlas.flushMall?.();
    occluders=ground.occluders;overhead=ground.overhead;base=0;reset();
    const upper=extra.get(deck);extra.delete(deck);
    const onStairs=(x,z,y=0)=>abs(x)<edge&&(
      z<foot&&z>landing&&y>=0||z>pit&&z<ramp&&y<=0);
    const floors=[extra.get(-deck),ground,upper,extra.get(deck*2)];
    gallery={deck,upper,extra,onStairs,
      pavilion(x,z,y,pad=0){
        if(y<0||onStairs(x,z,y))return false;
        // The supermarket starts under its sign. The parking escalator
        // cuts through the middle of the opening.
        if(y===0&&z<=-50+pad)return true;
        if(y===2*deck&&x>W-pad&&z>=-16)return true;
        return shops.some(b=>y===b.y&&x*b.side>W-pad&&z>b.n&&z<b.s);
      },top:12*deck,
      space(y){return extra.get(y)||floors[1+Math.round(y/deck)]||ground},
      surface(x,z,y){
        if(!onStairs(x,z,y))return deck*Math.round(y/deck);
        if(z<ramp)return -deck+deck*Math.min(steps,Math.ceil((z-pit)/pitch))/steps;
        const h=deck*Math.min(steps,Math.ceil((foot-z)/pitch))/steps;
        const level=Math.round((y-h)/deck);
        return level<0||level>1?null:level*deck+h;
      },
      stairView(x,z,y,c,fit){
        // Shorten the arm before passing under the low car park sign.
        if(y<0&&abs(x)<edge&&Math.abs(c[2]-z)>2.35+Math.abs(z-pit)*.82)return false;
        if(!onStairs(x,z,y))return c[1]>.15&&c[1]<deck-.19;
        const down=z<ramp;
        const slope=v=>down?clamp((v-pit)/(ramp-pit)):clamp((foot-v)/(foot-landing));
        const start=down?-1:Math.round(y/deck-slope(z));
        let lo=-Infinity,hi=Infinity;
        for(let j=1;j<=15;j++){
          const t=j/15,u=mix(x,c[0],t),v=mix(z,c[2],t);
          if(abs(u)>W-.25)return false;
          const floor=deck*(abs(u)<edge?start+slope(v):Math.round(y/deck));
          lo=Math.max(lo,1.12+(floor+.14-y-1.12)/t);
          hi=Math.min(hi,1.12+(floor+deck-.4-y-1.12)/t);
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
    W=7.76;N=-13.1;H=4.16;
    const shutters=[
      [23.55,-92.05,25.34,-92.7],   // Nomination / Betty Barclay
      [28.42,-79.08,26.58,-78.5],   // Kanzler / Zubnaya Feya
      [45.02,-100.66,46.43,-101.01] // Antony Morato / SneakerBox
    ];
    const deck=4.86,count=27,step=.29,lane=1.72,landing=-10.55,foot=landing+count*step;
    const ivory=0xffefd6,zinc=0x9ca5a6,vinyl=0xe0c7a6,trim=0x6a3829;
    const centres=[[0,-6.64],[-60.66,-53.91],[1.88,-80.5],[68.91,-102.47]];
    const sump=-52;
    const floors=[sump,0,4.86],levels=floors.map(y=>y?{occluders:[],overhead:[]}:{occluders,overhead});
    const upper=levels[2],extra=new Map([[sump,levels[0]]]);
    // Match the rounded lip coordinates exactly. Even a centimetre of
    // exposed void can catch a slow step when starting the descent.
    const escalators=[[0,2,0],[-1.32,2,2],[71.55,2,3],[66.15,3,0]].map(([x,i,j])=>{
      // Paris rises back towards Leninsky. Use local depth for all flights.
      const dir=x===0?-1:1;
      const lip=Math.min(...europaFloors[i].holes[j].filter((v,k)=>k%2).map(z=>dir*z));
      return [x,dir*(lip-landing),floors[i-1],dir];
    });
    // Keep the rise behind the grille visible, without a walkable ramp.
    const flights=escalators.filter(([,,y])=>y===0);
    function bound(x,z,w,d,h,y){
      const o=[x,z,w,d,h,y];
      walls.push(o);
      if(h>1.08)levels[floors.indexOf(y)].occluders.push([x-w/2,x+w/2,z-d/2,z+d/2,h]);
      return o;
    }
    // Subdivide oblique edges for the camera broad phase. The walking
    // controller slides along the original uninterrupted tangent.
    function edge(x,z,X,Z,y,h=H,d=.17){
      const dx=X-x,dz=Z-z,L=hypot(dx,dz);
      if(L<.001)return;
      // A coarse corner can reach beyond the player's walking clearance.
      // Keep the index tight along the oblique upper London–Berlin arcade.
      const nearShutter=y===deck&&shutters.some(([l,n,r,s])=>{
        const cx=(l+r)/2,cz=(n+s)/2;
        return cx>Math.min(x,X)-5&&cx<Math.max(x,X)+5&&cz>Math.min(z,Z)-5&&cz<Math.max(z,Z)+5;
      });
      const pitch=nearShutter ? .065 : .43;
      const n=Math.ceil(Math.min(abs(dx),abs(dz))/pitch)||1;
      const segment={x,z,dx:dx/L,dz:dz/L,length:L,r:.32+d/2};
      for(let j=0;j<n;j++)
        bound(x+dx*(j+.5)/n,z+dz*(j+.5)/n,abs(dx)/n+d,abs(dz)/n+d,h,y).segment=segment;
    }
    function contour(p,draw){
      for(let i=0;i<p.length;i+=2){
        const j=(i+2)%p.length,x=p[i],z=p[i+1],u=p[j],v=p[j+1];
        const w=hypot(u-x,v-z);
        if(w>.006)draw(x,z,u,v,w,Math.atan2(z-v,u-x),i/2);
      }
    }
    function contains(p,x,z){
      let yes=false;
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
        if((p[i+1]>z)!==(p[j+1]>z)&&x<p[i]+(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1]))yes=!yes;
      return yes;
    }
    // Emit the clipped panels first so the opaque pass retains their
    // vertex offsets. All fragments of a square share one light chart.
    m.panels=[];
    function panels(tiles,y,c,t,ceiling){
      const point=(x,z)=>m.point([x,y,z],c,t,x/3,z/3);
      for(const [x,z,...tri] of tiles){
        const j=m.v.length;
        if(tri.length){
          for(let k=0;k<tri.length;k+=2)point(tri[k],tri[k+1]);
        }else{
          point(x,z+13);point(x+13,z+13);point(x+13,z);
          point(x,z+13);point(x+13,z);point(x,z);
        }
        m.panels.push({j,end:m.v.length,x,z,y,ceiling});
      }
    }
    for(const i of [1,2]){
      const f=europaFloors[i];
      panels(f.floor,floors[i],i===1?0xf5dfbe:0xf6e3cb,11,false);
      panels(f.roof,floors[i]+H,0xfaf4eb,11,true);
    }
    function fascia(name,w,bg='#30242a',h=3.35,z=.155){
      if(!name||w<.65)return;
      sign(0,h,z,Math.min(w-.13,Math.max(1.71,.32*name.length)),.58,name,'#fff4d8',bg,0,'mall');
    }
    // The two fitted units are the only public retail interiors.
    const denim=[0x21304b,0x557396,0x96a8b4,0x252436],linen=[0xc9ac8a,ivory,0xd9906f,0x4f634f,0x773648];
    function shutter(w,index){
      const steel=index%3?0xa9aba8:0x877b72;
      face(0,1.53,-.115,w+.02,3.06,0x192028,10);
      b(0,2.966,0,w,.23,.27,iron,10);
      for(const s of [-1,1])b(s*(w/2-.043),1.45,.09,.093,2.9,.114,steel,10);
      if(index%4===0){
        // Folded aluminium slats with a return on the lower edge.
        for(let i=0;i<28;i++){
          const h=.085+i*.1;
          face(0,h+.053,.044,w,.096,0x677278,10);
          q([-w/2,h,.069],[w/2,h,.069],[w/2,h+.028,.044],[-w/2,h+.028,.044],steel,10);
        }
      }else{
        const n=Math.ceil(w/.285);
        for(let j=0;j<16;j++){
          const h=.093+j*.177;
          face(0,h,.067,w,.027,steel,10);
          face(0,h-.018,.074,w,.011,iron,10);
          if(!(j%4))b(0,h,.05,w,.034,.046,steel,10);
        }
        for(let j=0;j<n;j++){
          const x=w*((j+.5)/n-.5);
          face(x,1.46,.057,.024,2.82,zinc,10);
          for(let k=0;k<4;k++)face(x,.263+k*.708,.08,.048,.067,iron);
        }
      }
      b(0,.068,.094,w,.136,.11,steel,10);
      for(let x of [-.31,.31])b(x,.116,.17,.19,.038,.073,black);
      b(0,.165,.141,.173,.139,.043,iron);
      disc(0,.172,.165,.039,brass);
      face(0,.169,.168,.012,.043,black);
    }
    function garment(x,y,z,c,legs=false){
      // Front-folds, shaped shoulders, sleeves and trouser legs.
      const strip=(a,b,u,v,h,H,col)=>q([x+a,y+h,z],[x+b,y+h,z],[x+v,y+H,z],[x+u,y+H,z],col,21);
      if(legs){
        for(let s of [-1,1]){
          strip(.03*s,.176*s,0,.159*s,0,.98,c);
          strip(.153*s,.176*s,.138*s,.159*s,0,.98,0x394252);
        }
        face(x,y+.94,z+.006,.32,.034,0x43332a);
      }else{
        strip(-.208,.208,-.163,.163,0,.72,c);
        for(let s of [-1,1]){
          strip(.195*s,.289*s,.16*s,.211*s,.15,.65,c);
          m.tri([x,y+.655,z+.006],[x+s*.21,y+.651,z],[x+s*.069,y+.756,z],c,21);
          m.tri([x,y+.529,z+.011],[x+s*.084,y+.741,z+.012],[x+s*.124,y+.694,z+.012],ivory);
        }
        face(x,y+.27,z+.006,.012,.54,0x897463);
      }
    }
    function handbag(x,h,z,c){
      b(x,h+.146,z,.345,.268,.181,c,21);
      b(x,h+.226,z+.093,.352,.095,.028,c,21);
      for(let j=0;j<6;j++){
        const handle=k=>[x+.091*cos(k*pi/6),h+.265+.128*sin(k*pi/6),z+.035];
        line(handle(j),handle(j+1),.019,trim);
      }
      b(x,h+.188,z+.114,.06,.044,.022,brass,10);
    }
    function showcase(mid,w,kind,index,depth=.56){
      const fashion=['6','7','8','9'].includes(kind),bags=kind==='10',tech=kind==='13',jewel=kind==='11',beauty=kind==='17';
      const display=(fashion||bags||tech||jewel||beauty)&&w>1.23;
      const n=Math.ceil(w/2.1);
      face(mid,1.53,display?-depth:.056,w,3.06,display?index%2?0x685550:0x323640:0x344953,display?11:17);
      if(display){
        b(mid,.157,-depth/2,w,.314,depth+.13,index%2?oak:iron,8);
        b(mid,2.89,-depth/2,w,.36,depth+.13,black);
        for(let s of [-1,1])side(mid+s*w*.5,1.54,-depth/2,depth+.1,3.08,iron,10);
        for(let j=0;j<n;j++){
          const x=mid+w*((j+.5)/n-.5),k=index+j;
          if(fashion&&k%3===0){
            // Shop rails sit behind the grating, with the hangers
            // facing the street instead of another pair of mannequins.
            b(x,2.28,-.26,w/n,.04,.05,zinc,10);
            for(let t of [-1,1]){
              const u=x+t*.249;
              line([u,2.28,-.26],[u,2.13,-.26],.019,brass);
              for(let s of [-1,1])line([u,2.15,-.26],[u+.18*s,2.003,-.26],.021,oak);
              garment(u,t>0?1.347:1.101,-.235,t>0?linen[k%5]:denim[k%4],t<0);
            }
            b(x,.58,-.26,w/n,.064,.407,oak,8);
            handbag(x,.613,-.226,linen[(k+3)%5]);
          }else if(fashion){
            b(x,.446,-.248,.52,.264,.41,ivory,11);
            for(let s of [-1,1]){
              line([x+.081*s,1.53,-.213],[x+.105*s,.616,-.213],.093,ivory);
              b(x+.105*s,.617,-.187,.112,.08,.19,ivory);
              line([x+.16*s,2.07,-.24],[x+.28*s,1.447,-.21],.066,ivory);
            }
            garment(x,.769,-.198,denim[k%4],true);
            garment(x,1.45,-.175,linen[k%5]);
            round(x,2.14,-.201,.053,.049,.128,ivory,7);
            round(x,2.234,-.201,.059,.093,.084,ivory,8);
            round(x,2.318,-.201,.093,.087,.116,ivory,8);
            round(x,2.434,-.201,.087,.036,.048,ivory,8);
          }else if(bags){
            for(let t=0;t<3;t++){
              const h=.77+t*.585;
              b(x,h,-.304,w/n,.038,.41,oak,8);
              handbag(x,h+.016,-.299,linen[(k+t)%5]);
            }
          }else if(tech){
            b(x,1.42,-.33,.75,1.9,.21,black,10);
            face(x,1.53,-.211,.643,1.55,0x263e5a,17);
            disc(x,1.66,-.207,.29,0x6a9cbb,-1);
            disc(x+.04,1.73,-.204,.222,0x29466b);
            face(x,1.079,-.204,.41,.017,ivory,-1);
          }else if(jewel){
            for(let s of [-1,1]){
              const u=x+s*.24,h=1.12+.187*s;
              b(u,h/2+.152,-.291,.41,h-.3,.38,ivory);
              round(u,h,-.291,.143,.206,.373,0x352a31,7);
              for(let d of [-1,1])line([u+d*.158,h+.346,-.184],[u,h+.13,-.09],.019,brass);
              disc(u,h+.11,-.076,.042,brass);
            }
          }else for(let t=0;t<3;t++){
            const h=.68+.54*t;
            b(x,h,-.27,w/n,.041,.354,ivory);
            for(let l=-2;l<=2;l++){
              const X=x+l*w/n*.17,H=.22+.056*((t+l+2)%3);
              round(X,h+.022,-.249,.073,.06,H,linen[(l+2+t)%5],5);
              face(X,h+.155,-.169,.096,.081,ivory);
              b(X,h+H+.055,-.249,.061,.077,.068,brass);
            }
          }
        }
      }
      for(let j=0;j<=n;j++)b(mid+w*(j/n-.5),1.53,.081,.052,3.06,.091,black,10);
      b(mid,2.72,.079,w,.054,.072,0xffdbac,-1);
      b(mid,.204,.091,w,.113,.113,zinc,10);
    }
    const shops=[],londonStairs=[];
    function shop([key,title,kind,p,front,cx,cz,r,panes],y,index){
      const mango=key==='1-42',optics=key==='2-52';
      const open=mango||optics;
      if(mango||optics)shops.push({p,y,front});
      const bg=optics?'#9b1c2a':mango?'#19171a':kind==='15'?'#842438':['#283338','#47312f','#243d44','#262126'][index%4];
      const paint=parseInt(bg.slice(1),16);
      contour(p,(x,z,u,v,w,a,j)=>{
        const gate=j===front||key==='2-22'&&j===5;
        const opening=gate?Math.min(w-.18,optics?3.12:3.8):0;
        const X=(x+u)/2,Z=(z+v)/2;
        m.at(X,Z,a+pi,y);
        // Set these two shutters back into their reveals: the locker and
        // the south landing at Berlin both need the original turning space.
        const inset=key==='1-25-2'||key==='1-54'?.97:0;
        if(!gate||!open&&!inset)edge(x,z,u,v,y);
        if(gate){
          if(inset){
            const dx=inset*sin(a),dz=inset*cos(a);
            for(let s of [-1,1]){
              const l=s*opening/2,t=s*w/2,A=X-l*cos(a),B=Z+l*sin(a);
              edge(A,B,X-t*cos(a),Z+t*sin(a),y);
              edge(A,B,A+dx,B+dz,y);
              b(l,1.53,-inset/2,.112,3.06,inset+.11,trim,8);
            }
            edge(X+dx-cos(a)*opening/2,Z+dz+sin(a)*opening/2,X+dx+cos(a)*opening/2,Z+dz-sin(a)*opening/2,y);
            b(0,3.13,-inset/2,opening,.24,inset+.11,iron);
            m.at(X+dx,Z+dz,a+pi,y);
            shutter(opening,index);
            m.at(X,Z,a+pi,y);
          }else if(!open)shutter(opening,index);
          const part=(w-opening)/2;
          for(const s of [-1,1]){
            const l=s*opening/2,t=s*w/2,k=(l+t)/2;
            if(open){
              const d=mango?.245:0;
              edge(X-l*cos(a)+d*sin(a),Z+l*sin(a)+d*cos(a),X-t*cos(a)+d*sin(a),Z+t*sin(a)+d*cos(a),y,H,mango?.73:.21);
            }
            showcase(k,part,kind,index+(s+1)/2);
            if(mango){
              for(let h of [.31,2.93])b(k,h,.142,part,.083,.05,ivory,-1);
              for(let dx of [-1,1])b(k+dx*(part/2-.04),1.62,.142,.08,2.7,.05,ivory,-1);
              b(l,1.54,.02,.116,3.08,.27,black);
            }
          }
          b(0,3.6,0,w,1.12,.24,paint,10);
          // The brick pier steps out from the shop line in the old wing.
          if(w>4.95){
            const l=w/2-.353;
            b(l,1.975,.066,.542,3.95,.275,0x964934,7,1.23);
            for(let h of [.111,2.882,3.047,3.827])b(l,h,.081,.575,h<1?.222:.079,.298,h<1?trim:ivory,11);
            b(l,4.031,.066,.741,.258,.334,ivory,11);
            face(l,3.743,.216,.317,.055,0xffdea6,-1);
          }
          if(key!=='1-50')fascia(mango?'MANGO':title,w,bg,3.53,.174);
          light(X-sin(a),y+2.67,Z-cos(a),4.9,kind==='15'?0xffbf94:0xffe6bc,0);
        }else if(j===0&&(key==='1-37'||key==='2-29')){
          // The stair lobby replaces only the side glazing on the London
          // corner. Both shop entrances still face the Paris gallery.
          b(0,H/2,0,w+.022,H,.2,0xa6684e,7);
          londonStairs.push([X+.1*m.s,Z+.1*m.c,a+pi]);
        }else if(panes.includes(j)){
          b(0,1.53,0,w+.022,3.06,.15,0x42636c,17,2.1);
          b(0,3.61,0,w+.028,1.1,.24,paint,10);
          b(0,.17,0,w,.34,.23,trim,8);
          for(let f=0;f<Math.ceil(w/1.82);f++)b(w*(f/Math.ceil(w/1.82)-.5),1.53,0,.067,3.06,.213,zinc);
          b(0,2.72,.094,w,.057,.063,brass);
          face(0,2.95,.099,w,.035,0xffdaba,-1);
          if(w>3.7&&key!=='1-50')fascia(title,w,bg,3.51,.173);
        }else{
          b(0,H/2,0,w+.022,H,.16,0xe9ddc9,11,3);
          if(w>2.5){
            b(0,.15,0,w,.3,.19,trim,8);
            b(0,3.64,0,w,1.04,.2,open?ivory:paint,10);
          }
        }
        m.at();
      });
    }
    // Keep rotated furnishings in the same coordinate system as the mesh.
    function fixture(u,v,w,d,h){
      const x=m.x+u*m.c+v*m.s,z=m.z-u*m.s+v*m.c;
      return bound(x,z,abs(m.c)*w+abs(m.s)*d,abs(m.s)*w+abs(m.c)*d,h,m.y);
    }
    function foliage(x,z,scale=1){
      m.vessel(x,0,z,.41*scale,.686*scale,0xb9885e,0xc0ad8e,0x473326);
      for(let j=0;j<5;j++){
        const a=j*2.39,h=(1.34+.172*j)*scale;
        const u=x+.19*scale*cos(a),v=z+.19*scale*sin(a);
        line([x,.66*scale,z],[u,h,v],.042*scale,0x705038,8);
        for(let i=0;i<13;i++){
          const ang=a+2.4*i,r=(.36+.14*sin(i*7.9))*scale;
          const p=(s,t,y)=>[u+s*r*cos(ang)+t*.079*scale*sin(ang),h+y*scale,v+s*r*sin(ang)-t*.079*scale*cos(ang)];
          const t=.045*i*scale/(h-.66*scale);
          const l=[mix(u,x,t),h-.045*i*scale,mix(v,z,t)];
          const tip=p(1,0,.29-.078*i);
          m.blade(l,p(.38,-1,.21-.061*i),p(.45,0,.24-.057*i),p(.39,1,.20-.061*i),tip,i%3?0x62854c:0x7d984d,true);
        }
      }
      fixture(x,z,scale*1.14,scale*1.14,2.44*scale);
    }
    function hangerRack(x,z,a,k){
      m.at(x,z,a);
      fixture(0,0,1.98,.66,1.75);
      for(let s of [-1,1]){
        b(s*.94,.86,0,.042,1.72,.042,iron,10);
        b(s*.94,.039,0,.088,.078,.66,black);
      }
      b(0,1.72,0,1.98,.04,.043,zinc,10);
      for(let j=-5;j<=5;j++){
        const x=j*.153,h=1.583,C=(k%3?linen:denim)[(k+Math.floor((j+5)/4))%(k%3?5:4)];
        line([x,h,0],[x,1.748,0],.014,zinc);
        for(let s of [-1,1]){
          line([x,h,0],[x,h-.092,s*.211],.019,oak);
          const A=[x,h,0],B=[x+.05,h-.077,s*.192],D=[x-.057,.37+.021*(j%3),s*.246];
          q(A,B,D,[x,.36,0],C,21);
          q(B,[x+.044,1.32,s*.27],[x+.013,.91,s*.305],[x-.012,.89,s*.19],C,21);
          q(B,D,[x+.031,D[1],s*.233],[x+.092,h-.122,s*.197],C,21);
        }
      }
      m.at();
    }
    function ovalTable(x,z,t){
      m.at(x,z);
      const h=t?.89:.651,c=t?iron:ivory;
      fixture(0,0,2.68,1.37,h+.21);
      const rim=(i,y)=>[1.34*cos(i*pi/12),y,.684*sin(i*pi/12)];
      for(let i=0;i<24;i++){
        m.tri([0,h,0],rim(i,h),rim(i+1,h),c);
        q(rim(i,h),rim(i+1,h),rim(i+1,h-.07),rim(i,h-.07),c);
      }
      for(let s of [-1,1]){
        b(.85*s,.035,0,.049,.07,.674,iron);
        for(let f of [-1,1])b(.85*s,h/2,.317*f,.043,h,.045,iron);
      }
      for(let j=-2;j<=2;j++){
        const X=j*.451,n=3+(j+3+t)%3,Z=j%2?.157:-.124;
        for(let k=0;k<n;k++){
          const C=j===-2||j===2?linen[t]:denim[j+1+t];
          b(X+.012*sin(j+k),h+.024+.046*k,Z,.365,.044,.482,C,21);
          face(X,h+.025+k*.046,Z+.242,.304,.007,0xafa695);
        }
        m.flat(X+.099,h+n*.046+.004,Z-.085,.076,.124,ivory);
        m.flat(X-.112,h+n*.046+.006,Z,.012,.481,0x997d54);
      }
      m.at();
    }
    function mangoStore(){
      // The window frames stand ahead of the brick piers. The long wall
      // follows the slanted lease line rather than the city's grid.
      const p=europaFloors[1].units.find(u=>u[0]==='1-42')[3];
      contour(p,(x,z,u,v,w,a,j)=>{
        if(j===6||j===7)return;
        m.at((x+u)/2,(z+v)/2,a);
        const n=Math.floor(w/2.42);
        if(!n){m.at();return}
        for(let k=0;k<n;k++){
          const X=w*((k+.5)/n-.5),L=w/n-.07;
          fixture(X,.361,L,.69,2.88);
          b(X,1.5,.17,L,3,.145,0xd7cec0,11);
          b(X,.195,.414,L,.39,.61,ivory,11);
          for(let s of [-1,1])b(X+s*(L/2-.022),1.51,.436,.044,3,.554,0x9d8c76);
          if(j===3||j===4){
            // Closed fitting-room curtains on the rear return.
            for(let f=0;f<18;f++)b(X+(f-8.5)*L/18,1.39,.507,L/18,2.68,.083+.076*(f%2),f%2?0x66514d:0x7e6560,21);
            b(X,2.75,.562,L,.057,.063,zinc);
          }else if(j===1||j===5&&k<2){
            for(let r=0;r<3;r++){
              const h=.71+r*.581;
              b(X,h,.46,L,.046,.53,ivory);
              for(let s of [-1,0,1])handbag(X+s*.699,h+.028,.483,linen[(s+r+1+k)%5]);
            }
          }else{
            for(let s of [-1,1]){
              const x=X+s*.524;
              line([x,2.168,.219],[x,2.168,.451],.033,iron);b(x,2.168,.451,.728,.029,.035,iron);
              line([x,2.16,.45],[x,2.06,.45],.018,brass);
              for(let v of [-1,1])line([x,2.066,.45],[x+.217*v,1.956,.483],.026,oak);
              garment(x,(k+j)%2?1.06:1.314,.483,linen[(j+k+(s+1)/2)%5],!!((k+j)%2));
            }
          }
          b(X,2.857,.683,L,.037,.04,0xffebcb,-1);
        }
        m.at();
      });
      for(let [x,z] of [[11.7,-20.69],[11.52,-14.53],[22.87,-21.89],[30.91,-15.86],[35.8,-28.6]]){
        bound(x,z,.63,.63,H,0);
        b(x,H/2,z,.619,H,.619,0xeaded3,11);
        b(x,1.417,z,.644,2.77,.641,0x63767b,17);
      }
      ovalTable(15.79,-18.04,0);ovalTable(18.47,-18.88,1);
      ovalTable(29.79,-21.22,0);ovalTable(32.64,-21.87,1);
      for(const [x,z,k] of [[16.71,-16.52,.1],[28.42,-20.26,.11],[34.39,-22,.07]])foliage(x,z,1+k);
      for(const [k,[x,z,a=0]] of [[13.91,-21.35,.344],[15.4,-14.92],[18.54,-21.86,.34],[20.16,-15.1],[22.18,-19.11,pi/2],[22.97,-24.26,.342],[26.65,-25.65,.343],[26.34,-19.13,pi/2],[31.34,-25.99,.343],[35.6,-25.56,pi/2],[28.77,-16.82],[34.16,-20.03,.34],[23.43,-13.02,pi/2],[28.41,-12.84,pi/2]].entries())hangerRack(x,z,a,k);
      for(const [x,z] of [[25.91,-13.42],[37.16,-23.83]]){
        m.at(x,z);
        fixture(0,0,2.21,.724,.76);
        m.cushion(0,.438,0,2.18,.216,.691,0x45684b,.092);
        m.cushion(-.924,.629,0,.274,.251,.681,0x607a4e,.124);
        for(let s of [-1,1])for(let t of [-1,1])b(s*.935,.183,t*.277,.041,.366,.04,black);
        m.at();
      }
      m.at(25.71,-16.37);
      fixture(0,0,3.54,.91,1.32);
      b(0,.51,0,3.54,1.02,.91,0x8e765d,8);
      b(0,1.026,0,3.58,.058,.948,ivory);
      for(let s of [-1,1]){
        b(.96*s,1.21,0,.065,.331,.077,iron);
        b(.96*s,1.37,0,.542,.365,.061,black);
        face(.96*s,1.37,.032,.491,.31,0x415965,17);
      }
      sign(0,.582,-.468,1.67,.43,'MANGO','#fff4d8','#19171a',pi,'mall');
      m.at();
      for(let [X,Z,w] of [[16,-17,9],[18,-20,11],[25,-23,10],[30,-18,11],[34,-25,9],[26,-12,7]]){
        m.at(X,Z,.294);
        b(0,3.943,0,w,.073,.082,iron);
        for(let j=-3;j<=3;j++){
          const t=j*w/7;
          b(t,4.047,0,.024,.222,.024,iron);
          round(t,3.705,0,.112,.078,.218,black,8);
          m.flat(t,3.699,0,.148,.148,0xffebcf,-1);
        }
        m.at();
        light(X,3.49,Z,6.38,0xffe6cc,0);
      }
    }
    function optician(){
      // The red drawers and freestanding mirrors face across the aisle.
      const X=57.54,Z=-90.665,A=Math.atan2(2.05,5.4)+pi;
      const red=0xb2212c;
      for(let s of [-1,1]){
        for(let j=0;j<4;j++){
          const d=-1.24-j*1.464,x=s*(2.589+.016*d);
          m.at(X+x*cos(A)+d*sin(A),Z-x*sin(A)+d*cos(A),A-s*pi/2,deck);
          fixture(0,.123,1.405,.617,2.67);
          b(0,1.327,0,1.391,2.65,.168,ivory,11);
          b(0,.316,.172,1.37,.632,.502,red,10);
          for(let k=1;k<=3;k++)face(0,.153*k,.426,1.346,.014,0x6a1e2b);
          if(j===2){
            b(0,1.503,.111,1.14,1.713,.092,zinc,10);
            face(0,1.506,.16,1.057,1.613,0x72828c,17);
          }else for(let k=-2;k<=2;k++){
            const l=k*.254;
            b(l,1.46,.125,.02,1.586,.039,zinc,10);
            for(let r=0;r<9;r++){
              const h=.782+.165*r,c=[black,0x7d4636,brass,0x342c3b][(j+r+k+2)%4];
              face(l,h,.208,.181,.012,c);
              for(let t of [-1,1]){
                const u=l+.051*t;
                disc(u,h,.21,.045,c,0,8);
                disc(u,h,.213,.037,(k+r)%3?0xb3c3c4:0x394550,17,8);
                side(l+t*.092,h,.155,.112,.014,c);
              }
            }
          }
          b(0,2.426,.154,1.379,.221,.102,red);
          b(0,2.285,.202,1.338,.022,.111,0xfff1dc,-1);
        }
      }
      m.at(X,Z,A,deck);
      for(let s of [-1,1]){
        b(s*1.88,3.854,-3.39,.039,.614,6.73,zinc);
        b(s*1.88,3.547,-3.39,.12,.064,6.72,0xcfe8ff,-1);
      }
      b(0,4.044,-3.37,3.74,.19,6.67,0x24252a);
      fixture(0,-6.29,4.43,.681,2.72);
      b(0,1.387,-6.41,4.39,2.769,.404,ivory);
      for(let j=0;j<5;j++){
        const h=.68+.33*j;
        b(0,h,-6.155,4.41,.054,.394,zinc);
        for(let t=-8;t<=8;t++){
          b(t*.233,h+.138,-6.112,.21,.218,.153,(j+t)%2?0x749ba3:0xf9ebe2);
          face(t*.233,h+.171,-6.033,.173,.069,0x267591);
        }
      }
      sign(0,2.487,-6.151,2.13,.418,'СУПЕР Оптика','#fff4d8','#9b1c2a',0,'mall');
      fixture(.701,-4.7,2.31,.739,1.492);
      b(.701,.52,-4.7,2.3,1.04,.739,ivory);
      b(.701,.832,-4.7,2.324,.08,.753,red);
      b(.701,1.063,-4.7,2.362,.09,.786,red);
      b(.679,1.218,-4.72,.12,.265,.143,iron);
      b(.679,1.396,-4.72,.662,.413,.094,black);
      b(.039,1.21,-4.704,.244,.203,.318,iron);
      for(let s of [-1,1]){
        b(1.46*s,1.31,-.136,.056,2.62,.062,zinc);
        b(1.46*s,2.542,-.136,.15,.058,.104,0xfff3dd,-1);
      }
      m.at();
      for(let d of [1.71,4.94])light(X-d*sin(A),deck+3.16,Z-d*cos(A),5.07,0xe2edff,0);
    }
    // The small leases on the plan are islands, not full-height shops.
    function island(name,x,z,y){
      const devices=/ДЕВАЙС|Bronoskins|T2|Baseus|Yota|Аксолот|OKKO|RezOne/.test(name);
      const watches=name==='TISSOT',sweet=/Sweets|Белкин/.test(name),kids=/Индиго|Bricobilandia/.test(name);
      const c=watches||devices?black:kids?0x3c7881:sweet?0x803b43:trim;
      const a=x>3&&x<10?pi/2:x>12?.34:z< -60?.39:x< -30?-.82:-.52;
      m.at(x,z,a,y);
      const h=devices?1.57:1.26;
      fixture(0,0,2.66,1.67,h);
      b(0,.098,0,2.477,.196,1.49,iron,10);
      b(0,.16,0,2.559,.046,1.581,0xffddb4,-1);
      b(0,.486,0,2.62,.602,1.628,c,devices||watches?10:8);
      b(0,h/2+.383,0,2.544,h-.764,1.039,devices?0xa4a09a:0x3c3230);
      b(0,h,0,2.66,.047,1.677,0x899fab,17);
      for(let s of [-1,1]){
        for(let l of [-1,0,1])b(l*1.298,(h+.71)/2,s*.804,.038,h-.702,.038,devices?ivory:zinc,10);
        b(0,h-.047,s*.811,2.65,.029,.031,0xc3ebff,-1);
        b(0,.778,s*.671,2.64,.045,.347,devices?ivory:vinyl);
        sign(0,.489,s*.835,2.16,.344,name,'#fff6dc',devices?'#141720':watches?'#850f21':'#442728',s<0?pi:0,'mall');
        if(devices){
          for(let row=0;row<3;row++){
            const Y=.803+row*.226;
            b(0,Y,s*.654,2.61,.022,.262,zinc,10);
            for(let i=0;i<11;i++){
              const u=(i-5)*.216;
              b(u,Y+.103,s*.692,.144,.186,.06,[ivory,0x2a3746,0xc48756,0x638d93][(i+row)%4]);
              face(u,Y+.107,s*.724,.087,.134,denim[(i+2*row)%4],17);
              face(u-.024,Y+.151,s*.726,.026,.03,zinc);
              face(u,Y+.011,s*.79,.101,.039,ivory);
            }
          }
        }else for(let j=0;j<7;j++){
          const u=(j-3)*.361;
          if(sweet||kids){
            round(u,.804,s*.655,.107,.101,.234,kids?linen[j%5]:0xb5834e,8);
            round(u,1.035,s*.655,.112,.103,.057,j%2?brass:ivory,8);
            face(u,.939,s*.768,.128,.084,ivory);
          }else{
            b(u,.832,s*.635,.222,.063,.217,ivory);
            if(watches){
              b(u,.991,s*.658,.084,.257,.038,j%2?black:oak);
              disc(u,.998,s*.686,.075,j%2?brass:zinc,10,10);
              disc(u,.998,s*.694,.06,0x283140,10,10);
              face(u,.997,s*.699,.079,.011,ivory);
            }else{
              round(u,.86,s*.626,.074,.114,.211,j%2?0xa28056:ivory,7);
              for(let d of [-1,1])line([u+.09*d,1.053,s*.704],[u,.919,s*.744],.012,brass);
              disc(u,.913,s*.749,.024,brass,0,6);
            }
          }
        }
        b(1.307*s,.484,0,.028,.59,1.604,watches?0x9d1c24:c,10);
        if(devices){
          b(1.235*s,1.16,0,.146,.748,1.548,ivory);
          for(let k=-2;k<=2;k++)for(let r=0;r<3;r++)side(1.312*s,.926+.22*r,k*.272,.187,.178,denim[(r+k+2)%4],17);
        }else{
          for(let k of [-1,1])b(1.119*s,1.014,k*.281,.317,.428,.221,0x776044,8);
        }
      }
      if(watches||devices){
        const top=h+.411;
        for(let s of [-1,1]){
          b(s*1.218,h+.207,0,.087,.46,.085,watches?0xad2729:zinc);
          sign(0,top,s*.082,2.51,.359,name,'#fff6dc',watches?'#850f21':'#141720',s>0?0:pi,'mall');
        }
        b(0,top,0,2.551,.41,.098,c);
        fixture(0,0,2.566,.169,top+.219);
      }
      m.at();
      light(x,y+2.416,z,4.76,devices?0xd4eaff:0xffe6c6,0);
    }
    function bakery(){
      // Small coffee-and-roll counter along the eastern side of Paris.
      m.at(5.87,-6.83,-pi/2);
      fixture(0,0,3.47,1.48,1.59);
      b(0,.088,0,3.27,.176,1.34,0xffce86,-1);
      b(0,.571,0,3.41,.844,1.41,0x452a24,8);
      for(let i=-16;i<=16;i++)b(i*.101,.57,.707,.016,.818,.029,oak,8);
      b(0,1.012,0,3.48,.142,1.486,ivory,11);
      sign(0,.581,.748,2.086,.468,'CINNABON','#ffffff','#243b48',0,'mall');
      for(let s of [-1,1]){
        b(1.538*s,2.59,-.613,.057,3.056,.059,iron);
        fixture(1.538*s,-.613,.083,.086,H);
        b(.705*s,2.782,-.613,.066,.358,.059,iron);
        b(.705*s,2.263,-.613,1.355,.812,.103,black);
        for(let j=0;j<5;j++){
          face(.705*s-.15,2.523-.123*j,-.552,.827,.045,0xffebcc,-1);
          face(.705*s+.46,2.523-.123*j,-.552,.16,.045,0xd08953,-1);
        }
      }
      b(0,3.117,-.609,3.235,.671,.185,0x163754);
      sign(0,3.117,-.501,2.914,.589,'CINNABON','#ffffff','#243b48',0,'mall');
      for(let t of [0,1]){
        b(-.734,1.114+t*.199,.286,1.623,.051,.77,iron,10);
        for(let k=-2;k<=2;k++)for(let l=0;l<=1;l++){
          const X=k*.299-.734,Z=l*.29+.14,Y=1.139+t*.199;
          round(X,Y,Z,.113,.126,.112,0xa56937,9);
          round(X,Y+.111,Z,.124,.091,.022,ivory,9);
          round(X,Y+.132,Z,.068,.054,.009,0xb27849,7);
        }
      }
      for(let s of [-1,1])b(-.734+.801*s,1.318,.61,.039,.471,.041,zinc,10);
      b(-.734,1.555,.284,1.68,.041,.818,glass,17);
      b(.836,1.394,-.193,.931,.59,.614,iron,10);
      b(.836,1.123,.191,.933,.073,.254,zinc,10);
      b(.836,1.592,.161,.966,.146,.186,zinc,10);
      for(let x of [.548,.823,1.089]){
        round(x,1.169,.206,.068,.085,.187,ivory);
        round(x,1.411,.204,.043,.039,.122,black);
        round(x,1.691,-.21,.091,.104,.302,ivory);
      }
      m.at();
      light(4.93,2.101,-6.83,4.22,0xffd791,0);
    }
    function rest(x,z,a,y,flip){
      m.at(x,z,a,y);
      // Follow the seat edge at the diagonal bench with the paper boat.
      if(x===-41.5||x===-54.13)edge(x-.84*m.c,z+.84*m.s,x+.84*m.c,z-.84*m.s,y,.94,.87);
      else fixture(0,0,2.5,.87,.94);
      for(let s of [-1,1]){
        b(.93*s,.203,0,.11,.4,.655,iron,10);
        b(1.157*s,.61,0,.072,.426,.053,iron);
        b(1.157*s,.81,0,.101,.062,.741,trim,8);
      }
      for(let i=-3;i<=3;i++)b(0,.429,.1*i,2.47,.117,.091,oak,8);
      for(let j=-1;j<=1;j++){
        m.cushion(j*.744,.52,0,.725,.123,.677,flip?0x824836:0x416155,.054);
        m.cushion(j*.744,.742,-.341,.724,.421,.139,flip?0x824836:0x416155,.064);
      }
      foliage(1.868,0);
      round(-1.587,0,0,.19,.243,.702,iron,10);
      round(-1.587,.702,0,.253,.227,.072,brass,10);
      round(-1.587,.774,0,.193,.193,.009,black);
      fixture(-1.587,0,.483,.483,.78);
      m.at();
    }
    function balcony(p,y,index){
      const tint=[0xb44832,0x963747,0x418c73,0x4777b9,0xc58631][index];
      function span(x,z,u,v){
        const w=hypot(u-x,v-z),a=Math.atan2(z-v,u-x);
        if(w<.01)return;
        edge(x,z,u,v,y,1.06,.12);
        m.at((x+u)/2,(z+v)/2,a,y);
        const london=index===2,berlin=index===3,old=index<2;
        const skirt=london?1.13:old?1.01:berlin?.85:.7;
        b(0,-skirt/2,0,w+.018,skirt,.16,ivory,11);
        if(old){
          // Continue the coloured stroke across the panel joins, including
          // Moscow's long straight chords. The Paris lettering repeats.
          const n=Math.ceil(w/.085);
          const wave=u=>{
            const phase=2.8*(x+(u+w/2)*cos(a))+2.37*(z-(u+w/2)*sin(a));
            return -.597+.14*sin(phase)+.055*cos(phase*2.7);
          };
          for(let j=0;j<n;j++){
            const l=w*(j/n-.5),r=l+w/n,h=wave(l),H=wave(r);
            const c=[0xdd5552,0xf2bd3a,0x489cc3][Math.floor(abs(x+z+l+w/2)*1.06)%3];
            q([l,h,.089],[r,H,.089],[r,H+.065,.089],[l,h+.065,.089],c);
          }
          if(w>.45&&(!index&&abs(x)<.41||w>3.1))sign(0,-.292,.096,.421,.139,index?'МОСКВА':'PARIS','#817770','#fff1d7',0,'mall');
          b(0,-.951,0,w+.022,.108,.218,0xfff8ea,11);
          b(0,.964,0,w+.012,.033,.052,iron);
          if(!index){
            b(0,.073,.098,w+.019,.128,.145,0x35513c);
            for(let j=0;j<3;j++)b((j-1)*w/3,.08,.19,.071,.071,.067,j===1?rust:0xffe6a7,j===1?10:-1);
          }
        }else if(london){
          // The London parapet has a skyline running through a loose
          // three-colour ribbon. Continue the drawing around the arc.
          b(0,-1.098,0,w+.015,.078,.28,0xfff3d9);
          const parts=Math.ceil(w/.28);
          for(let j=0;j<parts;j++){
            const l=w*(j/parts-.5),r=l+w/parts,theta=Math.atan2(x-1.88,z+80.5)-j*.13/parts;
            const h=.13+.33*abs(sin(theta*37));
            face((l+r)/2,-.91+h/2,.085,r-l,h,0xa9afb5);
            if(h>.41)m.tri([l,-.91+h,.086],[(l+r)/2,-.74+h,.086],[r,-.91+h,.086],0x899da6);
            const wave=(u,k)=>-.6+.157*sin(1.43*(x+u*cos(a))+k)+.091*cos(z-u*sin(a)+k);
            for(let k=0;k<3;k++){
              const v=wave(l,k),V=wave(r,k),d=.091+.002*k;
              q([l,v,d],[r,V,d],[r,V+.032,d],[l,v+.032,d],[0xe07863,0x68a2b9,0xedc858][k]);
            }
          }
        }else if(berlin){
          b(0,-.79,0,w+.016,.116,.295,0xe6d6ba,11);
          b(0,-.24,.103,w,.095,.086,brass);
        }else for(let i of [0,1])b(0,-.22-i*.183,.094,w,.063,.024,i?brass:tint);
        b(0,1.04,0,w+.023,.085,.097,trim,8);
        b(0,.21,0,w,.044,.058,iron,10);
        if(berlin)b(0,.29,0,w,.058,.048,iron,10);
        const n=Math.ceil(w/1.04);
        for(let i=0;i<n;i++){
          const k=w*(i/n-.5);
          b(k,.51,0,.044,1.02,.049,black,10);
          if(!old)b(k,.945,0,.081,.072,.077,brass);
          if(berlin&&w/n>.45)for(let s of [-1,1]){
            // Wrought-iron scrolls in the upper cinema gallery.
            const point=t=>[k+w/(2*n)+s*w/n*(.19+.166*cos(t)),.61+.304*sin(t),0];
            for(let j=0;j<8;j++)line(point(j*pi/4),point((j+1)*pi/4),.026,iron);
          }
        }
        m.at();
      }
      contour(p,(x,z,u,v)=>{
        if(abs(z-v)<.01){
          for(const [X,Z,Y,dir] of flights)if(abs(y-Y-deck)<.01&&abs(z-Z-dir*landing)<.02&&dir*(X-x)>lane&&dir*(u-X)>lane){
            span(x,z,X-dir*lane,z);span(X+dir*lane,z,u,z);return;
          }
        }
        span(x,z,u,v);
      });
    }
    for(const i of [1,2]){
      const f=europaFloors[i];
      const y=floors[i];
      for(const [x,z] of f.lamps)frames.push({l:x-4.6,r:x+4.6,n:z-4.6,s:z+4.6,y});
      for(const [x,z] of centres)if(contains(f.shell,x,z))frames.push({l:x-8,r:x+8,n:z-8,s:z+8,y});
      contour(f.shell,(x,z,u,v,w,a)=>{
        edge(x,z,u,v,y);
        m.at((x+u)/2,(z+v)/2,a,y);
        b(0,deck/2,0,w+.04,deck,.19,0xd9cdb6,6,3);
        b(0,.28,.11,w,.56,.052,trim,8);
        m.at();
      });
      f.units.forEach((unit,j)=>shop(unit,y,j));
      for(const [x,z] of f.lamps){
        m.flat(x,y+H-.019,z,1.13,.32,0xe9f3ff,-1);
        light(x,y+H-.25,z,7.85,0xffe4c4,0);
      }
      f.holes.forEach((p,j)=>balcony(p,y,Math.min(j,4)));
      for(const [name,x,z] of f.carts){
        if(name==='Синнабон'||name==='Casio'||z>0&&abs(x)<8||f.holes.some(p=>contains(p,x,z)))continue;
        island(name,x,z,y);
      }
    }
    mangoStore();
    optician();
    bakery();
    for(let i of [0,1]){
      const y=i*deck;
      for(let [x,z,a] of [[7.57,-36.8,pi/2],[7.74,-59.13,pi/2],[-29.87,-19.61,-.55],[-41.5,-29.47,-.84],[-32,-74.7,.32],[i?17.26:36.71,i?-83.25:-91.44,.36]])rest(x,z,a,y,i);
    }
    for(let [x,z,a] of [[6.36,-23.73,pi/2],[7.64,-48,pi/2],[5.53,-66,pi/2],[-17,-12.49,-.53],[-47.62,-36.92,-.881],[-46.73,-65.91,.54],[-12.6,-81.24,.317]])rest(x,z,a,deck,0);
    // On the old side the cream ceramic field has two narrow terracotta
    // borders. Mitre each turn so the two colours meet without gaps.
    const promenade=[
      [[5.26,-18],[7.08,-31],[8.02,-48],[7.15,-61],[5.41,-72]],
      [[-11,-8.6],[-24,-14.96],[-37,-22.77],[-47,-34],[-55,-45.14]],
      [[-53,-61],[-40,-70.48],[-26,-77],[-9,-81.4]],
      [[14,-83],[35,-90.54],[56,-98.38]]];
    for(const y of [0,deck])for(const axis of promenade){
      const cross=axis.map(([x,z],i)=>{
        const [u,v]=axis[Math.max(i-1,0)],[X,Z]=axis[Math.min(i+1,axis.length-1)],L=hypot(X-u,Z-v);
        return d=>[x+d*(Z-v)/L,y+.008,z-d*(X-u)/L];
      });
      for(let j=1;j<cross.length;j++)for(let s of [-1,1]){
        const a=cross[j-1],b=cross[j];
        for(let [d,w,c] of [[2.98,.193,0x966147],[3.29,.047,0xae744a]])
          q(a(s*d),b(s*d),b(s*(d+w)),a(s*(d+w)),c,11,13,1);
      }
    }
    // Suspended, double-sided wayfinding on the approach to each fork.
    for(const y of [0,deck]){
      for(const [x,z,a,l,r] of [[7.31,-40.58,0,'ЛОНДОН','ПАРИЖ'],[-32,-21,.974,'МОСКВА','ПАРИЖ'],
        [-26,-77,-1.23,'ЛОНДОН','МОСКВА'],[19.3,-84.9,-1.229,'БЕРЛИН','ЛОНДОН']]){
        m.at(x,z,a,y);
        for(let s of [-1,1]){
          b(s*1.241,3.8,0,.026,.72,.034,iron);
          sign(0,3.124,s*.092,2.994,.55,s>0?l:r,'#ffe7b6','#412622',s>0?0:pi,'mall');
          for(let t of [-1,1])line([1.267*t,3.116,s*.111],[1.16*t,3.238,s*.111],.026,brass);
        }
        b(0,3.124,0,3.141,.694,.099,0x482424);
        for(let h of [2.797,3.449])b(0,h,0,3.147,.035,.149,brass);
        levels[y?2:1].overhead.push([x-1.6,x+1.6,z-1.6,z+1.6,2.777]);
        m.at();
      }
    }
    // Spaced light troughs follow the curved galleries between atria.
    const axes=[
      [[0,-14],[4,-34],[6,-57],[4,-74]],
      [[-8,-7],[-24,-15],[-40,-26],[-52,-41],[-58,-48]],
      [[-54,-59],[-39,-70],[-22,-77],[-7,-80]],
      [[10,-83],[34,-90],[61,-99]]];
    for(const y of [0,deck])for(const axis of axes){
      for(let j=1;j<axis.length;j++){
        const [x,z]=axis[j-1],[u,v]=axis[j],a=Math.atan2(z-v,u-x),l=hypot(u-x,v-z);
        for(let side of [-1,1]){
          m.at((x+u)/2,(z+v)/2,a,y);
          b(0,4.049,side*2.7,l,.22,.52,ivory,11);
          b(0,3.94,side*2.7,l,.081,.087,brass);
          const parts=Math.ceil(l/2.5);
          for(let k=0;k<parts;k++)m.flat(l*((k+.5)/parts-.5),3.88,side*2.7,1.43,.094,0xffdfa8,-1);
          m.at();
        }
      }
    }
    divider(W+.1,N,S,wing[1],true);
    for(const [z,name] of [[-3.41,'КНИЖНАЯ МАСТЕРСКАЯ'],[1.89,'РЕМОНТ ОЧКОВ']])sign(7.71,3.55,z,3.14,.55,name,'#fffde6','#263446',-pi/2,'mall');
    const exit=door(0,'exit','ВЫХОД',false,S,2.61);
    Object.assign(exit,{portal:'paris',entry:[0,5,0],label:'Выйти · Ленинский проспект'});
    for(const [l,r] of [[-1.76,-1.34],[1.34,7.8]]){
      block((l+r)/2,S,r-l,H,.17,0x547784,17);
      for(let x=l;x<r;x+=1.3)b(x,H/2,S-.1,.066,H,.09,zinc);
      if(l>0){
        for(let h of [1.01,2.52,3.54])b((l+r)/2,h,S-.14,r-l,.063,.078,zinc);
        for(let j=0;j<5;j++){
          const x=l+.637+j*1.3;
          face(x,3.04,S-.105,1.22,.901,0x77a4bb,-1);
          face(x,1.78,S-.105,1.22,1.39,0x698396,17);
          b(x,1.04,S-.186,1.21,.059,.046,0xeed89f,-1);
        }
        light(5.34,2.97,S-1.42,6.51,0xc0e7fd,0);
      }
    }
    b(0,3.32,S,2.76,1.68,.22,iron);
    const mx=-72.96,mz=-51.5,ma=2.11;
    m.at(mx,mz,ma);
    for(let i=-2;i<=2;i++){
      b(i*1.27,1.52,.17,1.25,3.04,.13,0x416174,17);
      b(i*1.27+.61,1.52,.27,.078,3.04,.105,zinc);
      b(i*1.27,1.08,.31,1.25,.076,.065,brass);
    }
    fascia('ВЫХОД   •   СКВЕР',6.5,'#205141',3.3,.24);
    m.at();
    Object.assign(spot('exit',mx+.58*sin(ma),mz+.58*cos(ma),[mx+.42*sin(ma),1.25,mz+.42*cos(ma)],ma),
      {portal:'moscow',entry:[mx+2.55*sin(ma),mz+2.55*cos(ma),pi-ma],label:'Выйти · Сквер'});
    light(mx+2,3,mz-1,6.5,blue,0);
    // Paris
    shot(-7.71,7.71,3.38,S,[1.411,.958,7.132],[-1.81,1.12,7.068]);
    shot(-2.01,7.34,-3.69,3.38,[1.78,1.45,5.53],[-.9,1.26,-4.43]);
    shot(-7.51,-2.01,-4.12,3.38,[-5.31,2.11,4.07],[-5.1,2.93,-5.51]);
    shot(1.69,7.34,N,-3.69,[4.62,1.41,.84],[3.78,3.42,-5.05]);
    shot(-7.48,1.69,N,-3.69,[-5.04,2.96,-2.84],[-5.37,1.77,-11.33]);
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
    // Claim terminal faces the atrium. Keep the end poster and loose
    // parking slip on the other face independently reachable.
    m.at(-3.76,2.775,pi);
    b(0,1.35,.055,.962,1.194,.118,0x283532,10);
    b(0,1.35,.119,.911,1.142,.022,0x41645f,10);
    for(const side of [-1,1]){
      b(side*.452,1.35,.138,.018,1.142,.024,brass,10);
      b(0,1.35+side*.56,.138,.91,.018,.024,brass,10);
    }
    sign(0,1.758,.159,.762,.165,'ОБРАТНЫЙ БИЛЕТ','#faecc1','#2c362e',0,'mall');
    for(let i=0;i<18;i++){
      const u=(i%9-4)*.091,h=i<9?1.438:1.324;
      disc(u,h,.145,.041,brass,10,12);
      disc(u,h,.149,.032,0x1e2926,10,12);
    }
    for(let i=0;i<4;i++)b((i-1.5)*.069,1.588,.145,.043,.024,.021,0xffbb60,-1);
    b(0,1.047,.138,.61,.135,.05,iron,10);
    b(0,1.064,.169,.536,.037,.019,black);
    b(0,.989,.183,.575,.019,.082,brass,10);
    m.at();
    wall(-3.76,2.68,.96,.214,1.953);
    Object.assign(spot('inspect',-3.76,2.527,[-3.76,1.38,2.59],pi),
      {id:'claimPanel',label:'Бюро находок · Обратный билет'});
    light(-3.82,1.92,2.12,2.2,0xffcd86,0);
    // Fit the lift into the blank workshop wall between the café and Mango.
    const liftX=W-.09,liftZ=-11.54;
    const lift=door(liftX,'locked','ЛИФТ',true,liftZ,2.218,true);
    lift.action={x:liftX-.38,y:1.38,z:liftZ,nx:-1,nz:0,upright:true};
    m.at(liftX,liftZ,-pi/2);
    b(0,H/2,-.045,3.12,H,.136,trim,8);
    for(let s of [-1,1]){
      b(1.425*s,1.642,.046,.265,3.28,.074,0xb1a894,10);
      b(1.277*s,1.673,.129,.042,3.128,.074,0xc8d4c6,-1);
    }
    b(0,3.132,.166,2.86,.133,.326,0x665954,10);
    m.at();
    light(liftX-.9,2.68,liftZ,4.9,0xbdd2d7,0);
    { const s=1;
      const u=s*3.86;
      wall(u,3.63,2.85,.56,1);
      b(u,.211,3.63,2.84,.422,.523,0x9c7d60);
      for(let j of [-1,0,1]){
        b(u+.949*j,.444,3.63,.93,.124,.594,vinyl);
        b(u+.949*j,.762,3.415,.943,.562,.161,vinyl);
      }
    }
    // A stranded holiday display, a few bulbs still burning.
    const X=-8.72,treeZ=-7.65;
    wall(X,treeZ,2.66,2.66,3.98);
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
      const r=1.42-.22*i,y=.57+i*.501;
      round(X,y,treeZ,r*.857,.048,1.22,0x364b44,13);
      for(let j=0;j<23;j++){
        const a=i*.525+j*2*pi/23;
        const p=(u,v,h)=>[X+v*r*cos(a+u),y+h,treeZ+v*r*sin(a+u)];
        const d=sin(j*3.477)*.123;
        m.tri(p(-.23,.81,.206),p(0,1+d,-.074+d),p(.18,.337,1.00),0x334841);
        m.tri(p(.23,.813,.206),p(0,1+d,-.074+d),p(.18,.337,1.00),0x405549);
      }
      for(let j=0;j<9;j++){
        const a=j*.697+i*.4,x=X+r*.85*Math.cos(a),z=treeZ+r*.85*Math.sin(a);
        m.cushion(x,y+.24,z,.162,.162,.162,j%2?0xeeddb1:brass,.077);
        if(j%3===0)m.glow(x,y+.25,z,.21,0xff9842);
      }
    }
    for(let i=0;i<148;i++){
      const a=i*.34,y=.82+i*.018,r=1.27-.37*(y-.82);
      const u=X+r*sin(a),v=treeZ+r*cos(a);
      b(u,y,v,.052,.054,.054,i%4?0xffd99d:0xfef1db,-1);
      if(i%3===0)m.glow(u,y,v,.235,0xffc270);
    }
    for(let j=0;j<10;j++){
      const tip=k=>[X+sin(k*pi/5)*(k%2?.14:.328),3.8+cos(k*pi/5)*(k%2?.14:.328),treeZ];
      m.tri([X,3.8,treeZ],tip(j),tip(j+1),0xffcf78,-1);
    }
    m.glow(X,3.8,treeZ+.05,.62,0xffc572);
    light(X+.61,2.05,treeZ+.64,4.46,0xffbd63,0);
    light(-2,4.04,5.28,7.1,blue,0);light(.59,5.15,-9,8,blue,0);
    light(5.86,3.128,1.57,5.129,0xffdca9,0);
    note(3.47,-2.67,0x635d5a);paper(2.89,-1.47,.023,7,.98);
    for(const [x0,z0,Y,dir] of escalators){
      const london=x0<0;
      m.at(x0,z0,dir<0?pi:0,Y);
      const barrier=(x,z,w,d,h=4)=>bound(x*dir+x0,z*dir+z0,w,d,h,Y);
      for(let i=0;i<count;i++){
        const z=foot-i*step,y=deck*(i+1)/count;
        b(0,y-.095,z-step/2,lane*2,.19,step,0x535756,10);
        flat(0,y+.004,z-.017,lane*2,.033,0xe6b54d);
        for(const s of [-1,1]){
          for(let j=1;j<=9;j++)flat(s*lane*j/10,y+.002,z-step/2,.017,step,0x282e31);
          flat(s*(lane-.125),y+.004,z-step/2,.04,step,0xedc349);
        }
      }

      barrier(0,landing-.056,2*lane,.116,deck-.21);
      b(0,(deck-.22)/2,landing-.053,lane*2,deck-.22,.112,0x615849,10);
      for(const x of [-lane,0,lane]){
        // Only the two sides and centre divider are solid, even at the
        // lower comb. No invisible box spans the two paths.
        barrier(x,foot+.31,.193,.62,1.04);
        if(!Y)walls.push([x*dir+x0,z0+dir*(landing-.31),.193,.62,1.04,Math.round((Y+deck)*100)/100]);
        for(let j=0;j<count;j++){
          const z=foot-(j+.5)*step,h=deck*(j+1)/count+1;
          barrier(x,z,.193,step,h);
        }
        for(const s of [-1,1]){
          const u=x+s*.083;
          if(!x0){
            if(abs(u)>lane)m.tri([u,0,foot],[u,0,landing],[u,deck,landing],0x75848b,10);
            q([u,0,foot],[u,deck,landing],[u,deck+.93,landing],[u,.93,foot],0x9cadb5,10,5,1);
          }else{
            // The truss is suspended. The shopfront and arcade beyond
            // remain visible above and below the moving belt.
            const profile=(v,h)=>[u,deck*v+h,mix(foot,landing,v)];
            q(profile(0,.01),profile(1,.01),profile(1,.24),profile(0,.24),zinc,10,5,1);
            if(abs(u)>lane){
              const strip=(h,l,c)=>{
                const t=-h/deck;
                q(profile(t,h),profile(1,h),profile(1,l),profile(-l/deck,l),c,10,6,1);
              };
              strip(-.77,0,london?0xf8c341:0x495668);
              strip(-.74,-.65,london?0xf69438:0xb4bfbd);
              for(let j=2;j<12;j++)line(profile(j/12,-.755),profile(j/12,0),.017,iron);
            }
            for(let j=0;j<=9;j++)line(profile(j/9,.21),profile(j/9,.945),.031,zinc);
          }
          line([u,.193,foot],[u,deck+.193,landing],.068,zinc,10);
          line([u,.866,foot],[u,deck+.866,landing],.025,0xffefd0,-1);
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
      if(x0){
        const toe=mix(foot,landing,.77/deck);
        q([-1.81,0,toe],[1.81,0,toe],[1.81,deck-.77,landing],[-1.81,deck-.77,landing],0x8c9395,10);
        for(let i=1;i<=5;i++){
          const t=i/6,h=t*deck-.76,z=mix(foot,landing,t);
          line([-1.81,h,z],[1.81,h,z],.081,iron);
        }
      }
      if(!x0)for(let s of [-1,1])for(let i=0;i<11;i++){
        const point=(k,h)=>[s*1.858,k*deck/11+h,foot-k*count*step/11];
        for(let v of [.07,.78])line(point(i,v),point(i+1,.85-v),.068,0xebbc60);
      }
      m.at();
      light(x0,Y+4.24,z0-dir*4.13,5.86,0xffdbac,0);
      light(x0,Y+7.36,z0-dir*9.21,6.42,0xffe6c6,0);
    }
    function flight(x,z,y=0,orientation=false){
      for(const [u,v,Y,dir] of flights){
        const local=(z-v)*dir;
        if(y<Y-.01||y>Y+deck+.01||abs(x-u)>=lane||local>=foot||local<=landing)continue;
        if(orientation)return dir;
        return (Math.round(Y*100)+Math.min(count,Math.ceil((foot-local)/step))*18)/100;
      }
      return null;
    }
    const cells=new Map(),lenses=new Map();
    const cell=(x,z)=>Math.floor(x/10)*1000+Math.floor(z/10);
    function nearby(x,z){
      const k=cell(x,z);
      if(!cells.has(k)){
        const u=Math.floor(x/10)*10+5,v=Math.floor(z/10)*10+5;
        cells.set(k,walls.filter(([a,b,w,d])=>abs(a-u)<w/2+8&&abs(b-v)<d/2+8));
      }
      return cells.get(k);
    }
    gallery={deck,upper,extra,nearby,flights,shutters,sump,liftLanding:[liftX-1.84,liftZ,-pi/2],
      pavilion(x,z,y,pad=0){
        if(y===0&&x>W+.1-pad&&x<wing[0]&&z>N&&z<S)return true;
        for(const shop of shops){
          if(y!==shop.y)continue;
          const {p,front}=shop;
          if(contains(p,x,z))return true;
          if(pad){
            // Extend only the opening, never the rest of the shop window.
            const i=front*2,j=(i+2)%p.length,u=p[j]-p[i],v=p[j+1]-p[i+1];
            const d=hypot(u,v),dx=x-p[i]-u/2,dz=z-p[i+1]-v/2;
            if(abs(dx*v-dz*u)<pad*d&&abs(dx*u+dz*v)<1.9*d)return true;
          }
        }
        return false;
      },
      onStairs:(x,z,y)=>flight(x,z,y)!==null,
      space(y,x,z){
        if(y===sump)return levels[0];
        const i=1+Math.ceil(y/deck-.0001),all=levels[i];
        if(x==null)return all;
        const k=i*100000+cell(x,z);
        if(!lenses.has(k))lenses.set(k,{overhead:all.overhead,occluders:all.occluders.filter(([l,r,n,s])=>x>l-24&&x<r+24&&z>n-24&&z<s+24)});
        return lenses.get(k);
      },
      surface(x,z,y=0){
        if(y===sump)return sump;
        const h=flight(x,z,y);
        if(h!==null)return h;
        const i=1+Math.round(y/deck);
        if(i<1||i>2||europaFloors[i].holes.some(p=>contains(p,x,z)))return null;
        return floors[i];
      },
      stairView(x,z,y,c,fit){
        let lo=-Infinity,hi=H-.16;
        const direction=flight(x,z,y,true);
        if(direction!==null){
          const above=Math.max(2,1+Math.ceil(y/deck-.0001));
          hi=floors[above]+H-y-.16;
          for(let i=1;i<=16;i++){
            const t=i/16,u=mix(x,c[0],t),v=mix(z,c[2],t),h=flight(u,v,y);
            if(h!==null)lo=Math.max(lo,1.12+(h+.18-y-1.12)/t);
            else if(!europaFloors[above].holes.some(p=>contains(p,u,v))&&direction*(v-z)>0)hi=Math.min(hi,1.12+(floors[above-1]+4-y-1.12)/t);
          }
        }
        if(fit)c[1]=Math.max(lo,Math.min(hi,c[1]));
        return c[1]>=lo&&c[1]<=hi;
      }
    };
    function ring(x,y,z,r,w,c,t=11){
      for(let j=0;j<64;j++){
        const p=(a,d)=>[x+sin(a*pi/32)*d,y,z+cos(a*pi/32)*d];
        q(p(j,r),p(j+1,r),p(j+1,r-w),p(j,r-w),c,t);
      }
    }
    // London. A single high, white rotunda above the three-way junction.
    // The pair is on the west chord, leaving the tiled court unobstructed.
    const milk=0xfff7dc,brickRed=0x9b513b;
    function pedestal(x,z,y,h,baseH){
      bound(x,z,1.07,1.07,h,y);
      b(x,y+baseH/2,z,1.048,baseH,1.048,brickRed,7,1.64);
      for(let v of [.14,baseH-.12])b(x,y+v,z,1.113,.21,1.113,milk,11);
      round(x,y+baseH,z,.514,.434,.23,milk,14);
      round(x,y+baseH+.23,z,.434,.434,h-baseH-.57,milk,14);
      round(x,y+h-.34,z,.436,.69,.34,milk,14);
    }
    const [lonX,lonZ]=centres[2];
    for(const [x,z] of [[-5.77,-82.8],[-3.14,-74.18],[5.98,-87.56],[6.76,-74.12],[1.73,-88.73]]){
      pedestal(x,z,0,H,2.77);
      pedestal(x,z,deck,H,1.23);
    }
    for(const r of [6.78,7.23,7.65,8.9])ring(lonX,.014,lonZ,r,r===7.23?.28:.076,r===8.9?brass:0x9a624d);
    for(let i=0;i<36;i++){
      const a=i*pi/18;
      m.at(lonX,lonZ,a);
      // A clerestory with individual lights and a segmented radial crown.
      const y=13.88;
      face(0,y-1.23,5.98,1.07,2.43,0x829eae,17);
      b(.518,y-1.22,5.98,.079,2.45,.113,milk);
      b(0,y-2.42,5.96,1.094,.16,.31,milk,11);
      b(0,y-.12,5.96,1.08,.24,.31,milk);
      if(!(i%3))line([0,y-.16,0],[0,y-.16,6.1],.126,milk);
      if(i<11||i>25){
        b(0,4.087,8.43,1.54,.14,.95,milk);
        m.flat(0,4.006,8.4,.163,.163,0xffe6ad,-1);
      }
      m.at();
    }
    light(2.84,8.35,-81.4,8.56,0xffefcf,0);
    light(2.01,12.88,-80.33,7.46,0xaac7e3,0);
    function lantern(x,z,festive=false){
      bound(x,z,.49,.49,3.54,0);
      round(x,0,z,.255,.144,.49,black);
      round(x,.48,z,.104,.062,2.35,black);
      for(let y of [.53,.72,2.32,2.57])round(x,y,z,.135,.11,.08,iron,8);
      for(let j of [-1,0,1]){
        const u=x+j*.48,h=j?2.82:3.11;
        line([x,2.45,z],[u,h-.13,z],.05,black);
        round(u,h-.14,z,.066,.136,.14,black,6);
        m.cone(u,h,z,.123,.211,.43,0xffd692,6,-1);
        for(let k=0;k<6;k++){
          const a=k*pi/3;
          line([u+.132*cos(a),h,z+.132*sin(a)],[u+.21*cos(a),h+.43,z+.21*sin(a)],.024,black);
        }
        round(u,h+.429,z,.24,.036,.16,black,6);
        round(u,h+.58,z,.043,.012,.09,black,6);
      }
      if(festive)for(let k=0;k<47;k++){
        const a=k*1.52,h=.38+k*.048;
        m.cushion(x+.104*sin(a),h,z+.104*cos(a),.151,.13,.151,k%7?0x355239:0xb22d2a,.052);
        if(k%3===0)b(x+.202*sin(a),h,z+.202*cos(a),.05,.05,.05,0xffd18c,-1);
      }
      light(x,3,z,5.3,warm,0);
    }
    lantern(4.87,-75.12);lantern(-4.91,-76.81);
    // The stacked mahogany direction boards stand at the fork.
    function pointer(x,z,y,items){
      bound(x,z,.41,.41,3.76,y);
      round(x,y,z,.223,.126,.31,black);
      round(x,y+.3,z,.074,.068,3.52,black);
      round(x,y+3.8,z,.109,.04,.16,brass);
      for(let i=0;i<items.length;i++){
        const s=i%2?-1:1,h=y+3.49-.387*i;
        b(x+1.15*s,h,z,2.31,.371,.12,trim,8);
        m.tri([x+2.3*s,h+.183,z],[x+2.3*s,h-.183,z],[x+2.52*s,h,z],trim,8);
        for(const v of [-1,1])sign(x+1.19*s,h,z+.113*v,2.23,.3,items[i],'#fff4d9','#42291e',v>0?0:pi,'mall');
      }
    }
    pointer(4.34,-84.17,0,['БЕРЛИН   →','←   МОСКВА','ПАРИЖ   →']);
    pointer(-54,-54.1,0,['ЛОНДОН   →','←   СКВЕР']);
    // Lit watch cases at the lower end of the escalator.
    for(const [x,z] of [[-4.92,-75.91],[6.97,-78.59]]){
      bound(x,z,1.78,1.26,1.47,0);
      b(x,.46,z,1.78,.92,1.26,0xddd2bb,11);
      b(x,.11,z,1.798,.054,1.28,0xffe0b0,-1);
      b(x,.937,z,1.76,.051,1.23,iron);
      for(let s of [-1,1])for(let t of [-1,1])b(x+.86*s,1.203,z+.595*t,.032,.54,.032,zinc);
      for(let j=-2;j<=2;j++){
        b(x+.31*j,1.041,z,.168,.17,.266,j%2?black:trim);
        b(x+.31*j,1.147,z,.093,.069,.095,brass,10);
      }
      b(x,1.47,z,1.79,.048,1.26,0xdedacc,10);
      sign(x,.591,z+.694,1.57,.32,'ЧАСЫ','#382621','#e1d6be',0,'mall');
    }
    for(let [x,z,y] of [[1,-79,3.9],[5,-81,5.35],[1,-82,8.77],[2,-78,10.36]])light(x,y,z,8.94,0xffedcd,0);
    // Berlin. The transverse bridges lead to a brick arcade, a lift
    // tower and the alternating landings. No circular LED soffit.
    const [bx,bz]=centres[3];
    for(const y of [0,deck]){
      for(let t of [0,1]){
        const X=t?57.22:45.62,Z=t?-97.87:-93.67;
        for(let s of [-1,1]){
          const x=X+s*1.467,z=Z+s*3.743;
          bound(x,z,.96,.96,H,y);
          b(x,y+H/2,z,.956,H,.956,brickRed,7,1.72);
          for(let h of [.193,3.22,3.9])b(x,y+h,z,1.038,.226,1.038,ivory,11);
        }
      }
    }
    // Shallow stepped reveals below the spans, seen on approach from London.
    for(let [x,z] of [[57.22,-97.87],[45.62,-93.67],[33.16,-88.96]]){
      m.at(x,z,.374-pi/2);
      b(0,4.01,0,8.06,.306,1.18,milk,11);
      for(let s of [-1,1]){
        b(0,3.854,s*.51,8.11,.092,.14,brass);
        for(let j=0;j<7;j++){
          const a=j*pi/14,u=2.66+cos(a),v=2.81+sin(a);
          q([s*u,v,.57],[s*(2.66+cos(a+pi/14)),2.81+sin(a+pi/14),.57],
            [s*(2.66+cos(a+pi/14)),3.93,.57],[s*u,3.93,.57],milk,11);
        }
      }
      m.at();
    }
    for(let s of [-1,1]){
      const x=61.22+s*1.38,z=-99.48+s*3.52;
      pedestal(x,z,0,H,1.37);
      m.at(x,z);
      for(let y of [.31,3.68])b(0,y,0,1.108,.16,1.108,milk,11);
      m.at();
    }
    m.at(61.22,-99.48,.374-pi/2);
    b(0,3.94,0,7.32,.42,.71,trim,8);
    for(let s of [-1,1])b(2.42*s,3.58,0,.048,.42,.05,brass);
    sign(0,3.08,.07,5.31,.74,'Атриум «Берлин»    /    Berlin','#fff3d4','#291f1a',0,'mall');
    m.at();
    for(let y of floors.slice(1)){
      const x=75.13,z=-109.54;
      bound(x,z,2.47,2.46,H,y);
      m.at(x,z,0,y);
      b(0,2.08,0,2.32,4.16,2.32,0x4c7986,17);
      for(let s of [-1,1]){
        for(let v of [-1,1])b(s*1.173,2.08,1.173*v,.124,4.16,.124,zinc,10);
        b(s*.493,1.253,1.179,.966,2.51,.067,0x72949d,17);
        b(.086*s,1.26,1.23,.043,2.49,.065,brass);
        line([-1.188,.24,1.08*s],[-1.188,3.79,-1.08*s],.076,zinc,10);
      }
      for(let h of [.188,2.51,3.88])b(0,h,0,2.425,.128,2.42,iron,10);
      b(0,2.912,1.18,1.26,.46,.096,iron,10);
      sign(0,2.912,1.264,1.18,.37,'ЛИФТ','#f4e3bf','#24343b',0,'mall');
      m.at();
      light(x-2,y+2.83,z+1,6.66,0xb4e1f3,0);
      light(68.64,y+3.58,-99.74,9.12,0xffe0b6,0);
      light(63.48,y+3.33,-102.81,7.72,0xffc28d,0);
      for(let s of [-1,1])m.flat(bx+s*5.91,y+.013,bz, .123,18.05,0x90503d,11);
    }
    for(let i of [1,2]){
      const y=floors[i],x=i===2?66.15:71.55,z=-97.025;
      m.at(x,z,0,y);
      // Portal looking up the flight, with coved corners and wall sconces.
      for(let s of [-1,1]){
        bound(x+2.474*s,z,.89,.85,H,y);
        b(2.474*s,2.08,0,.88,H,.81,0xa45b41,7,1.56);
        for(let h of [.14,2.45,3.84])b(2.474*s,h,0,.944,.196,.88,milk,11);
        b(2.471*s,2.16,.532,.17,.368,.176,0xffd78b,-1);
        for(let j=0;j<8;j++){
          const a=(j+.5)*pi/16;
          m.at(x+s*(1.231+.828*cos(a)),z,0,y);
          b(0,2.56+.81*sin(a),0,.193,.206,.846,ivory,11);
        }
        m.at(x,z,0,y);
      }
      b(0,3.739,0,4.17,.85,.82,0x6a3829,8);
      b(0,3.356,0,2.55,.14,.86,milk,11);
      fascia(i===1?'М.Видео    ↑    2':'КИНО  ·  ФУДКОРТ',3.72,'#3b261e',3.786,.47);
      m.at();
    }
    // Paris. The square paving transitions to a double circular course
    // around two low café terraces. Both stair combs must remain clear.
    const [,pz]=centres[0];
    for(const [r,w] of [[5.34,.04],[5.73,.038],[6.12,.038],[6.61,.3],[7.21,.046],[7.68,.041],[8.22,.19]])
      ring(0,.014,pz,r,w,w>.1?0xb8764a:0x9a735e);
    for(const s of [-1,1]){
      const x=s*2.15;
      lantern(x,-10.97,true);
      round(s*2.58,0,-10.98,.166,.167,.66,zinc,12);
      round(s*2.58,.66,-10.98,.143,.143,.018,black,12);
      bound(s*2.58,-10.98,.34,.34,.69,0);
      // A low planter with clipped boxwood and brass skirting on each arc.
      for(let j=0;j<20;j++){
        const a=s*(pi/2+(j-9.5)*.11),u=4.64*sin(a),v=pz+4.64*cos(a);
        m.at(u,v,a);
        b(0,.337,0,.53,.674,.19,milk,11);
        b(0,.063,.078,.53,.084,.082,brass);
        b(0,.724,0,.522,.127,.237,0xbda381);
        // Open ends meet the next length of hedge. Roll the shoulders
        // in towards the top, with a different cut on each section.
        const hedge=(i,k)=>{
          const y=.973+.022*sin(j*9+i*1.7)
          return [i*.131,[.762,y-.068,y,y-.048,.762][k],[-.133,-.139,-.028,.105,.094][k]];
        };
        for(let i=-2;i<2;i++)for(let k=0;k<4;k++){
          const put=(u,v)=>m.point(hedge(u,v),v===0||v===4?0x293826:0x617952,274,.242+.105*u+.019*sin(2*j),.04+.22*v);
          put(i,k);put(i+1,k);put(i+1,k+1);put(i,k);put(i+1,k+1);put(i,k+1);
        }
        if(j===0||j===19){
          const end=j?2*s:-2*s;
          for(let k=1;k<4;k++)m.tri(hedge(end,0),hedge(end,k),hedge(end,k+1),0x445034);
        }
        m.at();
        bound(u,v,.48,.48,.96,0);
      }
      // Coffee counter, mill and oak tables visible over the planter.
      const u=s*2.45;
      bound(u,pz,.99,5.27,1.24,0);
      b(u,.492,pz,.892,.984,5.22,0xc59763,8);
      b(u,1.021,pz,.98,.092,5.29,ivory,11);
      b(u,1.279,pz+.6,.636,.411,1.14,zinc,10);
      b(u+.318*s,1.282,pz+.6,.039,.249,.952,black);
      for(let j=-3;j<=3;j++)round(u,1.064,pz-1.42+j*.221,.065,.09,.171,milk,8);
      for(let j=-1;j<=1;j++){
        const v=pz+1.31*j;
        const x=3.62*s;
        m.cone(x,0,v,.257,.16,.064,iron,10);
        m.cone(x,.057,v,.056,.046,.68,zinc,8);
        m.cone(x,.729,v,.42,.438,.049,trim,14);
        m.cone(x,.778,v,.438,.429,.026,oak,14,8);
        for(const z of [v-.174,v+.174])for(const side of [-1,1]){
          const u=(4.01+.133*side)*s;
          line([u,0,z],[u,.452,z],.029,iron);
        }
        m.cushion(4.01*s,.478,v,.353,.096,.426,0x79382c,.028);
        m.cushion(4.17*s,.673,v,.057,.332,.427,0x713925,.023);
        bound(3.65*s,v,1.096,.92,.82,0);
      }
      light(3.27*s,2.95,pz-1.6,6.12,0xffe6c6,0);
      // Brick piers below the mezzanine, round plaster shafts above it.
      for(const [x,z] of [[6.92,-9.41],[6.34,-2.04],[3.16,1.47]]){
        if(z>0)continue;
        if(z<0)pedestal(s*x,z,0,H,3.54);
        if(z< -2)pedestal(s*5.91,-9.86,deck,H,1.02);
      }
    }
    for(const s of [-1,1]){
      light(s*2.93,2.77,-11.72,6.45,0xffe6ce,0);
      light(s*4.77,3.94,-4.81,7.86,0xffe7c9,0);
    }
    // A continuous band of clerestory panes above the concentric coves.
    const crown=deck+H;
    for(const [r,h,w,c] of [[6.12,.018,.44,milk],[5.89,.029,.085,0xffefd7],[5.68,.033,.25,ivory]])
      ring(0,crown-h,pz,r,w,c,c===ivory?11:-1);
    for(let i=0;i<48;i++){
      const a=i*pi/24;
      m.at(0,pz,a);
      b(0,9.43,5.48,.748,.96,.223,ivory,11);
      b(0,9.85,5.46,.75,.19,.35,milk);
      b(0,10.96,5.52,.741,2.16,.124,0x7094a8,17);
      b(-.348,10.95,5.418,i%6?.047:.246,2.17,.145,i%6?zinc:milk);
      b(0,10.94,5.404,.739,.055,.062,zinc);
      b(0,12.065,5.47,.755,.22,.316,milk);
      if(i%3===0){
        line([0,12.086,0],[0,12.086,5.56],.09,ivory);
        const h=10.82+.45*sin(i*7.61);
        line([0,12.08,3.53],[0,h,3.53],.014,iron);
        round(0,h-.136,3.53,.044,.063,.145,0xffe2b4,7);
      }
      m.at();
      const p=a=>[5.6*sin(a),12.146,pz+5.6*cos(a)];
      m.tri(p(a),p(a+pi/24),[0,12.146,pz],0xe9e5d6,11);
    }
    light(0,11.52,pz,9.8,0xb8dbfb,0);
    // Warm cove lighting over the café tables, with a slatted oak soffit.
    for(let j=-10;j<=10;j++){
      const a=j*.115;
      m.at(0,pz,a,deck);
      b(0,4.053,7.77,.985,.18,1.77,0x6a3624,8);
      for(let k=-2;k<=2;k++)b(k*.178,3.932,7.77,.102,.107,1.73,0x965437,8);
      b(0,3.986,6.79,.815,.088,.158,0xffd5a0,-1);
      if(!(j%2))round(0,4.057,6.21,.094,.094,.105,0xfff1b1,10);
      m.at();
    }
    for(const [a,title] of [[.578,'Желатерия Италия'],[-.195,'Pizzeria Italia']]){
      m.at(0,pz,a+pi,deck);
      b(0,3.153,-8.038,5.32,.68,.161,0x67312a,8);
      for(const x of [-2.26,2.26])b(x,3.686,-8.04,.054,.507,.064,brass);
      sign(0,3.16,-7.925,5.13,.572,title,'#ffe9cc','#a02d34',0,'mall');
      b(0,2.81,-7.959,5.23,.044,.067,0xffa767,-1);
      m.at();
      light(6.6*sin(a),7.51,pz+6.6*cos(a),8.43,0xffce98,0);
    }
    for(let i=-2;i<=2;i++){
      const a=i*.179;
      m.at(0,pz,a,deck);
      round(0,0,9.07,.18,.082,.73,black,9);
      b(0,.725,9.07,.262,.064,.262,iron);
      m.cone(0,.724,9.07,.406,.406,.071,oak,14);
      for(let s of [-1,1]){
        b(s*.517,.258,9.07,.342,.51,.464,0x955139,8);
        b(s*.686,.702,9.07,.031,.41,.461,0x955139,8);
      }
      m.at();
      bound(9.07*sin(a),pz+9.07*cos(a),1.25,1.04,.91,deck);
    }

    // A fluted information panel faces the street doors under the incline.
    bound(0,-2.49,3.396,.282,H,0);
    b(0,2.08,-2.548,3.396,4.16,.11,0x732f29,8);
    for(let i=-9;i<=9;i++)b(i*.182,2.116,-2.472,.053,4.193,.046,0xac7741,8);
    b(0,2.224,-2.428,2.69,2.965,.083,brass);
    b(0,2.22,-2.372,2.55,2.84,.069,0x194061,10);
    sign(0,3.221,-2.303,2.09,.409,'ПАРИЖ','#fff2c9','#233958',0,'mall');
    for(let s of [-1,1]){
      line([.658*s,1.34,-2.298],[0,2.922,-2.298],.065,brass);
      line([.432*s,1.34,-2.298],[0,2.922,-2.298],.031,brass);
    }
    for(let h of [1.73,2.17])b(0,h,-2.295,1.52-(h-1.6)*.91,.068,.063,brass);
    sign(0,1.096,-2.303,1.72,.321,'PARIS','#fff2c9','#233958',0,'mall');
    light(0,3.32,-1.546,5.34,0xffd797,0);
    light(-2.01,4.42,-9.171,8.85,0xffe6cd,0);
    light(.643,7.36,-6.61,8.87,0xffefcd,0);
    // Moscow. View from the Paris arcade, past the confectionery island
    // and the directory towards the two signs above Rive Gauche.
    const [cx,cz]=centres[1],turn=.536;
    function courtPoint(u,v){
      return [cx+u*cos(turn)+v*sin(turn),cz-u*sin(turn)+v*cos(turn)];
    }
    for(const [r,w] of [[3.31,.27],[3.76,.112],[6.59,.186],[7.11,.079],[8.34,.046]])
      ring(cx,.015,cz,r,w,0x945944);
    for(let j=0;j<8;j++){
      m.at(cx,cz,turn+j*pi/4);
      m.flat(0,.017,4.85,.161,6.9,0x995937,11);
      m.flat(.104,.018,4.85,.049,6.9,ivory,11);
      m.at();
    }
    // Square piers at the clipped corners, above and below the balcony.
    for(let s of [-1,1])for(let t of [-1,1]){
      const corner=s>0&&t>0;
      const x=cx+s*(corner?7.31:5.96),z=cz+t*(corner?2.66:5.6);
      for(let y of [0,deck])pedestal(x,z,y,H,y?1:3.64);
      light(x-.86*s,3.41,z-.89*t,7.14,0xffeacf,0);
    }
    // Dark restaurant overlooking the entrance to the square.
    for(let j=-5;j<=5;j++){
      const a=pi*.5+j*.117;
      m.at(cx,cz,a,deck);
      b(0,3.69,-9.46,1.193,.928,1.995,0x5c2c24,8);
      b(0,3.23,-8.49,1.061,.072,.118,0xffc783,-1);
      if(j>=0){
        b(0,.41,-8.94,1.131,.82,.133,0x71412e,8);
        b(0,.845,-8.94,1.134,.08,.23,brass);
      }
      if(j%2===0){
        round(0,2.97,-8.74,.043,.043,.42,brass);
        round(0,2.648,-8.74,.236,.075,.341,0x894637);
        round(0,2.611,-8.74,.218,.204,.059,0xffc592);
      }
      if(!j)fascia('ТАБАСКО',3.76,'#722926',3.642,-8.423);
      m.at();
      if(j>=0)bound(cx-8.94*sin(a),cz-8.94*cos(a),.73,1.07,.89,deck);
    }
    // The palm and direction post leave the central rosette walkable.
    const [px,pv]=courtPoint(2.78,-1.71);
    bound(px,pv,1.14,1.14,3.92,0);
    m.vessel(px,0,pv,.617,.855,ivory,brass,0x382f24,14);
    for(let j=0;j<18;j++){
      const r=.108+.022*cos(.38*j);
      m.cone(px,.797+j*.163,pv,r,r+.026,.168,tint(0x846044,.85+.14*sin(j*4)),8,8);
    }
    for(let j=0;j<17;j++){
      const a=j*2.4,r=1.1+.479*sin(j*4),h=.648+.65*cos(j*2.7);
      const leaf=(t,w)=>[px+sin(a)*t*r+cos(a)*w,3.72+h*t+1.68*t*(1-t),pv+cos(a)*t*r-sin(a)*w];
      for(let k=0;k<8;k++){
        const t=k/8,T=t+.125;
        // The narrow midrib follows the same arch as both rows of pinnae.
        q(leaf(t,-.013),leaf(t,.013),leaf(T,.013),leaf(T,-.013),0x788249);
        for(const s of [-1,1])for(let q=0;q<2;q++){
          const u=t+q*.0625,w=s*(.084+.26*sin(pi*u));
          const end=leaf(u+.143,w);end[1]-=Math.abs(w)*(.38+.45*u);
          m.tri(leaf(u,0),leaf(u+.061,0),end,(j+k+q)%3?0x496a43:0x789354);
        }
      }
    }
    const [dx,dz]=courtPoint(-1.05,1.86);
    pointer(dx,dz,0,['←    РИВ ГОШ','ЛОНДОН    →','←    СКВЕР']);
    for(let u of [-4.25,4.42])lantern(...courtPoint(u,4.14));
    // Tapered confectionery case with faceted glass, lit base and trays.
    const [kx,kz]=courtPoint(-2.54,8.448);
    bound(kx,kz,2.89,2.89,1.42,0);
    m.at(kx,kz,turn);
    round(0,0,0,1.431,1.431,.133,0xffe7a1,8);
    round(0,.13,0,1.44,1.44,.631,trim,8);
    round(0,.756,0,1.488,1.488,.095,milk,8);
    for(let j=0;j<8;j++){
      m.at(kx,kz,turn+(j+.5)*pi/4);
      b(0,.594,1.337,1.08,.224,.036,0xe1b472);
      b(0,.886,1.051,.91,.082,.497,oak);
      b(0,.969,.579,.527,.267,.16,trim);
      b(0,1.116,.637,.583,.067,.324,ivory);
      for(let l=-2;l<=2;l++){
        b(l*.168,.964,1.088,.141,.112,.29,[0x925247,0xffd285,0x69332a][(j+l+3)%3]);
        b(l*.106,1.222,.634,.084,.136,.204,l%2?brass:rust);
      }
      for(let s of [-1,1])line([s*.564,.846,1.358],[s*.448,1.417,1.075],.026,zinc);
      b(0,1.418,1.073,.902,.045,.058,0xffebbc,-1);
      m.at();
    }
    light(kx,2.24,kz,4.26,0xffdc98,0);
    // Eight brass-edged panels, articulated on two ceiling rods.
    function directory(sx0,sz0,yaw,reverse=false){
      m.at(sx0,sz0,yaw);
      b(0,3.286,0,4.15,1.363,.112,brass);
      for(let s of [-1,1])b(s*1.825,4.02,0,.041,.312,.046,zinc);
      const routes=['К СКВЕРУ','ЛЕНИНСКИЙ ПР.','ЛОНДОН','MANGO','ГАЛЕРЕЯ ОБУВИ','СУПЕР ОПТИКА','М.Видео','Брикас'];
      for(let j=0;j<8;j++){
        const x=(j%2?1:-1)*1.028,h=3.751-.312*Math.floor(j/2);
        for(let s of [-1,1]){
          const side=j%2?1:-1;
          sign(x-.107*side,h,s*.102,1.727,.251,routes[reverse?j^1:j],'#ffedcd','#34201a',s>0?0:pi,'mall');
          const u=side*1.885;
          b(u,h,s*.079,.248,.281,.038,0x39211a);
          // Raised floor numbers on the two ends of the hanging board.
          const level=j<4?1:2;
          const numeral=level===1?'bc':'abged';
          for(let k=0;k<7;k++){
            if(!numeral.includes('abcdefg'[k]))continue;
            const X=[0,1,1,0,-1,-1,0][k]*.052*s,Y=[2,1,-1,-2,-1,1,0][k]*.047;
            b(u+X,h+Y,s*.109,k%3?.016:.114,k%3?.099:.016,.021,0xffdc91);
          }
        }
      }
      for(let i=0;i<5;i++)b(0,2.661+i*.312,.113,4.143,.025,.038,0xffc475);
      for(let s of [-1,1])b(s*1.734,3.286,.099,.022,1.295,.032,0xffc475);
      for(let s of [-1,0,1])b(s*2.047,3.286,.099,.034,1.3,.067,0xffc475);
      m.at();
      light(sx0,2.29,sz0+1,4.24,0xffdeb1,0);
    }
    directory(...courtPoint(-1.24,7.79),turn-.194);
    directory(-6.48,-81.32,-pi/2-.16,true);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      light(cx+6.28*cos(a),6.77,cz+6.28*sin(a),6.57,0xffe9cf,0);
    }
    // Small accent lights picking up the shopfront from across the court.
    const rive=europaFloors[1].units.find(u=>u[0]==='1-50')[3];
    for(let k=8;k<=12;k+=2){
      const x=(rive[k]+rive[k+2])/2,z=(rive[k+1]+rive[k+3])/2;
      light(x+1.12,3.56,z+1.07,5.63,0xe7f1ff,0);
    }
    // Long lightboxes over the short pane segments share the chord.
    m.at(-66.49,-62.51,.713);
    b(0,3.519,.006,5.87,.811,.177,0x151633,10);
    for(let s of [-1,1]){
      sign(s*1.418,3.53,.129,2.682,.617,'РИВ ГОШ','#fffbed','#171932',0,'mall');
      b(s*2.822,3.531,.117,.072,.59,.057,s===1?0x638dff:0xf8629b,-1);
    }
    m.at();
    light(-64.93,2.51,-60.94,7.65,0xffe6da,0);
    light(cx,3.84,cz,9.56,0xffebda,0);
    light(cx,7.86,cz,9.3,0xffefda,0);
    // Above the two remaining voids the former public floor is dark.
    // Close the light wells without putting a lid across the clerestory.
    for(const [x,z,w,d] of [[lonX,lonZ,14,15],[66.41,-101.81,6.1,9.52]]){
      const h=13.92;
      b(x,h,z,w,.16,d,0x806956,8);
      for(const s of [-1,1]){
        b(x+s*w/2,11.44,z,.16,5,d,trim,8);
        b(x,11.44,z+s*d/2,w,5,.16,trim,8);
      }
    }
    // A continuous collision segment follows each oblique grille. Split
    // long spans at their stanchions so the lattice meets both jambs.
    function gate(x,z,X,Z,y,title,solid=false){
      const dx=X-x,dz=Z-z,w=hypot(dx,dz),a=Math.atan2(-dz,dx);
      edge(x,z,X,Z,y,H,.22);
      m.at((x+X)/2,(z+Z)/2,a,y);
      const n=Math.ceil(w/4.55),span=w/n,top=solid?3.04:2.36;
      b(0,top+.095,0,w,.19,.25,iron,10);
      b(0,.075,0,w,.136,.19,iron,10);
      if(solid)b(0,3.65,0,w,1.02,.16,trim,8);
      for(let j=0;j<=n;j++){
        const u=j*span-w/2;
        b(u,top/2,0,.104,top,.186,zinc,10);
        if(!j)continue;
        if(solid){
          for(let k=0;k<29;k++){
            const h=.143+k*.1;
            face(u-span/2,h,0,span,.099,0x505c64,10);
            b(u-span/2,h+.044,0,span,.018,.036,0x798388,10);
          }
        }else{
          const bars=Math.ceil(span/.34),pitch=span/bars;
          for(let k=0;k<bars;k++){
            const v=u-span+k*pitch;
            for(let t=0;t<3;t++){
              const h=.123+.734*t;
              line([v,h,.024],[v+pitch,h+.734,.024],.031,zinc,10);
              line([v,h+.734,-.024],[v+pitch,h,-.024],.031,zinc,10);
              b(v+pitch/2,h+.367,.065,.052,.054,.04,brass,10);
            }
          }
        }
      }
      // Fit the mounting rails and plaque between the narrow shop jambs.
      const scale=Math.min(1,(w-.18)/2.38),h=scale<1?2.23:1.53;
      for(const u of [-.87,.87])b(u*scale,h,0,.065,.51,.223,iron,10);
      for(const s of [-1,1]){
        // Enamel closure plate with white rules and a red prohibition bar.
        b(0,h,.138*s,2.38*scale,.73*scale,.081,ivory,10);
        b(0,h,.181*s,2.315*scale,.67*scale,.018,0x8c211c,10);
        sign(0,h+.111*scale,.201*s,2.14*scale,.33*scale,title,'#fff9e4','#8c211c',s>0?0:pi,'mall');
        sign(0,h-.172*scale,.201*s,1.62*scale,.188*scale,'ПРОХОД ЗАКРЫТ','#fff9e4','#8c211c',s>0?0:pi,'mall');
        for(let k of [-1,1])b(k*1.122*scale,h,.195*s,.035,.038,.023,brass,10);
      }
      m.at();
      light((x+X)/2+sin(a),y+2.7,(z+Z)/2+cos(a),4.4,0xffddb4,0);
    }
    // The passages behind the stairs, the service branch and both mouths
    // of the duplicate upstairs loop are stopped at the last junction.
    for(const y of [0,deck]){
      gate(77.94,-100.36,77.94,-97.42,y,'СЛУЖЕБНЫЙ ВХОД',true);
      gate(77.94,y?-112.12:-113.54,77.94,-106.74,y,'СЛУЖЕБНЫЙ ВХОД',true);
    }
    gate(38.26,-82.63,32.13,-80.4,0,'СЛУЖЕБНЫЙ ВХОД');
    gate(-13.24,-4.59,-8.29,-14.31,deck,'АТРИУМ «МОСКВА»');
    gate(-8.48,-75.58,-10.36,-86.31,deck,'АТРИУМ «МОСКВА»');
    gate(64.07,-97.02,68.23,-97.02,deck,'ЭТАЖИ  3  И  4');
    // Close the gaps between the upper shop polygons at the gallery line.
    // Order the jambs so the solid shutter and its light face the public side.
    for(const ends of shutters)gate(...ends,deck,'СЛУЖЕБНЫЙ ВХОД',true);
    // No collision gap under the side skirts of the stopped escalator.
    const [ex,ez]=escalators[3];
    bound(ex,ez+(landing+foot)/2,lane*2,foot-landing,deck,deck);
    // Use each floor's wall tangent for the doors, closures and return
    // positions. The two surveyed corners differ slightly in angle.
    function stairCore(landings){
      const point=(i,u,d)=>{
        const [x,z,a]=landings[i-1];
        return [x+u*cos(a)+d*sin(a),z-u*sin(a)+d*cos(a)];
      };
      for(const i of [1,2]){
        const y=floors[i],a=landings[i-1][2],dir=i===1?1:-1,to=i+dir;
        const u=dir*1.57;
        gate(...point(i,-u-1.22,.24),...point(i,-u+1.22,.24),y,
          i===2?'3   ·   ФУДКОРТ':'0   ·   ПАРКИНГ',true);
        m.at(...point(i,u,0),a,y);
        b(0,1.32,.109,2.28,2.64,.226,iron);
        for(const s of [-1,1]){
          b(s*.517,1.26,.24,1.006,2.49,.082,0x48615e,10);
          face(s*.517,1.73,.29,.65,1.067,0x829fae,17);
          b(s*.15,1.06,.336,.052,.477,.132,brass);
        }
        fascia(dir>0?'↑ 2  Магазины':'↓ 1  Галерея',3.09,'#30453d',3.04,.08);
        m.at();
        edge(...point(i,u-1.15,.2),...point(i,u+1.15,.2),y,2.67,.35);
        const [x,z]=point(i,u,.46);
        Object.assign(spot('mallStair',...point(i,u,.66),[x,1.49,z],a),{
          y,label:dir>0?'Подняться · 2 · Магазины':'Спуститься · 1 · Галерея',
          destination:[...point(to,-u,1.91),pi-landings[to-1][2],floors[to]]});
      }
    }
    for(const y of [0,deck]){
      bound(77.66,-103.54,1.02,6.52,H,y);
      b(77.68,y+deck/2,-103.54,.86,deck,6.52,0xa6684e,7);
    }
    const berlin=[77.29,-103.54,-pi/2];
    stairCore([berlin,berlin]);
    stairCore(londonStairs);
    // Small, optional observations along the through routes. The focus is
    // relative to the floor, just like the mesh in the current transform.
    function observe(mark,u,h,v,label,effect,d,rise,angle=0){
      const x=m.x+u*m.c+v*m.s,z=m.z-u*m.s+v*m.c,a=Math.atan2(m.s,m.c);
      Object.assign(spot('inspect',x,z,[x,h,z],a),{y:m.y,id:'trip-'+mark,mark,label,line:returnTrip.clues[mark][2],effect,study:[x,h,z,d,rise,a+angle]});
      light(x+.31*m.s,m.y+h+.56,z+.31*m.c,2.13,0xffdb9f,0);
    }
    // A folded paper boat on the bench halfway to the square.
    rest(-54.13,-45.64,-.84,0,0);
    m.at(-54.13,-45.64,-.84);
    for(const s of [-1,1]){
      const corner=[.32*s,.769,.07],peak=[0,.864,.07];
      for(const t of [-1,1]){
        const v=.07+.104*t,p=[s*.151,.586,v];
        m.tri(corner,p,[0,.586,v],t>0?ivory:vinyl,5);
        m.tri(corner,[0,.586,v],[0,.721,v],s>0?vinyl:ivory,5);
        m.tri(peak,[0,.696,v],[s*.145,.686,.07],s>0?milk:vinyl,5);
        line(p,[0,.586,v],.009,0x405e8a);
      }
    }
    sign(0,.655,.179,.223,.058,'БАЛТИЙСК','#344165','#f8eaca',0,'mall',.008);
    sign(0,.702,.183,.168,.034,'ОБРАТНЫЙ  ↑','#8a281d','#f6e4bc',0,'mall',.008);
    observe('boat',0,.711,.191,'Рассмотреть кораблик','paper',.67,.31,.14);
    m.at();
    // Display samples in London, seen close up from the Paris gallery.
    m.at(-4.92,-75.91);
    for(let i=-1;i<=1;i++){
      const u=i*.36;
      b(u,1.203,.538,.142,.466,.059,i?trim:iron,8);
      disc(u,1.206,.576,.156,brass);
      disc(u,1.206,.582,.138,i?ivory:0x233440);
      const ink=i?black:ivory;
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        line([u+sin(a)*.104,1.206+cos(a)*.104,.59],[u+sin(a)*.124,1.206+cos(a)*.124,.59],.009,ink);
      }
      for(const [a,r] of [[6.217*pi/6,.081],[13*pi/30,.111]])
        line([u,1.206,.603],[u+sin(a)*r,1.206+cos(a)*r,.603],.012,ink);
      const a=returnTrip.hands[i+1]*pi/6;
      line([u,1.206,.613],[u+sin(a)*.128,1.206+cos(a)*.128,.613],.009,0xe03019);
      disc(u,1.206,.619,.014,rust);
      disc(u+sin(a)*.119,1.206+cos(a)*.119,.621,.012,0xf54025);

    }
    observe('watches',0,1.233,.637,'Сверить время','winder',1.18,.083,.05);
    m.at();
    // A strip left in a photo booth on the upper Paris–London gallery.
    m.at(6.89,-18.64,-pi/2,deck);
    fixture(0,0,2.24,1.36,2.53);
    b(0,1.22,-.13,2.16,2.44,1.036,0x31535a,10);
    for(let h of [.11,2.37])b(0,h,0,2.22,.209,1.343,trim,8);
    for(const s of [-1,1]){
      b(s*1.065,1.23,0,.071,2.43,1.291,brass,10);
      sign(s*1.109,1.928,0,.983,.322,'ФОТО','#fff9de','#87332b',s*pi/2,'mall');
      b(s*1.111,1.711,0,.044,.058,1.11,0xffd791,-1);
    }
    for(let i=0;i<18;i++){
      const u=-.999+.061*i;
      b(u,1.269,.517+.041*sin(i*1.93),.074,1.968+.051*sin(i),.064,i%2?0x932535:0x581926,21);
      hoop(u,2.239,.525,.042,brass,.012,8);
    }
    b(.579,1.225,.49,.89,2.06,.269,0x224149,10);
    sign(0,2.375,.687,1.81,.232,'ФОТО ЗА МИНУТУ','#ffe7b5','#7f2826',0,'mall');
    b(.577,1.729,.625,.577,.41,.031,brass);
    b(.577,1.729,.646,.516,.352,.032,black);
    disc(.577,1.729,.671,.137,zinc);
    disc(.577,1.729,.681,.105,0x101827);
    disc(.542,1.768,.687,.027,0x98cbd4,-1);
    for(let h of [1.357,.801])b(.57,h,.637,.427,.066,.049,black);
    b(.57,1.313,.661,.355,.021,.043,0xffedc4,-1);
    face(.57,1.126,.673,.136,.427,milk);
    // Four frames of the same empty stool. The curtain opens by degrees.
    for(let j=0;j<4;j++){
      const h=1.267-j*.098;
      face(.57,h,.676,.121,.092,0x8e9b9d);
      for(const s of [-1,1]){
        face(.57+.047*s,h,.678,.025,.092,0x54202a);
        face(.57+.014*s,h-.034,.68,.004,.023,black);
        face(.57+s*(.021+j*.006),h,.684,.033-j*.009,.092,0x782d39);
      }
      face(.57,h-.019,.682,.044,.012,0xf5c679);
      const mark=returnTrip.film[j];
      if(mark==='○')hoop(.57,h,.69,.018,0x90100c,.005,16);
      else{
        const a={'→':0,'↑':pi/2,'←':pi}[mark];
        const point=(u,v)=>[.57+u*cos(a)-v*sin(a),h+u*sin(a)+v*cos(a),.69];
        for(const [u,v] of [[-.027,0],[.008,.017],[.008,-.017]])
          line(point(u,v),point(.026,0),.006,0x641419);
      }
    }
    observe('photos',.57,1.14,.694,'Посмотреть снимки','paper',.533,.057,-.09);
    m.at();
    // Lost keys behind the Berlin arches. Only the thirteenth hook is bare.
    m.at(66.16,-101.78);
    fixture(0,0,2.26,.78,.99);
    fixture(0,-.116,2.2,.312,2.36);
    b(0,.477,0,2.23,.954,.738,trim,8);
    b(0,.932,0,2.28,.116,.784,brass);
    b(0,1.648,-.155,2.13,1.375,.222,0x305252,10);
    for(let s of [-1,1]){
      b(s*1.055,1.604,-.114,.088,1.358,.404,oak,8);
      b(.54*s,.529,.373,.956,.644,.036,oak,8);
      b(.134*s,.556,.41,.043,.203,.079,brass,10);
    }
    sign(0,2.199,.035,2.129,.319,'БЮРО НАХОДОК','#fff1d2','#293942',0,'mall');
    b(0,2.023,.033,2.08,.039,.127,0xffebae,-1);
    for(let i=0;i<18;i++){
      const u=(i%9-4)*.218,h=i<9?1.83:1.393;
      b(u,h,-.007,.03,.037,.119,brass,10);
      sign(u,h+.106,-.013,.129,.072,''+(1+i),'#392415','#fff1c8',0,'mall',.029);
      if(i+1===returnTrip.start)continue;
      hoop(u,h-.05,.044,.054,zinc,.012,12);
      for(let s of [-1,1]){
        const k=u+.032*s,l=h-.138-.009*((i+s+2)%5);
        hoop(k,h-.111,.053,.025,brass,.015,8);
        b(k,l-.033,.054,.021,.115,.014,s>0?brass:zinc,10);
        for(let j of [0,1])b(k+.014*s,l-.081+j*.029,.056,.031,.013,.017,brass);
      }
    }
    observe('keys',-.218,1.44,.073,'Рассмотреть ключи','winder',1.05,.086,-.12);
    hoop(-.218,1.297,-.039,.048,brass,.008,18);
    m.at();
    // This landing has no physical connection to the public stairs.
    parkingDeck(m,sump);
    base=sump;cameraZone(-5.3,5.3,-11.76,-.13);base=0;
    for(const a of [-1,1]){
      bound(a*5.25,-6,.63,12.26,3.22,sump);
      for(const z of [-2.21,-6.76,-10.65])bound(a*3.21,z,.68,.72,3.19,sump);
      for(const z of [-3.6,-8.6])light(a*4.4,sump+2.39,z,4.25,0x698b92,0);
    }
    bound(0,-12.1,11.4,.61,3.22,sump);
    bound(0,.086,11.4,.447,3.22,sump);
    bound(0,-10.91,1.12,.67,2.27,sump);
    Object.assign(spot('inspect',-.174,-10.51,[-.174,1.41,-10.51]),{
      y:sump,id:'lastLine',label:'Снять трубку',viewCos:.42
    });
    Object.assign(spot('inspect',-1.574,-.17,[-1.574,1.39,-.17],pi),{
      y:sump,id:'europaUp',label:'Лифт · вернуться на 1-й этаж',viewCos:.42
    });
    for(const z of [-2.86,-7.42,-10.85])light(0,sump+2.52,z,5.6,0x9cdbde,0);
    light(-1.5,sump+2.1,-.66,3.15,0xffaa75,0);
    light(0,sump+1.89,-10.21,2.31,0xffaa63,0);
    atlas.flushMall?.();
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
      opening(a*1.52,-3.61,2.23,2.31,true,0x6f6552,23,a>0?'sealed':true);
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
    for(const [u,w,name,s=vertical?-1:1,sealed=false] of doors){
      span(lo,u-w*.5);
      const x=vertical?axis:u,z=vertical?u:axis,h=2.47;
      // Keep the mall arcade, the broad school corridor and the vaulted
      // second tunnel continuous. Only enclosed rooms have usable leaves.
      const aisle=vertical&&axis===W+.1&&['mall','school','cellar'].includes(id)||id==='cellar'&&!vertical;
      opening(x,z,w,h,vertical,wood?0x624732:iron,wood?8:10,sealed?'sealed':!aisle,0,1,id==='cellar'?0x694430:undefined);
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
      horizontal(3.84,W,R,[11.79,1.93,'РИЗНИЦА',-1,true]);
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
      horizontal(4,W,R,[11.37,1.81,'ТУАЛЕТ',-1],[16.61,1.89,'ГРИМЁРНАЯ',-1,true]);
      vertical(14.21,4,S);
      vertical(10.47,N,.331,[-8.026,1.77]);
      dressing(14.21,R,4,S);
      washroom(W,14.21,4,S);
      // A single wet handprint on the second mirror, too high for a child.
      const palm=W+1.794,glassZ=4.212;
      for(let j=0;j<5;j++){
        const X=palm+(j-2)*.034;
        line([X,1.831,glassZ],[X+(j-2)*.014,1.939-.022*Math.abs(j-2),glassZ],.018,0x556865);
      }
      pad(palm,1.79,glassZ,.139,.109,.016,0x596f6a,.008);
      for(const a of [-1,1])line([palm+a*.044,1.77,glassZ],[palm+a*.044,1.61+a*.049,glassZ],.006,0x647974);
      const print=spot('inspect',palm,4.889,[palm,1.81,glassZ+.025]);
      Object.assign(print,{line:'Отпечаток ладони. Влага стекает по стеклу, а с этой стороны сухо.',label:'Рассмотреть отпечаток',study:[palm,1.79,glassZ,.69,.04]});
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
      // past the ovens to the loading bay. Both cold store doors are locked.
      bay(W,R,N,-4.78);
      horizontal(-4.78,W,R,[9.06,2.1,'ПЕКАРНЯ',-1],[15.51,2.15,'ХОЛОД',-1,true]);
      vertical(12.37,-4.78,1.32);
      horizontal(1.32,W,R,[10.82,1.98,'ПРИЁМКА',-1],[13.93,1.94,null,1,true]);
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
      // Story rooms beside Paris. The back door of the bookshop opens
      // into a reading room. A workshop connects both shops in a loop.
      horizontal(-.756,W,R,[18.06,2.193]);
      horizontal(-6.326,W,R,[10.65,2.14,'ЧИТАЛЬНЫЙ ЗАЛ'],[17.37,2.11]);
      vertical(15.29,-6.326,S,[-2.81,1.94],[4.02,2.08,'МАСТЕРСКАЯ']);
      bay(W,15.29,-6.326,-.756);
      bay(W,15.29,-.756,S,-1);
      bay(15.29,R,-6.326,-.756);
      bay(15.29,R,-.756,S,-1);
      bay(W,R,N,-6.326);
      // Enclose the Paris lift behind the jambs, flush with the remaining
      // bookcases. Keep the two reading-room door swings clear.
      partition(9.27,-11.67,2.77,2.72,wing[2],wing[3],11,8);
      for(let x of [12.39,15.54,18.69])cabinet(x,N+.417,3.07,15,0x674430);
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
      horizontal(2.415,W,R,[9.276,2.034,'ПЕРЕВЯЗОЧНАЯ'],[14.14,2.1,'ПАЛАТА 12',1,true]);
      vertical(11.714,N,2.415,[-7.662,1.97,null,-1,true]);
      horizontal(-4.121,W,11.714,[9.99,1.821,'СТЕРИЛИЗАЦИЯ']);
      horizontal(5.031,W,R,[9.15,1.956,'РАЗДЕВАЛКА',-1,true],[14.29,1.73,'ТУАЛЕТ',-1,true]);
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
      horizontal(front,W,R,[M-1.947,2.07,police?'ДОПРОСНАЯ':'ПРИЁМНАЯ',-1],[M+2.7,1.916,'АРХИВ',-1,true]);
      vertical(M,front,S,[-1.668,1.839,null,-1,true]);
      horizontal(2.01,W,R,[M-1.992,1.925,'СЕКРЕТАРЬ',-1,true],[M+2.176,2.062,'ТУАЛЕТ',-1,true]);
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
      horizontal(split,W,R,[M-2.024,2.091,lab?'КАМЕРА 13':'FUNKRAUM',1,!lab],[M+2.185,1.932]);
      vertical(M,N,split,[N+3.478,1.929,null,-1,!lab]);
      bay(W,M,N,split);
      bay(M,R,N,split);
      bay(W,R,split,S);
      horizontal(lab?1.217:4.683,W,R,[M+.986,2.11,lab?'ЗАПИСЬ':'KABEL',-1,true]);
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
  if(wing)buildWing();

  // Survey bounds for the room preview and coverage tests. Gameplay uses roomFrames in game.js.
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
    const {occluders,overhead}=lensSpace(y,x,z);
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
    if(id==='plaza')return gallery.onStairs(x,z,y)?'steel':y<0?'stone':y===2*gallery.deck&&z>-16?'rug':'tile';
    if(visits[id]){
      if(residential)return z>2?'tile':abs(x)<.84&&z>-7.65?'rug':'wood';
      return ['keysdesk','skipper','seam','etude','stacks','loft'].includes(id)?'wood':['gilding','beacon'].includes(id)?'stone':'tile';
    }
    if(!['cellar','lab','bunker'].includes(id)&&abs(z-S+.881)<.49&&
       abs(x)<(id==='mall'||id==='market'?1.29:.965))return 'mat'
    if(id==='school'&&x>W&&x<14.21&&z>4)return 'tile';
    if(id==='market'&&x>W&&z>1)return 'stone';
    if(gallery&&gallery.onStairs(x,z,y))return 'steel';
    if(id==='mall'&&y===gallery.sump)return 'stone';
    if(id==='mall'&&!y&&x>W&&x<21.4&&z>N&&z<S)return 'wood';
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


// Plaza, positive thirteen. Only the occupied landing needs moving parts.
// The folding returns conceal the leaves as they slide into the wall.
function plazaLanding(m,lights,room,P,ride,awake){
  const y=P.y,top=y===room.top;
  if(!top&&y!==room.deck)return;
  const cab=ride?.id==='plazaRide',t=ride?.t||0;
  if(cab||P.z> -38){
    const u=cab?ride.open||0:0;
    m.at(0,7.52,PI,y);
    for(const a of [-1,1]){
      const x=a*(.751+1.49*u);
      m.box(x,1.396,.277,1.49,2.792,.049,0x97928c,10);
      m.box(x,1.396,.244,1.49,2.792,.02,0x777571,10);
      m.box(x,.23,.31,1.37,.282,.022,0x6a6563,10);
      m.box(x-a*.735,1.396,.275,.023,2.792,.096,0x383232);
      for(let i=0;i<3;i++)m.box(x+a*(.388+i*.088),1.552,.306,.026,1.932,.013,0xefd9bb);
    }
    m.at();
    if(cab){
      const digits=String(ride.number).padStart(2,'0');
      for(let j=0;j<2;j++){
        const mask=[63,6,91,79,102,109,125,7,127,111][+digits[j]];
        for(let i=0;i<7;i++)if(mask&(1<<i)){
          const h=i%3===0;
          m.box((j-.5)*.212+(h?0:i<3?.072:-.072),y+2.99+.13*[1,.5,-.5,-1,-.5,.5,0][i],7.895,
            h?.122:.021,h?.021:.107,.012,0xff5519,-1);
        }
      }
      lights.unshift([0,y+2.65,8.29,3.8,0xffcf9a]);
    }
  }
  if(!top)return;
  const scene=ride?.id==='plazaFob',porcelain=0xb3a38e;
  // A single shaft down the back of each mannequin supports its head.
  // At first the player sees only the casting seam. After the click all
  // twelve masks follow the driver, including on subsequent visits.
  for(let a of [-1,1])for(let j=0;j<6;j++){
    const z=5.75-3.5*j,x=a*3.73;
    const u=scene?clamp((t-4.39-.108*(5-j))/.62):awake?1:0;
    const turn=u*u*(3-2*u);
    const aim=Math.atan2(P.x-x,P.z-z);
    m.at(x,z,mix(a*PI/2,aim,turn),y);
    m.cone(0,1.93,0,.065,.059,.104,porcelain,12);
    m.cone(0,1.989,0,.067,.124,.141,porcelain,16);
    m.cone(0,2.13,0,.124,.116,.084,porcelain,16);
    m.cone(0,2.214,0,.116,.076,.056,porcelain,16);
    m.cone(0,2.27,0,.076,.021,.017,porcelain,16);
    m.beam([0,2.13,-.124],[0,2.274,-.07],.006,0x796960);
    for(let k of [-1,1]){
      m.cushion(.046*k,2.135,.112,.059,.022,.014,0x211d22,.006);
      m.beam([.047*k,2.13,.114],[.052*k,2.062,.081],.006,0x67554a);
    }
    m.beam([0,2.133,.118],[0,2.083,.134],.024,porcelain);
    m.cushion(0,2.041,.091,.042,.016,.009,0x39211b,.004);
  }
  m.at();
  const press=scene?.008*clamp(1-abs(t-.62)/.21):0;
  m.box(0,y+1.103-press,-6.448,.059,.012,.061,0x922c29);
  m.box(0,y+1.11-press,-6.448,.037,.006,.02,0xffefcf);
  if(!awake||scene&&t<.62)m.glow(0,y+1.121,-6.45,.045,0xff531e);
  if(scene){
    if(t>1.06&&t<3.86){
      // Only the driver-side lamp survived the impact.
      m.glow(.58,y+.7,-8.25,1.48,0xffd69a);
      lights.unshift([.58,y+.7,-7.95,4.35,0xffd69a]);
    }
    if(t>4.32)lights.unshift([3.06,y+1.87,-4.46,1.34,0xff683a]);
  }
}

// Europa's impossible parking level. Build the landing once for the room
// and at cabin-local height for the short, isolated lift ride.
function parkingDeck(m,y=0){
  const zinc=0x9b9f9e,metal=0x333735,red=0x8e261d,ink=0x161719
  m.at(0,0,0,y)
  m.flat(0,0,-6,11.4,12.4,0x535553,21,3.8)
  m.box(0,3.22,-6,11.4,.21,12.4,0x686a66,6)
  m.box(0,1.52,-12.1,11.4,3.4,.51,0x646960,6,3)
  m.box(0,1.124,-11.82,11.4,1.152,.02,red,6,2)
  m.label(0,2.38,-11.782,3.72,.584,'ПАРКОВКА   −13','#f6ddbb','#7e2a21',0,'office')
  for(const z of [-2.21,-6.76,-10.65])m.box(0,2.96,z,11.4,.283,.541,zinc,6)
  for(const s of [-1,1]){
    m.box(s*5.56,1.54,-6,.43,3.3,12.4,0x57534c,6)
    for(const z of [-2.21,-6.76,-10.65]){
      m.box(s*3.21,1.517,z,.652,3.187,.671,0xa79c89,6)
      m.box(s*3.21,1.374,z,.665,.84,.686,red,10)
      m.label(s*3.21,1.46,z+.349,.518,.297,'13','#f6dfc9','#94362a',0,'enamel')
      for(let j=0;j<4;j++)m.box(s*3.21,.185+j*.201,z+.349,.62,.139,.031,j%2?metal:0xc38d36)
      m.shadow(3.21*s,.014,z,2.93,2.26)
    }
    for(const z of [-.92,-4.41,-8.58,-11.25])m.flat(s*3.55,.006,z,3.51,.061,0xd4cfa8)
    for(let i=0;i<5;i++){
      const x=s*(2.326+i*.258),h=2.588+(i%2)*.084
      m.beam([x,h,.119],[x,h,-11.8],i===3?.187:.106,i%3?metal:red)
    }
    for(const z of [-1.6,-4.2,-8.6]){
      m.box(s*2.813,2.398,z,1.417,.058,.081,metal)
      m.box(s*2.321,2.724,z,.049,.714,.043,metal)
    }
    // A metre-gauge track runs right into the sealed lift.
    m.flat(s*.5,.009,-6,.153,11.9,ink)
    m.flat(s*.5,.013,-6,.068,11.9,zinc,10)
    for(let i=0;i<20;i++)m.flat(s*.574,.016,-.3-i*.59,.098,.067,metal,10)
    // Each bay has two dead subscribers. Cables go through the slab.
    for(let i=0;i<6;i++){
      m.at(s*5.32,-1.15-i*1.89,-s*PI/2,y)
      m.box(0,1.49,.052,.85,1.46,.17,metal,10)
      m.box(0,1.49,.151,.79,1.39,.039,0x395352,10)
      m.box(0,2.273,.198,1.02,.067,.47,zinc,10)
      for(let k of [-1,1]){
        m.box(k*.31,2.68,.095,.044,.988,.046,ink)
        m.box(k*.31,.43,.095,.041,.86,.046,ink)
        m.box(k*.31,1.51,.186,.024,1.32,.031,zinc)
      }
      for(let j=0;j<9;j++)m.box(.076+(j%3)*.062,1.53-.058*Math.floor(j/3),.19,.042,.034,.019,zinc)
      for(let j=0;j<5;j++)m.box(.129,1.78+j*.042,.197,.228,.018,.023,ink)
      m.box(-.169,1.14,.238,.095,.068,.142,ink)
      m.box(-.172,1.51,.226,.194,.074,.135,ink)
      m.box(0,2.086,.199,.095,.037,.044,0xb32c1a)
      m.box(0,.177,.118,.982,.35,.32,metal,6)
    }
    m.at(0,0,0,y)
    m.box(s*3.372,1.577,.207,4.55,3.26,.438,0x5d584e,6)
    m.box(s*1.207,1.325,.157,.211,2.671,.554,zinc,10)
    m.box(s*1.364,1.31,.418,.061,2.694,.055,metal,10)
    m.box(0,.032,.144+s*.051,2.27,.048,.045,metal,10)
  }
  for(const z of [-2.86,-7.42,-10.85]){
    for(const a of [-1,1])m.box(.87*a,2.977,z,.038,.314,.039,zinc,10)
    m.box(0,2.765,z,2.301,.144,.352,metal)
    for(const k of [-.079,.079])m.box(0,2.655,z+k,2.074,.039,.045,z<-6?0xa9d1c9:0xf9eac9,-1)
  }
  m.box(0,2.82,.23,4,.696,.427,zinc,10)
  m.box(0,2.466,.379,2.2,.045,.112,ink)
  m.box(0,2.714,.461,.79,.312,.022,ink)
  // The return button faces into the parking area, not into the cab.
  m.at(0,0,PI,y)
  m.label(0,2.684,.011,.694,.281,'−13','#ff5937','#210c08',0,'glass')
  m.box(1.574,1.304,.063,.231,.524,.116,metal,10)
  m.box(1.574,1.39,.13,.09,.09,.021,0xfe562a,-1)
  m.glow(1.574,1.39,.153,.23,0xfa4629)
  if(y){
    for(let a of [-1,1]){
      m.box(a*.55,1.245,.02,1.093,2.48,.065,zinc,10)
      for(let i=0;i<5;i++)m.box(a*.55+(i-2)*.215,1.246,.061,.209,2.45,.023,i%2?0x828887:0x9a9e9c,10)
    }
    m.box(0,1.25,.04,.027,2.5,.092,ink)
  }else{
    m.at()
    m.flat(0,.01,1.524,3.1,3.08,0x494744,5)
    for(const a of [-1,1]){
      m.box(a*1.44,1.49,1.62,.12,3,2.98,zinc,10)
      m.box(a*1.29,.94,1.62,.054,.072,2.98,metal)
    }
    m.box(0,2.985,1.62,3.1,.12,3,metal)
    m.box(0,2.9,1.62,1.17,.071,1.91,0xfbe0c6,-1)
  }
  m.at()
}
function liftShot(m,t,lights,back=false){
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
  const gap=back?1-ease((t-.52)/1.14):ease((t-2.42)/1.15)
  for(const s of [-1,1]){
    m.at(s*(.552+1.128*gap),0)
    m.box(0,1.25,.134,1.102,2.474,.126,0x939e9d,10,1.52)
    for(let i=0;i<5;i++)m.box((i-2)*.218,1.253,.203,.213,2.427,.012,i%2?0x8d9594:0x9da2a0,10,1.67)
    m.box(-s*.537,1.251,.218,.019,2.45,.025,0x202320)
  }
  m.at()
  const u=ease((t-(back?1.64:.12))/2.08),n=Math.floor(14*(back?1-u:u))-1
  const digits=String(Math.abs(n)).padStart(2,'0')
  if(n>0)m.box(-.241,2.714,.48,.105,.018,.021,0xff491b,-1)
  for(let i=0;i<2;i++){
    const mask=[63,6,91,79,102,109,125,7,127,111][+digits[i]]
    for(let j=0;j<7;j++)if(mask&(1<<j)){
      const h=j%3===0
      m.box(i*.182+(h?0:j<3?.057:-.057)-.051,2.714+.11*[1,.5,-.5,-1,-.5,.5,0][j],.48,h?.103:.017,h?.018:.093,.012,0xff5726,-1)
    }
  }
  const moving=sin(PI*u),enter=back?1-ease(t/1.53):ease((t-3.23)/1.79)
  lights.push([.45,2.346,1.664,2.71,0xffddb3],[.37,2.526,-3.15,5.92,0xbadad3],[.58,2.414,-7.94,5.12,0x96aacc])
  const aim=back?ease((t-1.11)/.66):1-ease((t-2.19)/.8)
  return {camera:[.016*moving*sin(29*t),1.58+.036*moving*sin(21*t),2.71-enter*4.29],
    at:[0,1.41+1.3*aim,-6.4+6.84*aim],fov:1.55+1.21*aim}
}

// The phone, the left hand and the falling cord all use the same clock.
function drownedLine(m,y,t,heard,time,lights){
  const active=t>=0,clock=active?t:heard?5:-1
  streetPhone(m.at(0,-10.91,0,y),clock,false)
  for(const a of [-1,1])for(let i=0;i<6;i++){
    const z=-1.15-i*1.89
    m.at(a*5.32,z,-a*PI/2,y)
    const release=active?t-3.23-.13*(5-i):heard?1:-1
    const u=clamp(release/.42),swing=release>0?Math.exp(-2*release)*sin(release*9):0
    receiver(m,{x:-.177+.24*swing,y:1.397-.998*u*u,z:.354+.171*sin(PI*u)+.054*swing,
      pitch:PI*u+.49*swing,twist:.76*u},true)
    if(release>0){
      m.box(0,2.086,.226,.083,.031,.016,0xff4021,-1)
      m.glow(0,2.086,.251,.28,0xff3d1a)
    }
  }
  m.at(0,0,0,y)
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
  const surge=ease((t-4.71)/2.22),rise=ease((t-5.67)/1.77)
  const level=.024+.269*surge+2.511*rise
  // The leading edge rolls down the tracks, overtakes the lens, then
  // floats above it. Texture coordinates stay in room space across cells.
  if(t>4.71&&t<10.19){
    const wave=(i,j)=>{
      const x=i*.45,z=-j*.33,front=z+12.3*surge+.22*sin(x*2.35)
      const crest=Math.exp(-front*front*1.68)
      const h=level*ease(front+1)+(.67+.13*sin(time*15+x*3))*crest+
        .041*sin(x*3.73+time*6.3)*cos(z*2.44-time*5.2)
      return [x,h,z]
    }
    for(let i=-12;i<12;i++)for(let j=0;j<36;j++)
      m.quad(wave(i,j),wave(i+1,j),wave(i+1,j+1),wave(i,j+1),0x526e71,336)
    for(let i=0;i<130;i++){
      const p=(t*1.38+i*.618)%1,x=5.1*sin(47*i),z=-12.3*surge+.74*cos(19*i)-p
      if(t<6.87)m.glow(x,level+.36+2.22*p*(1-p),z,.04+.09*sin(i)**2,0xaed6d8)
      else{
        const r=.009+.018*sin(i*7)**2
        m.glow(2.2*sin(47*i)+.124*sin(i+time*3),p*level,-5.27+3.96*cos(i*19),r*2.35,0x538488)
      }
    }
    lights.unshift([0,y+1.66,-10.1*surge,4.62,0x65b1bd])
    if(t>7.23)submergedCar(m,y,t,lights)
  }else if(heard&&(!active||t>10.23)){
    // A trickle out of the hanging receiver marks a spent call, even on reload.
    const fall=(active?t-10.69:time)*1.6%1
    if(fall>=0){
      const h=.214*(1-fall*fall)
      m.beam([-.179,h,-10.493],[-.179,h+.017+.042*fall,-10.493],.012,0xacc7cb,10)
      m.flat(-.18,.018,-10.45,.31,.211,0x385053,336)
      if(active)lights.unshift([-.41,y+.51,-10.29,1.34,0xb7e6fa])
    }
    for(let a of [-1,1])for(let i=0;i<4;i++){
      const X=a*(1.09+.3*sin(i)),Z=-1.59-i*2.8
      const edge=j=>{
        const angle=j*PI/16,r=.69+.13*sin(angle*5+i)+.1*cos(angle*8)
        return [X+.71*r*cos(angle),.019,Z+1.64*r*sin(angle)]
      }
      for(let j=0;j<32;j++)m.tri([X,.019,Z],edge(j),edge(j+1),0x324140,336)
    }
  }
  m.at()
}
// A driverless tram. Only the front section clears the lift before the cut.
function submergedCar(m,y,t,lights){
  const u=clamp((t-7.23)/2.96),z=-.28-9.16*u*u
  m.at(0,z,PI,y)
  const paint=0x9b3422,rim=0x998e79,tar=0x12191c,cream=0xeed6aa
  m.cushion(0,1.52,-2.36,2.37,2.73,4.62,paint,.21,10)
  m.cushion(0,2.001,-.156,2.296,1.714,.398,cream,.133,10)
  m.box(0,1.239,.031,2.26,.152,.11,0xddb275)
  m.box(0,1.154,.091,2.26,.036,.034,0x776b5a,10)
  m.box(0,.202,.193,.44,.194,.31,tar)
  m.cushion(0,.189,.347,.217,.151,.068,rim,.026,10)
  for(let i=0;i<17;i++)m.box((i-8)*.127,.562,.045,.02,.02,.014,rim,10)
  for(let i=-1;i<=1;i++)m.box(i*.24,.928,.093,.019,.341,.019,0x4f4a44,10)
  m.cushion(0,.41,.018,2.31,.153,.29,tar,.069,10)
  m.box(0,.411,.164,.427,.183,.217,rim)
  for(let i=-6;i<=6;i++)m.box(i*.075,.871,.004,.046,.314,.161,tar)
  for(let a of [-1,1]){
    m.cushion(a*.523,1.886,.059,1.023,1.011,.086,tar,.041,10)
    m.cushion(a*.523,1.886,.108,.976,.957,.027,0x11232a,.012,10)
    m.beam([a*.43,1.41,.138],[a*.743,2.034,.138],.032,rim)
    m.beam([a*.546,1.57,.149],[a*.93,2.217,.149],.034,tar)
    for(let k=0;k<6;k++){
      const x=a*(.26+.098*k)
      m.beam([x,2.34,.126],[x-.027,2.11-.48*sin(6.7*k)**2,.126],.009,0x43545a)
    }
    for(let i=0;i<4;i++){
      m.box(a*(.237+i*.163),2.27,.124,.091,.012,.008,0xa88b63,-1)
      m.box(a*(.237+i*.163),2.261,.123,.127,.006,.007,0x564633)
    }
    m.box(a*1.037,.853,.069,.069,.167,.064,0xdc6531,-1)
    m.box(a*.76,.411,.167,.339,.056,.031,rim,10)
    const x=a*.786
    for(let j=0;j<24;j++){
      const ring=(i,r,z)=>[x+r*cos(i*PI/12),.912+r*sin(i*PI/12),z]
      m.quad(ring(j,.215,.05),ring(j+1,.215,.05),ring(j+1,.172,.165),ring(j,.172,.165),rim,10)
      m.tri(ring(j,.172,.165),ring(j+1,.172,.165),[x,.912,.211],0xffdea6,-1)
    }
    m.glow(x,.912,.232,1.23,0xffcc79)
    lights.unshift([x,y+.92,z-.33,4.06,0xffdb9c])
  }
  m.box(0,2.594,.079,.748,.392,.075,tar)
  for(let i=0;i<2;i++){
    if(!i)m.box(-.16,2.59,.127,.046,.292,.034,0xffca69,-1)
    m.box(.302,2.51+i*.157,.127,.041,.161,.034,0xffca69,-1)
  }
  for(let i=-1;i<=1;i++)m.box(.214,2.59+i*.146,.124,.181,.036,.031,0xffca69,-1)
}

// BEGIN EUROPA METRES
const europaFloors=[{"shell":[-47.58,8.79,-77.27,-44.09,-77.4,-44.88,-76.56,-46.41,-79.22,-50.99,-80.63,-50.77,-81.61,-51.43,-97.23,-82.28,-97.01,-83.44,-11.18,-153.32,0.49,-155.02,1.54,-154.49,12.88,-125.72,75.58,-152.99,77.11,-152.91,108.74,-70.94,107.79,-69.74,48.03,-47.14,47.22,-47.13,46.39,-47.96,43.75,-56.52,35.33,-53.55,51.29,15.86,51.03,17.01,49.96,17.5,8.57,20.76,7.41,19.78,6.76,13.37,0.68,13.89,-0.14,15.09,-1.3,15.34],"units":[["0-8","Гардероб ТРЦ «Европа»","20",[67.96,-127.29,72.12,-128.86,72.34,-128.66,76.99,-115.91,72.86,-114.42],2,71.06,-125.54,2.27,[]],["0-7","Solingen","18",[57.48,-129.14,70.3,-134.0,72.05,-129.57,59.49,-124.59,59.19,-124.61],0,61.07,-127.87,2.46,[]],["0-6","kokoro","12",[64.05,-110.54,77.26,-115.58,79.03,-111.15,66.08,-106.0,65.77,-106.01],0,68.09,-109.45,2.46,[]],["0-5","Мегуми","17",[51.86,-126.97,57.03,-128.81,58.74,-124.29,53.57,-122.46],0,55.3,-125.63,2.41,[]],["0-4","Yamaguchi","18",[-1.21,-79.39,3.59,-81.6,7.51,-73.19,2.71,-70.98],1,3.15,-76.29,2.64,[]],["0-3","BIO-ЧИСТКА","20",[-7.5,-94.51,8.77,-101.95,10.91,-97.81,-5.47,-90.08],0,-2.97,-93.93,2.41,[]],["0-2","Askona","19",[10.42,-84.41,15.14,-86.58,17.21,-82.42,12.42,-80.05],2,13.92,-83.43,2.35,[]],["0-11","kassy.ru - единое билетное пространство","20",[-15.19,-90.91,-8.23,-94.03,-6.34,-89.65,-13.26,-86.23],2,-11.94,-89.65,2.48,[]],["0-10","Familia","6",[-36.51,-28.17,-19.5,5.61,-25.31,8.98,-45.63,5.39,-58.13,-16.5],0,-41.38,-11.26,11.95,[]],["0-1","","",[58.68,-108.42,63.43,-110.02,65.13,-105.55,60.38,-103.94],0,61.91,-106.98,2.39,[]]],"carts":[],"drives":[[16.3,-113.35,14.69,-117.04,13.55,-117.33,10.34,-116.86,8.75,-118.0,2.09,-137.18,0.3,-139.87,-1.51,-140.72,-3.91,-140.38,-15.33,-133.35,-28.4,-124.37,-31.16,-121.4,-31.75,-119.06,-31.15,-116.3,-7.2,-55.82,-7.83,-51.86,-11.01,-48.23,-16.14,-45.84,-18.95,-45.41,-21.36,-45.71,-24.25,-47.15,-26.55,-49.97,-50.08,-106.24,-50.65,-108.6,-50.49,-112.64,-48.59,-116.19,-45.22,-119.12,-37.27,-124.02,-34.74,-128.17],[-84.89,-80.41,-82.52,-80.94,-80.1,-80.71,-77.98,-79.55,-76.11,-77.41,-58.55,-41.63,-55.65,-36.27,-54.45,-35.19,-52.09,-34.78,-49.46,-35.87,-28.39,-47.32,-25.2,-47.22,-22.54,-45.38,-20.89,-43.08,-19.07,-38.99,-1.11,5.52,1.32,8.74,5.18,9.84,15.35,10.19,31.21,10.3,38.07,9.76,39.87,8.82,41.21,7.31,41.81,5.38,41.81,2.54,36.44,-22.93,28.3,-56.11,28.93,-59.26,30.19,-60.85,31.89,-61.94,88.8,-87.13,90.5,-88.82,91.04,-91.59,90.54,-94.38,87.63,-102.85,76.53,-133.0,73.73,-139.32,71.94,-140.93,68.77,-141.09,34.82,-127.39,32.96,-125.31,32.92,-122.53],[86.26,-107.63,56.03,-95.36],[93.09,-88.66,58.35,-74.21],[72.26,-140.69,32.11,-125.35],[52.83,-133.48,69.62,-86.47],[44.26,-88.06,26.13,-79.1],[5.58,-128.34,-30.47,-108.83],[16.42,-113.83,-17.79,-96.49],[28.65,-77.4,-7.43,-58.51],[-41.7,-86.49,-66.59,-67.45],[-19.18,-43.8,-7.79,-14.25],[30.12,-56.33,-13.59,-32.18],[35.86,-34.88,21.7,-28.91],[13.95,-26.08,-16.45,-14.77]],"bays":[[-82.71,-85.75,3.1958,3],[-78.47,-85.18,2.8202,3],[-74.7,-83.04,2.4335,3],[-72.19,-80.24,2.1706,3],[-70.57,-77.48,2.027,3],[-69.47,-75.23,2.027,3],[-68.37,-72.99,2.027,3],[-63.97,-64.01,2.027,3],[-62.86,-61.77,2.027,3],[-61.76,-59.52,2.027,3],[-60.66,-57.28,2.027,3],[-59.56,-55.04,2.027,3],[-58.46,-52.79,2.027,3],[-57.36,-50.55,2.027,3],[-56.26,-48.3,2.027,3],[-55.15,-46.06,2.027,3],[-52.95,-41.79,2.067,3],[-47.83,-42.44,3.6396,3],[-45.64,-43.64,3.6396,3],[-43.44,-44.83,3.6396,3],[-39.05,-47.22,3.6396,3],[-36.85,-48.41,3.6396,3],[-34.66,-49.61,3.6396,3],[-32.46,-50.8,3.6396,3],[-2.51,-11.32,1.9545,1],[-1.58,-9.0,1.9545,1],[-0.64,-6.69,1.9545,1],[0.3,-4.37,1.9545,1],[1.23,-2.05,1.9545,1],[2.17,0.27,1.9545,1],[3.71,3.6,2.2161,1],[8.67,4.96,3.1064,1],[11.17,5.04,3.1064,1],[13.67,5.13,3.1064,1],[18.52,5.22,3.1349,1],[21.02,5.23,3.1349,1],[23.52,5.25,3.1349,1],[26.02,5.27,3.1349,1],[28.52,5.28,3.1349,1],[35.58,4.94,3.2207,1],[36.09,-0.33,4.9203,1],[35.58,-2.78,4.9203,1],[35.06,-5.22,4.9203,1],[34.55,-7.67,4.9203,1],[34.03,-10.11,4.9203,1],[33.51,-12.56,4.9203,1],[33.0,-15.01,4.9203,1],[32.48,-17.45,4.9203,1],[31.97,-19.9,4.9203,1],[30.88,-24.61,4.9528,1],[30.28,-27.04,4.9528,1],[27.9,-36.75,4.9528,1],[27.3,-39.18,4.9528,1],[26.71,-41.61,4.9528,1],[26.11,-44.04,4.9528,1],[25.52,-46.46,4.9528,1],[23.65,-58.37,4.5139,1],[25.15,-62.23,4.1697,1],[31.27,-67.13,3.5583,0],[33.56,-68.14,3.5583,0],[35.84,-69.16,3.5583,0],[38.13,-70.17,3.5583,0],[40.41,-71.18,3.5583,0],[42.7,-72.19,3.5583,0],[44.99,-73.2,3.5583,0],[47.27,-74.22,3.5583,0],[49.56,-75.23,3.5583,0],[51.84,-76.24,3.5583,0],[54.13,-77.25,3.5583,0],[74.7,-86.36,3.5583,0],[76.99,-87.37,3.5583,0],[79.28,-88.38,3.5583,0],[81.56,-89.4,3.5583,0],[83.85,-90.41,3.5583,0],[84.6,-96.3,5.0438,0],[83.79,-98.66,5.0438,0],[-82.17,-75.76,0.0542,3],[-77.35,-68.58,-1.1146,3],[-76.25,-66.34,-1.1146,3],[-75.15,-64.1,-1.1146,3],[-74.04,-61.85,-1.1146,3],[-72.94,-59.61,-1.1146,3],[-71.84,-57.36,-1.1146,3],[-70.74,-55.12,-1.1146,3],[-69.64,-52.87,-1.1146,3],[-68.54,-50.63,-1.1146,3],[-67.44,-48.39,-1.1146,3],[-66.33,-46.14,-1.1146,3],[-65.23,-43.9,-1.1146,3],[-64.13,-41.65,-1.1146,3],[-62.96,-39.33,-1.0942,3],[-61.75,-37.03,-1.0746,3],[-60.48,-34.75,-1.0514,3],[-47.81,-31.19,0.4269,3],[-45.25,-32.46,0.498,3],[-43.06,-33.66,0.498,3],[-40.86,-34.85,0.498,3],[-36.47,-37.24,0.498,3],[-34.27,-38.43,0.498,3],[-32.08,-39.63,0.498,3],[-29.88,-40.82,0.498,3],[-27.68,-42.02,0.498,3],[-23.93,-37.59,-1.1617,1],[-22.08,-33.08,-1.1871,1],[-21.14,-30.76,-1.1871,1],[-20.21,-28.44,-1.1871,1],[-19.27,-26.12,-1.1871,1],[-18.34,-23.81,-1.1871,1],[-17.4,-21.49,-1.1871,1],[-16.46,-19.17,-1.1871,1],[-12.72,-9.9,-1.1871,1],[-11.79,-7.58,-1.1871,1],[-10.85,-5.26,-1.1871,1],[-9.91,-2.94,-1.1871,1],[-8.98,-0.62,-1.1871,1],[-8.04,1.69,-1.1871,1],[-6.14,6.38,-1.1756,1],[-4.28,9.61,-0.9255,1],[10.81,15.04,-0.0352,1],[13.31,15.13,-0.0352,1],[15.92,15.19,-0.0136,1],[18.45,15.22,-0.0067,1],[20.95,15.23,-0.0067,1],[23.45,15.25,-0.0067,1],[25.95,15.27,-0.0067,1],[28.45,15.28,-0.0067,1],[31.13,15.25,0.0287,1],[33.88,15.1,0.0791,1],[36.37,14.91,0.0791,1],[40.06,14.12,0.3433,1],[43.99,11.57,0.8068,1],[33.83,-57.18,0.5762,1],[37.6,-59.0,0.4168,0],[39.89,-60.01,0.4168,0],[42.18,-61.02,0.4168,0],[46.75,-63.05,0.4168,0],[49.03,-64.06,0.4168,0],[51.32,-65.07,0.4168,0],[53.61,-66.08,0.4168,0],[55.89,-67.1,0.4168,0],[58.18,-68.11,0.4168,0],[60.46,-69.12,0.4168,0],[62.75,-70.13,0.4168,0],[65.04,-71.14,0.4168,0],[67.32,-72.16,0.4168,0],[69.61,-73.17,0.4168,0],[71.89,-74.18,0.4168,0],[74.18,-75.19,0.4168,0],[76.47,-76.2,0.4168,0],[78.75,-77.22,0.4168,0],[81.04,-78.23,0.4168,0],[83.32,-79.24,0.4168,0],[85.61,-80.25,0.4168,0],[87.9,-81.26,0.4168,0],[94.87,-97.18,1.9018,0],[94.05,-99.55,1.9022,0],[76.73,-143.19,2.3275,0],[71.83,-145.78,2.9853,0],[3.34,-118.34,5.0467,2],[2.52,-120.7,5.0467,2],[-0.76,-130.15,5.0467,2],[-1.58,-132.51,5.0467,2],[-3.07,-135.9,5.299,2],[-6.94,-132.65,0.5516,2],[-9.07,-131.34,0.5516,2],[-11.2,-130.03,0.5516,2],[-15.15,-127.41,0.6027,2],[-17.21,-125.99,0.6027,2],[-19.27,-124.57,0.6027,2],[-21.33,-123.16,0.6027,2],[-23.39,-121.74,0.6027,2],[-26.35,-119.23,0.8214,2],[-22.61,-108.31,1.9478,2],[-21.69,-105.98,1.9478,2],[-19.85,-101.33,1.9478,2],[-11.56,-80.41,1.9478,2],[-10.64,-78.09,1.9478,2],[-9.72,-75.76,1.9478,2],[-8.8,-73.44,1.9478,2],[-7.88,-71.11,1.9478,2],[-6.96,-68.79,1.9478,2],[-6.04,-66.47,1.9478,2],[-5.12,-64.14,1.9478,2],[-2.86,-51.79,1.3557,2],[-5.07,-47.42,0.851,1],[-7.02,-45.35,0.7788,1],[-10.43,-42.98,0.4363,1],[-12.7,-41.93,0.4363,1],[-34.59,-56.25,5.1085,3],[-35.56,-58.55,5.1085,3],[-36.52,-60.86,5.1085,3],[-37.48,-63.17,5.1085,3],[-38.45,-65.47,5.1085,3],[-40.38,-70.09,5.1085,3],[-41.34,-72.39,5.1085,3],[-42.31,-74.7,5.1085,3],[-43.27,-77.01,5.1085,3],[-44.24,-79.31,5.1085,3],[-48.09,-88.54,5.1085,3],[-49.06,-90.84,5.1085,3],[-50.02,-93.15,5.1085,3],[-50.99,-95.46,5.1085,3],[-51.95,-97.76,5.1085,3],[-52.92,-100.07,5.1085,3],[-53.88,-102.38,5.1085,3],[-54.9,-105.21,5.004,3],[-55.52,-108.85,4.7595,3],[-55.48,-111.92,4.6411,3],[19.89,-117.64,1.9819,0],[12.78,-121.62,1.9051,2],[1.29,-144.78,2.7305,2],[-4.04,-145.33,-2.9378,2],[-10.05,-142.47,-2.59,2],[-12.18,-141.16,-2.59,2],[-14.31,-139.85,-2.59,2],[-16.44,-138.54,-2.59,2],[-18.71,-137.08,-2.5497,2],[-20.82,-135.65,-2.5389,2],[-22.88,-134.23,-2.5389,2],[-24.94,-132.81,-2.5389,2],[-27.0,-131.39,-2.5389,2],[-29.06,-129.98,-2.5389,2],[-36.42,-117.43,-1.42,2],[-35.61,-114.15,-1.2381,2],[-34.67,-111.6,-1.1938,2],[-30.99,-102.3,-1.1938,2],[-30.07,-99.98,-1.1938,2],[-29.15,-97.65,-1.1938,2],[-28.22,-95.33,-1.1938,2],[-27.3,-93.0,-1.1938,2],[-26.38,-90.68,-1.1938,2],[-24.54,-86.03,-1.1938,2],[-23.62,-83.7,-1.1938,2],[-22.7,-81.38,-1.1938,2],[-21.78,-79.06,-1.1938,2],[-20.86,-76.73,-1.1938,2],[-19.94,-74.41,-1.1938,2],[-19.02,-72.08,-1.1938,2],[-18.1,-69.76,-1.1938,2],[-17.18,-67.43,-1.1938,2],[-16.26,-65.11,-1.1938,2],[-15.34,-62.78,-1.1938,2],[-14.42,-60.46,-1.1938,2],[-13.5,-58.14,-1.1938,2],[-12.58,-55.81,-1.1938,2],[-16.92,-50.99,-2.7053,3],[-21.9,-52.22,2.2379,3],[-23.44,-55.49,1.9669,3],[-24.4,-57.8,1.9669,3],[-25.37,-60.1,1.9669,3],[-26.33,-62.41,1.9669,3],[-28.26,-67.02,1.9669,3],[-29.22,-69.33,1.9669,3],[-30.19,-71.64,1.9669,3],[-31.15,-73.94,1.9669,3],[-32.12,-76.25,1.9669,3],[-33.08,-78.56,1.9669,3],[-34.05,-80.86,1.9669,3],[-35.01,-83.17,1.9669,3],[-35.97,-85.48,1.9669,3],[-36.94,-87.78,1.9669,3],[-37.9,-90.09,1.9669,3],[-38.87,-92.4,1.9669,3],[-39.83,-94.7,1.9669,3],[-40.8,-97.01,1.9669,3],[-41.76,-99.31,1.9669,3],[-42.73,-101.62,1.9669,3],[-43.69,-103.93,1.9669,3],[-44.66,-106.23,1.9669,3],[-45.51,-111.2,1.4995,3],[19.41,-44.7,0.5049,1],[17.22,-43.49,0.5049,1],[15.03,-42.28,0.5049,1],[12.84,-41.07,0.5049,1],[10.66,-39.86,0.5049,1],[8.47,-38.65,0.5049,1],[6.28,-37.45,0.5049,1],[4.09,-36.24,0.5049,1],[1.9,-35.03,0.5049,1],[-0.28,-33.82,0.5049,1],[-2.47,-32.61,0.5049,1],[-4.66,-31.4,0.5049,1],[-6.85,-30.19,0.5049,1],[18.95,-55.87,-2.6367,1],[16.76,-54.66,-2.6367,1],[14.57,-53.45,-2.6367,1],[12.38,-52.24,-2.6367,1],[10.19,-51.03,-2.6367,1],[8.01,-49.83,-2.6367,1],[3.63,-47.41,-2.6367,1],[1.44,-46.2,-2.6367,1],[62.58,-121.03,1.9139,0],[63.43,-118.68,1.9139,0],[64.27,-116.32,1.9139,0],[53.17,-117.67,-1.2277,0],[54.01,-115.31,-1.2277,0],[54.85,-112.96,-1.2277,0],[62.42,-91.77,-1.2277,0],[63.26,-89.42,-1.2277,0],[46.02,-125.31,0.365,0],[43.69,-124.42,0.365,0],[41.35,-123.53,0.365,0],[39.02,-122.63,0.365,0],[-3.04,-117.99,0.4959,2],[-5.23,-116.8,0.4959,2],[-7.43,-115.61,0.4959,2],[-9.63,-114.42,0.4959,2],[-11.83,-113.23,0.4959,2],[-16.23,-110.85,0.4959,2],[-18.43,-109.66,0.4959,2],[28.76,-71.81,0.4825,2],[26.54,-70.65,0.4825,2],[24.33,-69.49,0.4825,2],[22.12,-68.33,0.4825,2],[19.9,-67.17,0.4825,2],[17.69,-66.01,0.4825,2],[15.47,-64.85,0.4825,2],[13.26,-63.7,0.4825,2],[11.04,-62.54,0.4825,2],[8.83,-61.38,0.4825,2],[6.61,-60.22,0.4825,2],[4.4,-59.06,0.4825,2],[2.18,-57.9,0.4825,2],[-0.03,-56.74,0.4825,2],[21.9,-79.51,-2.6591,2],[13.05,-74.87,-2.6591,2],[-0.24,-67.91,-2.6591,2],[16.45,-108.24,0.4691,2],[11.99,-105.98,0.4691,2],[5.24,-113.77,-2.6725,2],[3.01,-112.64,-2.6725,2],[0.78,-111.51,-2.6725,2],[-1.45,-110.38,-2.6725,2],[-3.68,-109.25,-2.6725,2],[-5.91,-108.12,-2.6725,2],[-8.14,-106.99,-2.6725,2],[-10.37,-105.86,-2.6725,2],[-12.6,-104.73,-2.6725,2],[-14.83,-103.6,-2.6725,2],[92.7,-83.09,0.3943,0],[90.39,-82.13,0.3943,0],[65.77,-82.72,-2.7473,0],[63.47,-81.76,-2.7473,0],[61.16,-80.8,-2.7473,0],[58.85,-79.84,-2.7473,0],[56.58,-100.98,-2.7559,0],[13.35,-20.52,0.3561,1],[8.67,-18.78,0.3561,1],[6.32,-17.91,0.3561,1],[3.98,-17.03,0.3561,1],[1.64,-16.16,0.3561,1],[9.87,-29.89,-2.7855,1],[7.52,-29.02,-2.7855,1],[5.18,-28.15,-2.7855,1],[2.84,-27.28,-2.7855,1],[0.49,-26.41,-2.7855,1],[-1.85,-25.54,-2.7855,1],[-4.19,-24.66,-2.7855,1],[-6.54,-23.79,-2.7855,1],[-48.59,-74.93,0.653,3],[-50.58,-73.41,0.653,3],[-52.56,-71.89,0.653,3],[-54.55,-70.37,0.653,3],[-56.53,-68.85,0.653,3],[-58.52,-67.33,0.653,3],[-52.68,-84.39,-2.4886,3],[-56.65,-81.35,-2.4886,3],[-58.64,-79.83,-2.4886,3],[-60.62,-78.31,-2.4886,3],[-62.61,-76.79,-2.4886,3],[-64.6,-75.27,-2.4886,3],[44.24,-82.47,0.4594,0],[42.0,-81.36,0.4594,0],[39.76,-80.25,0.4594,0],[37.52,-79.15,0.4594,0],[35.27,-78.04,0.4594,0],[33.03,-76.93,0.4594,0],[39.8,-91.44,-2.6822,0],[37.56,-90.33,-2.6822,0],[35.32,-89.22,-2.6822,0],[33.08,-88.11,-2.6822,0],[30.84,-87.0,-2.6822,0],[28.6,-85.89,-2.6822,0],[26.36,-84.78,-2.6822,0],[26.28,-25.42,0.3989,1]],"lamps":[[-87,-88],[-87,-79],[-87,-70],[-78,-97],[-78,-88],[-78,-79],[-78,-70],[-78,-61],[-78,-52],[-69,-97],[-69,-88],[-69,-79],[-69,-70],[-69,-61],[-69,-52],[-69,-43],[-69,-34],[-60,-106],[-60,-97],[-60,-88],[-60,-79],[-60,-70],[-60,-61],[-60,-52],[-60,-43],[-60,-34],[-60,-25],[-60,-16],[-51,-115],[-51,-106],[-51,-97],[-51,-88],[-51,-79],[-51,-70],[-51,-61],[-51,-52],[-51,-43],[-51,-34],[-51,-25],[-51,-16],[-51,-7],[-42,-124],[-42,-115],[-42,-106],[-42,-97],[-42,-88],[-42,-79],[-42,-70],[-42,-61],[-42,-52],[-42,-43],[-42,-34],[-42,-25],[-42,-16],[-42,-7],[-42,2],[-33,-133],[-33,-124],[-33,-115],[-33,-106],[-33,-97],[-33,-88],[-33,-79],[-33,-70],[-33,-61],[-33,-52],[-33,-43],[-33,-34],[-33,-25],[-33,-16],[-33,-7],[-33,2],[-24,-133],[-24,-124],[-24,-115],[-24,-106],[-24,-97],[-24,-88],[-24,-79],[-24,-70],[-24,-61],[-24,-52],[-24,-43],[-24,-34],[-24,-25],[-24,-16],[-24,-7],[-24,2],[-24,11],[-15,-142],[-15,-133],[-15,-124],[-15,-115],[-15,-106],[-15,-97],[-15,-88],[-15,-79],[-15,-70],[-15,-61],[-15,-52],[-15,-43],[-15,-34],[-15,-25],[-15,-16],[-15,-7],[-15,2],[-15,11],[-6,-151],[-6,-142],[-6,-133],[-6,-124],[-6,-115],[-6,-106],[-6,-97],[-6,-88],[-6,-79],[-6,-70],[-6,-61],[-6,-52],[-6,-43],[-6,-34],[-6,-25],[-6,-16],[-6,-7],[-6,2],[-6,11],[3,-142],[3,-133],[3,-124],[3,-115],[3,-106],[3,-97],[3,-88],[3,-79],[3,-70],[3,-61],[3,-52],[3,-43],[3,-34],[3,-25],[3,-16],[3,-7],[3,2],[3,11],[12,-124],[12,-115],[12,-106],[12,-97],[12,-88],[12,-79],[12,-70],[12,-61],[12,-52],[12,-43],[12,-34],[12,-25],[12,-16],[12,-7],[12,2],[12,11],[21,-124],[21,-115],[21,-106],[21,-97],[21,-88],[21,-79],[21,-70],[21,-61],[21,-52],[21,-43],[21,-34],[21,-25],[21,-16],[21,-7],[21,2],[21,11],[30,-124],[30,-115],[30,-106],[30,-97],[30,-88],[30,-79],[30,-70],[30,-61],[30,-52],[30,-43],[30,-34],[30,-25],[30,-16],[30,-7],[30,2],[30,11],[39,-133],[39,-124],[39,-115],[39,-106],[39,-97],[39,-88],[39,-79],[39,-70],[39,-61],[39,-25],[39,-16],[39,-7],[39,2],[39,11],[48,-133],[48,-124],[48,-115],[48,-106],[48,-97],[48,-88],[48,-79],[48,-70],[48,-61],[48,-52],[48,11],[57,-142],[57,-133],[57,-124],[57,-115],[57,-106],[57,-97],[57,-88],[57,-79],[57,-70],[57,-61],[57,-52],[66,-142],[66,-133],[66,-124],[66,-115],[66,-106],[66,-97],[66,-88],[66,-79],[66,-70],[66,-61],[75,-151],[75,-142],[75,-133],[75,-124],[75,-115],[75,-106],[75,-97],[75,-88],[75,-79],[75,-70],[75,-61],[84,-124],[84,-115],[84,-106],[84,-97],[84,-88],[84,-79],[84,-70],[93,-106],[93,-97],[93,-88],[93,-79],[93,-70],[102,-79],[102,-70]],"holes":[],"floor":[[-98,-104,-87.72,-91.0,-85.0,-91.0,-85.0,-93.22],[-98,-91,-97.01,-83.44,-97.23,-82.28,-95.06,-78.0,-87.72,-91.0,-85.0,-78.0,-85.0,-91.0,-85.0,-78.0,-87.72,-91.0,-97.01,-83.44,-85.0,-78.0,-97.01,-83.44,-95.06,-78.0],[-98,-78,-88.48,-65.0,-85.0,-65.0,-85.0,-78.0,-85.0,-78.0,-95.06,-78.0,-88.48,-65.0],[-98,-65,-85.0,-58.13,-85.0,-65.0,-88.48,-65.0],[-85,-104,-85.0,-93.22,-85.0,-91.0,-72.0,-91.0,-72.0,-91.0,-72.0,-103.8,-85.0,-93.22],[-85,-91],[-85,-78],[-85,-65,-85.0,-58.13,-72.0,-52.0,-72.0,-65.0,-72.0,-65.0,-85.0,-65.0,-85.0,-58.13,-72.0,-52.0,-85.0,-58.13,-81.9,-52.0],[-85,-52,-81.61,-51.43,-80.63,-50.77,-79.22,-50.99,-76.56,-46.41,-77.4,-44.88,-77.27,-44.09,-77.27,-44.09,-74.41,-39.0,-72.0,-39.0,-79.22,-50.99,-81.9,-52.0,-81.61,-51.43,-76.56,-46.41,-77.27,-44.09,-72.0,-39.0,-81.9,-52.0,-79.22,-50.99,-72.0,-52.0,-72.0,-52.0,-76.56,-46.41,-72.0,-39.0,-76.56,-46.41,-72.0,-52.0,-79.22,-50.99],[-85,-39,-72.0,-34.7,-72.0,-39.0,-74.41,-39.0],[-72,-117,-71.76,-104.0,-59.0,-104.0,-59.0,-114.39],[-72,-104,-71.76,-104.0,-72.0,-91.0,-59.0,-91.0,-59.0,-91.0,-59.0,-104.0,-71.76,-104.0,-72.0,-91.0,-71.76,-104.0,-72.0,-103.8],[-72,-91],[-72,-78],[-72,-65],[-72,-52],[-72,-39,-67.11,-26.0,-59.0,-26.0,-59.0,-39.0,-59.0,-39.0,-72.0,-39.0,-72.0,-34.7,-72.0,-34.7,-67.11,-26.0,-59.0,-39.0],[-72,-26,-59.81,-13.0,-59.0,-13.0,-59.0,-26.0,-59.0,-26.0,-67.11,-26.0,-59.81,-13.0],[-72,-13,-59.0,-11.55,-59.0,-13.0,-59.81,-13.0],[-59,-130,-55.79,-117.0,-46.0,-117.0,-46.0,-124.97],[-59,-117,-59.0,-114.39,-59.0,-104.0,-46.0,-104.0,-46.0,-104.0,-46.0,-117.0,-55.79,-117.0,-55.79,-117.0,-59.0,-114.39,-46.0,-104.0],[-59,-104],[-59,-91],[-59,-78],[-59,-65],[-59,-52],[-59,-39],[-59,-26],[-59,-13,-52.52,0.0,-46.0,0.0,-46.0,-13.0,-46.0,-13.0,-59.0,-13.0,-59.0,-11.55,-59.0,-11.55,-52.52,0.0,-46.0,-13.0],[-59,0,-47.58,8.79,-46.0,9.01,-46.0,0.0,-46.0,0.0,-52.52,0.0,-47.58,8.79],[-46,-143,-39.82,-130.0,-33.0,-130.0,-33.0,-135.55],[-46,-130,-46.0,-124.97,-46.0,-117.0,-33.0,-117.0,-33.0,-117.0,-33.0,-130.0,-39.82,-130.0,-39.82,-130.0,-46.0,-124.97,-33.0,-117.0],[-46,-117],[-46,-104],[-46,-91],[-46,-78],[-46,-65],[-46,-52],[-46,-39],[-46,-26],[-46,-13],[-46,0,-46.0,9.01,-33.0,0.0,-46.0,0.0,-33.0,0.0,-46.0,9.01,-33.0,10.85],[-33,-156,-23.86,-143.0,-20.0,-143.0,-20.0,-146.14],[-33,-143,-33.0,-135.55,-33.0,-130.0,-20.0,-130.0,-20.0,-130.0,-20.0,-143.0,-23.86,-143.0,-23.86,-143.0,-33.0,-135.55,-20.0,-130.0],[-33,-130],[-33,-117],[-33,-104],[-33,-91],[-33,-78],[-33,-65],[-33,-52],[-33,-39],[-33,-26],[-33,-13],[-33,0,-33.0,10.85,-20.0,0.0,-33.0,0.0,-20.0,0.0,-33.0,10.85,-20.0,12.69],[-20,-156,-7.0,-143.0,-20.0,-146.14,-20.0,-143.0,-11.18,-153.32,-7.0,-143.0,-7.0,-153.93,-20.0,-146.14,-7.0,-143.0,-11.18,-153.32],[-20,-143],[-20,-130],[-20,-117],[-20,-104],[-20,-91],[-20,-78],[-20,-65],[-20,-52],[-20,-39],[-20,-26],[-20,-13],[-20,0,-17.83,13.0,-7.0,13.0,-7.0,0.0,-17.83,13.0,-20.0,0.0,-20.0,12.69,-20.0,0.0,-17.83,13.0,-7.0,0.0],[-20,13,-7.0,14.53,-7.0,13.0,-17.83,13.0],[-7,-156,-7.0,-143.0,0.49,-155.02,-7.0,-153.93,6.0,-143.17,-7.0,-143.0,6.0,-143.0,-7.0,-143.0,6.0,-143.17,1.54,-154.49,0.49,-155.02,-7.0,-143.0,1.54,-154.49],[-7,-143],[-7,-130],[-7,-117],[-7,-104],[-7,-91],[-7,-78],[-7,-65],[-7,-52],[-7,-39],[-7,-26],[-7,-13],[-7,0],[-7,13,0.68,13.89,6.0,13.43,6.0,13.0,-1.3,15.34,-7.0,13.0,-7.0,14.53,0.68,13.89,-1.3,15.34,-0.14,15.09,-7.0,13.0,0.68,13.89,6.0,13.0,-7.0,13.0,-1.3,15.34,0.68,13.89],[6,-156,6.0,-143.17,6.0,-143.0,6.07,-143.0],[6,-143,6.07,-143.0,6.0,-143.0,6.0,-130.0,6.0,-130.0,11.19,-130.0,6.07,-143.0],[6,-130,12.88,-125.72,11.19,-130.0,6.0,-130.0,12.88,-125.72,6.0,-117.0,19.0,-117.0,19.0,-117.0,19.0,-128.38,12.88,-125.72,6.0,-117.0,12.88,-125.72,6.0,-130.0],[6,-117],[6,-104],[6,-91],[6,-78],[6,-65],[6,-52],[6,-39],[6,-26],[6,-13],[6,0],[6,13,6.76,13.37,7.41,19.78,8.57,20.76,8.57,20.76,19.0,19.94,19.0,13.0,6.0,13.0,6.0,13.43,6.76,13.37,6.76,13.37,8.57,20.76,19.0,13.0,19.0,13.0,6.0,13.0,6.76,13.37],[19,-143,22.72,-130.0,32.0,-130.0,32.0,-134.04],[19,-130,22.72,-130.0,19.0,-117.0,32.0,-117.0,32.0,-117.0,32.0,-130.0,22.72,-130.0,19.0,-117.0,22.72,-130.0,19.0,-128.38],[19,-117],[19,-104],[19,-91],[19,-78],[19,-65],[19,-52],[19,-39],[19,-26],[19,-13],[19,0],[19,13,32.0,18.91,32.0,13.0,19.0,13.0,19.0,13.0,19.0,19.94,32.0,18.91],[32,-143,32.0,-134.04,32.0,-130.0,45.0,-130.0,45.0,-130.0,45.0,-139.69,32.0,-134.04],[32,-130],[32,-117],[32,-104],[32,-91],[32,-78],[32,-65,43.75,-56.52,45.0,-52.47,45.0,-65.0,35.33,-53.55,32.0,-65.0,32.0,-52.0,32.0,-52.0,35.69,-52.0,35.33,-53.55,32.0,-65.0,43.75,-56.52,45.0,-65.0,43.75,-56.52,32.0,-65.0,35.33,-53.55],[32,-52,35.69,-52.0,32.0,-52.0,32.0,-39.0,32.0,-39.0,38.68,-39.0,35.69,-52.0],[32,-39,38.68,-39.0,32.0,-39.0,32.0,-26.0,32.0,-26.0,41.66,-26.0,38.68,-39.0],[32,-26,41.66,-26.0,32.0,-26.0,32.0,-13.0,32.0,-13.0,44.65,-13.0,41.66,-26.0],[32,-13,45.0,-11.5,32.0,-13.0,32.0,0.0,32.0,0.0,45.0,0.0,45.0,-11.5,32.0,-13.0,45.0,-11.5,44.65,-13.0],[32,0],[32,13,45.0,17.89,45.0,13.0,32.0,13.0,32.0,13.0,32.0,18.91,45.0,17.89],[45,-156,52.61,-143.0,58.0,-143.0,58.0,-145.34],[45,-143,45.0,-139.69,45.0,-130.0,58.0,-130.0,58.0,-130.0,58.0,-143.0,52.61,-143.0,52.61,-143.0,45.0,-139.69,58.0,-130.0],[45,-130],[45,-117],[45,-104],[45,-91],[45,-78],[45,-65,45.0,-52.47,58.0,-52.0,58.0,-65.0,58.0,-65.0,45.0,-65.0,45.0,-52.47,58.0,-52.0,45.0,-52.47,45.14,-52.0],[45,-52,46.39,-47.96,47.22,-47.13,48.03,-47.14,48.03,-47.14,58.0,-50.91,58.0,-52.0,48.03,-47.14,45.14,-52.0,46.39,-47.96,45.14,-52.0,48.03,-47.14,58.0,-52.0],[45,-13,45.0,-11.5,45.0,0.0,47.64,0.0],[45,0,47.64,0.0,45.0,0.0,45.0,13.0,45.0,13.0,50.63,13.0,47.64,0.0],[45,13,49.96,17.5,51.03,17.01,51.29,15.86,49.96,17.5,50.63,13.0,45.0,13.0,45.0,13.0,45.0,17.89,49.96,17.5,50.63,13.0,49.96,17.5,51.29,15.86],[58,-156,58.0,-145.34,58.0,-143.0,71.0,-143.0,71.0,-143.0,71.0,-151.0,58.0,-145.34],[58,-143],[58,-130],[58,-117],[58,-104],[58,-91],[58,-78],[58,-65,71.0,-55.83,71.0,-65.0,58.0,-65.0,58.0,-65.0,58.0,-52.0,60.88,-52.0,60.88,-52.0,71.0,-55.83,58.0,-65.0],[58,-52,60.88,-52.0,58.0,-52.0,58.0,-50.91],[71,-156,71.0,-143.0,75.58,-152.99,71.0,-151.0,75.58,-152.99,71.0,-143.0,80.93,-143.0,75.58,-152.99,80.93,-143.0,77.11,-152.91],[71,-143,84.0,-135.05,71.0,-143.0,71.0,-130.0,71.0,-130.0,84.0,-130.0,84.0,-135.05,71.0,-143.0,84.0,-135.05,80.93,-143.0],[71,-130],[71,-117],[71,-104],[71,-91],[71,-78],[71,-65,84.0,-60.74,84.0,-65.0,71.0,-65.0,71.0,-65.0,71.0,-55.83,84.0,-60.74],[84,-143,84.0,-135.05,84.0,-130.0,85.95,-130.0],[84,-130,85.95,-130.0,84.0,-130.0,84.0,-117.0,84.0,-117.0,90.97,-117.0,85.95,-130.0],[84,-117,90.97,-117.0,84.0,-117.0,84.0,-104.0,84.0,-104.0,95.98,-104.0,90.97,-117.0],[84,-104,97.0,-101.36,84.0,-104.0,84.0,-91.0,84.0,-91.0,97.0,-91.0,97.0,-101.36,84.0,-104.0,97.0,-101.36,95.98,-104.0],[84,-91],[84,-78,95.26,-65.0,97.0,-78.0,84.0,-78.0,84.0,-78.0,84.0,-65.0,95.26,-65.0,97.0,-78.0,95.26,-65.0,97.0,-65.66],[84,-65,95.26,-65.0,84.0,-65.0,84.0,-60.74],[97,-104,97.0,-101.36,97.0,-91.0,101.0,-91.0],[97,-91,101.0,-91.0,97.0,-91.0,97.0,-78.0,97.0,-78.0,106.02,-78.0,101.0,-91.0],[97,-78,107.79,-69.74,108.74,-70.94,106.02,-78.0,107.79,-69.74,97.0,-78.0,97.0,-65.66,97.0,-78.0,107.79,-69.74,106.02,-78.0]],"roof":[[-98,-104,-87.72,-91.0,-85.0,-91.0,-85.0,-93.22],[-98,-91,-97.01,-83.44,-97.23,-82.28,-95.06,-78.0,-87.72,-91.0,-85.0,-78.0,-85.0,-91.0,-85.0,-78.0,-87.72,-91.0,-97.01,-83.44,-85.0,-78.0,-97.01,-83.44,-95.06,-78.0],[-98,-78,-88.48,-65.0,-85.0,-65.0,-85.0,-78.0,-85.0,-78.0,-95.06,-78.0,-88.48,-65.0],[-98,-65,-85.0,-58.13,-85.0,-65.0,-88.48,-65.0],[-85,-104,-85.0,-93.22,-85.0,-91.0,-72.0,-91.0,-72.0,-91.0,-72.0,-103.8,-85.0,-93.22],[-85,-91],[-85,-78],[-85,-65,-85.0,-58.13,-72.0,-52.0,-72.0,-65.0,-72.0,-65.0,-85.0,-65.0,-85.0,-58.13,-72.0,-52.0,-85.0,-58.13,-81.9,-52.0],[-85,-52,-81.61,-51.43,-80.63,-50.77,-79.22,-50.99,-76.56,-46.41,-77.4,-44.88,-77.27,-44.09,-77.27,-44.09,-74.41,-39.0,-72.0,-39.0,-79.22,-50.99,-81.9,-52.0,-81.61,-51.43,-76.56,-46.41,-77.27,-44.09,-72.0,-39.0,-81.9,-52.0,-79.22,-50.99,-72.0,-52.0,-72.0,-52.0,-76.56,-46.41,-72.0,-39.0,-76.56,-46.41,-72.0,-52.0,-79.22,-50.99],[-85,-39,-72.0,-34.7,-72.0,-39.0,-74.41,-39.0],[-72,-117,-71.76,-104.0,-59.0,-104.0,-59.0,-114.39],[-72,-104,-71.76,-104.0,-72.0,-91.0,-59.0,-91.0,-59.0,-91.0,-59.0,-104.0,-71.76,-104.0,-72.0,-91.0,-71.76,-104.0,-72.0,-103.8],[-72,-91],[-72,-78],[-72,-65],[-72,-52],[-72,-39,-67.11,-26.0,-59.0,-26.0,-59.0,-39.0,-59.0,-39.0,-72.0,-39.0,-72.0,-34.7,-72.0,-34.7,-67.11,-26.0,-59.0,-39.0],[-72,-26,-59.81,-13.0,-59.0,-13.0,-59.0,-26.0,-59.0,-26.0,-67.11,-26.0,-59.81,-13.0],[-72,-13,-59.0,-11.55,-59.0,-13.0,-59.81,-13.0],[-59,-130,-55.79,-117.0,-46.0,-117.0,-46.0,-124.97],[-59,-117,-59.0,-114.39,-59.0,-104.0,-46.0,-104.0,-46.0,-104.0,-46.0,-117.0,-55.79,-117.0,-55.79,-117.0,-59.0,-114.39,-46.0,-104.0],[-59,-104],[-59,-91],[-59,-78],[-59,-65],[-59,-52],[-59,-39],[-59,-26],[-59,-13,-52.52,0.0,-46.0,0.0,-46.0,-13.0,-46.0,-13.0,-59.0,-13.0,-59.0,-11.55,-59.0,-11.55,-52.52,0.0,-46.0,-13.0],[-59,0,-47.58,8.79,-46.0,9.01,-46.0,0.0,-46.0,0.0,-52.52,0.0,-47.58,8.79],[-46,-143,-39.82,-130.0,-33.0,-130.0,-33.0,-135.55],[-46,-130,-46.0,-124.97,-46.0,-117.0,-33.0,-117.0,-33.0,-117.0,-33.0,-130.0,-39.82,-130.0,-39.82,-130.0,-46.0,-124.97,-33.0,-117.0],[-46,-117],[-46,-104],[-46,-91],[-46,-78],[-46,-65],[-46,-52],[-46,-39],[-46,-26],[-46,-13],[-46,0,-46.0,9.01,-33.0,0.0,-46.0,0.0,-33.0,0.0,-46.0,9.01,-33.0,10.85],[-33,-156,-23.86,-143.0,-20.0,-143.0,-20.0,-146.14],[-33,-143,-33.0,-135.55,-33.0,-130.0,-20.0,-130.0,-20.0,-130.0,-20.0,-143.0,-23.86,-143.0,-23.86,-143.0,-33.0,-135.55,-20.0,-130.0],[-33,-130],[-33,-117],[-33,-104],[-33,-91],[-33,-78],[-33,-65],[-33,-52],[-33,-39],[-33,-26],[-33,-13],[-33,0,-33.0,10.85,-20.0,0.0,-33.0,0.0,-20.0,0.0,-33.0,10.85,-20.0,12.69],[-20,-156,-7.0,-143.0,-20.0,-146.14,-20.0,-143.0,-11.18,-153.32,-7.0,-143.0,-7.0,-153.93,-20.0,-146.14,-7.0,-143.0,-11.18,-153.32],[-20,-143],[-20,-130],[-20,-117],[-20,-104],[-20,-91],[-20,-78],[-20,-65],[-20,-52],[-20,-39],[-20,-26],[-20,-13],[-20,0,-17.83,13.0,-7.0,13.0,-7.0,0.0,-17.83,13.0,-20.0,0.0,-20.0,12.69,-20.0,0.0,-17.83,13.0,-7.0,0.0],[-20,13,-7.0,14.53,-7.0,13.0,-17.83,13.0],[-7,-156,-7.0,-143.0,0.49,-155.02,-7.0,-153.93,6.0,-143.17,-7.0,-143.0,6.0,-143.0,-7.0,-143.0,6.0,-143.17,1.54,-154.49,0.49,-155.02,-7.0,-143.0,1.54,-154.49],[-7,-143],[-7,-130],[-7,-117],[-7,-104],[-7,-91],[-7,-78],[-7,-65],[-7,-52],[-7,-39],[-7,-26],[-7,-13],[-7,0],[-7,13,0.68,13.89,6.0,13.43,6.0,13.0,-1.3,15.34,-7.0,13.0,-7.0,14.53,0.68,13.89,-1.3,15.34,-0.14,15.09,-7.0,13.0,0.68,13.89,6.0,13.0,-7.0,13.0,-1.3,15.34,0.68,13.89],[6,-156,6.0,-143.17,6.0,-143.0,6.07,-143.0],[6,-143,6.07,-143.0,6.0,-143.0,6.0,-130.0,6.0,-130.0,11.19,-130.0,6.07,-143.0],[6,-130,12.88,-125.72,11.19,-130.0,6.0,-130.0,12.88,-125.72,6.0,-117.0,19.0,-117.0,19.0,-117.0,19.0,-128.38,12.88,-125.72,6.0,-117.0,12.88,-125.72,6.0,-130.0],[6,-117],[6,-104],[6,-91],[6,-78],[6,-65],[6,-52],[6,-39],[6,-26],[6,-13],[6,0],[6,13,6.76,13.37,7.41,19.78,8.57,20.76,8.57,20.76,19.0,19.94,19.0,13.0,6.0,13.0,6.0,13.43,6.76,13.37,6.76,13.37,8.57,20.76,19.0,13.0,19.0,13.0,6.0,13.0,6.76,13.37],[19,-143,22.72,-130.0,32.0,-130.0,32.0,-134.04],[19,-130,22.72,-130.0,19.0,-117.0,32.0,-117.0,32.0,-117.0,32.0,-130.0,22.72,-130.0,19.0,-117.0,22.72,-130.0,19.0,-128.38],[19,-117],[19,-104],[19,-91],[19,-78],[19,-65],[19,-52],[19,-39],[19,-26],[19,-13],[19,0],[19,13,32.0,18.91,32.0,13.0,19.0,13.0,19.0,13.0,19.0,19.94,32.0,18.91],[32,-143,32.0,-134.04,32.0,-130.0,45.0,-130.0,45.0,-130.0,45.0,-139.69,32.0,-134.04],[32,-130],[32,-117],[32,-104],[32,-91],[32,-78],[32,-65,43.75,-56.52,45.0,-52.47,45.0,-65.0,35.33,-53.55,32.0,-65.0,32.0,-52.0,32.0,-52.0,35.69,-52.0,35.33,-53.55,32.0,-65.0,43.75,-56.52,45.0,-65.0,43.75,-56.52,32.0,-65.0,35.33,-53.55],[32,-52,35.69,-52.0,32.0,-52.0,32.0,-39.0,32.0,-39.0,38.68,-39.0,35.69,-52.0],[32,-39,38.68,-39.0,32.0,-39.0,32.0,-26.0,32.0,-26.0,41.66,-26.0,38.68,-39.0],[32,-26,41.66,-26.0,32.0,-26.0,32.0,-13.0,32.0,-13.0,44.65,-13.0,41.66,-26.0],[32,-13,45.0,-11.5,32.0,-13.0,32.0,0.0,32.0,0.0,45.0,0.0,45.0,-11.5,32.0,-13.0,45.0,-11.5,44.65,-13.0],[32,0],[32,13,45.0,17.89,45.0,13.0,32.0,13.0,32.0,13.0,32.0,18.91,45.0,17.89],[45,-156,52.61,-143.0,58.0,-143.0,58.0,-145.34],[45,-143,45.0,-139.69,45.0,-130.0,58.0,-130.0,58.0,-130.0,58.0,-143.0,52.61,-143.0,52.61,-143.0,45.0,-139.69,58.0,-130.0],[45,-130],[45,-117],[45,-104],[45,-91],[45,-78],[45,-65,45.0,-52.47,58.0,-52.0,58.0,-65.0,58.0,-65.0,45.0,-65.0,45.0,-52.47,58.0,-52.0,45.0,-52.47,45.14,-52.0],[45,-52,46.39,-47.96,47.22,-47.13,48.03,-47.14,48.03,-47.14,58.0,-50.91,58.0,-52.0,48.03,-47.14,45.14,-52.0,46.39,-47.96,45.14,-52.0,48.03,-47.14,58.0,-52.0],[45,-13,45.0,-11.5,45.0,0.0,47.64,0.0],[45,0,47.64,0.0,45.0,0.0,45.0,13.0,45.0,13.0,50.63,13.0,47.64,0.0],[45,13,49.96,17.5,51.03,17.01,51.29,15.86,49.96,17.5,50.63,13.0,45.0,13.0,45.0,13.0,45.0,17.89,49.96,17.5,50.63,13.0,49.96,17.5,51.29,15.86],[58,-156,58.0,-145.34,58.0,-143.0,71.0,-143.0,71.0,-143.0,71.0,-151.0,58.0,-145.34],[58,-143],[58,-130],[58,-117],[58,-104],[58,-91],[58,-78],[58,-65,71.0,-55.83,71.0,-65.0,58.0,-65.0,58.0,-65.0,58.0,-52.0,60.88,-52.0,60.88,-52.0,71.0,-55.83,58.0,-65.0],[58,-52,60.88,-52.0,58.0,-52.0,58.0,-50.91],[71,-156,71.0,-143.0,75.58,-152.99,71.0,-151.0,75.58,-152.99,71.0,-143.0,80.93,-143.0,75.58,-152.99,80.93,-143.0,77.11,-152.91],[71,-143,84.0,-135.05,71.0,-143.0,71.0,-130.0,71.0,-130.0,84.0,-130.0,84.0,-135.05,71.0,-143.0,84.0,-135.05,80.93,-143.0],[71,-130],[71,-117],[71,-104],[71,-91],[71,-78],[71,-65,84.0,-60.74,84.0,-65.0,71.0,-65.0,71.0,-65.0,71.0,-55.83,84.0,-60.74],[84,-143,84.0,-135.05,84.0,-130.0,85.95,-130.0],[84,-130,85.95,-130.0,84.0,-130.0,84.0,-117.0,84.0,-117.0,90.97,-117.0,85.95,-130.0],[84,-117,90.97,-117.0,84.0,-117.0,84.0,-104.0,84.0,-104.0,95.98,-104.0,90.97,-117.0],[84,-104,97.0,-101.36,84.0,-104.0,84.0,-91.0,84.0,-91.0,97.0,-91.0,97.0,-101.36,84.0,-104.0,97.0,-101.36,95.98,-104.0],[84,-91],[84,-78,95.26,-65.0,97.0,-78.0,84.0,-78.0,84.0,-78.0,84.0,-65.0,95.26,-65.0,97.0,-78.0,95.26,-65.0,97.0,-65.66],[84,-65,95.26,-65.0,84.0,-65.0,84.0,-60.74],[97,-104,97.0,-101.36,97.0,-91.0,101.0,-91.0],[97,-91,101.0,-91.0,97.0,-91.0,97.0,-78.0,97.0,-78.0,106.02,-78.0,101.0,-91.0],[97,-78,107.79,-69.74,108.74,-70.94,106.02,-78.0,107.79,-69.74,97.0,-78.0,97.0,-65.66,97.0,-78.0,107.79,-69.74,106.02,-78.0]]},{"shell":[-47.19,8.24,-76.69,-44.28,-76.67,-45.04,-71.12,-48.44,-71.29,-48.78,-74.82,-54.57,-80.09,-51.49,-81.11,-51.75,-96.56,-82.25,-96.44,-83.0,-10.94,-152.63,1.06,-154.04,12.52,-124.87,76.7,-152.4,108.17,-70.81,47.85,-47.67,46.98,-48.29,44.21,-57.23,34.66,-53.93,50.57,16.61,8.47,20.12,8.04,19.49,7.24,7.82,-0.06,8.44,-0.31,14.36,-0.94,14.8],"units":[["1-9","Swarovski","11",[1.06,-25.27,-2.91,-23.34,-5.56,-30.54,2.13,-34.59],3,-1.67,-29.01,3.12,[3]],["1-8","Miditi","6",[3.09,-45.84,2.46,-34.67,-5.41,-30.52,-8.82,-39.1],0,-2.56,-37.29,4.65,[0]],["1-78","Банк «Санкт-Петербург»","21",[-0.41,-152.83,6.36,-136.88,-7.39,-131.71,-15.17,-148.1,-10.91,-151.34],1,-4.91,-144.12,7.55,[]],["1-77","","",[-52.15,-2.89,-58.43,-13.89,-51.93,-18.27,-46.05,-8.32,-46.28,-7.69],2,-51.63,-9.98,3.96,[]],["1-76","Премьер Министр","14",[-61.6,-31.01,-56.92,-22.95,-61.87,-20.03,-66.37,-28.05,-66.08,-28.68],0,-60.83,-24.02,2.85,[]],["1-75","ВТБ","21",[31.04,-2.74,34.3,-16.06,41.5,-18.5,49.37,15.9,39.1,16.65,37.12,-0.85],0,38.07,-6.76,5.88,[]],["1-74","Raiffeisen","21",[9.28,19.07,8.38,7.8,21.18,7.8,22.4,18.04],0,14.3,13.22,5.42,[]],["1-73","HUAWEI","13",[23.06,-98.37,21.25,-102.95,27.98,-105.81,31.47,-95.39,18.2,-90.1,16.68,-94.17],3,26.71,-97.53,3.74,[3]],["1-72","Miss Sixty","6",[38.26,-98.05,31.68,-95.56,25.02,-113.53,31.67,-116.41],0,29.93,-110.63,3.6,[0]],["1-71","Liu Jo","6",[37.72,-118.89,44.47,-100.48,38.38,-98.18,31.96,-116.61],1,40.07,-103.12,3.22,[1]],["1-70","TOM TAILOR","6",[33.1,-132.31,40.18,-135.51,51.56,-103.59,44.53,-100.41],2,38.08,-129.89,3.86,[2]],["1-7","Incanto","7",[3.18,-46.07,-8.73,-39.03,-12.26,-48.21,1.95,-55.37,2.72,-55.26],4,-6.33,-45.93,4.71,[4]],["1-69","PINKO","6",[56.32,-105.1,51.74,-103.42,40.54,-134.94,40.49,-135.68,45.39,-137.76,56.33,-105.83],0,44.32,-132.46,2.73,[0]],["1-68","MUSTANG","6",[-36.86,-113.85,-23.0,-83.81,-31.55,-81.37,-52.07,-117.79,-43.51,-124.74],1,-41.77,-111.02,5.64,[1]],["1-67","12 STOREEZ","6",[-37.19,-78.66,-57.34,-113.48,-51.84,-117.81,-31.42,-81.17,-31.95,-80.62],4,-52.79,-112.46,3.43,[3,4]],["1-66","Лэтуаль","17",[82.3,-61.95,76.53,-78.16,81.04,-80.01,75.95,-94.3,77.86,-96.7,79.23,-99.29,93.81,-105.11,102.25,-83.52,95.87,-80.77,97.46,-75.81,92.89,-73.69,95.3,-66.74],5,88.85,-89.18,10.42,[3,4,5]],["1-65","Галерея Времени","11",[54.56,-111.62,56.86,-112.58,59.07,-106.42,57.33,-105.53,56.56,-105.55],2,57.42,-107.13,1.31,[2,3]],["1-64","ДНМФабрика","6",[-63.23,-108.33,-42.09,-75.1,-48.33,-71.25,-70.34,-102.92,-63.95,-108.15],1,-64.4,-102.03,4.37,[1]],["1-63","Lady Collection","11",[55.77,-89.72,60.88,-92.1,63.35,-85.13,58.3,-83.23],0,59.35,-88.15,2.76,[0]],["1-62","Амазонка","6",[55.84,-89.81,58.33,-83.37,72.82,-88.68,76.57,-78.3,62.49,-72.5,63.64,-69.04,55.01,-65.8,47.6,-86.58],7,57.84,-76.96,6.42,[7]],["1-61","Гарри Джонсон'с Бар","15",[56.85,-60.67,55.03,-65.76,63.41,-68.93,62.48,-72.6,71.97,-76.25,77.37,-59.95,68.2,-56.61,65.58,-63.79],0,68.81,-68.35,5.44,[]],["1-60","belle you","7",[47.48,-86.55,50.92,-77.55,40.65,-73.38,38.06,-82.68],3,44.39,-80.07,4.79,[2,3]],["1-6","MARC O’POLO","6",[1.39,-63.41,2.7,-55.65,-12.29,-48.27,-15.05,-56.01],0,-9.64,-54.04,4.0,[0]],["1-59","vom FASS","14",[54.05,-68.41,43.39,-64.09,40.66,-73.51,50.89,-77.62],1,47.51,-71.02,4.87,[1]],["1-58","Барбершоп Oldboy","18",[43.5,-64.24,54.13,-68.52,56.9,-60.76,45.77,-56.03],3,49.42,-62.12,4.18,[3]],["1-57-2","SUNLIGHT","11",[70.77,-148.81,76.29,-151.39,88.94,-118.56,88.82,-117.87,83.59,-115.8],3,76.8,-141.66,3.03,[3]],["1-57","Lichi","6",[83.73,-115.81,77.52,-113.4,64.96,-145.79,64.99,-146.51,70.95,-148.76],0,71.72,-137.57,3.33,[0]],["1-55","Aurora Siberica","11",[67.78,-91.94,71.67,-92.01,72.82,-88.59,63.27,-85.21,60.86,-91.74,63.86,-93.21],5,65.16,-89.39,3.22,[0,4,5]],["1-54","Roy Robson","6",[71.63,-91.89,75.95,-94.22,81.22,-79.96,76.57,-78.08],0,77.81,-81.99,2.48,[0]],["1-51","SOKOLOV","11",[-63.9,-93.33,-48.6,-71.03,-57.35,-64.61,-59.82,-65.23,-62.4,-64.86,-74.06,-86.13,-64.57,-93.54],1,-58.68,-73.03,7.17,[1,2,3]],["1-50","Рив Гош","17",[-88.36,-68.93,-76.35,-77.01,-79.1,-82.1,-74.28,-85.98,-62.52,-64.82,-66.66,-63.07,-68.35,-61.52,-70.2,-58.81,-80.04,-52.69],6,-76.42,-65.89,9.13,[4,5,6,7]],["1-5","BORK","13",[-18.01,-63.59,-0.39,-69.99,1.17,-63.33,-15.09,-55.91],1,-12.77,-61.3,3.94,[1]],["1-49","UNQ","6",[6.55,-136.64,15.82,-112.62,2.82,-107.24,10.72,-87.4,10.2,-87.04,7.8,-89.21,5.8,-90.42,1.67,-91.41,-2.48,-90.6,-7.56,-87.51,-10.71,-108.83,-4.33,-124.15,-7.54,-131.51],6,3.47,-117.9,9.6,[3,4,5,6,7,8]],["1-48","MAAG","6",[-19.75,-144.31,-12.48,-128.83,-7.79,-131.28,-4.49,-124.09,-10.77,-109.01,-7.82,-87.36,-22.8,-83.96,-36.71,-113.64,-43.38,-124.78],5,-22.82,-118.44,14.61,[5]],["1-47","Папаша Беппе","15",[3.06,-107.05,15.9,-112.41,13.33,-119.74,34.07,-128.44,37.69,-118.94,24.93,-113.73,27.78,-106.15,21.29,-103.02,22.94,-98.57,16.68,-94.22,17.88,-90.04,10.95,-87.39],10,13.4,-102.54,7.9,[10]],["1-46","Gerry Weber","6",[51.66,-140.37,62.69,-111.12,60.93,-109.64,59.28,-107.17,56.83,-112.54,54.29,-112.12,45.63,-137.9],2,56.69,-116.57,3.69,[1,2]],["1-45","GUESS","6",[58.33,-143.45,65.01,-146.51,77.63,-113.37,74.52,-111.99,68.87,-113.77],2,71.96,-117.05,3.99,[2,3]],["1-42","Mango","6",[38.34,-32.38,41.19,-20.58,32.57,-17.7,29.92,-6.87,21.5,-8.68,21.5,-13.21,8.84,-13.21,8.54,-13.67,10.49,-22.42],7,25.31,-19.69,7.51,[6,7]],["1-41","Tommy Hilfiger","6",[12.34,-32.87,36.62,-40.71,38.52,-32.28,10.61,-22.39],3,16.83,-29.48,4.61,[3]],["1-40","Calvin Klein","6",[13.01,-40.26,35.13,-47.38,36.48,-40.59,12.32,-32.82],3,32.23,-42.84,3.44,[3]],["1-4","VUA-LYA","10",[-21.62,-73.5,-14.8,-75.12,-13.73,-71.25,-19.66,-69.13,-20.24,-69.5],0,-18.29,-72.0,2.22,[0]],["1-39","ARMANI EXCHANGE","6",[13.4,-46.75,33.57,-54.11,35.1,-47.25,13.02,-40.21],3,30.87,-49.49,3.41,[3]],["1-38","Lacoste","6",[13.31,-46.72,13.18,-54.93,31.36,-61.9,33.34,-53.94],0,28.38,-56.43,4.03,[0]],["1-37","Calzedonia","7",[11.57,-72.54,18.65,-75.67,20.66,-66.48,12.58,-63.57],3,15.92,-69.43,3.98,[0,3]],["1-36","Intimissimi","7",[13.24,-54.84,12.6,-63.49,29.16,-69.63,31.13,-61.82],0,17.74,-61.01,4.11,[0]],["1-35","Протея / цветочный салон","12",[26.68,-78.31,29.14,-69.63,20.65,-66.55,18.7,-75.71],3,23.83,-72.52,4.32,[3]],["1-34","Yogurtissimo","15",[-66.33,-44.82,-73.06,-39.9,-75.48,-44.6,-69.57,-47.93],3,-71.84,-43.84,2.45,[3]],["1-33","Trade-in Expert","13",[-52.54,-35.63,-60.9,-31.26,-64.96,-37.22,-57.28,-41.86],3,-58.22,-36.9,3.75,[3]],["1-32","","",[-66.35,-28.1,-73.25,-40.17,-69.32,-42.9,-68.69,-42.58,-60.84,-31.09],3,-65.42,-32.49,2.99,[]],["1-31","Ив Роше","17",[-61.6,-30.99,-52.61,-35.69,-47.26,-28.98,-56.87,-22.99],1,-55.05,-29.39,4.45,[1]],["1-30","KARL LAGERFELD","6",[-43.2,-24.07,-58.37,-13.8,-61.8,-19.89,-47.32,-28.88,-43.29,-24.78],3,-57.08,-18.8,3.42,[3,4]],["1-3","KDmarket.ru","13",[-6.88,-73.71,-13.56,-71.33,-14.85,-75.11,-8.47,-76.16],2,-12.42,-73.68,1.81,[2,3]],["1-29","Xiaomi","13",[-51.84,-18.15,-42.9,-24.36,-38.54,-20.53,-43.23,-16.49,-40.37,-12.54,-45.79,-8.04],1,-46.85,-17.09,3.67,[1]],["1-28","Мегафон","20",[-43.29,-16.36,-38.64,-20.59,-32.01,-15.78,-35.31,-12.68,-38.33,-14.18,-40.33,-12.53],1,-38.44,-17.0,2.79,[1]],["1-27","Вкусно - и точка","15",[-28.52,-1.78,-30.67,9.68,-46.27,7.63,-52.21,-2.75,-38.24,-14.29,-35.52,-12.55,-31.96,-15.72,-21.04,-9.32],6,-38.64,-1.25,9.8,[6]],["1-26","Splash Design","12",[-20.46,8.23,-30.22,6.97,-28.69,-1.66,-20.81,-9.29,-10.66,-4.0,-19.15,3.42],3,-23.81,1.0,5.25,[3]],["1-25-2","Лев Бородинский","15",[-1.55,13.73,-11.18,12.41,-10.51,7.91,-5.96,3.52,-5.96,5.87,-1.43,5.87,-1.17,13.11],4,-5.46,9.5,3.63,[]],["1-25","modi","12",[-10.21,7.78,-11.3,12.36,-21.07,10.97,-19.5,3.63,-10.69,-4.04,-8.67,-0.49,-5.04,2.77],5,-14.98,6.34,4.98,[4,5]],["1-24","Q-STORE","13",[-27.48,-71.56,-21.61,-73.51,-17.92,-63.54,-25.6,-59.64,-30.28,-70.17],0,-24.21,-67.55,4.48,[0,4]],["1-23","Max&CO.","6",[-38.98,-65.91,-30.32,-70.44,-25.51,-59.62,-33.12,-55.7],0,-32.36,-63.65,4.62,[0]],["1-22","Beeline","20",[-44.92,-62.23,-43.11,-57.71,-49.53,-54.13,-50.53,-58.15],3,-46.19,-58.56,2.22,[2,3]],["1-21","iCenter","13",[-50.35,-50.16,-49.55,-54.06,-36.92,-61.35,-36.23,-61.27,-34.19,-57.07,-49.59,-47.99],0,-46.25,-52.97,2.59,[0,5]],["1-20","GLASSMAN","18",[-46.88,-43.39,-49.59,-48.04,-34.1,-57.27,-29.37,-49.17,-44.42,-40.24],0,-35.93,-50.73,4.68,[0,4]],["1-2","WEEKEND Max Mara","6",[-17.97,-63.49,-19.9,-68.72,-19.51,-69.28,-7.06,-73.86,-4.77,-71.74,-1.43,-69.98,-1.44,-69.64],4,-15.5,-67.59,2.97,[3,4]],["1-19","X.O.","6",[-37.63,-32.67,-44.61,-40.23,-29.4,-49.17,-24.75,-41.01],0,-36.46,-39.29,4.92,[0]],["1-18","Академия бриллиантов","11",[-37.66,-32.67,-24.81,-41.03,-20.13,-32.88,-29.8,-26.26],3,-29.37,-32.35,4.78,[3]],["1-17","MIUZ Diamonds","11",[-29.98,-26.13,-20.36,-32.75,-15.6,-24.83,-22.28,-20.72],3,-22.0,-26.18,4.48,[3]],["1-16","ELIXIROOM","17",[-22.13,-20.61,-15.66,-24.71,-13.76,-21.57,-18.25,-18.48],3,-18.14,-20.87,1.91,[3]],["1-14","МТС","20",[-18.36,-18.32,-13.72,-21.53,-11.86,-18.24,-14.78,-16.33],3,-14.5,-18.72,1.85,[3]],["1-12","LIMÉ","6",[-4.48,-17.11,-6.78,-15.72,-9.0,-13.48,-9.67,-13.89,-24.83,-40.92,-12.79,-47.97,-12.06,-47.94,-0.86,-17.92],7,-15.67,-38.4,6.72,[0,1,2,7]],["1-110","Отель","20",[-94.75,-82.56,-71.95,-101.1,-67.39,-94.24,-82.01,-82.78,-82.11,-82.35,-79.72,-77.9,-89.27,-71.38],5,-87.63,-80.96,5.69,[]],["1-109","Fashion House","6",[58.29,-142.66,68.74,-113.46,65.51,-112.7,62.71,-111.38,51.84,-140.64,57.78,-143.17],1,56.19,-138.58,3.35,[1,2]],["1-108","","",[33.45,-53.93,31.17,-61.81,37.59,-64.17,39.89,-56.3],2,35.53,-59.05,3.42,[2]],["1-107","Вайтнауэр Филипп","14",[31.25,-61.71,29.02,-69.61,35.09,-72.05,37.6,-64.24],2,33.23,-66.96,3.33,[2]],["1-106","Книжная лавка","12",[31.7,-70.6,29.14,-79.68,31.99,-81.08,32.52,-80.55,34.8,-71.97],3,31.4,-78.05,1.72,[1,2,3]],["1-105","Triumph","7",[28.81,-69.8,26.34,-78.48,29.42,-79.67,31.86,-70.61],1,28.72,-76.04,1.62,[1]],["1-104","TOUS","11",[-44.78,-62.27,-39.06,-65.59,-36.83,-61.58,-42.66,-57.8],0,-41.67,-61.32,2.38,[0]],["1-103","Pomatti","14",[-57.27,-41.71,-65.06,-37.21,-68.95,-42.95,-66.42,-44.82,-62.92,-43.47,-58.34,-43.32],4,-64.16,-40.97,2.78,[3,4,5]],["1-101","Tezenis","7",[-42.39,-75.38,-62.99,-108.53,-57.37,-113.08,-37.01,-78.13],3,-58.32,-107.7,3.53,[3]],["1-100","ШПРОТ","15",[96.34,-80.72,102.0,-83.22,106.75,-71.4,95.67,-67.0,93.32,-73.7,97.86,-75.53],0,101.49,-73.65,4.03,[]],["1-10","Твое время","11",[-0.32,-17.89,-0.88,-17.84,-2.95,-23.37,0.77,-25.24,1.01,-25.06],4,-1.03,-22.64,1.51,[0,4]]],"carts":[["ДЕВАЙС",7.38,-54.26],["T2",6.4,-28.78],["Bronoskins",-40.54,-71.15],["Baseus",21.81,-84.06],["Белкин склад",-21.5,-15.22],["Синнабон",5.87,-6.83],["Yota",3.21,5.27],["Luxury Sweets",-13.69,-10.87],["PALITRA",-47.24,-35.46],["Casio",-52.29,-42.87],["Amberholl",-47.4,-66.56],["Аксолот",8.09,-44.48],["TISSOT",6.41,-63.92],["Драмблис",-15.65,-80.18],["Сувенир Арт",16.45,-82.05],["Серебро 925",-12.07,-16.11],["Королевская Гора",4.56,-18.98],["OKKO KLD",27.13,-86.45]],"lamps":[[-87,-88],[-87,-79],[-87,-70],[-78,-88],[-78,-79],[-78,-70],[-78,-61],[-69,-97],[-69,-88],[-69,-79],[-69,-70],[-69,-61],[-69,-52],[-69,-43],[-69,-34],[-60,-106],[-60,-97],[-60,-88],[-60,-79],[-60,-70],[-60,-43],[-60,-34],[-60,-25],[-51,-115],[-51,-106],[-51,-97],[-51,-88],[-51,-79],[-51,-70],[-51,-61],[-51,-52],[-51,-43],[-51,-34],[-51,-25],[-51,-16],[-51,-7],[-42,-124],[-42,-115],[-42,-106],[-42,-97],[-42,-88],[-42,-79],[-42,-70],[-42,-61],[-42,-52],[-42,-43],[-42,-34],[-42,-25],[-42,-16],[-42,-7],[-42,2],[-33,-133],[-33,-124],[-33,-115],[-33,-106],[-33,-97],[-33,-88],[-33,-79],[-33,-70],[-33,-61],[-33,-52],[-33,-43],[-33,-34],[-33,-25],[-33,-16],[-33,-7],[-33,2],[-24,-133],[-24,-124],[-24,-115],[-24,-106],[-24,-97],[-24,-88],[-24,-79],[-24,-70],[-24,-61],[-24,-52],[-24,-43],[-24,-34],[-24,-25],[-24,-16],[-24,-7],[-24,2],[-15,-142],[-15,-133],[-15,-124],[-15,-115],[-15,-106],[-15,-97],[-15,-88],[-15,-79],[-15,-70],[-15,-61],[-15,-52],[-15,-43],[-15,-34],[-15,-25],[-15,-16],[-15,-7],[-15,2],[-15,11],[-6,-151],[-6,-142],[-6,-133],[-6,-124],[-6,-115],[-6,-106],[-6,-97],[-6,-88],[-6,-70],[-6,-61],[-6,-52],[-6,-43],[-6,-34],[-6,-25],[-6,-16],[-6,2],[-6,11],[3,-142],[3,-133],[3,-124],[3,-115],[3,-106],[3,-97],[3,-88],[3,-70],[3,-61],[3,-52],[3,-43],[3,-34],[3,-25],[3,-16],[3,2],[12,-124],[12,-115],[12,-106],[12,-97],[12,-88],[12,-79],[12,-70],[12,-61],[12,-52],[12,-43],[12,-34],[12,-25],[12,-16],[12,11],[21,-124],[21,-115],[21,-106],[21,-97],[21,-88],[21,-79],[21,-70],[21,-61],[21,-52],[21,-43],[21,-34],[21,-25],[21,-16],[21,11],[30,-124],[30,-115],[30,-106],[30,-97],[30,-79],[30,-70],[30,-61],[30,-52],[30,-43],[30,-34],[30,-25],[30,-16],[30,-7],[30,2],[30,11],[39,-133],[39,-124],[39,-115],[39,-106],[39,-97],[39,-88],[39,-79],[39,-70],[39,-61],[39,-25],[39,-16],[39,-7],[39,2],[39,11],[48,-133],[48,-124],[48,-115],[48,-106],[48,-88],[48,-79],[48,-70],[48,-61],[48,-52],[48,11],[57,-142],[57,-133],[57,-124],[57,-115],[57,-106],[57,-88],[57,-79],[57,-70],[57,-61],[66,-142],[66,-133],[66,-124],[66,-115],[66,-106],[66,-97],[66,-88],[66,-79],[66,-70],[66,-61],[75,-142],[75,-133],[75,-124],[75,-115],[75,-97],[75,-88],[75,-79],[75,-70],[75,-61],[84,-124],[84,-115],[84,-106],[84,-97],[84,-88],[84,-79],[84,-70],[93,-106],[93,-97],[93,-88],[93,-79],[93,-70],[102,-79],[102,-70]],"holes":[],"floor":[[-97,-103,-87.84,-90.0,-84.0,-90.0,-84.0,-93.13],[-97,-90,-96.44,-83.0,-96.56,-82.25,-93.9,-77.0,-87.84,-90.0,-84.0,-77.0,-84.0,-90.0,-93.9,-77.0,-87.84,-90.0,-96.44,-83.0,-87.84,-90.0,-93.9,-77.0,-84.0,-77.0],[-97,-77,-87.32,-64.0,-84.0,-64.0,-84.0,-77.0,-84.0,-77.0,-93.9,-77.0,-87.32,-64.0],[-97,-64,-84.0,-57.46,-84.0,-64.0,-87.32,-64.0],[-84,-116,-71.88,-103.0,-71.0,-103.0,-71.0,-103.72],[-84,-103,-84.0,-93.13,-84.0,-90.0,-71.0,-90.0,-71.0,-90.0,-71.0,-103.0,-71.88,-103.0,-71.88,-103.0,-84.0,-93.13,-71.0,-90.0],[-84,-90],[-84,-77],[-84,-64,-84.0,-57.46,-80.09,-51.49,-74.82,-54.57,-74.82,-54.57,-72.64,-51.0,-71.0,-51.0,-74.82,-54.57,-71.0,-64.0,-84.0,-64.0,-80.09,-51.49,-84.0,-57.46,-81.11,-51.75,-71.0,-64.0,-74.82,-54.57,-71.0,-51.0,-84.0,-57.46,-74.82,-54.57,-84.0,-64.0],[-84,-51,-71.12,-48.44,-76.67,-45.04,-76.69,-44.28,-76.69,-44.28,-73.16,-38.0,-71.0,-38.0,-71.0,-51.0,-72.64,-51.0,-71.29,-48.78,-71.12,-48.44,-76.69,-44.28,-71.0,-38.0,-71.0,-51.0,-71.29,-48.78,-71.12,-48.44,-71.12,-48.44,-71.0,-38.0,-71.0,-51.0],[-84,-38,-71.0,-34.15,-71.0,-38.0,-73.16,-38.0],[-71,-116,-71.0,-103.72,-71.0,-103.0,-58.0,-103.0,-58.0,-103.0,-58.0,-114.3,-71.0,-103.72],[-71,-103],[-71,-90],[-71,-77],[-71,-64],[-71,-51],[-71,-38,-65.86,-25.0,-58.0,-25.0,-58.0,-38.0,-58.0,-38.0,-71.0,-38.0,-71.0,-34.15,-71.0,-34.15,-65.86,-25.0,-58.0,-38.0],[-71,-25,-58.56,-12.0,-58.0,-12.0,-58.0,-25.0,-58.0,-25.0,-65.86,-25.0,-58.56,-12.0],[-71,-12,-58.0,-11.01,-58.0,-12.0,-58.56,-12.0],[-58,-129,-55.92,-116.0,-45.0,-116.0,-45.0,-124.89],[-58,-116,-55.92,-116.0,-58.0,-103.0,-45.0,-103.0,-45.0,-103.0,-45.0,-116.0,-55.92,-116.0,-58.0,-103.0,-55.92,-116.0,-58.0,-114.3],[-58,-103],[-58,-90],[-58,-77],[-58,-64],[-58,-51],[-58,-38],[-58,-25],[-58,-12,-51.26,1.0,-45.0,1.0,-45.0,-12.0,-45.0,-12.0,-58.0,-12.0,-58.0,-11.01,-58.0,-11.01,-51.26,1.0,-45.0,-12.0],[-58,1,-47.19,8.24,-45.0,8.55,-45.0,1.0,-45.0,1.0,-51.26,1.0,-47.19,8.24],[-45,-142,-39.96,-129.0,-32.0,-129.0,-32.0,-135.48],[-45,-129,-45.0,-124.89,-45.0,-116.0,-32.0,-116.0,-32.0,-116.0,-32.0,-129.0,-39.96,-129.0,-39.96,-129.0,-45.0,-124.89,-32.0,-116.0],[-45,-116],[-45,-103],[-45,-90],[-45,-77],[-45,-64],[-45,-51],[-45,-38],[-45,-25],[-45,-12],[-45,1,-45.0,8.55,-32.0,1.0,-45.0,1.0,-32.0,1.0,-45.0,8.55,-32.0,10.39],[-32,-155,-23.99,-142.0,-19.0,-142.0,-19.0,-146.07],[-32,-142,-32.0,-135.48,-32.0,-129.0,-19.0,-129.0,-19.0,-129.0,-19.0,-142.0,-23.99,-142.0,-23.99,-142.0,-32.0,-135.48,-19.0,-129.0],[-32,-129],[-32,-116],[-32,-103],[-32,-90],[-32,-77],[-32,-64],[-32,-51],[-32,-38],[-32,-25],[-32,-12],[-32,1,-32.0,10.39,-19.0,1.0,-32.0,1.0,-19.0,1.0,-32.0,10.39,-19.0,12.24],[-19,-155,-6.0,-142.0,-19.0,-146.07,-19.0,-142.0,-10.94,-152.63,-6.0,-142.0,-6.0,-153.21,-19.0,-146.07,-6.0,-142.0,-10.94,-152.63],[-19,-142],[-19,-129],[-19,-116],[-19,-103],[-19,-90],[-19,-77],[-19,-64],[-19,-51],[-19,-38],[-19,-25],[-19,-12],[-19,1,-6.58,14.0,-6.0,14.0,-6.0,1.0,-6.0,1.0,-19.0,1.0,-19.0,12.24,-19.0,12.24,-6.58,14.0,-6.0,1.0],[-19,14,-6.0,14.08,-6.0,14.0,-6.58,14.0],[-6,-155,1.06,-154.04,-6.0,-153.21,-6.0,-142.0,-6.0,-142.0,5.79,-142.0,1.06,-154.04],[-6,-142,7.0,-138.92,-6.0,-142.0,-6.0,-129.0,-6.0,-129.0,7.0,-129.0,7.0,-138.92,-6.0,-142.0,7.0,-138.92,5.79,-142.0],[-6,-129],[-6,-116],[-6,-103],[-6,-90],[-6,-77],[-6,-64],[-6,-51],[-6,-38],[-6,-25],[-6,-12],[-6,1,-0.06,8.44,7.0,7.84,7.0,1.0,-0.06,8.44,-6.0,1.0,-6.0,14.0,-6.0,14.0,-0.29,14.0,-0.06,8.44,-6.0,1.0,-0.06,8.44,7.0,1.0],[-6,14,-0.94,14.8,-6.0,14.0,-6.0,14.08,-0.29,14.0,-0.94,14.8,-0.31,14.36,-6.0,14.0,-0.94,14.8,-0.29,14.0],[7,-142,7.0,-138.92,7.0,-129.0,10.9,-129.0],[7,-129,12.52,-124.87,10.9,-129.0,7.0,-129.0,12.52,-124.87,7.0,-116.0,20.0,-116.0,20.0,-116.0,20.0,-128.08,12.52,-124.87,7.0,-116.0,12.52,-124.87,7.0,-129.0],[7,-116],[7,-103],[7,-90],[7,-77],[7,-64],[7,-51],[7,-38],[7,-25,7.76,-13.1,20.0,-13.1,20.0,-25.0,7.76,-13.1,7.0,-12.0,7.76,-12.0,7.76,-13.1,20.0,-25.0,7.0,-25.0,7.0,-12.0,7.76,-13.1,7.0,-25.0],[7,-12,7.0,1.0,7.76,-12.0,7.0,-12.0,7.76,-12.0,7.0,1.0,7.76,1.0],[7,1,7.76,7.65,7.66,14.0,20.0,14.0,20.0,14.0,20.0,7.65,7.76,7.65,7.76,7.65,7.76,1.0,7.0,1.0,7.76,7.65,7.0,7.84,7.24,7.82,7.66,14.0,7.76,7.65,7.24,7.82,7.0,7.84,7.76,7.65,7.0,1.0],[7,14,20.0,14.0,8.47,20.12,20.0,19.16,8.47,20.12,20.0,14.0,7.66,14.0,8.47,20.12,7.66,14.0,8.04,19.49],[20,-142,22.15,-129.0,33.0,-129.0,33.0,-133.65],[20,-129,22.15,-129.0,20.0,-116.0,33.0,-116.0,33.0,-116.0,33.0,-129.0,22.15,-129.0,20.0,-116.0,22.15,-129.0,20.0,-128.08],[20,-116],[20,-103],[20,-90],[20,-77],[20,-64],[20,-51],[20,-38],[20,-25,21.4,-13.1,21.4,-12.0,33.0,-12.0,21.4,-13.1,33.0,-25.0,20.0,-25.0,20.0,-25.0,20.0,-13.1,21.4,-13.1,33.0,-25.0,21.4,-13.1,33.0,-12.0],[20,-12,21.4,1.0,33.0,1.0,33.0,-12.0,33.0,-12.0,21.4,-12.0,21.4,1.0],[20,1,21.4,7.65,20.0,7.65,20.0,14.0,21.4,7.65,33.0,14.0,33.0,1.0,33.0,1.0,21.4,1.0,21.4,7.65,33.0,14.0,21.4,7.65,20.0,14.0],[20,14,33.0,18.07,33.0,14.0,20.0,14.0,20.0,14.0,20.0,19.16,33.0,18.07],[33,-142,33.0,-133.65,33.0,-129.0,46.0,-129.0,46.0,-129.0,46.0,-139.23,33.0,-133.65],[33,-129],[33,-116],[33,-103],[33,-90],[33,-77],[33,-64,44.21,-57.23,46.0,-51.45,46.0,-64.0,33.0,-51.0,35.32,-51.0,34.66,-53.93,33.0,-64.0,44.21,-57.23,46.0,-64.0,33.0,-64.0,33.0,-51.0,34.66,-53.93,44.21,-57.23,33.0,-64.0,34.66,-53.93],[33,-51,35.32,-51.0,33.0,-51.0,33.0,-38.0,33.0,-38.0,38.25,-38.0,35.32,-51.0],[33,-38,38.25,-38.0,33.0,-38.0,33.0,-25.0,33.0,-25.0,41.19,-25.0,38.25,-38.0],[33,-25,41.19,-25.0,33.0,-25.0,33.0,-12.0,33.0,-12.0,44.12,-12.0,41.19,-25.0],[33,-12,46.0,-3.65,33.0,-12.0,33.0,1.0,33.0,1.0,46.0,1.0,46.0,-3.65,33.0,-12.0,46.0,-3.65,44.12,-12.0],[33,1],[33,14,46.0,16.99,46.0,14.0,33.0,14.0,33.0,14.0,33.0,18.07,46.0,16.99],[46,-155,52.45,-142.0,59.0,-142.0,59.0,-144.81],[46,-142,52.45,-142.0,46.0,-129.0,59.0,-129.0,59.0,-129.0,59.0,-142.0,52.45,-142.0,46.0,-129.0,52.45,-142.0,46.0,-139.23],[46,-129],[46,-116],[46,-103],[46,-90],[46,-77],[46,-64,59.0,-64.0,56.53,-51.0,59.0,-51.95,56.53,-51.0,59.0,-64.0,46.0,-64.0,56.53,-51.0,46.0,-51.45,46.14,-51.0,46.0,-51.45,56.53,-51.0,46.0,-64.0],[46,-51,46.14,-51.0,47.85,-47.67,56.53,-51.0,47.85,-47.67,46.14,-51.0,46.98,-48.29],[46,-12,46.0,-3.65,46.0,1.0,47.05,1.0],[46,1,47.05,1.0,46.0,1.0,46.0,14.0,46.0,14.0,49.98,14.0,47.05,1.0],[46,14,46.0,16.99,49.98,14.0,46.0,14.0,49.98,14.0,46.0,16.99,50.57,16.61],[59,-155,59.0,-144.81,59.0,-142.0,72.0,-142.0,72.0,-142.0,72.0,-150.38,59.0,-144.81],[59,-142],[59,-129],[59,-116],[59,-103],[59,-90],[59,-77],[59,-64,72.0,-56.93,72.0,-64.0,59.0,-64.0,59.0,-64.0,59.0,-51.95,72.0,-56.93],[72,-155,80.71,-142.0,72.0,-150.38,72.0,-142.0,72.0,-150.38,80.71,-142.0,76.7,-152.4],[72,-142,80.71,-142.0,72.0,-142.0,72.0,-129.0,72.0,-129.0,85.0,-129.0,85.0,-130.88,85.0,-130.88,80.71,-142.0,72.0,-129.0],[72,-129],[72,-116],[72,-103],[72,-90],[72,-77],[72,-64,85.0,-61.92,85.0,-64.0,72.0,-64.0,72.0,-64.0,72.0,-56.93,85.0,-61.92],[85,-142,85.0,-130.88,85.0,-129.0,85.73,-129.0],[85,-129,85.73,-129.0,85.0,-129.0,85.0,-116.0,85.0,-116.0,90.74,-116.0,85.73,-129.0],[85,-116,90.74,-116.0,85.0,-116.0,85.0,-103.0,85.0,-103.0,95.75,-103.0,90.74,-116.0],[85,-103,98.0,-97.18,85.0,-103.0,85.0,-90.0,85.0,-90.0,98.0,-90.0,98.0,-97.18,85.0,-103.0,98.0,-97.18,95.75,-103.0],[85,-90],[85,-77,90.42,-64.0,98.0,-77.0,85.0,-77.0,85.0,-77.0,85.0,-64.0,90.42,-64.0,98.0,-77.0,90.42,-64.0,98.0,-66.91],[85,-64,90.42,-64.0,85.0,-64.0,85.0,-61.92],[98,-103,98.0,-97.18,98.0,-90.0,100.77,-90.0],[98,-90,100.77,-90.0,98.0,-90.0,98.0,-77.0,98.0,-77.0,105.78,-77.0,100.77,-90.0],[98,-77,98.0,-66.91,105.78,-77.0,98.0,-77.0,105.78,-77.0,98.0,-66.91,108.17,-70.81]],"roof":[[-97,-103,-87.84,-90.0,-84.0,-90.0,-84.0,-93.13],[-97,-90,-96.44,-83.0,-96.56,-82.25,-93.9,-77.0,-87.84,-90.0,-84.0,-77.0,-84.0,-90.0,-93.9,-77.0,-87.84,-90.0,-96.44,-83.0,-87.84,-90.0,-93.9,-77.0,-84.0,-77.0],[-97,-77,-87.32,-64.0,-84.0,-64.0,-84.0,-77.0,-84.0,-77.0,-93.9,-77.0,-87.32,-64.0],[-97,-64,-84.0,-57.46,-84.0,-64.0,-87.32,-64.0],[-84,-116,-71.88,-103.0,-71.0,-103.0,-71.0,-103.72],[-84,-103,-84.0,-93.13,-84.0,-90.0,-71.0,-90.0,-71.0,-90.0,-71.0,-103.0,-71.88,-103.0,-71.88,-103.0,-84.0,-93.13,-71.0,-90.0],[-84,-90],[-84,-77],[-84,-64,-84.0,-57.46,-80.09,-51.49,-74.82,-54.57,-74.82,-54.57,-72.64,-51.0,-71.0,-51.0,-74.82,-54.57,-71.0,-64.0,-84.0,-64.0,-80.09,-51.49,-84.0,-57.46,-81.11,-51.75,-71.0,-64.0,-74.82,-54.57,-71.0,-51.0,-84.0,-57.46,-74.82,-54.57,-84.0,-64.0],[-84,-51,-71.12,-48.44,-76.67,-45.04,-76.69,-44.28,-76.69,-44.28,-73.16,-38.0,-71.0,-38.0,-71.0,-51.0,-72.64,-51.0,-71.29,-48.78,-71.12,-48.44,-76.69,-44.28,-71.0,-38.0,-71.0,-51.0,-71.29,-48.78,-71.12,-48.44,-71.12,-48.44,-71.0,-38.0,-71.0,-51.0],[-84,-38,-71.0,-34.15,-71.0,-38.0,-73.16,-38.0],[-71,-116,-71.0,-103.72,-71.0,-103.0,-58.0,-103.0,-58.0,-103.0,-58.0,-114.3,-71.0,-103.72],[-71,-103],[-71,-90],[-71,-77],[-71,-64,-64.55,-60.26,-58.0,-60.26,-58.0,-64.0,-67.21,-57.47,-71.0,-51.0,-67.21,-51.0,-64.55,-60.26,-58.0,-64.0,-71.0,-64.0,-71.0,-51.0,-67.21,-57.47,-71.0,-64.0,-64.81,-60.11,-64.55,-60.26,-71.0,-64.0,-71.0,-64.0,-67.21,-57.47,-66.86,-58.05,-65.39,-59.67,-64.81,-60.11,-71.0,-64.0,-71.0,-64.0,-66.86,-58.05,-66.43,-58.64,-65.94,-59.18,-65.39,-59.67,-71.0,-64.0,-71.0,-64.0,-66.43,-58.64,-65.94,-59.18],[-71,-51,-67.21,-50.34,-67.21,-51.0,-71.0,-51.0,-64.57,-47.56,-71.0,-38.0,-58.0,-38.0,-58.0,-38.0,-58.0,-47.56,-64.57,-47.56,-66.86,-49.76,-67.21,-50.34,-71.0,-51.0,-64.81,-47.7,-71.0,-38.0,-64.57,-47.56,-66.43,-49.17,-66.86,-49.76,-71.0,-51.0,-65.39,-48.14,-71.0,-38.0,-64.81,-47.7,-65.94,-48.63,-66.43,-49.17,-71.0,-51.0,-65.94,-48.63,-71.0,-38.0,-65.39,-48.14,-71.0,-38.0,-65.94,-48.63,-71.0,-51.0],[-71,-38,-65.86,-25.0,-58.0,-25.0,-58.0,-38.0,-58.0,-38.0,-71.0,-38.0,-71.0,-34.15,-71.0,-34.15,-65.86,-25.0,-58.0,-38.0],[-71,-25,-58.56,-12.0,-58.0,-12.0,-58.0,-25.0,-58.0,-25.0,-65.86,-25.0,-58.56,-12.0],[-71,-12,-58.0,-11.01,-58.0,-12.0,-58.56,-12.0],[-58,-129,-55.92,-116.0,-45.0,-116.0,-45.0,-124.89],[-58,-116,-55.92,-116.0,-58.0,-103.0,-45.0,-103.0,-45.0,-103.0,-45.0,-116.0,-55.92,-116.0,-58.0,-103.0,-55.92,-116.0,-58.0,-114.3],[-58,-103],[-58,-90],[-58,-77],[-58,-64,-54.11,-57.47,-54.11,-51.0,-45.0,-51.0,-55.93,-59.67,-45.0,-64.0,-58.0,-64.0,-58.0,-64.0,-58.0,-60.26,-56.77,-60.26,-45.0,-64.0,-54.11,-57.47,-45.0,-51.0,-58.0,-64.0,-56.77,-60.26,-56.52,-60.11,-54.11,-57.47,-45.0,-64.0,-54.46,-58.05,-58.0,-64.0,-56.52,-60.11,-55.93,-59.67,-54.46,-58.05,-45.0,-64.0,-54.89,-58.64,-55.39,-59.18,-45.0,-64.0,-55.93,-59.67,-54.89,-58.64,-45.0,-64.0,-55.39,-59.18],[-58,-51,-56.76,-47.56,-58.0,-47.56,-58.0,-38.0,-54.46,-49.76,-45.0,-51.0,-54.11,-50.34,-45.0,-51.0,-54.11,-51.0,-54.11,-50.34,-56.52,-47.7,-56.76,-47.56,-58.0,-38.0,-54.89,-49.17,-45.0,-51.0,-54.46,-49.76,-55.93,-48.14,-56.52,-47.7,-58.0,-38.0,-45.0,-51.0,-54.89,-49.17,-45.0,-38.0,-45.0,-38.0,-55.93,-48.14,-58.0,-38.0,-55.39,-48.63,-45.0,-38.0,-54.89,-49.17,-55.93,-48.14,-45.0,-38.0,-55.39,-48.63],[-58,-38],[-58,-25],[-58,-12,-51.26,1.0,-45.0,1.0,-45.0,-12.0,-45.0,-12.0,-58.0,-12.0,-58.0,-11.01,-58.0,-11.01,-51.26,1.0,-45.0,-12.0],[-58,1,-47.19,8.24,-45.0,8.55,-45.0,1.0,-45.0,1.0,-51.26,1.0,-47.19,8.24],[-45,-142,-39.96,-129.0,-32.0,-129.0,-32.0,-135.48],[-45,-129,-45.0,-124.89,-45.0,-116.0,-32.0,-116.0,-32.0,-116.0,-32.0,-129.0,-39.96,-129.0,-39.96,-129.0,-45.0,-124.89,-32.0,-116.0],[-45,-116],[-45,-103],[-45,-90],[-45,-77],[-45,-64],[-45,-51],[-45,-38],[-45,-25],[-45,-12],[-45,1,-45.0,8.55,-32.0,1.0,-45.0,1.0,-32.0,1.0,-45.0,8.55,-32.0,10.39],[-32,-155,-23.99,-142.0,-19.0,-142.0,-19.0,-146.07],[-32,-142,-32.0,-135.48,-32.0,-129.0,-19.0,-129.0,-19.0,-129.0,-19.0,-142.0,-23.99,-142.0,-23.99,-142.0,-32.0,-135.48,-19.0,-129.0],[-32,-129],[-32,-116],[-32,-103],[-32,-90],[-32,-77],[-32,-64],[-32,-51],[-32,-38],[-32,-25],[-32,-12],[-32,1,-32.0,10.39,-19.0,1.0,-32.0,1.0,-19.0,1.0,-32.0,10.39,-19.0,12.24],[-19,-155,-6.0,-142.0,-19.0,-146.07,-19.0,-142.0,-10.94,-152.63,-6.0,-142.0,-6.0,-153.21,-19.0,-146.07,-6.0,-142.0,-10.94,-152.63],[-19,-142],[-19,-129],[-19,-116],[-19,-103],[-19,-90],[-19,-77],[-19,-64],[-19,-51],[-19,-38],[-19,-25],[-19,-12,-6.04,-9.14,-6.0,-9.23,-6.0,-12.0,-6.51,-6.0,-19.0,-12.0,-19.0,1.0,-6.04,-4.14,-6.0,1.0,-6.0,-4.05,-6.26,-8.54,-6.04,-9.14,-6.0,-12.0,-6.0,1.0,-6.04,-4.14,-19.0,1.0,-19.0,-12.0,-6.26,-8.54,-6.0,-12.0,-19.0,1.0,-6.04,-4.14,-6.26,-4.74,-6.26,-8.54,-19.0,-12.0,-6.41,-7.92,-19.0,1.0,-6.26,-4.74,-6.41,-5.36,-6.41,-7.92,-19.0,-12.0,-6.51,-7.28,-19.0,1.0,-6.41,-5.36,-6.51,-6.0,-19.0,-12.0,-6.54,-6.64,-6.51,-7.28,-19.0,-12.0,-6.51,-6.0,-6.54,-6.64],[-19,1,-6.58,14.0,-6.0,14.0,-6.0,1.0,-6.0,1.0,-19.0,1.0,-19.0,12.24,-19.0,12.24,-6.58,14.0,-6.0,1.0],[-19,14,-6.0,14.08,-6.0,14.0,-6.58,14.0],[-6,-155,1.06,-154.04,-6.0,-153.21,-6.0,-142.0,-6.0,-142.0,5.79,-142.0,1.06,-154.04],[-6,-142,7.0,-138.92,-6.0,-142.0,-6.0,-129.0,-6.0,-129.0,7.0,-129.0,7.0,-138.92,-6.0,-142.0,7.0,-138.92,5.79,-142.0],[-6,-129],[-6,-116],[-6,-103],[-6,-90,-3.96,-84.42,7.0,-84.42,7.0,-90.0,-6.0,-77.0,-4.23,-77.0,-4.63,-77.81,-3.96,-84.42,7.0,-90.0,-6.0,-90.0,-6.0,-77.0,-4.63,-77.81,-4.92,-78.68,-4.22,-84.02,-3.96,-84.42,-6.0,-90.0,-6.0,-77.0,-4.92,-78.68,-5.1,-79.58,-4.63,-83.2,-4.22,-84.02,-6.0,-90.0,-5.16,-80.5,-6.0,-77.0,-5.1,-79.58,-4.92,-82.33,-4.63,-83.2,-6.0,-90.0,-5.1,-81.42,-6.0,-77.0,-5.16,-80.5,-5.1,-81.42,-4.92,-82.33,-6.0,-90.0,-6.0,-77.0,-5.1,-81.42,-6.0,-90.0],[-6,-77,-4.22,-76.98,-4.23,-77.0,-6.0,-77.0,0.96,-73.52,-6.0,-64.0,7.0,-64.0,7.0,-64.0,7.0,-75.69,6.85,-75.52,-3.71,-76.22,-4.22,-76.98,-6.0,-77.0,7.0,-64.0,6.85,-75.52,6.16,-74.92,-3.1,-75.52,-3.71,-76.22,-6.0,-77.0,7.0,-64.0,6.16,-74.92,5.4,-74.41,-6.0,-64.0,-3.1,-75.52,-6.0,-77.0,7.0,-64.0,5.4,-74.41,4.57,-74.0,-3.1,-75.52,-6.0,-64.0,-2.41,-74.92,7.0,-64.0,4.57,-74.0,3.7,-73.7,-2.41,-74.92,-6.0,-64.0,-1.64,-74.41,7.0,-64.0,3.7,-73.7,2.8,-73.52,-6.0,-64.0,-0.82,-74.0,-1.64,-74.41,7.0,-64.0,2.8,-73.52,1.88,-73.46,-6.0,-64.0,0.05,-73.7,-0.82,-74.0,7.0,-64.0,1.88,-73.46,0.96,-73.52,-6.0,-64.0,0.96,-73.52,0.05,-73.7],[-6,-64],[-6,-51],[-6,-38],[-6,-25,3.63,-12.08,3.74,-12.0,7.0,-12.0,0.0,-13.18,7.0,-25.0,-6.0,-25.0,-3.63,-12.08,-6.0,-12.0,-3.74,-12.0,3.08,-12.41,3.63,-12.08,7.0,-12.0,-3.08,-12.41,-6.0,-12.0,-3.63,-12.08,7.0,-25.0,3.08,-12.41,7.0,-12.0,-2.5,-12.68,-6.0,-12.0,-3.08,-12.41,3.08,-12.41,7.0,-25.0,2.5,-12.68,-6.0,-12.0,-2.5,-12.68,-6.0,-25.0,2.5,-12.68,7.0,-25.0,1.9,-12.9,-6.0,-25.0,-2.5,-12.68,-1.9,-12.9,1.9,-12.9,7.0,-25.0,1.28,-13.05,-6.0,-25.0,-1.9,-12.9,-1.28,-13.05,7.0,-25.0,0.64,-13.15,1.28,-13.05,-6.0,-25.0,-1.28,-13.05,-0.64,-13.15,7.0,-25.0,0.0,-13.18,0.64,-13.15,-6.0,-25.0,-0.64,-13.15,0.0,-13.18],[-6,-12,-5.77,-3.56,-6.0,-4.05,-6.0,1.0,7.0,-12.0,3.74,-12.0,4.15,-11.7,-5.44,-3.01,-5.77,-3.56,-6.0,1.0,7.0,-12.0,4.15,-11.7,4.62,-11.26,-5.23,-2.72,-5.44,-3.01,-6.0,1.0,7.0,-12.0,4.62,-11.26,5.06,-10.79,5.23,-2.72,-5.23,-2.72,-6.0,1.0,7.0,-12.0,5.06,-10.79,5.44,-10.27,5.23,-2.72,-6.0,1.0,7.0,1.0,7.0,-12.0,5.44,-10.27,5.77,-9.72,5.44,-3.01,5.23,-2.72,7.0,1.0,7.0,-12.0,5.77,-9.72,6.04,-9.14,5.77,-3.56,5.44,-3.01,7.0,1.0,7.0,-12.0,6.04,-9.14,6.26,-8.54,6.04,-4.14,5.77,-3.56,7.0,1.0,7.0,-12.0,6.26,-8.54,6.41,-7.92,6.26,-4.74,6.04,-4.14,7.0,1.0,7.0,-12.0,6.41,-7.92,6.51,-7.28,6.41,-5.36,6.26,-4.74,7.0,1.0,6.54,-6.64,7.0,-12.0,6.51,-7.28,6.51,-6.0,6.41,-5.36,7.0,1.0,7.0,-12.0,6.54,-6.64,7.0,1.0,6.54,-6.64,6.51,-6.0,7.0,1.0,-4.15,-11.7,-3.74,-12.0,-6.0,-12.0,-6.0,-12.0,-6.0,-9.23,-5.77,-9.72,-4.62,-11.26,-4.15,-11.7,-6.0,-12.0,-6.0,-12.0,-5.77,-9.72,-5.44,-10.27,-5.06,-10.79,-4.62,-11.26,-6.0,-12.0,-6.0,-12.0,-5.44,-10.27,-5.06,-10.79],[-6,1,-0.06,8.44,7.0,7.84,7.0,1.0,-0.06,8.44,-6.0,1.0,-6.0,14.0,-6.0,14.0,-0.29,14.0,-0.06,8.44,-6.0,1.0,-0.06,8.44,7.0,1.0],[-6,14,-0.94,14.8,-6.0,14.0,-6.0,14.08,-0.29,14.0,-0.94,14.8,-0.31,14.36,-6.0,14.0,-0.94,14.8,-0.29,14.0],[7,-142,7.0,-138.92,7.0,-129.0,10.9,-129.0],[7,-129,12.52,-124.87,10.9,-129.0,7.0,-129.0,12.52,-124.87,7.0,-116.0,20.0,-116.0,20.0,-116.0,20.0,-128.08,12.52,-124.87,7.0,-116.0,12.52,-124.87,7.0,-129.0],[7,-116],[7,-103],[7,-90,8.38,-77.81,7.98,-77.0,20.0,-77.0,7.97,-84.02,7.0,-90.0,7.71,-84.42,7.0,-90.0,7.0,-84.42,7.71,-84.42,8.68,-78.68,8.38,-77.81,20.0,-77.0,7.0,-90.0,7.97,-84.02,20.0,-90.0,8.86,-79.58,8.68,-78.68,20.0,-77.0,8.38,-83.2,20.0,-90.0,7.97,-84.02,8.92,-80.5,8.86,-79.58,20.0,-77.0,8.68,-82.33,20.0,-90.0,8.38,-83.2,8.86,-81.42,8.92,-80.5,20.0,-77.0,20.0,-90.0,8.68,-82.33,20.0,-77.0,8.68,-82.33,8.86,-81.42,20.0,-77.0],[7,-77,20.0,-64.0,7.0,-75.69,7.0,-64.0,7.46,-76.22,20.0,-77.0,7.97,-76.98,20.0,-77.0,7.98,-77.0,7.97,-76.98,7.0,-75.69,20.0,-64.0,7.46,-76.22,20.0,-77.0,7.46,-76.22,20.0,-64.0],[7,-64],[7,-51],[7,-38],[7,-25,7.76,-13.1,20.0,-13.1,20.0,-25.0,7.76,-13.1,7.0,-12.0,7.76,-12.0,7.76,-13.1,20.0,-25.0,7.0,-25.0,7.0,-12.0,7.76,-13.1,7.0,-25.0],[7,-12,7.0,1.0,7.76,-12.0,7.0,-12.0,7.76,-12.0,7.0,1.0,7.76,1.0],[7,1,7.76,7.65,7.66,14.0,20.0,14.0,20.0,14.0,20.0,7.65,7.76,7.65,7.76,7.65,7.76,1.0,7.0,1.0,7.76,7.65,7.0,7.84,7.24,7.82,7.66,14.0,7.76,7.65,7.24,7.82,7.0,7.84,7.76,7.65,7.0,1.0],[7,14,20.0,14.0,8.47,20.12,20.0,19.16,8.47,20.12,20.0,14.0,7.66,14.0,8.47,20.12,7.66,14.0,8.04,19.49],[20,-142,22.15,-129.0,33.0,-129.0,33.0,-133.65],[20,-129,22.15,-129.0,20.0,-116.0,33.0,-116.0,33.0,-116.0,33.0,-129.0,22.15,-129.0,20.0,-116.0,22.15,-129.0,20.0,-128.08],[20,-116],[20,-103,31.28,-90.05,31.3,-90.0,33.0,-90.0,31.16,-90.0,33.0,-103.0,20.0,-103.0,20.0,-103.0,20.0,-90.0,31.16,-90.0,33.0,-103.0,31.28,-90.05,33.0,-90.0,33.0,-103.0,31.16,-90.0,31.28,-90.05],[20,-90,23.62,-87.14,31.16,-90.0,20.0,-90.0,33.0,-90.0,31.3,-90.0,32.48,-86.89,20.0,-77.0,23.62,-87.14,20.0,-90.0,33.0,-77.0,33.0,-90.0,32.48,-86.89,23.62,-87.14,20.0,-77.0,24.82,-83.98,24.82,-83.98,33.0,-77.0,32.48,-86.89,33.0,-77.0,24.82,-83.98,20.0,-77.0],[20,-77],[20,-64],[20,-51],[20,-38],[20,-25,21.4,-13.1,21.4,-12.0,33.0,-12.0,21.4,-13.1,33.0,-25.0,20.0,-25.0,20.0,-25.0,20.0,-13.1,21.4,-13.1,33.0,-25.0,21.4,-13.1,33.0,-12.0],[20,-12,21.4,1.0,33.0,1.0,33.0,-12.0,33.0,-12.0,21.4,-12.0,21.4,1.0],[20,1,21.4,7.65,20.0,7.65,20.0,14.0,21.4,7.65,33.0,14.0,33.0,1.0,33.0,1.0,21.4,1.0,21.4,7.65,33.0,14.0,21.4,7.65,20.0,14.0],[20,14,33.0,18.07,33.0,14.0,20.0,14.0,20.0,14.0,20.0,19.16,33.0,18.07],[33,-142,33.0,-133.65,33.0,-129.0,46.0,-129.0,46.0,-129.0,46.0,-139.23,33.0,-133.65],[33,-129],[33,-116],[33,-103,33.0,-90.0,34.22,-90.0,33.84,-91.02,44.94,-91.61,40.69,-90.0,46.0,-90.0,33.0,-103.0,33.0,-90.0,33.84,-91.02,46.0,-103.0,44.94,-91.61,46.0,-90.0,43.74,-94.77,33.0,-103.0,33.84,-91.02,44.94,-91.61,46.0,-103.0,43.74,-94.77,33.0,-103.0,43.74,-94.77,46.0,-103.0],[33,-90,35.04,-87.86,34.22,-90.0,33.0,-90.0,40.69,-90.0,46.0,-77.0,46.0,-90.0,46.0,-77.0,40.69,-90.0,35.04,-87.86,35.04,-87.86,33.0,-90.0,33.0,-77.0,46.0,-77.0,35.04,-87.86,33.0,-77.0],[33,-77],[33,-64,44.21,-57.23,46.0,-51.45,46.0,-64.0,33.0,-51.0,35.32,-51.0,34.66,-53.93,33.0,-64.0,44.21,-57.23,46.0,-64.0,33.0,-64.0,33.0,-51.0,34.66,-53.93,44.21,-57.23,33.0,-64.0,34.66,-53.93],[33,-51,35.32,-51.0,33.0,-51.0,33.0,-38.0,33.0,-38.0,38.25,-38.0,35.32,-51.0],[33,-38,38.25,-38.0,33.0,-38.0,33.0,-25.0,33.0,-25.0,41.19,-25.0,38.25,-38.0],[33,-25,41.19,-25.0,33.0,-25.0,33.0,-12.0,33.0,-12.0,44.12,-12.0,41.19,-25.0],[33,-12,46.0,-3.65,33.0,-12.0,33.0,1.0,33.0,1.0,46.0,1.0,46.0,-3.65,33.0,-12.0,46.0,-3.65,44.12,-12.0],[33,1],[33,14,46.0,16.99,46.0,14.0,33.0,14.0,33.0,14.0,33.0,18.07,46.0,16.99],[46,-155,52.45,-142.0,59.0,-142.0,59.0,-144.81],[46,-142,52.45,-142.0,46.0,-129.0,59.0,-129.0,59.0,-129.0,59.0,-142.0,52.45,-142.0,46.0,-129.0,52.45,-142.0,46.0,-139.23],[46,-129],[46,-116],[46,-103,46.0,-103.0,46.0,-90.0,46.29,-95.74,47.49,-92.58,46.29,-95.74,46.0,-90.0,55.56,-99.26,46.0,-103.0,46.29,-95.74,59.0,-90.0,47.49,-92.58,46.0,-90.0,46.0,-103.0,55.56,-99.26,59.0,-103.0,47.49,-92.58,59.0,-90.0,56.76,-96.1,59.0,-103.0,55.56,-99.26,56.76,-96.1,56.76,-96.1,59.0,-90.0,59.0,-103.0],[46,-90],[46,-77],[46,-64,59.0,-64.0,56.53,-51.0,59.0,-51.95,56.53,-51.0,59.0,-64.0,46.0,-64.0,56.53,-51.0,46.0,-51.45,46.14,-51.0,46.0,-51.45,56.53,-51.0,46.0,-64.0],[46,-51,46.14,-51.0,47.85,-47.67,56.53,-51.0,47.85,-47.67,46.14,-51.0,46.98,-48.29],[46,-12,46.0,-3.65,46.0,1.0,47.05,1.0],[46,1,47.05,1.0,46.0,1.0,46.0,14.0,46.0,14.0,49.98,14.0,47.05,1.0],[46,14,46.0,16.99,49.98,14.0,46.0,14.0,49.98,14.0,46.0,16.99,50.57,16.61],[59,-155,59.0,-144.81,59.0,-142.0,72.0,-142.0,72.0,-142.0,72.0,-150.38,59.0,-144.81],[59,-142],[59,-129],[59,-116,68.69,-106.23,72.0,-116.0,59.0,-116.0,68.34,-105.54,59.0,-103.0,68.34,-103.0,72.0,-116.0,69.19,-106.39,72.0,-106.39,68.38,-105.8,59.0,-103.0,68.34,-105.54,72.0,-116.0,68.93,-106.35,69.19,-106.39,68.5,-106.04,59.0,-103.0,68.38,-105.8,72.0,-116.0,68.69,-106.23,68.93,-106.35,59.0,-103.0,68.5,-106.04,59.0,-116.0,68.5,-106.04,68.69,-106.23,59.0,-116.0],[59,-103,68.34,-98.07,68.34,-103.0,59.0,-103.0,68.69,-97.38,59.0,-90.0,72.0,-90.0,72.0,-90.0,72.0,-97.22,69.19,-97.22,68.38,-97.81,68.34,-98.07,59.0,-103.0,72.0,-90.0,69.19,-97.22,68.93,-97.26,59.0,-90.0,68.38,-97.81,59.0,-103.0,72.0,-90.0,68.93,-97.26,68.69,-97.38,68.38,-97.81,59.0,-90.0,68.5,-97.57,68.5,-97.57,59.0,-90.0,68.69,-97.38],[59,-90],[59,-77],[59,-64,72.0,-56.93,72.0,-64.0,59.0,-64.0,59.0,-64.0,59.0,-51.95,72.0,-56.93],[72,-155,80.71,-142.0,72.0,-150.38,72.0,-142.0,72.0,-150.38,80.71,-142.0,76.7,-152.4],[72,-142,80.71,-142.0,72.0,-142.0,72.0,-129.0,72.0,-129.0,85.0,-129.0,85.0,-130.88,85.0,-130.88,80.71,-142.0,72.0,-129.0],[72,-129],[72,-116,74.18,-105.54,74.18,-103.0,85.0,-103.0,73.83,-106.23,72.0,-116.0,73.59,-106.35,72.0,-116.0,72.0,-106.39,73.33,-106.39,74.14,-105.8,74.18,-105.54,85.0,-103.0,72.0,-116.0,73.33,-106.39,73.59,-106.35,74.02,-106.04,74.14,-105.8,85.0,-103.0,72.0,-116.0,73.83,-106.23,85.0,-116.0,85.0,-116.0,74.02,-106.04,85.0,-103.0,74.02,-106.04,85.0,-116.0,73.83,-106.23],[72,-103,73.33,-97.22,72.0,-97.22,72.0,-90.0,74.14,-97.81,85.0,-90.0,85.0,-103.0,85.0,-103.0,74.18,-103.0,74.18,-98.07,73.59,-97.26,73.33,-97.22,72.0,-90.0,85.0,-103.0,74.18,-98.07,74.14,-97.81,73.83,-97.38,73.59,-97.26,72.0,-90.0,74.02,-97.57,85.0,-90.0,74.14,-97.81,85.0,-90.0,73.83,-97.38,72.0,-90.0,73.83,-97.38,85.0,-90.0,74.02,-97.57],[72,-90],[72,-77],[72,-64,85.0,-61.92,85.0,-64.0,72.0,-64.0,72.0,-64.0,72.0,-56.93,85.0,-61.92],[85,-142,85.0,-130.88,85.0,-129.0,85.73,-129.0],[85,-129,85.73,-129.0,85.0,-129.0,85.0,-116.0,85.0,-116.0,90.74,-116.0,85.73,-129.0],[85,-116,90.74,-116.0,85.0,-116.0,85.0,-103.0,85.0,-103.0,95.75,-103.0,90.74,-116.0],[85,-103,98.0,-97.18,85.0,-103.0,85.0,-90.0,85.0,-90.0,98.0,-90.0,98.0,-97.18,85.0,-103.0,98.0,-97.18,95.75,-103.0],[85,-90],[85,-77,90.42,-64.0,98.0,-77.0,85.0,-77.0,85.0,-77.0,85.0,-64.0,90.42,-64.0,98.0,-77.0,90.42,-64.0,98.0,-66.91],[85,-64,90.42,-64.0,85.0,-64.0,85.0,-61.92],[98,-103,98.0,-97.18,98.0,-90.0,100.77,-90.0],[98,-90,100.77,-90.0,98.0,-90.0,98.0,-77.0,98.0,-77.0,105.78,-77.0,100.77,-90.0],[98,-77,98.0,-66.91,105.78,-77.0,98.0,-77.0,105.78,-77.0,98.0,-66.91,108.17,-70.81]]},{"shell":[-47.24,8.36,-76.74,-44.15,-76.72,-44.92,-75.69,-45.88,-79.19,-51.85,-80.65,-51.23,-81.24,-51.73,-96.64,-82.24,-96.41,-82.97,-11.25,-152.42,0.41,-154.18,1.1,-153.86,12.56,-124.71,76.77,-152.26,108.09,-70.62,47.72,-47.53,47.03,-47.85,44.13,-57.17,34.54,-53.78,50.48,16.79,8.77,20.3,7.99,19.58,7.24,12.85,-0.06,13.47,-0.99,14.93],"units":[["2-9","","",[-79.45,-81.7,-73.51,-86.58,-62.35,-64.35,-65.98,-62.89,-69.45,-59.95],3,-68.09,-66.71,4.06,[2,3]],["2-8","TOGAS","19",[-65.41,-92.82,-51.34,-69.13,-51.38,-68.46,-57.23,-64.04,-59.8,-64.44,-62.8,-64.32,-73.4,-85.89,-73.38,-86.56],2,-59.11,-70.45,6.01,[1,2,3,4]],["2-79","СпивакЪ","17",[-58.43,-43.12,-50.89,-33.13,-57.6,-29.16,-67.64,-45.1,-67.27,-45.51,-62.57,-43.29],0,-56.45,-34.26,3.69,[0,4,5]],["2-76","САЧМЭЛИ","15",[40.94,-20.22,49.17,15.65,29.8,16.92,29.18,16.6,28.4,7.37,32.45,-17.47],4,37.77,7.2,9.18,[]],["2-75","Betty Barclay","6",[22.84,-110.73,29.15,-94.31,25.34,-92.7,19.45,-109.19],1,26.48,-95.59,2.03,[1]],["2-7","DUB","6",[-43.11,-74.5,-63.24,-108.54,-52.23,-117.54,-32.81,-80.1,-37.49,-77.88],4,-54.16,-106.53,6.78,[3,4]],["2-64","Antony Morato","6",[36.83,-97.25,30.13,-113.85,37.79,-116.88,45.02,-100.66],3,38.88,-103.77,4.34,[3]],["2-63","SneakerBox","8",[46.43,-101.01,35.79,-125.71,43.8,-129.55,56.01,-104.78],3,48.97,-107.76,5.0,[3]],["2-62","Pierre Cardin","6",[58.83,-105.84,55.98,-104.72,49.78,-118.3,54.93,-120.62,55.47,-120.14,60.39,-108.66],5,53.72,-116.77,2.94,[0,5]],["2-61","Robinzon","10",[55.1,-120.71,60.72,-123.05,65.18,-112.53,60.68,-109.04,59.99,-109.23],2,60.15,-116.62,3.04,[2]],["2-60","COLIN’S","6",[65.18,-112.33,60.61,-123.07,49.6,-118.32,41.4,-136.09,61.25,-144.66,74.99,-111.8,74.78,-111.56,69.81,-112.92],6,55.63,-131.59,9.77,[6,7]],["2-6","VILET","6",[-43.42,-124.83,-37.13,-114.19,-32.59,-115.56,-32.14,-114.99,-19.39,-84.29,-32.92,-80.1,-52.35,-117.58],4,-37.09,-105.79,8.11,[4]],["2-59","HENDERSON","6",[89.22,-117.16,75.51,-111.15,74.96,-111.62,61.25,-144.71,76.23,-151.03],0,71.73,-140.36,8.02,[1]],["2-58","KANZLER","6",[28.42,-79.08,33.43,-81.1,37.82,-68.39,38.84,-68.54,41.71,-57.48,35.13,-55.1],0,36.18,-64.54,3.56,[0]],["2-57","Carpisa","10",[41.17,-69.51,37.75,-68.36,33.42,-81.07,36.86,-82.23],2,37.08,-75.94,1.81,[2]],["2-56","Bellucci","10",[44.41,-70.61,41.0,-69.64,36.72,-82.33,40.08,-83.73],2,39.08,-81.03,1.79,[2]],["2-55","TUNKINA","6",[45.38,-67.18,40.32,-83.27,40.53,-83.92,44.95,-85.61,50.14,-69.3],2,46.89,-71.0,2.58,[1,2]],["2-54","Chiarugi","10",[55.03,-70.89,50.06,-69.18,44.91,-85.38,45.42,-85.88,50.1,-87.69],3,48.45,-83.42,2.78,[2,3]],["2-53","MILAVITSA","7",[62.12,-84.98,63.99,-78.24,54.08,-74.33,50.02,-87.58,54.86,-89.57,56.84,-82.97],3,56.47,-79.27,3.72,[3]],["2-52","СУПЕР Оптика","18",[62.15,-84.89,56.77,-82.93,54.84,-89.64,60.24,-91.69],2,58.51,-87.26,2.86,[2]],["2-51","ZASPORT","8",[70.49,-80.79,63.93,-78.25,60.16,-91.68,63.68,-93.15,67.13,-91.9],2,66.02,-83.6,3.46,[2,3]],["2-50","River","11",[76.08,-82.99,70.35,-80.87,67.33,-91.77,73.31,-92.29],2,72.24,-85.33,3.01,[2]],["2-5","O’STIN","6",[-11.21,-120.95,-4.14,-102.72,-8.77,-100.9,-4.83,-89.12,-6.85,-87.19,-19.23,-84.36,-32.39,-115.49,-22.33,-118.53],4,-17.84,-108.52,10.68,[3,4]],["2-49","М.Видео","13",[44.36,-70.76,45.49,-67.35,54.88,-70.94,54.07,-74.27,54.71,-74.66,75.9,-83.02,73.26,-92.55,76.94,-95.39,79.29,-99.71,93.35,-104.83,94.03,-104.7,106.93,-71.04,47.87,-48.72,44.86,-58.48,41.6,-57.67,38.81,-68.36],7,89.1,-79.17,13.74,[6,7]],["2-48","TJ COLLECTION","10",[-24.48,-57.38,-32.26,-54.07,-38.04,-66.49,-29.91,-70.46],2,-32.02,-64.06,4.41,[2]],["2-47","Solo Brand","10",[-34.87,-59.54,-49.6,-52.67,-50.38,-58.24,-38.62,-66.15,-37.89,-66.09],2,-39.6,-61.23,3.52,[1,2,3]],["2-46","Soho","10",[-34.92,-59.63,-32.12,-54.03,-48.78,-46.52,-50.39,-50.06,-49.45,-52.64],2,-37.76,-54.86,3.07,[2,3]],["2-45","Nazareno Giani","10",[-32.12,-54.06,-27.98,-45.3,-42.79,-37.98,-48.59,-46.19,-48.2,-46.8],2,-41.1,-44.49,5.03,[2,3]],["2-44","Otto Schuman","10",[-27.85,-45.45,-23.33,-36.29,-34.62,-29.97,-39.05,-33.99,-42.53,-37.99],2,-33.6,-36.59,5.27,[2,3]],["2-43","Ecco","10",[-15.75,-40.21,-12.41,-32.69,-27.5,-24.21,-34.42,-29.63,-34.08,-30.34],2,-26.94,-29.37,4.23,[2]],["2-42","Pazolini","10",[-12.42,-32.77,-8.78,-24.5,-18.33,-18.6,-20.33,-19.48,-27.12,-23.95,-26.85,-24.69],3,-18.45,-24.04,4.67,[2,3]],["2-41","Francesco Marconi","10",[-14.23,-21.24,-10.4,-14.63,-10.79,-14.23,-18.42,-18.32],2,-14.85,-18.55,1.85,[2]],["2-40","БСТФабрика","10",[-9.94,-13.64,-14.24,-21.27,-8.93,-24.54,-4.83,-17.16,-8.82,-13.63],3,-10.0,-20.07,3.1,[3,4]],["2-4","Nomination","11",[9.08,-92.39,21.56,-97.44,23.55,-92.05,11.71,-87.47,11.03,-87.6],2,19.76,-93.64,2.85,[2,3]],["2-39","MANAS","10",[-8.86,-24.56,-2.74,-28.3,-0.11,-19.54,-0.31,-17.91,-4.86,-17.02],3,-4.57,-23.27,3.19,[2,3]],["2-38","Nursace","10",[-2.79,-28.33,1.7,-30.89,1.98,-30.7,0.18,-20.38,-0.45,-20.35],2,-0.57,-27.43,1.88,[2]],["2-37","Bugatti","6",[-8.84,-24.48,-12.44,-32.78,2.91,-41.08,1.87,-31.08],2,-6.51,-31.03,4.35,[2]],["2-36","Snowimage","6",[-12.49,-32.64,-15.87,-40.2,2.95,-50.07,2.74,-41.17],2,-10.35,-38.49,4.06,[2]],["2-35","Capsula","6",[-9.96,-43.51,-13.51,-52.78,1.77,-60.0,2.94,-50.4],2,-7.28,-50.41,4.81,[2]],["2-34","Primigi","10",[-16.62,-61.11,-24.61,-57.45,-29.83,-70.36,-21.09,-73.34],2,-23.6,-67.01,4.52,[2]],["2-33","LOUVERY","6",[-18.73,-66.36,-21.22,-73.49,-9.05,-75.92,-8.42,-75.84,-5.2,-71.71,-5.21,-71.66],1,-16.4,-70.95,3.43,[1,2,3]],["2-32","Pompa","6",[0.07,-68.49,-16.47,-61.02,-18.7,-66.23,-5.1,-71.75,-0.81,-69.64],3,-14.38,-64.99,2.76,[3,4]],["2-31","MARMALATO","6",[-13.5,-52.7,-16.51,-61.09,-0.09,-68.5,1.87,-60.07],2,-9.98,-59.24,4.37,[2]],["2-30","Зубная фея","18",[26.58,-78.5,29.03,-69.8,20.91,-66.87,18.49,-75.42],3,23.76,-72.61,4.31,[3]],["2-3","New Yorker","6",[21.6,-97.36,9.21,-92.31,11.16,-87.53,10.35,-86.86,6.63,-89.73,3.35,-90.9,-0.51,-90.82,-4.93,-89.08,-8.85,-100.8,-4.21,-102.59,-11.31,-120.92,0.18,-122.44,11.83,-123.24],6,7.07,-103.7,11.33,[2,3,4,5,6]],["2-29","L’occitane","17",[11.51,-72.53,18.58,-75.35,20.83,-67.02,12.51,-63.97],3,15.91,-69.75,4.04,[0,3]],["2-28","KiKi","11",[12.49,-63.98,28.94,-69.87,30.35,-65.12,30.32,-64.38,12.95,-58.57],4,27.07,-66.25,2.79,[4]],["2-27","Fabiani","6",[12.93,-58.66,30.29,-64.47,32.03,-59.12,13.97,-52.51,13.21,-52.63],4,16.44,-56.62,3.02,[4]],["2-26","Van Cliff","6",[13.23,-52.31,31.94,-59.12,33.55,-53.62,13.31,-45.22],3,16.8,-50.18,3.22,[3]],["2-25","SISLEY","6",[13.22,-45.19,23.32,-49.21,24.33,-41.01,12.83,-36.59],3,19.46,-43.39,3.97,[3]],["2-24","UNITED COLORS OF BENETTON","6",[12.63,-36.61,24.27,-41.11,23.43,-49.42,33.57,-53.53,37.37,-36.98,36.98,-36.44,11.51,-27.22],6,30.3,-40.48,6.07,[6]],["2-23","Geox","10",[11.3,-27.21,37.31,-36.63,39.44,-27.55,9.4,-16.64],3,17.67,-24.58,4.64,[3]],["2-22","Якитория","15",[8.44,-13.4,9.15,-16.52,9.69,-16.84,39.54,-27.5,41.13,-20.61,32.4,-17.4,29.61,-1.74,10.06,-3.65,10.16,-8.77],7,22.04,-11.62,9.07,[0,7,8]],["2-21","Брикас","15",[10.0,-3.76,29.76,-1.81,28.2,7.43,14.55,8.88,7.06,1.18],4,16.82,2.74,5.8,[4]],["2-20","DA VINCI","15",[-10.65,-3.99,-9.34,-1.35,-7.64,0.79,-5.48,2.44,-3.35,3.34,-1.07,3.72,1.65,3.53,4.23,2.69,6.92,1.03,14.68,8.88,28.18,7.51,28.81,16.97,9.64,18.48,8.91,18.32,8.25,11.65,-1.1,12.44,-1.63,13.72,-16.99,11.65,-17.6,11.27,-15.03,-6.09],7,-10.62,6.28,6.17,[0,1,2,3,4,5,6,7,19]],["2-2","Strellson","6",[30.01,-113.84,36.91,-97.28,33.01,-95.75,26.23,-112.08],1,33.69,-99.56,2.09,[1]],["2-19","EKONIKA","10",[-14.92,-6.08,-17.54,11.56,-25.74,10.47,-20.71,-8.94],3,-20.81,6.91,3.88,[3]],["2-17","ONESPORT","8",[-25.97,10.47,-46.35,7.63,-50.61,0.45,-28.41,-13.38,-27.8,-13.19,-20.87,-9.13,-20.82,-8.46],4,-32.69,0.18,9.18,[3,4]],["2-16","Para","10",[-28.33,-13.24,-50.38,0.35,-54.12,-5.91,-35.08,-17.96],3,-35.74,-13.09,3.75,[3]],["2-15","Basconi","10",[-35.21,-17.97,-53.95,-6.13,-57.68,-12.31,-41.82,-22.8,-41.18,-22.92],4,-41.84,-18.26,3.78,[3,4]],["2-14","Venezia","10",[-46.33,-27.98,-41.31,-23.0,-57.84,-12.55,-61.09,-18.66],0,-56.38,-17.56,3.45,[0]],["2-13","Peppi","9",[-46.23,-27.9,-61.16,-18.54,-64.81,-25.05,-50.6,-32.71],3,-59.88,-23.59,3.59,[3]],["2-11","Табаско","15",[-64.77,-25.06,-75.6,-44.22,-74.16,-45.33,-78.85,-53.26,-80.16,-52.56,-80.72,-53.03,-83.86,-59.21,-74.26,-69.66,-69.42,-59.97,-72.43,-53.69,-72.25,-52.78,-70.31,-48.89,-67.82,-45.72,-57.82,-29.8,-57.7,-29.07],8,-76.4,-58.81,5.76,[8,9,10,11]],["2-10","ECRU","6",[-43.02,-74.53,-51.4,-68.8,-65.62,-92.59,-64.08,-93.83,-70.41,-102.76,-63.76,-108.28,-63.03,-108.39],0,-57.18,-88.44,5.11,[0]],["2-1","SneakerStore","8",[26.35,-112.13,32.8,-95.94,29.18,-94.23,22.58,-110.76,19.33,-109.48,16.21,-117.54,26.67,-122.05,30.02,-113.86],1,23.15,-115.48,4.63,[1]]],"carts":[["Индиго - детский клуб",-36.54,-70.98],["Индиго - детский клуб",-36.34,-73.08],["Bricobilandia",-24.07,-79.3],["Belle",-17.53,-80.86],["RezOne",40.21,-91.48]],"lamps":[[-87,-88],[-87,-79],[-87,-70],[-78,-88],[-78,-79],[-78,-70],[-78,-61],[-78,-52],[-69,-97],[-69,-88],[-69,-79],[-69,-70],[-69,-61],[-69,-52],[-69,-43],[-69,-34],[-60,-106],[-60,-97],[-60,-88],[-60,-79],[-60,-70],[-60,-61],[-60,-52],[-60,-43],[-60,-34],[-60,-25],[-51,-115],[-51,-106],[-51,-97],[-51,-88],[-51,-79],[-51,-70],[-51,-61],[-51,-52],[-51,-43],[-51,-34],[-51,-25],[-51,-16],[-51,-7],[-42,-124],[-42,-115],[-42,-106],[-42,-97],[-42,-88],[-42,-79],[-42,-70],[-42,-61],[-42,-52],[-42,-43],[-42,-34],[-42,-25],[-42,-16],[-42,-7],[-42,2],[-33,-133],[-33,-124],[-33,-115],[-33,-106],[-33,-97],[-33,-88],[-33,-79],[-33,-70],[-33,-61],[-33,-52],[-33,-43],[-33,-34],[-33,-25],[-33,-16],[-33,-7],[-33,2],[-24,-133],[-24,-124],[-24,-115],[-24,-106],[-24,-97],[-24,-88],[-24,-79],[-24,-70],[-24,-61],[-24,-52],[-24,-43],[-24,-34],[-24,-25],[-24,-16],[-24,-7],[-24,2],[-15,-142],[-15,-133],[-15,-124],[-15,-115],[-15,-106],[-15,-97],[-15,-88],[-15,-79],[-15,-70],[-15,-61],[-15,-52],[-15,-43],[-15,-34],[-15,-25],[-15,-16],[-15,-7],[-15,2],[-15,11],[-6,-151],[-6,-142],[-6,-133],[-6,-124],[-6,-115],[-6,-106],[-6,-97],[-6,-88],[-6,-79],[-6,-70],[-6,-61],[-6,-52],[-6,-43],[-6,-34],[-6,-25],[-6,-16],[-6,2],[-6,11],[3,-142],[3,-133],[3,-124],[3,-115],[3,-106],[3,-97],[3,-88],[3,-70],[3,-61],[3,-52],[3,-43],[3,-34],[3,-25],[3,-16],[3,2],[3,11],[12,-115],[12,-106],[12,-97],[12,-88],[12,-79],[12,-70],[12,-61],[12,-52],[12,-43],[12,-34],[12,-25],[12,-16],[12,-7],[12,2],[12,11],[21,-124],[21,-115],[21,-106],[21,-97],[21,-88],[21,-79],[21,-70],[21,-61],[21,-52],[21,-43],[21,-34],[21,-25],[21,-16],[21,-7],[21,2],[21,11],[30,-124],[30,-115],[30,-106],[30,-97],[30,-88],[30,-79],[30,-70],[30,-61],[30,-52],[30,-43],[30,-34],[30,-25],[30,-16],[30,-7],[30,2],[30,11],[39,-133],[39,-124],[39,-115],[39,-106],[39,-97],[39,-88],[39,-79],[39,-70],[39,-61],[39,-25],[39,-16],[39,-7],[39,2],[39,11],[48,-133],[48,-124],[48,-115],[48,-106],[48,-97],[48,-88],[48,-79],[48,-70],[48,-61],[48,-52],[48,11],[57,-142],[57,-133],[57,-124],[57,-115],[57,-106],[57,-97],[57,-88],[57,-79],[57,-70],[57,-61],[66,-142],[66,-133],[66,-124],[66,-115],[66,-88],[66,-79],[66,-70],[66,-61],[75,-142],[75,-133],[75,-124],[75,-115],[75,-106],[75,-97],[75,-88],[75,-79],[75,-70],[75,-61],[84,-124],[84,-115],[84,-106],[84,-97],[84,-88],[84,-79],[84,-70],[93,-106],[93,-97],[93,-88],[93,-79],[93,-70],[102,-79],[102,-70]],"holes":[[6.51,-7.28,6.54,-6.64,6.51,-6.0,6.41,-5.36,6.26,-4.74,6.04,-4.14,5.77,-3.56,5.44,-3.01,5.23,-2.72,-5.23,-2.72,-5.44,-3.01,-5.77,-3.56,-6.04,-4.14,-6.26,-4.74,-6.41,-5.36,-6.51,-6.0,-6.54,-6.64,-6.51,-7.28,-6.41,-7.92,-6.26,-8.54,-6.04,-9.14,-5.77,-9.72,-5.44,-10.27,-5.06,-10.79,-4.62,-11.26,-4.15,-11.7,-3.63,-12.08,-3.08,-12.41,-2.5,-12.68,-1.9,-12.9,-1.28,-13.05,-0.64,-13.15,0.0,-13.18,0.64,-13.15,1.28,-13.05,1.9,-12.9,2.5,-12.68,3.08,-12.41,3.63,-12.08,4.15,-11.7,4.62,-11.26,5.06,-10.79,5.44,-10.27,5.77,-9.72,6.04,-9.14,6.26,-8.54,6.41,-7.92],[-54.46,-58.05,-54.11,-57.47,-54.11,-50.34,-54.46,-49.76,-54.89,-49.17,-55.39,-48.63,-55.93,-48.14,-56.52,-47.7,-56.76,-47.56,-64.57,-47.56,-64.81,-47.7,-65.39,-48.14,-65.94,-48.63,-66.43,-49.17,-66.86,-49.76,-67.21,-50.34,-67.21,-57.47,-66.86,-58.05,-66.43,-58.64,-65.94,-59.18,-65.39,-59.67,-64.81,-60.11,-64.55,-60.26,-56.77,-60.26,-56.52,-60.11,-55.93,-59.67,-55.39,-59.18,-54.89,-58.64],[8.86,-81.42,8.92,-80.5,8.86,-79.58,8.68,-78.68,8.38,-77.81,7.97,-76.98,7.46,-76.22,6.85,-75.52,6.16,-74.92,5.4,-74.41,4.57,-74.0,3.7,-73.7,2.8,-73.52,1.88,-73.46,0.96,-73.52,0.05,-73.7,-0.82,-74.0,-1.64,-74.41,-2.41,-74.92,-3.1,-75.52,-3.71,-76.22,-4.22,-76.98,-4.63,-77.81,-4.92,-78.68,-5.1,-79.58,-5.16,-80.5,-5.1,-81.42,-4.92,-82.33,-4.63,-83.2,-4.22,-84.02,-3.96,-84.42,7.71,-84.42,7.97,-84.02,8.38,-83.2,8.68,-82.33],[73.33,-106.39,73.59,-106.35,73.83,-106.23,74.02,-106.04,74.14,-105.8,74.18,-105.54,74.18,-98.07,74.14,-97.81,74.02,-97.57,73.83,-97.38,73.59,-97.26,73.33,-97.22,69.19,-97.22,68.93,-97.26,68.69,-97.38,68.5,-97.57,68.38,-97.81,68.34,-98.07,68.34,-105.54,68.38,-105.8,68.5,-106.04,68.69,-106.23,68.93,-106.35,69.19,-106.39],[46.29,-95.74,55.56,-99.26,56.76,-96.1,47.49,-92.58],[33.84,-91.02,43.74,-94.77,44.94,-91.61,35.04,-87.86],[23.62,-87.14,31.28,-90.05,32.48,-86.89,24.82,-83.98]],"floor":[[-97,-103,-87.79,-90.0,-84.0,-90.0,-84.0,-93.09],[-97,-90,-96.41,-82.97,-96.64,-82.24,-94.0,-77.0,-87.79,-90.0,-84.0,-77.0,-84.0,-90.0,-84.0,-77.0,-87.79,-90.0,-96.41,-82.97,-84.0,-77.0,-96.41,-82.97,-94.0,-77.0],[-97,-77,-87.43,-64.0,-84.0,-64.0,-84.0,-77.0,-84.0,-77.0,-94.0,-77.0,-87.43,-64.0],[-97,-64,-84.0,-57.2,-84.0,-64.0,-87.43,-64.0],[-84,-116,-71.85,-103.0,-71.0,-103.0,-71.0,-103.69],[-84,-103,-84.0,-93.09,-84.0,-90.0,-71.0,-90.0,-71.0,-90.0,-71.0,-103.0,-71.85,-103.0,-71.85,-103.0,-84.0,-93.09,-71.0,-90.0],[-84,-90],[-84,-77],[-84,-64,-81.24,-51.73,-80.65,-51.23,-79.19,-51.85,-79.19,-51.85,-78.69,-51.0,-71.0,-51.0,-84.0,-57.2,-71.0,-64.0,-84.0,-64.0,-79.19,-51.85,-84.0,-57.2,-81.24,-51.73,-71.0,-64.0,-79.19,-51.85,-71.0,-51.0,-71.0,-64.0,-84.0,-57.2,-79.19,-51.85],[-84,-51,-75.69,-45.88,-76.72,-44.92,-76.74,-44.15,-75.69,-45.88,-73.28,-38.0,-71.0,-38.0,-75.69,-45.88,-71.0,-51.0,-78.69,-51.0,-73.28,-38.0,-75.69,-45.88,-76.74,-44.15,-71.0,-51.0,-75.69,-45.88,-71.0,-38.0],[-84,-38,-71.0,-33.93,-71.0,-38.0,-73.28,-38.0],[-71,-116,-71.0,-103.69,-71.0,-103.0,-58.0,-103.0,-58.0,-103.0,-58.0,-114.29,-71.0,-103.69],[-71,-103],[-71,-90],[-71,-77],[-71,-64,-64.55,-60.26,-58.0,-60.26,-58.0,-64.0,-67.21,-57.47,-71.0,-51.0,-67.21,-51.0,-64.55,-60.26,-58.0,-64.0,-71.0,-64.0,-71.0,-51.0,-67.21,-57.47,-71.0,-64.0,-64.81,-60.11,-64.55,-60.26,-71.0,-64.0,-71.0,-64.0,-67.21,-57.47,-66.86,-58.05,-65.39,-59.67,-64.81,-60.11,-71.0,-64.0,-71.0,-64.0,-66.86,-58.05,-66.43,-58.64,-65.94,-59.18,-65.39,-59.67,-71.0,-64.0,-71.0,-64.0,-66.43,-58.64,-65.94,-59.18],[-71,-51,-67.21,-50.34,-67.21,-51.0,-71.0,-51.0,-64.57,-47.56,-71.0,-38.0,-58.0,-38.0,-58.0,-38.0,-58.0,-47.56,-64.57,-47.56,-66.86,-49.76,-67.21,-50.34,-71.0,-51.0,-64.81,-47.7,-71.0,-38.0,-64.57,-47.56,-66.43,-49.17,-66.86,-49.76,-71.0,-51.0,-65.39,-48.14,-71.0,-38.0,-64.81,-47.7,-65.94,-48.63,-66.43,-49.17,-71.0,-51.0,-65.94,-48.63,-71.0,-38.0,-65.39,-48.14,-71.0,-38.0,-65.94,-48.63,-71.0,-51.0],[-71,-38,-65.98,-25.0,-58.0,-25.0,-58.0,-38.0,-58.0,-38.0,-71.0,-38.0,-71.0,-33.93,-71.0,-33.93,-65.98,-25.0,-58.0,-38.0],[-71,-25,-58.68,-12.0,-58.0,-12.0,-58.0,-25.0,-58.0,-25.0,-65.98,-25.0,-58.68,-12.0],[-71,-12,-58.0,-10.79,-58.0,-12.0,-58.68,-12.0],[-58,-129,-55.91,-116.0,-45.0,-116.0,-45.0,-124.9],[-58,-116,-55.91,-116.0,-58.0,-103.0,-45.0,-103.0,-45.0,-103.0,-45.0,-116.0,-55.91,-116.0,-58.0,-103.0,-55.91,-116.0,-58.0,-114.29],[-58,-103],[-58,-90],[-58,-77],[-58,-64,-54.11,-57.47,-54.11,-51.0,-45.0,-51.0,-55.93,-59.67,-45.0,-64.0,-58.0,-64.0,-58.0,-64.0,-58.0,-60.26,-56.77,-60.26,-45.0,-64.0,-54.11,-57.47,-45.0,-51.0,-58.0,-64.0,-56.77,-60.26,-56.52,-60.11,-54.11,-57.47,-45.0,-64.0,-54.46,-58.05,-58.0,-64.0,-56.52,-60.11,-55.93,-59.67,-54.46,-58.05,-45.0,-64.0,-54.89,-58.64,-55.39,-59.18,-45.0,-64.0,-55.93,-59.67,-54.89,-58.64,-45.0,-64.0,-55.39,-59.18],[-58,-51,-56.76,-47.56,-58.0,-47.56,-58.0,-38.0,-54.46,-49.76,-45.0,-51.0,-54.11,-50.34,-45.0,-51.0,-54.11,-51.0,-54.11,-50.34,-56.52,-47.7,-56.76,-47.56,-58.0,-38.0,-54.89,-49.17,-45.0,-51.0,-54.46,-49.76,-55.93,-48.14,-56.52,-47.7,-58.0,-38.0,-45.0,-51.0,-54.89,-49.17,-45.0,-38.0,-45.0,-38.0,-55.93,-48.14,-58.0,-38.0,-55.39,-48.63,-45.0,-38.0,-54.89,-49.17,-55.93,-48.14,-45.0,-38.0,-55.39,-48.63],[-58,-38],[-58,-25],[-58,-12,-51.37,1.0,-45.0,1.0,-45.0,-12.0,-45.0,-12.0,-58.0,-12.0,-58.0,-10.79,-58.0,-10.79,-51.37,1.0,-45.0,-12.0],[-58,1,-47.24,8.36,-45.0,8.68,-45.0,1.0,-45.0,1.0,-51.37,1.0,-47.24,8.36],[-45,-142,-39.97,-129.0,-32.0,-129.0,-32.0,-135.5],[-45,-129,-45.0,-124.9,-45.0,-116.0,-32.0,-116.0,-32.0,-116.0,-32.0,-129.0,-39.97,-129.0,-39.97,-129.0,-45.0,-124.9,-32.0,-116.0],[-45,-116],[-45,-103],[-45,-90],[-45,-77],[-45,-64],[-45,-51],[-45,-38],[-45,-25],[-45,-12],[-45,1,-45.0,8.68,-32.0,1.0,-45.0,1.0,-32.0,1.0,-45.0,8.68,-32.0,10.52],[-32,-155,-24.03,-142.0,-19.0,-142.0,-19.0,-146.1],[-32,-142,-32.0,-135.5,-32.0,-129.0,-19.0,-129.0,-19.0,-129.0,-19.0,-142.0,-24.03,-142.0,-24.03,-142.0,-32.0,-135.5,-19.0,-129.0],[-32,-129],[-32,-116],[-32,-103],[-32,-90],[-32,-77],[-32,-64],[-32,-51],[-32,-38],[-32,-25],[-32,-12],[-32,1,-32.0,10.52,-19.0,1.0,-32.0,1.0,-19.0,1.0,-32.0,10.52,-19.0,12.37],[-19,-155,-6.0,-142.0,-19.0,-146.1,-19.0,-142.0,-11.25,-152.42,-6.0,-142.0,-6.0,-153.21,-19.0,-146.1,-6.0,-142.0,-11.25,-152.42],[-19,-142],[-19,-129],[-19,-116],[-19,-103],[-19,-90],[-19,-77],[-19,-64],[-19,-51],[-19,-38],[-19,-25],[-19,-12,-6.04,-9.14,-6.0,-9.23,-6.0,-12.0,-6.51,-6.0,-19.0,-12.0,-19.0,1.0,-6.04,-4.14,-6.0,1.0,-6.0,-4.05,-6.26,-8.54,-6.04,-9.14,-6.0,-12.0,-6.0,1.0,-6.04,-4.14,-19.0,1.0,-19.0,-12.0,-6.26,-8.54,-6.0,-12.0,-19.0,1.0,-6.04,-4.14,-6.26,-4.74,-6.26,-8.54,-19.0,-12.0,-6.41,-7.92,-19.0,1.0,-6.26,-4.74,-6.41,-5.36,-6.41,-7.92,-19.0,-12.0,-6.51,-7.28,-19.0,1.0,-6.41,-5.36,-6.51,-6.0,-19.0,-12.0,-6.54,-6.64,-6.51,-7.28,-19.0,-12.0,-6.51,-6.0,-6.54,-6.64],[-19,1,-7.54,14.0,-6.0,14.0,-6.0,1.0,-6.0,1.0,-19.0,1.0,-19.0,12.37,-19.0,12.37,-7.54,14.0,-6.0,1.0],[-19,14,-6.0,14.22,-6.0,14.0,-7.54,14.0],[-6,-155,1.1,-153.86,0.41,-154.18,-6.0,-153.21,1.1,-153.86,-6.0,-142.0,5.76,-142.0,-6.0,-142.0,1.1,-153.86,-6.0,-153.21],[-6,-142,7.0,-138.85,-6.0,-142.0,-6.0,-129.0,-6.0,-129.0,7.0,-129.0,7.0,-138.85,-6.0,-142.0,7.0,-138.85,5.76,-142.0],[-6,-129],[-6,-116],[-6,-103],[-6,-90,-3.96,-84.42,7.0,-84.42,7.0,-90.0,-6.0,-77.0,-4.23,-77.0,-4.63,-77.81,-3.96,-84.42,7.0,-90.0,-6.0,-90.0,-6.0,-77.0,-4.63,-77.81,-4.92,-78.68,-4.22,-84.02,-3.96,-84.42,-6.0,-90.0,-6.0,-77.0,-4.92,-78.68,-5.1,-79.58,-4.63,-83.2,-4.22,-84.02,-6.0,-90.0,-5.16,-80.5,-6.0,-77.0,-5.1,-79.58,-4.92,-82.33,-4.63,-83.2,-6.0,-90.0,-5.1,-81.42,-6.0,-77.0,-5.16,-80.5,-5.1,-81.42,-4.92,-82.33,-6.0,-90.0,-6.0,-77.0,-5.1,-81.42,-6.0,-90.0],[-6,-77,-4.22,-76.98,-4.23,-77.0,-6.0,-77.0,0.96,-73.52,-6.0,-64.0,7.0,-64.0,7.0,-64.0,7.0,-75.69,6.85,-75.52,-3.71,-76.22,-4.22,-76.98,-6.0,-77.0,7.0,-64.0,6.85,-75.52,6.16,-74.92,-3.1,-75.52,-3.71,-76.22,-6.0,-77.0,7.0,-64.0,6.16,-74.92,5.4,-74.41,-6.0,-64.0,-3.1,-75.52,-6.0,-77.0,7.0,-64.0,5.4,-74.41,4.57,-74.0,-3.1,-75.52,-6.0,-64.0,-2.41,-74.92,7.0,-64.0,4.57,-74.0,3.7,-73.7,-2.41,-74.92,-6.0,-64.0,-1.64,-74.41,7.0,-64.0,3.7,-73.7,2.8,-73.52,-6.0,-64.0,-0.82,-74.0,-1.64,-74.41,7.0,-64.0,2.8,-73.52,1.88,-73.46,-6.0,-64.0,0.05,-73.7,-0.82,-74.0,7.0,-64.0,1.88,-73.46,0.96,-73.52,-6.0,-64.0,0.96,-73.52,0.05,-73.7],[-6,-64],[-6,-51],[-6,-38],[-6,-25,3.63,-12.08,3.74,-12.0,7.0,-12.0,0.0,-13.18,7.0,-25.0,-6.0,-25.0,-3.63,-12.08,-6.0,-12.0,-3.74,-12.0,3.08,-12.41,3.63,-12.08,7.0,-12.0,-3.08,-12.41,-6.0,-12.0,-3.63,-12.08,7.0,-25.0,3.08,-12.41,7.0,-12.0,-2.5,-12.68,-6.0,-12.0,-3.08,-12.41,3.08,-12.41,7.0,-25.0,2.5,-12.68,-6.0,-12.0,-2.5,-12.68,-6.0,-25.0,2.5,-12.68,7.0,-25.0,1.9,-12.9,-6.0,-25.0,-2.5,-12.68,-1.9,-12.9,1.9,-12.9,7.0,-25.0,1.28,-13.05,-6.0,-25.0,-1.9,-12.9,-1.28,-13.05,7.0,-25.0,0.64,-13.15,1.28,-13.05,-6.0,-25.0,-1.28,-13.05,-0.64,-13.15,7.0,-25.0,0.0,-13.18,0.64,-13.15,-6.0,-25.0,-0.64,-13.15,0.0,-13.18],[-6,-12,-5.77,-3.56,-6.0,-4.05,-6.0,1.0,7.0,-12.0,3.74,-12.0,4.15,-11.7,-5.44,-3.01,-5.77,-3.56,-6.0,1.0,7.0,-12.0,4.15,-11.7,4.62,-11.26,-5.23,-2.72,-5.44,-3.01,-6.0,1.0,7.0,-12.0,4.62,-11.26,5.06,-10.79,5.23,-2.72,-5.23,-2.72,-6.0,1.0,7.0,-12.0,5.06,-10.79,5.44,-10.27,5.23,-2.72,-6.0,1.0,7.0,1.0,7.0,-12.0,5.44,-10.27,5.77,-9.72,5.44,-3.01,5.23,-2.72,7.0,1.0,7.0,-12.0,5.77,-9.72,6.04,-9.14,5.77,-3.56,5.44,-3.01,7.0,1.0,7.0,-12.0,6.04,-9.14,6.26,-8.54,6.04,-4.14,5.77,-3.56,7.0,1.0,7.0,-12.0,6.26,-8.54,6.41,-7.92,6.26,-4.74,6.04,-4.14,7.0,1.0,7.0,-12.0,6.41,-7.92,6.51,-7.28,6.41,-5.36,6.26,-4.74,7.0,1.0,6.54,-6.64,7.0,-12.0,6.51,-7.28,6.51,-6.0,6.41,-5.36,7.0,1.0,7.0,-12.0,6.54,-6.64,7.0,1.0,6.54,-6.64,6.51,-6.0,7.0,1.0,-4.15,-11.7,-3.74,-12.0,-6.0,-12.0,-6.0,-12.0,-6.0,-9.23,-5.77,-9.72,-4.62,-11.26,-4.15,-11.7,-6.0,-12.0,-6.0,-12.0,-5.77,-9.72,-5.44,-10.27,-5.06,-10.79,-4.62,-11.26,-6.0,-12.0,-6.0,-12.0,-5.44,-10.27,-5.06,-10.79],[-6,1,-0.06,13.47,7.0,12.87,7.0,1.0,-0.06,13.47,-6.0,1.0,-6.0,14.0,-6.0,14.0,-0.4,14.0,-0.06,13.47,-6.0,1.0,-0.06,13.47,7.0,1.0],[-6,14,-0.99,14.93,-6.0,14.0,-6.0,14.22,-6.0,14.0,-0.99,14.93,-0.4,14.0],[7,-142,7.0,-138.85,7.0,-129.0,10.87,-129.0],[7,-129,12.56,-124.71,10.87,-129.0,7.0,-129.0,12.56,-124.71,7.0,-116.0,20.0,-116.0,20.0,-116.0,20.0,-127.9,12.56,-124.71,7.0,-116.0,12.56,-124.71,7.0,-129.0],[7,-116],[7,-103],[7,-90,8.38,-77.81,7.98,-77.0,20.0,-77.0,7.97,-84.02,7.0,-90.0,7.71,-84.42,7.0,-90.0,7.0,-84.42,7.71,-84.42,8.68,-78.68,8.38,-77.81,20.0,-77.0,7.0,-90.0,7.97,-84.02,20.0,-90.0,8.86,-79.58,8.68,-78.68,20.0,-77.0,8.38,-83.2,20.0,-90.0,7.97,-84.02,8.92,-80.5,8.86,-79.58,20.0,-77.0,8.68,-82.33,20.0,-90.0,8.38,-83.2,8.86,-81.42,8.92,-80.5,20.0,-77.0,20.0,-90.0,8.68,-82.33,20.0,-77.0,8.68,-82.33,8.86,-81.42,20.0,-77.0],[7,-77,20.0,-64.0,7.0,-75.69,7.0,-64.0,7.46,-76.22,20.0,-77.0,7.97,-76.98,20.0,-77.0,7.98,-77.0,7.97,-76.98,7.0,-75.69,20.0,-64.0,7.46,-76.22,20.0,-77.0,7.46,-76.22,20.0,-64.0],[7,-64],[7,-51],[7,-38],[7,-25],[7,-12],[7,1,7.24,12.85,7.37,14.0,20.0,14.0,7.24,12.85,20.0,1.0,7.0,1.0,7.0,1.0,7.0,12.87,7.24,12.85,20.0,1.0,7.24,12.85,20.0,14.0],[7,14,20.0,14.0,8.77,20.3,20.0,19.35,8.77,20.3,20.0,14.0,7.37,14.0,8.77,20.3,7.37,14.0,7.99,19.58],[20,-142,22.56,-129.0,33.0,-129.0,33.0,-133.48],[20,-129,22.56,-129.0,20.0,-116.0,33.0,-116.0,33.0,-116.0,33.0,-129.0,22.56,-129.0,20.0,-116.0,22.56,-129.0,20.0,-127.9],[20,-116],[20,-103,31.28,-90.05,31.3,-90.0,33.0,-90.0,31.16,-90.0,33.0,-103.0,20.0,-103.0,20.0,-103.0,20.0,-90.0,31.16,-90.0,33.0,-103.0,31.28,-90.05,33.0,-90.0,33.0,-103.0,31.16,-90.0,31.28,-90.05],[20,-90,23.62,-87.14,31.16,-90.0,20.0,-90.0,33.0,-90.0,31.3,-90.0,32.48,-86.89,20.0,-77.0,23.62,-87.14,20.0,-90.0,33.0,-77.0,33.0,-90.0,32.48,-86.89,23.62,-87.14,20.0,-77.0,24.82,-83.98,24.82,-83.98,33.0,-77.0,32.48,-86.89,33.0,-77.0,24.82,-83.98,20.0,-77.0],[20,-77],[20,-64],[20,-51],[20,-38],[20,-25],[20,-12],[20,1],[20,14,33.0,18.26,33.0,14.0,20.0,14.0,20.0,14.0,20.0,19.35,33.0,18.26],[33,-142,33.0,-133.48,33.0,-129.0,46.0,-129.0,46.0,-129.0,46.0,-139.06,33.0,-133.48],[33,-129],[33,-116],[33,-103,33.0,-90.0,34.22,-90.0,33.84,-91.02,44.94,-91.61,40.69,-90.0,46.0,-90.0,33.0,-103.0,33.0,-90.0,33.84,-91.02,46.0,-103.0,44.94,-91.61,46.0,-90.0,43.74,-94.77,33.0,-103.0,33.84,-91.02,44.94,-91.61,46.0,-103.0,43.74,-94.77,33.0,-103.0,43.74,-94.77,46.0,-103.0],[33,-90,35.04,-87.86,34.22,-90.0,33.0,-90.0,40.69,-90.0,46.0,-77.0,46.0,-90.0,46.0,-77.0,40.69,-90.0,35.04,-87.86,35.04,-87.86,33.0,-90.0,33.0,-77.0,46.0,-77.0,35.04,-87.86,33.0,-77.0],[33,-77],[33,-64,44.13,-57.17,46.0,-51.16,46.0,-64.0,33.0,-51.0,35.17,-51.0,34.54,-53.78,33.0,-64.0,44.13,-57.17,46.0,-64.0,33.0,-64.0,33.0,-51.0,34.54,-53.78,44.13,-57.17,33.0,-64.0,34.54,-53.78],[33,-51,35.17,-51.0,33.0,-51.0,33.0,-38.0,33.0,-38.0,38.1,-38.0,35.17,-51.0],[33,-38,38.1,-38.0,33.0,-38.0,33.0,-25.0,33.0,-25.0,41.04,-25.0,38.1,-38.0],[33,-25,41.04,-25.0,33.0,-25.0,33.0,-12.0,33.0,-12.0,43.98,-12.0,41.04,-25.0],[33,-12,46.0,-3.04,33.0,-12.0,33.0,1.0,33.0,1.0,46.0,1.0,46.0,-3.04,33.0,-12.0,46.0,-3.04,43.98,-12.0],[33,1],[33,14,46.0,17.17,46.0,14.0,33.0,14.0,33.0,14.0,33.0,18.26,46.0,17.17],[46,-155,52.86,-142.0,59.0,-142.0,59.0,-144.64],[46,-142,52.86,-142.0,46.0,-129.0,59.0,-129.0,59.0,-129.0,59.0,-142.0,52.86,-142.0,46.0,-129.0,52.86,-142.0,46.0,-139.06],[46,-129],[46,-116],[46,-103,46.0,-103.0,46.0,-90.0,46.29,-95.74,47.49,-92.58,46.29,-95.74,46.0,-90.0,55.56,-99.26,46.0,-103.0,46.29,-95.74,59.0,-90.0,47.49,-92.58,46.0,-90.0,46.0,-103.0,55.56,-99.26,59.0,-103.0,47.49,-92.58,59.0,-90.0,56.76,-96.1,59.0,-103.0,55.56,-99.26,56.76,-96.1,56.76,-96.1,59.0,-90.0,59.0,-103.0],[46,-90],[46,-77],[46,-64,59.0,-64.0,56.79,-51.0,59.0,-51.84,56.79,-51.0,59.0,-64.0,46.0,-64.0,56.79,-51.0,46.0,-51.16,46.05,-51.0,46.0,-51.16,56.79,-51.0,46.0,-64.0],[46,-51,46.05,-51.0,47.72,-47.53,56.79,-51.0,47.72,-47.53,46.05,-51.0,47.03,-47.85],[46,-12,46.0,-3.04,46.0,1.0,46.91,1.0],[46,1,46.91,1.0,46.0,1.0,46.0,14.0,46.0,14.0,49.85,14.0,46.91,1.0],[46,14,46.0,17.17,49.85,14.0,46.0,14.0,49.85,14.0,46.0,17.17,50.48,16.79],[59,-155,59.0,-144.64,59.0,-142.0,72.0,-142.0,72.0,-142.0,72.0,-150.21,59.0,-144.64],[59,-142],[59,-129],[59,-116,68.69,-106.23,72.0,-116.0,59.0,-116.0,68.34,-105.54,59.0,-103.0,68.34,-103.0,72.0,-116.0,69.19,-106.39,72.0,-106.39,68.38,-105.8,59.0,-103.0,68.34,-105.54,72.0,-116.0,68.93,-106.35,69.19,-106.39,68.5,-106.04,59.0,-103.0,68.38,-105.8,72.0,-116.0,68.69,-106.23,68.93,-106.35,59.0,-103.0,68.5,-106.04,59.0,-116.0,68.5,-106.04,68.69,-106.23,59.0,-116.0],[59,-103,68.34,-98.07,68.34,-103.0,59.0,-103.0,68.69,-97.38,59.0,-90.0,72.0,-90.0,72.0,-90.0,72.0,-97.22,69.19,-97.22,68.38,-97.81,68.34,-98.07,59.0,-103.0,72.0,-90.0,69.19,-97.22,68.93,-97.26,59.0,-90.0,68.38,-97.81,59.0,-103.0,72.0,-90.0,68.93,-97.26,68.69,-97.38,68.38,-97.81,59.0,-90.0,68.5,-97.57,68.5,-97.57,59.0,-90.0,68.69,-97.38],[59,-90],[59,-77],[59,-64,72.0,-56.82,72.0,-64.0,59.0,-64.0,59.0,-64.0,59.0,-51.84,72.0,-56.82],[72,-155,80.71,-142.0,72.0,-150.21,72.0,-142.0,72.0,-150.21,80.71,-142.0,76.77,-152.26],[72,-142,80.71,-142.0,72.0,-142.0,72.0,-129.0,72.0,-129.0,85.0,-129.0,85.0,-130.81,85.0,-130.81,80.71,-142.0,72.0,-129.0],[72,-129],[72,-116,74.18,-105.54,74.18,-103.0,85.0,-103.0,73.83,-106.23,72.0,-116.0,73.59,-106.35,72.0,-116.0,72.0,-106.39,73.33,-106.39,74.14,-105.8,74.18,-105.54,85.0,-103.0,72.0,-116.0,73.33,-106.39,73.59,-106.35,74.02,-106.04,74.14,-105.8,85.0,-103.0,72.0,-116.0,73.83,-106.23,85.0,-116.0,85.0,-116.0,74.02,-106.04,85.0,-103.0,74.02,-106.04,85.0,-116.0,73.83,-106.23],[72,-103,73.33,-97.22,72.0,-97.22,72.0,-90.0,74.14,-97.81,85.0,-90.0,85.0,-103.0,85.0,-103.0,74.18,-103.0,74.18,-98.07,73.59,-97.26,73.33,-97.22,72.0,-90.0,85.0,-103.0,74.18,-98.07,74.14,-97.81,73.83,-97.38,73.59,-97.26,72.0,-90.0,74.02,-97.57,85.0,-90.0,74.14,-97.81,85.0,-90.0,73.83,-97.38,72.0,-90.0,73.83,-97.38,85.0,-90.0,74.02,-97.57],[72,-90],[72,-77],[72,-64,85.0,-61.79,85.0,-64.0,72.0,-64.0,72.0,-64.0,72.0,-56.82,85.0,-61.79],[85,-142,85.0,-130.81,85.0,-129.0,85.69,-129.0],[85,-129,85.69,-129.0,85.0,-129.0,85.0,-116.0,85.0,-116.0,90.68,-116.0,85.69,-129.0],[85,-116,90.68,-116.0,85.0,-116.0,85.0,-103.0,85.0,-103.0,95.67,-103.0,90.68,-116.0],[85,-103,98.0,-96.92,85.0,-103.0,85.0,-90.0,85.0,-90.0,98.0,-90.0,98.0,-96.92,85.0,-103.0,98.0,-96.92,95.67,-103.0],[85,-90],[85,-77,90.78,-64.0,98.0,-77.0,85.0,-77.0,85.0,-77.0,85.0,-64.0,90.78,-64.0,98.0,-77.0,90.78,-64.0,98.0,-66.76],[85,-64,90.78,-64.0,85.0,-64.0,85.0,-61.79],[98,-103,98.0,-96.92,98.0,-90.0,100.66,-90.0],[98,-90,100.66,-90.0,98.0,-90.0,98.0,-77.0,98.0,-77.0,105.64,-77.0,100.66,-90.0],[98,-77,98.0,-66.76,105.64,-77.0,98.0,-77.0,105.64,-77.0,98.0,-66.76,108.09,-70.62]],"roof":[[-97,-103,-87.79,-90.0,-84.0,-90.0,-84.0,-93.09],[-97,-90,-96.41,-82.97,-96.64,-82.24,-94.0,-77.0,-87.79,-90.0,-84.0,-77.0,-84.0,-90.0,-84.0,-77.0,-87.79,-90.0,-96.41,-82.97,-84.0,-77.0,-96.41,-82.97,-94.0,-77.0],[-97,-77,-87.43,-64.0,-84.0,-64.0,-84.0,-77.0,-84.0,-77.0,-94.0,-77.0,-87.43,-64.0],[-97,-64,-84.0,-57.2,-84.0,-64.0,-87.43,-64.0],[-84,-116,-71.85,-103.0,-71.0,-103.0,-71.0,-103.69],[-84,-103,-84.0,-93.09,-84.0,-90.0,-71.0,-90.0,-71.0,-90.0,-71.0,-103.0,-71.85,-103.0,-71.85,-103.0,-84.0,-93.09,-71.0,-90.0],[-84,-90],[-84,-77],[-84,-64,-81.24,-51.73,-80.65,-51.23,-79.19,-51.85,-79.19,-51.85,-78.69,-51.0,-71.0,-51.0,-84.0,-57.2,-71.0,-64.0,-84.0,-64.0,-79.19,-51.85,-84.0,-57.2,-81.24,-51.73,-71.0,-64.0,-79.19,-51.85,-71.0,-51.0,-71.0,-64.0,-84.0,-57.2,-79.19,-51.85],[-84,-51,-75.69,-45.88,-76.72,-44.92,-76.74,-44.15,-75.69,-45.88,-73.28,-38.0,-71.0,-38.0,-75.69,-45.88,-71.0,-51.0,-78.69,-51.0,-73.28,-38.0,-75.69,-45.88,-76.74,-44.15,-71.0,-51.0,-75.69,-45.88,-71.0,-38.0],[-84,-38,-71.0,-33.93,-71.0,-38.0,-73.28,-38.0],[-71,-116,-71.0,-103.69,-71.0,-103.0,-58.0,-103.0,-58.0,-103.0,-58.0,-114.29,-71.0,-103.69],[-71,-103],[-71,-90],[-71,-77],[-71,-64],[-71,-51],[-71,-38,-65.98,-25.0,-58.0,-25.0,-58.0,-38.0,-58.0,-38.0,-71.0,-38.0,-71.0,-33.93,-71.0,-33.93,-65.98,-25.0,-58.0,-38.0],[-71,-25,-58.68,-12.0,-58.0,-12.0,-58.0,-25.0,-58.0,-25.0,-65.98,-25.0,-58.68,-12.0],[-71,-12,-58.0,-10.79,-58.0,-12.0,-58.68,-12.0],[-58,-129,-55.91,-116.0,-45.0,-116.0,-45.0,-124.9],[-58,-116,-55.91,-116.0,-58.0,-103.0,-45.0,-103.0,-45.0,-103.0,-45.0,-116.0,-55.91,-116.0,-58.0,-103.0,-55.91,-116.0,-58.0,-114.29],[-58,-103],[-58,-90],[-58,-77],[-58,-64],[-58,-51],[-58,-38],[-58,-25],[-58,-12,-51.37,1.0,-45.0,1.0,-45.0,-12.0,-45.0,-12.0,-58.0,-12.0,-58.0,-10.79,-58.0,-10.79,-51.37,1.0,-45.0,-12.0],[-58,1,-47.24,8.36,-45.0,8.68,-45.0,1.0,-45.0,1.0,-51.37,1.0,-47.24,8.36],[-45,-142,-39.97,-129.0,-32.0,-129.0,-32.0,-135.5],[-45,-129,-45.0,-124.9,-45.0,-116.0,-32.0,-116.0,-32.0,-116.0,-32.0,-129.0,-39.97,-129.0,-39.97,-129.0,-45.0,-124.9,-32.0,-116.0],[-45,-116],[-45,-103],[-45,-90],[-45,-77],[-45,-64],[-45,-51],[-45,-38],[-45,-25],[-45,-12],[-45,1,-45.0,8.68,-32.0,1.0,-45.0,1.0,-32.0,1.0,-45.0,8.68,-32.0,10.52],[-32,-155,-24.03,-142.0,-19.0,-142.0,-19.0,-146.1],[-32,-142,-32.0,-135.5,-32.0,-129.0,-19.0,-129.0,-19.0,-129.0,-19.0,-142.0,-24.03,-142.0,-24.03,-142.0,-32.0,-135.5,-19.0,-129.0],[-32,-129],[-32,-116],[-32,-103],[-32,-90],[-32,-77],[-32,-64],[-32,-51],[-32,-38],[-32,-25],[-32,-12],[-32,1,-32.0,10.52,-19.0,1.0,-32.0,1.0,-19.0,1.0,-32.0,10.52,-19.0,12.37],[-19,-155,-6.0,-142.0,-19.0,-146.1,-19.0,-142.0,-11.25,-152.42,-6.0,-142.0,-6.0,-153.21,-19.0,-146.1,-6.0,-142.0,-11.25,-152.42],[-19,-142],[-19,-129],[-19,-116],[-19,-103],[-19,-90],[-19,-77],[-19,-64],[-19,-51],[-19,-38],[-19,-25],[-19,-12],[-19,1,-7.54,14.0,-6.0,14.0,-6.0,1.0,-6.0,1.0,-19.0,1.0,-19.0,12.37,-19.0,12.37,-7.54,14.0,-6.0,1.0],[-19,14,-6.0,14.22,-6.0,14.0,-7.54,14.0],[-6,-155,1.1,-153.86,0.41,-154.18,-6.0,-153.21,1.1,-153.86,-6.0,-142.0,5.76,-142.0,-6.0,-142.0,1.1,-153.86,-6.0,-153.21],[-6,-142,7.0,-138.85,-6.0,-142.0,-6.0,-129.0,-6.0,-129.0,7.0,-129.0,7.0,-138.85,-6.0,-142.0,7.0,-138.85,5.76,-142.0],[-6,-129],[-6,-116],[-6,-103],[-6,-90,6.5,-85.13,7.0,-84.56,7.0,-90.0,-6.0,-77.0,-3.63,-77.0,-3.79,-77.23,5.86,-85.69,6.5,-85.13,7.0,-90.0,-6.0,-77.0,-3.79,-77.23,-4.17,-78.0,5.15,-86.17,5.86,-85.69,7.0,-90.0,-6.0,-77.0,-4.17,-78.0,-4.44,-78.81,4.38,-86.55,5.15,-86.17,7.0,-90.0,-6.0,-77.0,-4.44,-78.81,-4.61,-79.65,3.57,-86.82,4.38,-86.55,7.0,-90.0,-4.66,-80.5,-6.0,-77.0,-4.61,-79.65,2.73,-86.99,3.57,-86.82,7.0,-90.0,-4.61,-81.36,-6.0,-77.0,-4.66,-80.5,1.88,-87.04,2.73,-86.99,7.0,-90.0,-6.0,-77.0,-4.61,-81.36,-6.0,-90.0,1.02,-86.99,1.88,-87.04,7.0,-90.0,-6.0,-90.0,-4.61,-81.36,-4.44,-82.2,-6.0,-90.0,1.02,-86.99,7.0,-90.0,-6.0,-90.0,-4.44,-82.2,-4.17,-83.01,1.02,-86.99,-6.0,-90.0,0.18,-86.82,-6.0,-90.0,-4.17,-83.01,-3.79,-83.77,0.18,-86.82,-6.0,-90.0,-0.63,-86.55,-6.0,-90.0,-3.79,-83.77,-3.31,-84.48,-1.39,-86.17,-0.63,-86.55,-6.0,-90.0,-6.0,-90.0,-3.31,-84.48,-2.75,-85.13,-2.1,-85.69,-1.39,-86.17,-6.0,-90.0,-6.0,-90.0,-2.75,-85.13,-2.1,-85.69],[-6,-77,-3.31,-76.52,-3.63,-77.0,-6.0,-77.0,1.02,-74.02,-6.0,-64.0,7.0,-64.0,7.0,-64.0,7.0,-76.45,6.5,-75.88,-2.75,-75.88,-3.31,-76.52,-6.0,-77.0,7.0,-64.0,6.5,-75.88,5.86,-75.31,-2.1,-75.31,-2.75,-75.88,-6.0,-77.0,7.0,-64.0,5.86,-75.31,5.15,-74.84,-6.0,-64.0,-2.1,-75.31,-6.0,-77.0,7.0,-64.0,5.15,-74.84,4.38,-74.46,-2.1,-75.31,-6.0,-64.0,-1.39,-74.84,7.0,-64.0,4.38,-74.46,3.57,-74.19,-1.39,-74.84,-6.0,-64.0,-0.63,-74.46,7.0,-64.0,3.57,-74.19,2.73,-74.02,-6.0,-64.0,0.18,-74.19,-0.63,-74.46,7.0,-64.0,2.73,-74.02,1.88,-73.96,-6.0,-64.0,1.02,-74.02,0.18,-74.19,7.0,-64.0,1.88,-73.96,1.02,-74.02],[-6,-64],[-6,-51],[-6,-38],[-6,-25,7.0,-25.0,1.08,-12.0,7.0,-12.0,0.0,-12.12,7.0,-25.0,-6.0,-25.0,-6.0,-25.0,-6.0,-12.0,-1.08,-12.0,1.08,-12.0,7.0,-25.0,0.72,-12.07,-6.0,-25.0,-1.08,-12.0,-0.72,-12.07,0.72,-12.07,7.0,-25.0,0.0,-12.12,-6.0,-25.0,-0.72,-12.07,0.0,-12.12],[-6,-12,-1.42,-11.93,-1.08,-12.0,-6.0,-12.0,7.0,-12.0,1.08,-12.0,1.42,-11.93,-2.1,-11.7,-1.42,-11.93,-6.0,-12.0,7.0,-12.0,1.42,-11.93,2.1,-11.7,-2.74,-11.39,-2.1,-11.7,-6.0,-12.0,7.0,-12.0,2.1,-11.7,2.74,-11.39,-3.34,-10.99,-2.74,-11.39,-6.0,-12.0,7.0,-12.0,2.74,-11.39,3.34,-10.99,-3.87,-10.51,-3.34,-10.99,-6.0,-12.0,7.0,-12.0,3.34,-10.99,3.87,-10.51,-4.35,-9.98,-3.87,-10.51,-6.0,-12.0,7.0,-12.0,3.87,-10.51,4.35,-9.98,-4.75,-9.38,-4.35,-9.98,-6.0,-12.0,7.0,-12.0,4.35,-9.98,4.75,-9.38,-5.06,-8.74,-4.75,-9.38,-6.0,-12.0,7.0,-12.0,4.75,-9.38,5.06,-8.74,-5.29,-8.06,-5.06,-8.74,-6.0,-12.0,7.0,-12.0,5.06,-8.74,5.29,-8.06,-5.43,-7.36,-5.29,-8.06,-6.0,-12.0,7.0,-12.0,5.29,-8.06,5.43,-7.36,-5.48,-6.64,-5.43,-7.36,-6.0,-12.0,5.48,-6.64,7.0,-12.0,5.43,-7.36,-6.0,1.0,-5.48,-6.64,-6.0,-12.0,7.0,-12.0,5.48,-6.64,7.0,1.0,-5.48,-6.64,-6.0,1.0,-5.43,-5.92,7.0,1.0,5.48,-6.64,5.43,-5.92,-5.29,-5.22,-5.43,-5.92,-6.0,1.0,7.0,1.0,5.43,-5.92,5.29,-5.22,-5.06,-4.54,-5.29,-5.22,-6.0,1.0,7.0,1.0,5.29,-5.22,5.06,-4.54,-4.75,-3.9,-5.06,-4.54,-6.0,1.0,7.0,1.0,5.06,-4.54,4.75,-3.9,-4.35,-3.3,-4.75,-3.9,-6.0,1.0,7.0,1.0,4.75,-3.9,4.35,-3.3,-3.87,-2.77,-4.35,-3.3,-6.0,1.0,7.0,1.0,4.35,-3.3,3.87,-2.77,-3.34,-2.29,-3.87,-2.77,-6.0,1.0,7.0,1.0,3.87,-2.77,3.34,-2.29,-2.74,-1.89,-3.34,-2.29,-6.0,1.0,7.0,1.0,3.34,-2.29,2.74,-1.89,-2.1,-1.58,-2.74,-1.89,-6.0,1.0,7.0,1.0,2.74,-1.89,2.1,-1.58,-1.42,-1.35,-2.1,-1.58,-6.0,1.0,7.0,1.0,2.1,-1.58,1.42,-1.35,-0.72,-1.21,-1.42,-1.35,-6.0,1.0,0.72,-1.21,7.0,1.0,1.42,-1.35,0.0,-1.16,-0.72,-1.21,-6.0,1.0,0.0,-1.16,7.0,1.0,0.72,-1.21,7.0,1.0,0.0,-1.16,-6.0,1.0],[-6,1,-0.06,13.47,7.0,1.0,-6.0,1.0,-0.06,13.47,-6.0,14.0,-0.4,14.0,7.0,1.0,-0.06,13.47,7.0,12.87,-6.0,14.0,-0.06,13.47,-6.0,1.0],[-6,14,-0.99,14.93,-0.4,14.0,-6.0,14.0,-6.0,14.0,-6.0,14.22,-0.99,14.93],[7,-142,7.0,-138.85,7.0,-129.0,10.87,-129.0],[7,-129,12.56,-124.71,10.87,-129.0,7.0,-129.0,12.56,-124.71,7.0,-116.0,20.0,-116.0,20.0,-116.0,20.0,-127.9,12.56,-124.71,7.0,-116.0,12.56,-124.71,7.0,-129.0],[7,-116],[7,-103],[7,-90,7.54,-77.23,7.38,-77.0,20.0,-77.0,7.54,-83.77,7.0,-90.0,7.07,-84.48,7.0,-90.0,7.0,-84.56,7.07,-84.48,7.92,-78.0,7.54,-77.23,20.0,-77.0,7.0,-90.0,7.54,-83.77,20.0,-90.0,8.19,-78.81,7.92,-78.0,20.0,-77.0,7.92,-83.01,20.0,-90.0,7.54,-83.77,8.36,-79.65,8.19,-78.81,20.0,-77.0,8.19,-82.2,20.0,-90.0,7.92,-83.01,8.42,-80.5,8.36,-79.65,20.0,-77.0,20.0,-90.0,8.19,-82.2,20.0,-77.0,8.36,-81.36,8.42,-80.5,20.0,-77.0,20.0,-77.0,8.19,-82.2,8.36,-81.36],[7,-77,20.0,-64.0,7.0,-76.45,7.0,-64.0,7.0,-76.45,20.0,-64.0,20.0,-77.0,20.0,-77.0,7.38,-77.0,7.07,-76.52,7.0,-76.45,20.0,-77.0,7.07,-76.52],[7,-64],[7,-51],[7,-38],[7,-25],[7,-12],[7,1,7.24,12.85,7.37,14.0,20.0,14.0,7.24,12.85,20.0,1.0,7.0,1.0,7.0,1.0,7.0,12.87,7.24,12.85,20.0,1.0,7.24,12.85,20.0,14.0],[7,14,20.0,14.0,8.77,20.3,20.0,19.35,8.77,20.3,20.0,14.0,7.37,14.0,8.77,20.3,7.37,14.0,7.99,19.58],[20,-142,22.56,-129.0,33.0,-129.0,33.0,-133.48],[20,-129,22.56,-129.0,20.0,-116.0,33.0,-116.0,33.0,-116.0,33.0,-129.0,22.56,-129.0,20.0,-116.0,22.56,-129.0,20.0,-127.9],[20,-116],[20,-103],[20,-90],[20,-77],[20,-64],[20,-51],[20,-38],[20,-25],[20,-12],[20,1],[20,14,33.0,18.26,33.0,14.0,20.0,14.0,20.0,14.0,20.0,19.35,33.0,18.26],[33,-142,33.0,-133.48,33.0,-129.0,46.0,-129.0,46.0,-129.0,46.0,-139.06,33.0,-133.48],[33,-129],[33,-116],[33,-103],[33,-90],[33,-77],[33,-64,44.13,-57.17,46.0,-51.16,46.0,-64.0,33.0,-51.0,35.17,-51.0,34.54,-53.78,33.0,-64.0,44.13,-57.17,46.0,-64.0,33.0,-64.0,33.0,-51.0,34.54,-53.78,44.13,-57.17,33.0,-64.0,34.54,-53.78],[33,-51,35.17,-51.0,33.0,-51.0,33.0,-38.0,33.0,-38.0,38.1,-38.0,35.17,-51.0],[33,-38,38.1,-38.0,33.0,-38.0,33.0,-25.0,33.0,-25.0,41.04,-25.0,38.1,-38.0],[33,-25,41.04,-25.0,33.0,-25.0,33.0,-12.0,33.0,-12.0,43.98,-12.0,41.04,-25.0],[33,-12,46.0,-3.04,33.0,-12.0,33.0,1.0,33.0,1.0,46.0,1.0,46.0,-3.04,33.0,-12.0,46.0,-3.04,43.98,-12.0],[33,1],[33,14,46.0,17.17,46.0,14.0,33.0,14.0,33.0,14.0,33.0,18.26,46.0,17.17],[46,-155,52.86,-142.0,59.0,-142.0,59.0,-144.64],[46,-142,52.86,-142.0,46.0,-129.0,59.0,-129.0,59.0,-129.0,59.0,-142.0,52.86,-142.0,46.0,-129.0,52.86,-142.0,46.0,-139.06],[46,-129],[46,-116],[46,-103],[46,-90],[46,-77],[46,-64,59.0,-64.0,56.79,-51.0,59.0,-51.84,56.79,-51.0,59.0,-64.0,46.0,-64.0,56.79,-51.0,46.0,-51.16,46.05,-51.0,46.0,-51.16,56.79,-51.0,46.0,-64.0],[46,-51,46.05,-51.0,47.72,-47.53,56.79,-51.0,47.72,-47.53,46.05,-51.0,47.03,-47.85],[46,-12,46.0,-3.04,46.0,1.0,46.91,1.0],[46,1,46.91,1.0,46.0,1.0,46.0,14.0,46.0,14.0,49.85,14.0,46.91,1.0],[46,14,46.0,17.17,49.85,14.0,46.0,14.0,49.85,14.0,46.0,17.17,50.48,16.79],[59,-155,59.0,-144.64,59.0,-142.0,72.0,-142.0,72.0,-142.0,72.0,-150.21,59.0,-144.64],[59,-142],[59,-129],[59,-116,69.34,-105.54,69.34,-103.0,72.0,-103.0,63.64,-106.04,59.0,-116.0,59.0,-103.0,59.0,-103.0,63.48,-103.0,63.48,-105.54,69.3,-105.8,69.34,-105.54,72.0,-103.0,59.0,-103.0,63.48,-105.54,63.52,-105.8,69.18,-106.04,69.3,-105.8,72.0,-103.0,59.0,-103.0,63.52,-105.8,63.64,-106.04,69.18,-106.04,72.0,-103.0,72.0,-116.0,63.83,-106.23,59.0,-116.0,63.64,-106.04,68.99,-106.23,69.18,-106.04,72.0,-116.0,64.07,-106.35,59.0,-116.0,63.83,-106.23,68.75,-106.35,68.99,-106.23,72.0,-116.0,64.33,-106.39,59.0,-116.0,64.07,-106.35,68.49,-106.39,68.75,-106.35,72.0,-116.0,59.0,-116.0,64.33,-106.39,72.0,-116.0,64.33,-106.39,68.49,-106.39,72.0,-116.0],[59,-103,63.48,-98.07,63.48,-103.0,59.0,-103.0,69.34,-98.07,72.0,-103.0,69.34,-103.0,63.52,-97.81,63.48,-98.07,59.0,-103.0,69.3,-97.81,72.0,-103.0,69.34,-98.07,59.0,-90.0,63.52,-97.81,59.0,-103.0,72.0,-103.0,69.3,-97.81,72.0,-90.0,63.52,-97.81,59.0,-90.0,63.64,-97.57,72.0,-90.0,69.3,-97.81,69.18,-97.57,63.83,-97.38,63.64,-97.57,59.0,-90.0,72.0,-90.0,69.18,-97.57,68.99,-97.38,64.07,-97.26,63.83,-97.38,59.0,-90.0,68.75,-97.26,72.0,-90.0,68.99,-97.38,64.33,-97.22,64.07,-97.26,59.0,-90.0,68.49,-97.22,72.0,-90.0,68.75,-97.26,72.0,-90.0,64.33,-97.22,59.0,-90.0,64.33,-97.22,72.0,-90.0,68.49,-97.22],[59,-90],[59,-77],[59,-64,72.0,-56.82,72.0,-64.0,59.0,-64.0,59.0,-64.0,59.0,-51.84,72.0,-56.82],[72,-155,80.71,-142.0,72.0,-150.21,72.0,-142.0,72.0,-150.21,80.71,-142.0,76.77,-152.26],[72,-142,80.71,-142.0,72.0,-142.0,72.0,-129.0,72.0,-129.0,85.0,-129.0,85.0,-130.81,85.0,-130.81,80.71,-142.0,72.0,-129.0],[72,-129],[72,-116],[72,-103],[72,-90],[72,-77],[72,-64,85.0,-61.79,85.0,-64.0,72.0,-64.0,72.0,-64.0,72.0,-56.82,85.0,-61.79],[85,-142,85.0,-130.81,85.0,-129.0,85.69,-129.0],[85,-129,85.69,-129.0,85.0,-129.0,85.0,-116.0,85.0,-116.0,90.68,-116.0,85.69,-129.0],[85,-116,90.68,-116.0,85.0,-116.0,85.0,-103.0,85.0,-103.0,95.67,-103.0,90.68,-116.0],[85,-103,98.0,-96.92,85.0,-103.0,85.0,-90.0,85.0,-90.0,98.0,-90.0,98.0,-96.92,85.0,-103.0,98.0,-96.92,95.67,-103.0],[85,-90],[85,-77,90.78,-64.0,98.0,-77.0,85.0,-77.0,85.0,-77.0,85.0,-64.0,90.78,-64.0,98.0,-77.0,90.78,-64.0,98.0,-66.76],[85,-64,90.78,-64.0,85.0,-64.0,85.0,-61.79],[98,-103,98.0,-96.92,98.0,-90.0,100.66,-90.0],[98,-90,100.66,-90.0,98.0,-90.0,98.0,-77.0,98.0,-77.0,105.64,-77.0,100.66,-90.0],[98,-77,98.0,-66.76,105.64,-77.0,98.0,-77.0,105.64,-77.0,98.0,-66.76,108.09,-70.62]]},{"shell":[76.62,-150.8,107.18,-70.83,48.34,-48.69,45.06,-58.19,35.97,-54.92,35.4,-55.11,28.49,-81.43,26.64,-80.88,28.44,-78.54,28.64,-76.23,31.65,-64.7,4.29,-53.87,4.35,-40.63,3.22,-28.91,1.22,-17.9,0.28,-16.32,-2.9,-15.81,-5.19,-14.81,-8.75,-11.59,-17.16,-15.52,-26.84,-21.72,-35.66,-28.39,-41.95,-34.35,-47.94,-41.84,-51.83,-48.78,-52.12,-50.02,-51.42,-53.85,-52.26,-58.43,-46.57,-63.05,-38.06,-68.22,-37.09,-77.89,-35.33,-81.24,-32.03,-83.07,-7.19,-86.07,-5.65,-88.03,-3.14,-89.9,0.32,-91.03,0.78,-91.83,20.98,-101.15,21.88,-100.74,24.57,-94.03,25.43,-94.28,14.59,-123.98,76.06,-150.94],"units":[["3-15","","",[26.73,-77.68,29.95,-65.63,3.98,-55.5,3.63,-61.17,9.47,-62.28,13.5,-64.15,16.69,-67.25,20.91,-74.15,23.4,-76.21],6,23.73,-68.8,5.19,[]],["3-14","Спортмастер","8",[1.75,-60.87,2.3,-42.2,-0.7,-18.82,-5.93,-17.41,-7.94,-16.03,-9.46,-14.15,-16.1,-17.79,-24.35,-23.0,-35.69,-31.56,-43.81,-40.08,-47.13,-44.69,-49.92,-49.65,-49.1,-53.57,-49.99,-57.87,-39.41,-64.71,-31.12,-69.01,-29.58,-66.26,-27.62,-64.21,-25.22,-62.7,-22.15,-61.64,-12.87,-60.64],18,-17.2,-41.79,19.2,[]],["3-13","","",[20.73,-99.22,23.41,-92.4,19.41,-87.34,16.44,-79.77,13.66,-74.34,11.54,-71.35,9.71,-69.75,6.78,-68.35,3.59,-67.76,-6.53,-68.72,-14.46,-70.48,-19.27,-73.5,-9.1,-75.41,-5.37,-71.3,-1.42,-69.28,3.43,-68.96,6.19,-69.62,8.38,-70.7,10.73,-72.93,12.54,-76.1,13.41,-79.64,13.22,-82.89,12.11,-85.93,10.36,-88.17,7.37,-90.27,3.94,-91.54],22,15.16,-90.74,5.37,[]]],"carts":[],"food":[["DA VINCE Gelato",[33.44,-88.91,34.43,-88.62,36.15,-84.09,35.59,-83.38,33.31,-82.49,32.63,-82.94,30.96,-87.27,31.4,-88.03]],["Yogurtissimo",[39.6,-82.83,41.17,-82.81,41.91,-81.06,41.71,-80.44,35.61,-77.75,34.73,-77.81,33.13,-81.72,33.35,-82.34,36.27,-83.64]],["DA VINCE Pizza",[48.13,-86.25,49.12,-85.97,50.34,-82.84,50.14,-82.22,44.54,-79.75,43.88,-79.86,43.33,-80.74,42.02,-80.89,41.31,-82.63,41.59,-83.44]],["DA VINCE Pasta",[49.8,-81.98,50.8,-81.69,51.88,-78.93,51.75,-78.3,46.12,-75.78,45.45,-75.87,44.19,-78.77,44.23,-79.41]],["Картошечка",[54.85,-57.36,51.95,-65.03,52.56,-65.7,56.2,-67.08,56.69,-66.69,59.6,-59.02,59.21,-58.45,55.81,-57.0]],["КОСТЕР",[61.6,-60.72,62.04,-61.67,67.27,-63.75,67.78,-63.39,69.54,-58.67,68.95,-57.98,63.73,-55.98,63.29,-56.41]],["Bumpl",[97.68,-90.33,99.13,-87.27,98.99,-86.63,92.9,-83.92,92.04,-84.05,90.68,-87.38,90.83,-88.01,96.69,-90.63]],["Не Томи",[32.7,-103.55,25.88,-100.86,25.43,-101.29,23.38,-107.01,23.88,-107.51,30.69,-110.2,31.14,-109.77,33.22,-104.48]],["Хотеть Невредно",[25.33,-114.19,23.55,-118.9,24.1,-119.61,26.6,-120.5,27.09,-120.11,28.87,-115.4,28.53,-114.81,26.29,-113.83]],["Fire food",[24.64,-121.26,22.51,-126.98,23.14,-127.64,27.47,-129.29,27.94,-128.89,30.27,-122.57,29.82,-122.04,23.27,-119.49,23.31,-119.89,24.56,-120.62]],["Kirin",[32.19,-130.71,34.53,-124.37,34.07,-123.84,30.86,-122.58,30.3,-122.9,27.9,-129.22,28.27,-129.8,31.23,-131.07]],["ПолБыка",[40.78,-134.36,43.12,-128.06,42.7,-127.52,39.06,-126.13,38.58,-126.53,36.23,-132.82,36.65,-133.37,39.82,-134.72]],["Суши-Маркет",[51.34,-138.85,53.67,-132.51,53.21,-131.98,50.01,-130.72,49.45,-131.03,47.04,-137.36,47.42,-137.93,50.37,-139.21]],["Бистро 54°",[55.89,-140.79,58.24,-134.47,57.79,-133.93,54.14,-132.54,53.66,-132.93,51.32,-139.25,51.76,-139.79,54.94,-141.14]],["Daruma",[65.31,-129.22,63.3,-134.34,64.54,-134.97,64.9,-135.76,61.9,-143.66,62.27,-144.24,65.23,-145.42,65.88,-144.93,69.44,-135.65,67.06,-130.63,67.09,-129.37,66.03,-128.81]],["Фронтир",[66.83,-92.59,68.06,-92.08,68.83,-91.08,71.44,-84.38,71.36,-82.44,70.4,-80.34,69.16,-79.2,63.93,-76.96,61.6,-76.97,59.56,-77.87,58.58,-78.98,55.94,-85.66,55.91,-87.16,57.19,-89.13,58.76,-90.29,64.0,-92.5]],["УКИЁ",[87.05,-85.76,87.5,-86.72,89.76,-87.68,90.44,-87.62,91.87,-83.73,89.31,-82.39,88.61,-82.35]],["Рыба-Агонь",[51.36,-78.0,52.36,-77.72,54.0,-72.98,48.5,-70.38,47.61,-70.38,45.74,-74.83,45.81,-75.46]],["Папоротник",[61.36,-135.44,59.09,-134.49,58.28,-134.75,55.88,-140.84,56.18,-141.64,58.67,-142.72,59.48,-142.45,61.88,-136.37]],["Лепим и Варим",[38.58,-126.53,38.14,-125.57,35.42,-124.42,34.75,-124.51,32.19,-130.71,32.27,-131.35,35.35,-132.82,36.02,-132.73]],["Король Шампиньон",[55.79,-67.08,50.36,-64.79,49.57,-65.09,47.89,-69.83,48.38,-70.33,54.06,-72.57,54.54,-72.17,56.2,-67.64]],["#ЗАВТРА'К 7:45",[73.56,-137.4,74.89,-136.55,76.23,-136.47,77.29,-134.19,77.1,-133.56,68.11,-129.64,67.27,-129.84,67.06,-130.64,69.53,-135.61]],["За Хинкали",[47.08,-137.04,49.42,-130.7,48.96,-130.17,43.48,-128.08,43.06,-128.54,40.8,-134.89,46.12,-137.4]],["Вайтнауэр Филипп",[84.83,-93.02,84.38,-92.07,76.41,-88.89,75.96,-89.31,73.47,-96.03,73.93,-96.56,81.91,-99.75,82.36,-99.32]],["Белый Тигр",[22.1,-112.05,28.91,-114.74,29.36,-114.32,30.64,-110.76,29.99,-110.11,23.41,-107.44,22.88,-107.79,21.58,-111.12]],["Pho Bo",[83.01,-70.08,84.89,-65.39,84.69,-64.76,77.71,-61.7,76.82,-61.73,74.89,-66.38,75.15,-67.2,82.39,-70.28]],["MET TEA",[83.68,-85.1,86.18,-86.15,86.84,-86.04,88.24,-82.75,88.2,-82.12,85.37,-80.72,84.68,-80.73,83.16,-84.17]],["Гнездо",[82.92,-84.78,84.62,-80.45,83.81,-80.0,83.52,-79.39,84.84,-75.61,84.42,-75.06,81.9,-74.1,81.36,-74.43,78.31,-82.31,78.83,-83.04]]],"stage":[71.69,-64.66],"tables":[[31,-119],[31,-99],[31,-94],[37,-119],[37,-114],[37,-109],[37,-104],[37,-99],[37,-94],[37,-74],[37,-69],[37,-64],[43,-124],[43,-119],[43,-114],[43,-109],[43,-104],[43,-99],[43,-94],[43,-89],[43,-74],[43,-69],[43,-64],[49,-124],[49,-119],[49,-114],[49,-109],[49,-104],[49,-99],[49,-94],[49,-89],[49,-59],[55,-129],[55,-124],[55,-119],[55,-114],[55,-109],[55,-104],[55,-99],[55,-94],[55,-79],[61,-129],[61,-124],[61,-119],[61,-114],[61,-74],[61,-69],[67,-124],[67,-119],[67,-114],[67,-74],[67,-69],[73,-144],[73,-124],[73,-119],[73,-114],[73,-89],[73,-79],[73,-74],[79,-129],[79,-124],[79,-119],[79,-114],[79,-109],[85,-119],[85,-114],[85,-109],[85,-104],[85,-89],[91,-104],[91,-99],[91,-94],[91,-79],[91,-74],[91,-69],[97,-79],[97,-74],[103,-74]],"lamps":[[-42,-61],[-42,-52],[-42,-43],[-33,-79],[-33,-70],[-33,-61],[-33,-52],[-33,-43],[-33,-34],[-24,-79],[-24,-70],[-24,-61],[-24,-52],[-24,-43],[-24,-34],[-24,-25],[-15,-79],[-15,-70],[-15,-61],[-15,-52],[-15,-43],[-15,-34],[-15,-25],[-15,-16],[-6,-79],[-6,-70],[-6,-61],[-6,-52],[-6,-43],[-6,-34],[-6,-25],[-6,-16],[3,-88],[3,-79],[3,-70],[3,-61],[3,-52],[3,-43],[12,-88],[12,-79],[12,-70],[12,-61],[21,-124],[21,-115],[21,-97],[21,-88],[21,-79],[21,-70],[30,-124],[30,-115],[30,-106],[30,-97],[30,-88],[39,-133],[39,-124],[39,-115],[39,-106],[39,-97],[39,-88],[39,-79],[39,-70],[39,-61],[48,-133],[48,-124],[48,-115],[48,-106],[48,-97],[48,-88],[48,-79],[48,-70],[48,-61],[57,-133],[57,-124],[57,-115],[57,-106],[57,-97],[57,-88],[57,-79],[57,-70],[57,-61],[66,-142],[66,-133],[66,-124],[66,-115],[66,-88],[66,-79],[66,-70],[66,-61],[75,-142],[75,-133],[75,-124],[75,-115],[75,-97],[75,-88],[75,-79],[75,-70],[75,-61],[84,-124],[84,-115],[84,-106],[84,-97],[84,-88],[84,-79],[84,-70],[93,-97],[93,-88],[93,-79],[93,-70],[102,-79],[102,-70]],"holes":[[68.49,-106.39,68.75,-106.35,68.99,-106.23,69.18,-106.04,69.3,-105.8,69.34,-105.54,69.34,-98.07,69.3,-97.81,69.18,-97.57,68.99,-97.38,68.75,-97.26,68.49,-97.22,64.33,-97.22,64.07,-97.26,63.83,-97.38,63.64,-97.57,63.52,-97.81,63.48,-98.07,63.48,-105.54,63.52,-105.8,63.64,-106.04,63.83,-106.23,64.07,-106.35,64.33,-106.39],[8.42,-80.5,8.36,-79.65,8.19,-78.81,7.92,-78.0,7.54,-77.23,7.07,-76.52,6.5,-75.88,5.86,-75.31,5.15,-74.84,4.38,-74.46,3.57,-74.19,2.73,-74.02,1.88,-73.96,1.02,-74.02,0.18,-74.19,-0.63,-74.46,-1.39,-74.84,-2.1,-75.31,-2.75,-75.88,-3.31,-76.52,-3.79,-77.23,-4.17,-78.0,-4.44,-78.81,-4.61,-79.65,-4.66,-80.5,-4.61,-81.36,-4.44,-82.2,-4.17,-83.01,-3.79,-83.77,-3.31,-84.48,-2.75,-85.13,-2.1,-85.69,-1.39,-86.17,-0.63,-86.55,0.18,-86.82,1.02,-86.99,1.88,-87.04,2.73,-86.99,3.57,-86.82,4.38,-86.55,5.15,-86.17,5.86,-85.69,6.5,-85.13,7.07,-84.48,7.54,-83.77,7.92,-83.01,8.19,-82.2,8.36,-81.36]],"floor":[[-53,-73,-46.57,-63.05,-50.33,-60.0,-40.0,-60.0,-40.0,-60.0,-40.0,-67.04,-46.57,-63.05],[-53,-60,-50.83,-47.0,-52.12,-50.02,-51.83,-48.78,-51.42,-53.85,-50.83,-47.0,-40.0,-47.0,-51.42,-53.85,-40.0,-60.0,-50.33,-60.0,-50.33,-60.0,-52.26,-58.43,-51.42,-53.85,-52.12,-50.02,-50.83,-47.0,-51.42,-53.85,-40.0,-60.0,-51.42,-53.85,-40.0,-47.0],[-53,-47,-40.0,-34.0,-41.95,-34.35,-41.58,-34.0,-41.95,-34.35,-40.0,-34.0,-40.0,-47.0,-40.0,-47.0,-50.83,-47.0,-47.94,-41.84,-41.95,-34.35,-40.0,-47.0,-47.94,-41.84],[-53,-34,-40.0,-32.5,-40.0,-34.0,-41.58,-34.0],[-40,-86,-27.0,-73.0,-35.33,-81.24,-37.09,-77.89,-37.09,-77.89,-37.58,-73.0,-27.0,-73.0,-27.0,-73.0,-27.0,-83.68,-32.03,-83.07,-35.33,-81.24,-27.0,-73.0,-32.03,-83.07],[-40,-73,-38.06,-68.22,-40.0,-67.04,-40.0,-60.0,-38.06,-68.22,-27.0,-60.0,-27.0,-73.0,-27.0,-73.0,-37.58,-73.0,-38.06,-68.22,-27.0,-60.0,-38.06,-68.22,-40.0,-60.0],[-40,-60],[-40,-47],[-40,-34,-35.66,-28.39,-27.0,-21.84,-27.0,-34.0,-35.66,-28.39,-40.0,-34.0,-40.0,-32.5,-40.0,-34.0,-35.66,-28.39,-27.0,-34.0],[-27,-86,-27.0,-83.68,-27.0,-73.0,-14.0,-73.0,-14.0,-73.0,-14.0,-85.25,-27.0,-83.68],[-27,-73],[-27,-60],[-27,-47],[-27,-34,-14.0,-34.0,-25.72,-21.0,-14.0,-21.0,-25.72,-21.0,-14.0,-34.0,-27.0,-34.0,-27.0,-34.0,-27.0,-21.84,-26.84,-21.72,-25.72,-21.0,-27.0,-34.0,-26.84,-21.72],[-27,-21,-17.16,-15.52,-14.0,-14.04,-14.0,-21.0,-14.0,-21.0,-25.72,-21.0,-17.16,-15.52],[-14,-99,-1.64,-86.0,-5.65,-88.03,-7.19,-86.07,-7.19,-86.07,-7.77,-86.0,-1.64,-86.0,-3.14,-89.9,-1.0,-86.36,-1.0,-90.6,-1.64,-86.0,-3.14,-89.9,-5.65,-88.03,-1.0,-86.36,-3.14,-89.9,-1.39,-86.17,-1.39,-86.17,-3.14,-89.9,-1.64,-86.0],[-14,-86,-2.75,-75.88,-1.0,-73.0,-2.1,-75.31,-1.0,-73.0,-1.0,-74.65,-1.39,-74.84,-2.1,-85.69,-1.64,-86.0,-7.77,-86.0,-1.0,-73.0,-1.39,-74.84,-2.1,-75.31,-2.75,-85.13,-2.1,-85.69,-7.77,-86.0,-1.0,-73.0,-2.75,-75.88,-14.0,-73.0,-3.31,-84.48,-2.75,-85.13,-7.77,-86.0,-3.31,-76.52,-14.0,-73.0,-2.75,-75.88,-3.79,-83.77,-3.31,-84.48,-7.77,-86.0,-3.79,-77.23,-14.0,-73.0,-3.31,-76.52,-4.17,-83.01,-3.79,-83.77,-7.77,-86.0,-4.17,-78.0,-14.0,-73.0,-3.79,-77.23,-4.44,-82.2,-4.17,-83.01,-7.77,-86.0,-4.44,-78.81,-14.0,-73.0,-4.17,-78.0,-4.61,-81.36,-4.44,-82.2,-7.77,-86.0,-4.61,-79.65,-14.0,-73.0,-4.44,-78.81,-4.66,-80.5,-4.61,-81.36,-7.77,-86.0,-14.0,-73.0,-4.61,-79.65,-14.0,-85.25,-14.0,-85.25,-4.66,-80.5,-7.77,-86.0,-4.66,-80.5,-14.0,-85.25,-4.61,-79.65],[-14,-73],[-14,-60],[-14,-47],[-14,-34],[-14,-21,-2.9,-15.81,-1.0,-16.11,-1.0,-21.0,-5.19,-14.81,-14.0,-21.0,-14.0,-14.04,-14.0,-14.04,-8.75,-11.59,-5.19,-14.81,-5.19,-14.81,-2.9,-15.81,-1.0,-21.0,-14.0,-21.0,-5.19,-14.81,-1.0,-21.0],[-1,-99,-0.63,-86.55,-1.0,-90.6,-1.0,-86.36,5.15,-86.17,5.4,-86.0,12.0,-86.0,3.57,-86.82,0.78,-91.83,2.73,-86.99,0.18,-86.82,-1.0,-90.6,-0.63,-86.55,12.0,-97.01,5.15,-86.17,12.0,-86.0,1.02,-86.99,-1.0,-90.6,0.18,-86.82,5.15,-86.17,12.0,-97.01,4.38,-86.55,-1.0,-90.6,1.02,-86.99,0.32,-91.03,0.78,-91.83,4.38,-86.55,12.0,-97.01,1.88,-87.04,0.32,-91.03,1.02,-86.99,4.38,-86.55,0.78,-91.83,3.57,-86.82,2.73,-86.99,0.32,-91.03,1.88,-87.04,0.32,-91.03,2.73,-86.99,0.78,-91.83],[-1,-86,-0.63,-74.46,-1.0,-74.65,-1.0,-73.0,12.0,-86.0,5.4,-86.0,5.86,-85.69,0.18,-74.19,-0.63,-74.46,-1.0,-73.0,12.0,-86.0,5.86,-85.69,6.5,-85.13,1.02,-74.02,0.18,-74.19,-1.0,-73.0,12.0,-86.0,6.5,-85.13,7.07,-84.48,1.88,-73.96,1.02,-74.02,-1.0,-73.0,12.0,-86.0,7.07,-84.48,7.54,-83.77,2.73,-74.02,1.88,-73.96,-1.0,-73.0,12.0,-86.0,7.54,-83.77,7.92,-83.01,12.0,-73.0,2.73,-74.02,-1.0,-73.0,8.19,-82.2,12.0,-86.0,7.92,-83.01,2.73,-74.02,12.0,-73.0,3.57,-74.19,8.36,-81.36,12.0,-86.0,8.19,-82.2,4.38,-74.46,3.57,-74.19,12.0,-73.0,8.42,-80.5,12.0,-86.0,8.36,-81.36,5.15,-74.84,4.38,-74.46,12.0,-73.0,8.36,-79.65,12.0,-86.0,8.42,-80.5,5.86,-75.31,5.15,-74.84,12.0,-73.0,12.0,-86.0,8.36,-79.65,12.0,-73.0,6.5,-75.88,5.86,-75.31,12.0,-73.0,12.0,-73.0,8.36,-79.65,8.19,-78.81,7.07,-76.52,6.5,-75.88,12.0,-73.0,12.0,-73.0,8.19,-78.81,7.92,-78.0,7.54,-77.23,7.07,-76.52,12.0,-73.0,12.0,-73.0,7.92,-78.0,7.54,-77.23],[-1,-73],[-1,-60,4.29,-53.87,12.0,-56.92,12.0,-60.0,4.29,-53.87,-1.0,-47.0,4.32,-47.0,4.29,-53.87,12.0,-60.0,-1.0,-60.0,-1.0,-47.0,4.29,-53.87,-1.0,-60.0],[-1,-47,4.35,-40.63,4.32,-47.0,-1.0,-47.0,4.35,-40.63,-1.0,-34.0,3.71,-34.0,-1.0,-34.0,4.35,-40.63,-1.0,-47.0],[-1,-34,3.22,-28.91,3.71,-34.0,-1.0,-34.0,3.22,-28.91,-1.0,-21.0,1.78,-21.0,-1.0,-21.0,3.22,-28.91,-1.0,-34.0],[-1,-21,-1.0,-21.0,1.22,-17.9,1.78,-21.0,1.22,-17.9,-1.0,-21.0,-1.0,-16.11,1.22,-17.9,-1.0,-16.11,0.28,-16.32],[12,-138,16.92,-125.0,25.0,-125.0,25.0,-128.55],[12,-125,25.0,-125.0,18.96,-112.0,25.0,-112.0,18.96,-112.0,25.0,-125.0,16.92,-125.0,18.96,-112.0,16.92,-125.0,14.59,-123.98],[12,-112,23.71,-99.0,25.0,-99.0,25.0,-112.0,25.0,-112.0,18.96,-112.0,23.71,-99.0,22.58,-99.0,20.98,-101.15,16.32,-99.0,20.98,-101.15,22.58,-99.0,21.88,-100.74],[12,-99,25.0,-95.46,25.0,-99.0,23.71,-99.0,24.57,-94.03,22.58,-99.0,16.32,-99.0,16.32,-99.0,12.0,-97.01,12.0,-86.0,24.57,-94.03,25.0,-86.0,25.0,-94.16,24.57,-94.03,16.32,-99.0,12.0,-86.0,25.0,-86.0,24.57,-94.03,12.0,-86.0],[12,-86],[12,-73,19.78,-60.0,25.0,-73.0,12.0,-73.0,12.0,-73.0,12.0,-60.0,19.78,-60.0,25.0,-73.0,19.78,-60.0,25.0,-62.07],[12,-60,19.78,-60.0,12.0,-60.0,12.0,-56.92],[25,-138,25.0,-128.55,25.0,-125.0,38.0,-125.0,38.0,-125.0,38.0,-134.25,25.0,-128.55],[25,-125],[25,-112],[25,-99,25.43,-94.28,25.0,-94.16,25.0,-86.0,25.43,-94.28,38.0,-86.0,38.0,-99.0,38.0,-99.0,25.0,-99.0,25.0,-95.46,38.0,-86.0,25.43,-94.28,25.0,-86.0,38.0,-99.0,25.0,-95.46,25.43,-94.28],[25,-86,25.0,-73.0,28.44,-78.54,26.64,-80.88,28.49,-81.43,30.7,-73.0,38.0,-73.0,28.49,-81.43,38.0,-86.0,25.0,-86.0,25.0,-73.0,29.48,-73.0,28.64,-76.23,38.0,-86.0,28.49,-81.43,38.0,-73.0,28.44,-78.54,25.0,-73.0,28.64,-76.23,26.64,-80.88,28.49,-81.43,25.0,-86.0,25.0,-86.0,25.0,-73.0,26.64,-80.88],[25,-73,31.65,-64.7,29.48,-73.0,25.0,-73.0,25.0,-73.0,25.0,-62.07,31.65,-64.7,34.12,-60.0,38.0,-60.0,38.0,-73.0,38.0,-73.0,30.7,-73.0,34.12,-60.0],[25,-60,35.4,-55.11,35.97,-54.92,38.0,-55.65,35.4,-55.11,38.0,-60.0,34.12,-60.0,38.0,-60.0,35.4,-55.11,38.0,-55.65],[38,-151,46.56,-138.0,51.0,-138.0,51.0,-139.95],[38,-138,38.0,-134.25,38.0,-125.0,51.0,-125.0,51.0,-125.0,51.0,-138.0,46.56,-138.0,46.56,-138.0,38.0,-134.25,51.0,-125.0],[38,-125],[38,-112],[38,-99],[38,-86],[38,-73],[38,-60,45.06,-58.19,48.34,-48.69,51.0,-49.69,38.0,-60.0,38.0,-55.65,45.06,-58.19,45.06,-58.19,51.0,-49.69,51.0,-60.0,51.0,-60.0,38.0,-60.0,45.06,-58.19],[51,-151,51.0,-139.95,51.0,-138.0,64.0,-138.0,64.0,-138.0,64.0,-145.65,51.0,-139.95],[51,-138],[51,-125],[51,-112,63.83,-106.23,64.0,-106.31,64.0,-112.0,63.48,-105.54,51.0,-112.0,51.0,-99.0,51.0,-99.0,63.48,-99.0,63.48,-105.54,63.64,-106.04,63.83,-106.23,64.0,-112.0,63.52,-105.8,51.0,-112.0,63.48,-105.54,51.0,-112.0,63.64,-106.04,64.0,-112.0,63.64,-106.04,51.0,-112.0,63.52,-105.8],[51,-99,63.48,-98.07,63.48,-99.0,51.0,-99.0,63.64,-97.57,64.0,-86.0,63.83,-97.38,64.0,-86.0,64.0,-97.3,63.83,-97.38,63.52,-97.81,63.48,-98.07,51.0,-99.0,64.0,-86.0,63.64,-97.57,51.0,-86.0,63.64,-97.57,63.52,-97.81,51.0,-99.0,51.0,-86.0,63.64,-97.57,51.0,-99.0],[51,-86],[51,-73],[51,-60,64.0,-54.58,64.0,-60.0,51.0,-60.0,51.0,-60.0,51.0,-49.69,64.0,-54.58],[64,-151,64.0,-145.65,64.0,-138.0,77.0,-138.0,76.06,-150.94,77.0,-149.81,76.62,-150.8,77.0,-149.81,76.06,-150.94,64.0,-145.65,77.0,-149.81,64.0,-145.65,77.0,-138.0],[64,-138],[64,-125],[64,-112,69.34,-105.54,69.34,-99.0,77.0,-99.0,68.75,-106.35,77.0,-112.0,64.0,-112.0,64.0,-112.0,64.0,-106.31,64.07,-106.35,77.0,-112.0,69.34,-105.54,77.0,-99.0,64.0,-112.0,64.07,-106.35,64.33,-106.39,69.34,-105.54,77.0,-112.0,69.3,-105.8,64.0,-112.0,64.33,-106.39,68.49,-106.39,69.3,-105.8,77.0,-112.0,69.18,-106.04,64.0,-112.0,68.49,-106.39,68.75,-106.35,69.18,-106.04,77.0,-112.0,68.99,-106.23,77.0,-112.0,68.75,-106.35,68.99,-106.23],[64,-99,64.07,-97.26,64.0,-97.3,64.0,-86.0,69.18,-97.57,77.0,-99.0,69.3,-97.81,77.0,-99.0,69.34,-99.0,69.34,-98.07,64.33,-97.22,64.07,-97.26,64.0,-86.0,77.0,-99.0,69.34,-98.07,69.3,-97.81,68.49,-97.22,64.33,-97.22,64.0,-86.0,77.0,-99.0,69.18,-97.57,77.0,-86.0,68.75,-97.26,68.49,-97.22,64.0,-86.0,68.99,-97.38,77.0,-86.0,69.18,-97.57,77.0,-86.0,68.75,-97.26,64.0,-86.0,68.75,-97.26,77.0,-86.0,68.99,-97.38],[64,-86],[64,-73],[64,-60,77.0,-59.47,77.0,-60.0,64.0,-60.0,64.0,-60.0,64.0,-54.58,77.0,-59.47],[77,-151,77.0,-149.81,77.0,-138.0,81.51,-138.0],[77,-138,81.51,-138.0,77.0,-138.0,77.0,-125.0,77.0,-125.0,86.48,-125.0,81.51,-138.0],[77,-125,86.48,-125.0,77.0,-125.0,77.0,-112.0,77.0,-112.0,90.0,-112.0,90.0,-115.79,90.0,-115.79,86.48,-125.0,77.0,-112.0],[77,-112],[77,-99],[77,-86],[77,-73,90.0,-64.37,90.0,-73.0,77.0,-73.0,77.0,-73.0,77.0,-60.0,78.4,-60.0,78.4,-60.0,90.0,-64.37,77.0,-73.0],[77,-60,78.4,-60.0,77.0,-60.0,77.0,-59.47],[90,-125,90.0,-115.79,90.0,-112.0,91.45,-112.0],[90,-112,91.45,-112.0,90.0,-112.0,90.0,-99.0,90.0,-99.0,96.42,-99.0,91.45,-112.0],[90,-99,96.42,-99.0,90.0,-99.0,90.0,-86.0,90.0,-86.0,101.38,-86.0,96.42,-99.0],[90,-86,103.0,-81.77,90.0,-86.0,90.0,-73.0,90.0,-73.0,103.0,-73.0,103.0,-81.77,90.0,-86.0,103.0,-81.77,101.38,-86.0],[90,-73,103.0,-69.26,103.0,-73.0,90.0,-73.0,90.0,-73.0,90.0,-64.37,103.0,-69.26],[103,-86,103.0,-81.77,103.0,-73.0,106.35,-73.0],[103,-73,103.0,-69.26,106.35,-73.0,103.0,-73.0,106.35,-73.0,103.0,-69.26,107.18,-70.83]],"roof":[[-53,-73,-46.57,-63.05,-50.33,-60.0,-40.0,-60.0,-40.0,-60.0,-40.0,-67.04,-46.57,-63.05],[-53,-60,-50.83,-47.0,-52.12,-50.02,-51.83,-48.78,-51.42,-53.85,-50.83,-47.0,-40.0,-47.0,-51.42,-53.85,-40.0,-60.0,-50.33,-60.0,-50.33,-60.0,-52.26,-58.43,-51.42,-53.85,-52.12,-50.02,-50.83,-47.0,-51.42,-53.85,-40.0,-60.0,-51.42,-53.85,-40.0,-47.0],[-53,-47,-40.0,-34.0,-41.95,-34.35,-41.58,-34.0,-41.95,-34.35,-40.0,-34.0,-40.0,-47.0,-40.0,-47.0,-50.83,-47.0,-47.94,-41.84,-41.95,-34.35,-40.0,-47.0,-47.94,-41.84],[-53,-34,-40.0,-32.5,-40.0,-34.0,-41.58,-34.0],[-40,-86,-27.0,-73.0,-35.33,-81.24,-37.09,-77.89,-37.09,-77.89,-37.58,-73.0,-27.0,-73.0,-27.0,-73.0,-27.0,-83.68,-32.03,-83.07,-35.33,-81.24,-27.0,-73.0,-32.03,-83.07],[-40,-73,-38.06,-68.22,-40.0,-67.04,-40.0,-60.0,-38.06,-68.22,-27.0,-60.0,-27.0,-73.0,-27.0,-73.0,-37.58,-73.0,-38.06,-68.22,-27.0,-60.0,-38.06,-68.22,-40.0,-60.0],[-40,-60],[-40,-47],[-40,-34,-35.66,-28.39,-27.0,-21.84,-27.0,-34.0,-35.66,-28.39,-40.0,-34.0,-40.0,-32.5,-40.0,-34.0,-35.66,-28.39,-27.0,-34.0],[-27,-86,-27.0,-83.68,-27.0,-73.0,-14.0,-73.0,-14.0,-73.0,-14.0,-85.25,-27.0,-83.68],[-27,-73],[-27,-60],[-27,-47],[-27,-34,-14.0,-34.0,-25.72,-21.0,-14.0,-21.0,-25.72,-21.0,-14.0,-34.0,-27.0,-34.0,-27.0,-34.0,-27.0,-21.84,-26.84,-21.72,-25.72,-21.0,-27.0,-34.0,-26.84,-21.72],[-27,-21,-17.16,-15.52,-14.0,-14.04,-14.0,-21.0,-14.0,-21.0,-25.72,-21.0,-17.16,-15.52],[-14,-99,-1.0,-86.0,-5.65,-88.03,-7.19,-86.07,-7.19,-86.07,-7.77,-86.0,-1.0,-86.0,-1.0,-86.0,-1.0,-90.6,-3.14,-89.9,-5.65,-88.03,-1.0,-86.0,-3.14,-89.9],[-14,-86,-7.77,-86.0,-14.0,-73.0,-1.0,-73.0,-1.0,-73.0,-1.0,-86.0,-7.77,-86.0,-14.0,-73.0,-7.77,-86.0,-14.0,-85.25],[-14,-73],[-14,-60],[-14,-47],[-14,-34],[-14,-21,-2.9,-15.81,-1.0,-16.11,-1.0,-21.0,-5.19,-14.81,-14.0,-21.0,-14.0,-14.04,-14.0,-14.04,-8.75,-11.59,-5.19,-14.81,-5.19,-14.81,-2.9,-15.81,-1.0,-21.0,-14.0,-21.0,-5.19,-14.81,-1.0,-21.0],[-1,-99,0.32,-91.03,-1.0,-90.6,-1.0,-86.0,0.78,-91.83,12.0,-86.0,12.0,-97.01,12.0,-86.0,0.78,-91.83,0.32,-91.03,12.0,-86.0,0.32,-91.03,-1.0,-86.0],[-1,-86],[-1,-73],[-1,-60,4.29,-53.87,12.0,-56.92,12.0,-60.0,4.29,-53.87,-1.0,-47.0,4.32,-47.0,4.29,-53.87,12.0,-60.0,-1.0,-60.0,-1.0,-47.0,4.29,-53.87,-1.0,-60.0],[-1,-47,4.35,-40.63,4.32,-47.0,-1.0,-47.0,4.35,-40.63,-1.0,-34.0,3.71,-34.0,-1.0,-34.0,4.35,-40.63,-1.0,-47.0],[-1,-34,3.22,-28.91,3.71,-34.0,-1.0,-34.0,3.22,-28.91,-1.0,-21.0,1.78,-21.0,-1.0,-21.0,3.22,-28.91,-1.0,-34.0],[-1,-21,-1.0,-21.0,1.22,-17.9,1.78,-21.0,1.22,-17.9,-1.0,-21.0,-1.0,-16.11,1.22,-17.9,-1.0,-16.11,0.28,-16.32],[12,-138,16.92,-125.0,25.0,-125.0,25.0,-128.55],[12,-125,25.0,-125.0,18.96,-112.0,25.0,-112.0,18.96,-112.0,25.0,-125.0,16.92,-125.0,18.96,-112.0,16.92,-125.0,14.59,-123.98],[12,-112,23.71,-99.0,25.0,-99.0,25.0,-112.0,25.0,-112.0,18.96,-112.0,23.71,-99.0,22.58,-99.0,20.98,-101.15,16.32,-99.0,20.98,-101.15,22.58,-99.0,21.88,-100.74],[12,-99,25.0,-95.46,25.0,-99.0,23.71,-99.0,24.57,-94.03,22.58,-99.0,16.32,-99.0,16.32,-99.0,12.0,-97.01,12.0,-86.0,24.57,-94.03,25.0,-86.0,25.0,-94.16,24.57,-94.03,16.32,-99.0,12.0,-86.0,25.0,-86.0,24.57,-94.03,12.0,-86.0],[12,-86],[12,-73,19.78,-60.0,25.0,-73.0,12.0,-73.0,12.0,-73.0,12.0,-60.0,19.78,-60.0,25.0,-73.0,19.78,-60.0,25.0,-62.07],[12,-60,19.78,-60.0,12.0,-60.0,12.0,-56.92],[25,-138,25.0,-128.55,25.0,-125.0,38.0,-125.0,38.0,-125.0,38.0,-134.25,25.0,-128.55],[25,-125],[25,-112],[25,-99,25.43,-94.28,25.0,-94.16,25.0,-86.0,25.43,-94.28,38.0,-86.0,38.0,-99.0,38.0,-99.0,25.0,-99.0,25.0,-95.46,38.0,-86.0,25.43,-94.28,25.0,-86.0,38.0,-99.0,25.0,-95.46,25.43,-94.28],[25,-86,25.0,-73.0,28.44,-78.54,26.64,-80.88,28.49,-81.43,30.7,-73.0,38.0,-73.0,28.49,-81.43,38.0,-86.0,25.0,-86.0,25.0,-73.0,29.48,-73.0,28.64,-76.23,38.0,-86.0,28.49,-81.43,38.0,-73.0,28.44,-78.54,25.0,-73.0,28.64,-76.23,26.64,-80.88,28.49,-81.43,25.0,-86.0,25.0,-86.0,25.0,-73.0,26.64,-80.88],[25,-73,31.65,-64.7,29.48,-73.0,25.0,-73.0,25.0,-73.0,25.0,-62.07,31.65,-64.7,34.12,-60.0,38.0,-60.0,38.0,-73.0,38.0,-73.0,30.7,-73.0,34.12,-60.0],[25,-60,35.4,-55.11,35.97,-54.92,38.0,-55.65,35.4,-55.11,38.0,-60.0,34.12,-60.0,38.0,-60.0,35.4,-55.11,38.0,-55.65],[38,-151,46.56,-138.0,51.0,-138.0,51.0,-139.95],[38,-138,38.0,-134.25,38.0,-125.0,51.0,-125.0,51.0,-125.0,51.0,-138.0,46.56,-138.0,46.56,-138.0,38.0,-134.25,51.0,-125.0],[38,-125],[38,-112],[38,-99],[38,-86],[38,-73],[38,-60,45.06,-58.19,48.34,-48.69,51.0,-49.69,38.0,-60.0,38.0,-55.65,45.06,-58.19,45.06,-58.19,51.0,-49.69,51.0,-60.0,51.0,-60.0,38.0,-60.0,45.06,-58.19],[51,-151,51.0,-139.95,51.0,-138.0,64.0,-138.0,64.0,-138.0,64.0,-145.65,51.0,-139.95],[51,-138],[51,-125],[51,-112,63.83,-106.23,64.0,-106.31,64.0,-112.0,63.48,-105.54,51.0,-112.0,51.0,-99.0,51.0,-99.0,63.48,-99.0,63.48,-105.54,63.64,-106.04,63.83,-106.23,64.0,-112.0,63.52,-105.8,51.0,-112.0,63.48,-105.54,51.0,-112.0,63.64,-106.04,64.0,-112.0,63.64,-106.04,51.0,-112.0,63.52,-105.8],[51,-99,63.48,-98.07,63.48,-99.0,51.0,-99.0,63.64,-97.57,64.0,-86.0,63.83,-97.38,64.0,-86.0,64.0,-97.3,63.83,-97.38,63.52,-97.81,63.48,-98.07,51.0,-99.0,64.0,-86.0,63.64,-97.57,51.0,-86.0,63.64,-97.57,63.52,-97.81,51.0,-99.0,51.0,-86.0,63.64,-97.57,51.0,-99.0],[51,-86],[51,-73],[51,-60,64.0,-54.58,64.0,-60.0,51.0,-60.0,51.0,-60.0,51.0,-49.69,64.0,-54.58],[64,-151,64.0,-145.65,64.0,-138.0,77.0,-138.0,76.06,-150.94,77.0,-149.81,76.62,-150.8,77.0,-149.81,76.06,-150.94,64.0,-145.65,77.0,-149.81,64.0,-145.65,77.0,-138.0],[64,-138],[64,-125],[64,-112,74.18,-105.54,74.18,-99.0,77.0,-99.0,64.0,-112.0,64.0,-106.31,64.07,-106.35,77.0,-112.0,74.18,-105.54,77.0,-99.0,64.33,-106.39,64.0,-112.0,64.07,-106.35,74.18,-105.54,77.0,-112.0,74.14,-105.8,73.33,-106.39,64.0,-112.0,64.33,-106.39,74.02,-106.04,74.14,-105.8,77.0,-112.0,64.0,-112.0,73.33,-106.39,77.0,-112.0,73.83,-106.23,74.02,-106.04,77.0,-112.0,77.0,-112.0,73.33,-106.39,73.59,-106.35,73.59,-106.35,73.83,-106.23,77.0,-112.0],[64,-99,64.07,-97.26,64.0,-97.3,64.0,-86.0,73.83,-97.38,77.0,-99.0,74.02,-97.57,77.0,-99.0,74.18,-99.0,74.18,-98.07,64.33,-97.22,64.07,-97.26,64.0,-86.0,77.0,-99.0,74.18,-98.07,74.14,-97.81,73.33,-97.22,64.33,-97.22,64.0,-86.0,77.0,-99.0,74.14,-97.81,74.02,-97.57,77.0,-86.0,73.33,-97.22,64.0,-86.0,77.0,-99.0,73.83,-97.38,77.0,-86.0,73.33,-97.22,77.0,-86.0,73.59,-97.26,73.59,-97.26,77.0,-86.0,73.83,-97.38],[64,-86],[64,-73],[64,-60,77.0,-59.47,77.0,-60.0,64.0,-60.0,64.0,-60.0,64.0,-54.58,77.0,-59.47],[77,-151,77.0,-149.81,77.0,-138.0,81.51,-138.0],[77,-138,81.51,-138.0,77.0,-138.0,77.0,-125.0,77.0,-125.0,86.48,-125.0,81.51,-138.0],[77,-125,86.48,-125.0,77.0,-125.0,77.0,-112.0,77.0,-112.0,90.0,-112.0,90.0,-115.79,90.0,-115.79,86.48,-125.0,77.0,-112.0],[77,-112],[77,-99],[77,-86],[77,-73,90.0,-64.37,90.0,-73.0,77.0,-73.0,77.0,-73.0,77.0,-60.0,78.4,-60.0,78.4,-60.0,90.0,-64.37,77.0,-73.0],[77,-60,78.4,-60.0,77.0,-60.0,77.0,-59.47],[90,-125,90.0,-115.79,90.0,-112.0,91.45,-112.0],[90,-112,91.45,-112.0,90.0,-112.0,90.0,-99.0,90.0,-99.0,96.42,-99.0,91.45,-112.0],[90,-99,96.42,-99.0,90.0,-99.0,90.0,-86.0,90.0,-86.0,101.38,-86.0,96.42,-99.0],[90,-86,103.0,-81.77,90.0,-86.0,90.0,-73.0,90.0,-73.0,103.0,-73.0,103.0,-81.77,90.0,-86.0,103.0,-81.77,101.38,-86.0],[90,-73,103.0,-69.26,103.0,-73.0,90.0,-73.0,90.0,-73.0,90.0,-64.37,103.0,-69.26],[103,-86,103.0,-81.77,103.0,-73.0,106.35,-73.0],[103,-73,103.0,-69.26,106.35,-73.0,103.0,-73.0,106.35,-73.0,103.0,-69.26,107.18,-70.83]]},{"shell":[107.95,-70.63,47.9,-47.74,46.92,-48.14,43.93,-57.26,34.72,-54.01,34.75,-52.78,34.15,-52.89,24.52,-86.78,11.15,-124.58,76.43,-152.48],"units":[],"carts":[],"lamps":[[21,-124],[21,-115],[21,-106],[30,-124],[30,-115],[30,-106],[30,-97],[30,-88],[30,-79],[39,-133],[39,-124],[39,-115],[39,-106],[39,-79],[39,-70],[39,-61],[48,-133],[48,-124],[48,-115],[48,-79],[48,-70],[48,-61],[48,-52],[57,-142],[57,-133],[57,-124],[57,-115],[57,-79],[57,-70],[57,-61],[66,-142],[66,-133],[66,-124],[66,-115],[66,-88],[66,-79],[66,-70],[66,-61],[75,-142],[75,-133],[75,-124],[75,-88],[75,-79],[75,-70],[75,-61],[84,-124],[84,-88],[84,-79],[84,-70],[93,-97],[93,-88],[93,-79],[93,-70],[102,-79],[102,-70]],"holes":[[73.33,-106.39,73.59,-106.35,73.83,-106.23,74.02,-106.04,74.14,-105.8,74.18,-105.54,74.18,-98.07,74.14,-97.81,74.02,-97.57,73.83,-97.38,73.59,-97.26,73.33,-97.22,64.33,-97.22,64.07,-97.26,63.83,-97.38,63.64,-97.57,63.52,-97.81,63.48,-98.07,63.48,-105.54,63.52,-105.8,63.64,-106.04,63.83,-106.23,64.07,-106.35,64.33,-106.39]],"floor":[[11,-140,16.81,-127.0,24.0,-127.0,24.0,-130.07],[11,-127,16.81,-127.0,14.89,-114.0,24.0,-114.0,24.0,-114.0,24.0,-127.0,16.81,-127.0,14.89,-114.0,16.81,-127.0,11.15,-124.58],[11,-114,19.49,-101.0,24.0,-101.0,24.0,-114.0,24.0,-114.0,14.89,-114.0,19.49,-101.0],[11,-101,24.0,-88.25,24.0,-101.0,19.49,-101.0],[24,-140,24.0,-130.07,24.0,-127.0,37.0,-127.0,37.0,-127.0,37.0,-135.63,24.0,-130.07],[24,-127],[24,-114],[24,-101,24.0,-88.25,37.0,-88.0,37.0,-101.0,37.0,-101.0,24.0,-101.0,24.0,-88.25,37.0,-88.0,24.0,-88.25,24.09,-88.0],[24,-88,37.0,-88.0,27.87,-75.0,37.0,-75.0,24.52,-86.78,37.0,-88.0,24.09,-88.0,27.87,-75.0,37.0,-88.0,24.52,-86.78],[24,-75,31.56,-62.0,37.0,-62.0,37.0,-75.0,37.0,-75.0,27.87,-75.0,31.56,-62.0],[24,-62,34.15,-52.89,34.75,-52.78,34.72,-54.01,34.72,-54.01,37.0,-54.81,37.0,-62.0,34.72,-54.01,31.56,-62.0,34.15,-52.89,31.56,-62.0,34.72,-54.01,37.0,-62.0],[37,-153,47.23,-140.0,50.0,-140.0,50.0,-141.18],[37,-140,37.0,-135.63,37.0,-127.0,50.0,-127.0,50.0,-127.0,50.0,-140.0,47.23,-140.0,47.23,-140.0,37.0,-135.63,50.0,-127.0],[37,-127],[37,-114],[37,-101],[37,-88],[37,-75],[37,-62,43.93,-57.26,46.64,-49.0,50.0,-49.0,43.93,-57.26,37.0,-62.0,37.0,-54.81,43.93,-57.26,50.0,-49.0,50.0,-62.0,37.0,-62.0,43.93,-57.26,50.0,-62.0],[37,-49,50.0,-49.0,47.9,-47.74,50.0,-48.54,47.9,-47.74,50.0,-49.0,46.64,-49.0,47.9,-47.74,46.64,-49.0,46.92,-48.14],[50,-153,50.0,-141.18,50.0,-140.0,63.0,-140.0,63.0,-140.0,63.0,-146.74,50.0,-141.18],[50,-140],[50,-127],[50,-114],[50,-101],[50,-88],[50,-75],[50,-62,63.0,-53.5,63.0,-62.0,50.0,-62.0,50.0,-62.0,50.0,-49.0,51.21,-49.0,51.21,-49.0,63.0,-53.5,50.0,-62.0],[50,-49,51.21,-49.0,50.0,-49.0,50.0,-48.54],[63,-153,63.0,-146.74,63.0,-140.0,76.0,-140.0,76.0,-140.0,76.0,-152.3,63.0,-146.74],[63,-140],[63,-127],[63,-114,74.18,-105.54,74.18,-101.0,76.0,-101.0,63.48,-105.54,63.0,-101.0,63.48,-101.0,74.14,-105.8,74.18,-105.54,76.0,-101.0,63.0,-101.0,63.48,-105.54,63.0,-114.0,74.14,-105.8,76.0,-101.0,76.0,-114.0,63.0,-114.0,63.48,-105.54,63.52,-105.8,74.02,-106.04,74.14,-105.8,76.0,-114.0,63.0,-114.0,63.52,-105.8,63.64,-106.04,73.83,-106.23,74.02,-106.04,76.0,-114.0,63.0,-114.0,63.64,-106.04,63.83,-106.23,73.59,-106.35,73.83,-106.23,76.0,-114.0,64.07,-106.35,63.0,-114.0,63.83,-106.23,73.33,-106.39,73.59,-106.35,76.0,-114.0,64.33,-106.39,63.0,-114.0,64.07,-106.35,63.0,-114.0,73.33,-106.39,76.0,-114.0,73.33,-106.39,63.0,-114.0,64.33,-106.39],[63,-101,63.48,-98.07,63.48,-101.0,63.0,-101.0,74.18,-98.07,76.0,-101.0,74.18,-101.0,63.0,-88.0,63.48,-98.07,63.0,-101.0,74.14,-97.81,76.0,-101.0,74.18,-98.07,63.48,-98.07,63.0,-88.0,63.52,-97.81,76.0,-101.0,74.14,-97.81,76.0,-88.0,63.64,-97.57,63.52,-97.81,63.0,-88.0,76.0,-88.0,74.14,-97.81,74.02,-97.57,63.83,-97.38,63.64,-97.57,63.0,-88.0,76.0,-88.0,74.02,-97.57,73.83,-97.38,64.07,-97.26,63.83,-97.38,63.0,-88.0,73.59,-97.26,76.0,-88.0,73.83,-97.38,64.33,-97.22,64.07,-97.26,63.0,-88.0,73.33,-97.22,76.0,-88.0,73.59,-97.26,73.33,-97.22,64.33,-97.22,63.0,-88.0,76.0,-88.0,73.33,-97.22,63.0,-88.0],[63,-88],[63,-75],[63,-62,76.0,-58.45,76.0,-62.0,63.0,-62.0,63.0,-62.0,63.0,-53.5,76.0,-58.45],[76,-153,76.0,-152.3,76.0,-140.0,81.24,-140.0,81.24,-140.0,76.43,-152.48,76.0,-152.3],[76,-140,81.24,-140.0,76.0,-140.0,76.0,-127.0,76.0,-127.0,86.24,-127.0,81.24,-140.0],[76,-127,89.0,-119.84,76.0,-127.0,76.0,-114.0,76.0,-114.0,89.0,-114.0,89.0,-119.84,76.0,-127.0,89.0,-119.84,86.24,-127.0],[76,-114],[76,-101],[76,-88],[76,-75,85.31,-62.0,89.0,-75.0,76.0,-75.0,76.0,-75.0,76.0,-62.0,85.31,-62.0,89.0,-75.0,85.31,-62.0,89.0,-63.41],[76,-62,85.31,-62.0,76.0,-62.0,76.0,-58.45],[89,-127,89.0,-119.84,89.0,-114.0,91.25,-114.0],[89,-114,91.25,-114.0,89.0,-114.0,89.0,-101.0,89.0,-101.0,96.25,-101.0,91.25,-114.0],[89,-101,96.25,-101.0,89.0,-101.0,89.0,-88.0,89.0,-88.0,101.26,-88.0,96.25,-101.0],[89,-88,102.0,-86.08,89.0,-88.0,89.0,-75.0,89.0,-75.0,102.0,-75.0,102.0,-86.08,89.0,-88.0,102.0,-86.08,101.26,-88.0],[89,-75,102.0,-68.36,102.0,-75.0,89.0,-75.0,89.0,-75.0,89.0,-63.41,102.0,-68.36],[102,-88,102.0,-86.08,102.0,-75.0,106.27,-75.0],[102,-75,102.0,-68.36,106.27,-75.0,102.0,-75.0,106.27,-75.0,102.0,-68.36,107.95,-70.63]],"roof":[[11,-140,16.81,-127.0,24.0,-127.0,24.0,-130.07],[11,-127,16.81,-127.0,24.0,-114.0,24.0,-127.0,14.89,-114.0,16.81,-127.0,11.15,-124.58,24.0,-114.0,16.81,-127.0,14.89,-114.0],[11,-114,19.49,-101.0,24.0,-101.0,24.0,-114.0,24.0,-114.0,14.89,-114.0,19.49,-101.0],[11,-101,24.0,-88.25,24.0,-101.0,19.49,-101.0],[24,-140,24.0,-130.07,24.0,-127.0,37.0,-127.0,37.0,-127.0,37.0,-135.63,24.0,-130.07],[24,-127],[24,-114,35.06,-101.0,37.0,-114.0,24.0,-114.0,24.0,-114.0,24.0,-101.0,35.06,-101.0,37.0,-114.0,35.06,-101.0,37.0,-101.76],[24,-101,24.0,-88.25,35.92,-88.0,31.38,-99.56,31.38,-99.56,35.06,-101.0,24.0,-101.0,35.92,-88.0,24.0,-88.25,24.09,-88.0,24.0,-88.25,31.38,-99.56,24.0,-101.0],[24,-88,37.0,-85.24,27.87,-75.0,37.0,-75.0,24.52,-86.78,37.0,-85.24,35.92,-88.0,35.92,-88.0,24.09,-88.0,24.52,-86.78,37.0,-85.24,24.52,-86.78,27.87,-75.0],[24,-75,31.56,-62.0,37.0,-62.0,37.0,-75.0,37.0,-75.0,27.87,-75.0,31.56,-62.0],[24,-62,34.15,-52.89,34.75,-52.78,34.72,-54.01,34.72,-54.01,37.0,-54.81,37.0,-62.0,34.72,-54.01,31.56,-62.0,34.15,-52.89,31.56,-62.0,34.72,-54.01,37.0,-62.0],[37,-153,47.23,-140.0,50.0,-140.0,50.0,-141.18],[37,-140,37.0,-135.63,37.0,-127.0,50.0,-127.0,50.0,-127.0,50.0,-140.0,47.23,-140.0,47.23,-140.0,37.0,-135.63,50.0,-127.0],[37,-127],[37,-114,50.0,-106.87,50.0,-114.0,37.0,-114.0,37.0,-114.0,37.0,-101.76,50.0,-106.87],[37,-88,39.42,-79.08,37.0,-85.24,37.0,-75.0,39.42,-79.08,50.0,-75.0,50.0,-83.23,50.0,-75.0,39.42,-79.08,37.0,-75.0],[37,-75],[37,-62,43.93,-57.26,46.64,-49.0,50.0,-49.0,43.93,-57.26,37.0,-62.0,37.0,-54.81,43.93,-57.26,50.0,-49.0,50.0,-62.0,37.0,-62.0,43.93,-57.26,50.0,-62.0],[37,-49,50.0,-49.0,47.9,-47.74,50.0,-48.54,47.9,-47.74,50.0,-49.0,46.64,-49.0,47.9,-47.74,46.64,-49.0,46.92,-48.14],[50,-153,50.0,-141.18,50.0,-140.0,63.0,-140.0,63.0,-140.0,63.0,-146.74,50.0,-141.18],[50,-140],[50,-127],[50,-114,63.0,-111.97,63.0,-114.0,50.0,-114.0,50.0,-114.0,50.0,-106.87,63.0,-111.97],[50,-101,62.15,-88.0,63.0,-88.0,63.0,-88.33],[50,-88,50.0,-83.23,50.0,-75.0,63.0,-75.0,63.0,-75.0,63.0,-88.0,62.15,-88.0,62.15,-88.0,50.0,-83.23,63.0,-75.0],[50,-75],[50,-62,63.0,-53.5,63.0,-62.0,50.0,-62.0,50.0,-62.0,50.0,-49.0,51.21,-49.0,51.21,-49.0,63.0,-53.5,50.0,-62.0],[50,-49,51.21,-49.0,50.0,-49.0,50.0,-48.54],[63,-153,63.0,-146.74,63.0,-140.0,76.0,-140.0,76.0,-140.0,76.0,-152.3,63.0,-146.74],[63,-140],[63,-127,68.18,-114.0,76.0,-127.0,63.0,-127.0,63.0,-127.0,63.0,-114.0,68.18,-114.0,76.0,-127.0,68.18,-114.0,76.0,-117.07],[63,-114,68.18,-114.0,63.0,-114.0,63.0,-111.97],[63,-101,63.0,-88.33,63.0,-88.0,76.0,-88.0,76.0,-88.0,76.0,-93.44,63.0,-88.33],[63,-88],[63,-75],[63,-62,76.0,-58.45,76.0,-62.0,63.0,-62.0,63.0,-62.0,63.0,-53.5,76.0,-58.45],[76,-153,81.24,-140.0,76.0,-152.3,76.0,-140.0,76.0,-152.3,81.24,-140.0,76.43,-152.48],[76,-140,81.24,-140.0,76.0,-140.0,76.0,-127.0,76.0,-127.0,86.24,-127.0,81.24,-140.0],[76,-127,88.16,-121.84,89.0,-119.71,89.0,-119.84,88.16,-121.84,76.0,-127.0,76.0,-117.07,88.16,-121.84,89.0,-119.84,86.24,-127.0,76.0,-127.0,88.16,-121.84,86.24,-127.0],[76,-101,76.0,-93.44,76.0,-88.0,89.0,-88.0,89.0,-88.0,89.0,-98.54,76.0,-93.44],[76,-88],[76,-75,85.31,-62.0,89.0,-75.0,76.0,-75.0,76.0,-75.0,76.0,-62.0,85.31,-62.0,89.0,-75.0,85.31,-62.0,89.0,-63.41],[76,-62,85.31,-62.0,76.0,-62.0,76.0,-58.45],[89,-127,89.0,-119.71,91.25,-114.0,89.0,-119.84,91.25,-114.0,89.0,-119.71,91.24,-114.0],[89,-114,96.13,-101.33,95.27,-101.0,96.25,-101.0,91.62,-113.03,91.25,-114.0,91.24,-114.0],[89,-101,89.0,-88.0,95.27,-101.0,89.0,-98.54,95.27,-101.0,89.0,-88.0,101.26,-88.0,95.27,-101.0,101.26,-88.0,96.25,-101.0],[89,-88,102.0,-86.08,89.0,-88.0,89.0,-75.0,89.0,-75.0,102.0,-75.0,102.0,-86.08,89.0,-88.0,102.0,-86.08,101.26,-88.0],[89,-75,102.0,-68.36,102.0,-75.0,89.0,-75.0,89.0,-75.0,89.0,-63.41,102.0,-68.36],[102,-88,102.0,-86.08,102.0,-75.0,106.27,-75.0],[102,-75,102.0,-68.36,106.27,-75.0,102.0,-75.0,106.27,-75.0,102.0,-68.36,107.95,-70.63]]}];
// END EUROPA METRES
