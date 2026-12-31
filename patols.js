"use strict";
// Patols walks out in +Z. This mesh shares the local origin of the final shot.
function drawPatols(m,t) {
  if(t<3)return;
  const {sin,cos,PI,max,min,sqrt,hypot}=Math;
  const tau=PI*2, mix=(a,b,u)=>a+(b-a)*u;
  const fade=(a,b)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const add=([x,y,z],[u,v,w],k=1)=>[x+k*u,y+k*v,z+k*w];
  const sub=(p,q)=>add(p,q,-1);
  const mid=(p,q,k)=>add(p,sub(q,p),k);
  const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const norm=a=>{const s=1/(hypot(...a)||1);return a.map(v=>v*s)};
  const tone=(c,k)=>min(255,(c>>16)*k)<<16|min(255,(c>>8&255)*k)<<8|min(255,(c&255)*k);
  const fabric=0x252127,soot=0x111016,wool=0xd4cbb9,skin=0xb3ada0,
    bone=0xcebd9a,horn=0x574738,bronze=0xad7f45,coal=0x19161a,rust=0x6a2a23;
  function space([x,y,z],yaw=0,nod=0,roll=0) {
    const ca=cos(yaw),sa=sin(yaw),cb=cos(nod),sb=sin(nod),cr=cos(roll),sr=sin(roll);
    return (u,v,w)=>{
      const h=cb*v-sb*w, depth=sb*v+cb*w, width=u*cr-h*sr;
      return [x+width*ca+depth*sa, y+u*sr+h*cr, z+depth*ca-width*sa];
    };
  }
  function oval(n,place,y,a,b,z=0,x=0,offset=.5) {
    const points=[];
    for(let i=0;i<n;++i){
      const theta=(i+offset)*tau/n;
      points.push(place(x+a*sin(theta),y,z+b*cos(theta)));
    }
    return points;
  }
  function band(lo,hi,color,tex=0,ribs=0){
    for(let i=0,j=lo.length-1;i<lo.length;j=i++){
      const n=norm(cross(sub(lo[i],lo[j]),sub(hi[j],lo[j])));
      const shade=.844+.195*n[1]+.131*n[0]+.095*n[2]+(i%2?-ribs:ribs);
      m.quad(lo[j],lo[i],hi[i],hi[j],tone(color,shade),tex);
    }
  }
  function cap(ring,p,col,tex=0){
    for(let i=0,j=ring.length-1;i<ring.length;j=i++)m.tri(ring[j],ring[i],p,col,tex);
  }
  function lathe(n,place,sections,tex=0){
    let previous;
    for(const [y,x,z,d,col,u=0] of sections){
      const ring=oval(n,place,y,x,z,d,u);
      if(previous)band(previous,ring,col,tex);
      previous=ring;
    }
    return previous;
  }
  // An oriented cross-section. Parallel transport keeps a long sleeve from
  // flipping at the elbow as the wrist passes above the shoulder.
  function section(p,ax,ref,n,width,depth){
    const u=norm(add(ref,ax,-dot(ref,ax))), v=cross(u,ax);
    const loop=[];
    for(let i=0;i<n;i++)loop.push(add(add(p,u,width*sin(i*tau/n)),v,depth*cos(i*tau/n)));
    return loop;
  }
  function taper(a,b,r,R,col,n=5,tex=0) {
    const ax=norm(sub(b,a)),u=Math.abs(ax[0])<.84?[1,0,0]:[0,0,1];
    const lo=section(a,ax,u,n,r,r);
    if(R>0)band(lo,section(b,ax,u,n,R,R),col,tex);
    else cap(lo,b,col,tex);
  }

  // Heel plants and the delayed sway of the upper body.
  const approach=min(1,(t-3)/3.3), pace=1-fade(5.67,6.33);
  const stride=PI*(t-3.19)/1.021;
  const wind=fade(6.39,6.805), swipe=fade(6.8,7.004), trail=fade(7.01,7.34);
  const release=fade(7.32,8.94), ready=wind*(1-swipe), hit=swipe*(1-release);
  const watch=fade(8.51,10.64), gaze=fade(11.25,12.73);
  const breath=sin(t*1.873)+.32*sin(t*3.13);
  const footfall=.043*cos(2*stride-.53)*pace;
  const drift=.062*sin(stride+.55)*pace+.019*sin(t*1.37);
  const z=-4.75+3.516*approach+.077*sin(PI*approach)+.113*hit+.037*watch;
  const y=1.644-footfall-.135*hit-.033*watch+.014*breath;
  const yaw=.127*cos(stride)*pace+.68*ready-.486*hit-.144*watch;
  const hunch=.105+.02*sin(t*1.7)-.142*ready+.231*hit+.093*watch;
  const chest=space([drift,y,z],yaw,hunch,.037*pace*sin(stride)-.092*hit+.054*ready);
  m.shadow(drift,.068,z,2.75,2.15);
  for(const s of [-1,1]){
    let f,footZ;
    if(s<0){
      f=fade(4.21,5.27);
      footZ=-4.69+.71*fade(2.78,3.19)+2.106*f+.228*fade(5.71,6.29);
    }else{
      f=fade(3.21,4.25)+fade(5.29,6.24);
      footZ=-4.98+2.036*fade(3.21,4.25)+2.125*fade(5.29,6.24);
    }
    const lift=.177*Math.abs(sin(f*PI)),footX=.226*s;
    const foot=space([footX,.011+lift,footZ],.145*s);
    const top=lathe(8,foot,[[.012,.133,.244,.081],[.072,.141,.254,.084,0x151318],
      [.159,.126,.218,.088,0x322c2e],[.238,.111,.134,.003,0x30292b],[.558,.128,.136,0,fabric]],5);
    cap(top,foot(0,.558,0),coal);
    taper(foot(0,.441,0),chest(s*.238,-.394,.027),.124,.172,coal,7,5);
    m.shadow(footX,.063,footZ,.71,1.057);
  }
  // Heavy pleated mantle. The train drags behind, raised over the advancing foot.
  const pleats=28;
  function skirtRing(h,w,d,fold,back=0) {
    const ring=[];
    for(let i=0;i<pleats;i++){
      const a=i*tau/pleats, q=1+(i%2?-.079:.071)*fold;
      const wind=sin(a*4+t*2.9)*.033*fold;
      const fore=max(0,cos(a)),flutter=.09*fold;
      const hem=h<.5;
      const px=sin(a)*w*q+wind, pz=cos(a)*d*q+back;
      const Y=h+flutter*(.55+.45*sin(i*8+t*4))+(hem?fore*(.138+.107*sin(stride)*sin(a)*pace):0);
      const loose=[px+drift*.5,Y,z+pz+.097*pace*sin(stride)*sin(a)];
      ring.push(mid(loose,chest(px,h-1.644,pz),max(0,min(1,(h-.44)/.982))));
    }
    return ring;
  }
  const hem=skirtRing(.211,.742,.735,1.21,-.135);
  let layer=hem;
  for(const [h,w,d,fold,k,back] of [
    [.561,.614,.614,1.28,0x262128,-.087],[1.062,.479,.445,1,0x2d272b,-.028],
    [1.49,.397,.328,.87,0x2b262d,0],[1.729,.351,.291,.58,0x201c24,0],
    [2.209,.482,.328,.47,0x28232c,-.01],[2.423,.664,.356,.41,0x2d2830,-.045],
    [2.536,.612,.322,.24,0x352e30,-.063],[2.674,.227,.232,.13,0x241e24,.021]]){
    const next=skirtRing(h,w,d,fold,back);
    band(layer,next,k,5,.11);
    layer=next;
  }
  cap(layer,chest(0,1.053,.024),soot);
  for(let i=0;i<pleats;i++){
    const a=hem[i],b=hem[(i+1)%pleats],u=mid(a,b,.352+.26*sin(i*9.7));
    u[1]=.024+.146*(1+sin(7.153*i))*.5;
    u[2]-=.121+.091*sin(i*2+t*3);
    m.tri(a,b,u,i%2?0x2c252c:0x15141b,5);
  }
  // The funeral stole and the ceremonial bindings across the chest.
  for(const s of [-1,1]){
    const C=(x,y,z)=>chest(x*s,y,z);
    const tabs=[[.202,.941,.222,.108],[.354,.819,.278,.167],[.303,.611,.293,.154],
      [.218,.159,.289,.139],[.217,-.249,.321,.145]];
    let last;
    for(const [x,h,d,w] of tabs){
      const a=C(x-w/2,h,d+.036),b=C(x+w/2,h,d-.028);
      if(last) {
        const [p,q]=last;
        m.quad(p,q,b,a,0x582e2e,5);
        m.quad(add(p,[0,0,.006]),add(mid(p,q,.137),[0,0,.006]),
          add(mid(a,b,.137),[0,0,.006]),add(a,[0,0,.006]),bronze);
      }
      last=[a,b];
    }
    const f=[s*.285+.035*sin(t*2.44),.671,z+.577];
    m.tri(last[0],last[1],f,0x512d31,5);
    // Bone ribs arc out across the folds, dark tips under the beard.
    for(let i=0;i<5;i++){
      const h=.701-i*.114,u=.487-.043*i;
      const a=C(u,h+.025,.154),b=C(.68*u,h-.067,.311),c=C(.067,h-.156,.363-.009*i);
      taper(a,b,.028,.032,bone,5);
      taper(b,c,.032,0,i%2?0xd4bd94:0x968267,6);
    }
    for(let j=0;j<4;j++){
      const x=.079+.086*j, zz=.345-.039*j;
      const a=C(x,-.041,zz),b=C(x+.012,-.093,zz+.026);
      taper(a,b,.048,.036,bone,5);
      taper(b,C(x+.043,-.232-.052*cos(j),zz+.093),.039,0,0xb9a382,5);
    }
  }
  lathe(14,chest,[[-.044,.412,.357,0],[.071,.406,.34,0,0x58372d]],5);
  const clasp=chest(0,.009,.362);
  for(let i=0;i<10;i++){
    const point=(k,r)=>add(clasp,[r*sin(tau*k/10),r*cos(tau*k/10),.018]);
    m.quad(point(i,.105),point(i+1,.105),point(i+1,.069),point(i,.069),bronze);
    m.tri(point(i,.069),point(i+1,.069),add(clasp,[0,0,.052]),i%2?0x462722:0xb18448);
  }

  // A gaunt face under a knotted linen winding. The eye line tracks the fallen man.
  const nod=.258+.029*breath-.177*ready+.278*hit+.508*watch-.201*gaze;
  const turn=-.078*sin(t*1.422)-.238*gaze+.077*hit;
  const head=space(chest(0,1.161,.173),turn,nod,-.046+.142*gaze+.033*sin(t*2.1));
  lathe(12,head,[[-.148,.109,.131,.069],[-.054,.151,.166,.043,0x997e70],
    [.031,.185,.177,.019,skin],[.082,.179,.172,.003,0x8c8177],
    [.14,.18,.173,.006,0xc0ad98],[.206,.17,.178,.008,0xb7ada0]]);
  m.tri(head(-.041,-.044,.196),head(.044,-.043,.196),head(.006,.072,.191),0x6b5750);
  for(const s of [-1,1]){
    const H=(x,y,z)=>head(s*x,y,z);
    m.tri(H(.016,.099,.192),H(.147,.12,.128),H(.175,.046,.069),0x574739);
    m.quad(H(.011,.082,.197),H(.153,.105,.128),H(.131,.036,.159),H(.033,.023,.205),0x31282b);
    m.tri(H(.013,.083,.198),H(.148,.105,.143),H(.046,.124,.198),0xd6c4ac);
    m.tri(H(.146,.108,.142),H(.08,.167,.165),H(.04,.12,.194),0xb2a490);
    m.tri(H(.033,.042,.203),H(.161,.051,.131),H(.114,-.014,.175),0xc7b7a5);
    m.tri(H(.118,-.015,.181),H(.157,.013,.141),H(.141,-.093,.138),0x715f5a);
    m.quad(H(0,.089,.191),H(.027,.051,.19),H(.047,-.021,.224),H(0,-.017,.29),s<0?0xc2b09a:0xdfd5bd);
    m.tri(H(.043,-.013,.228),H(0,-.019,.289),H(.021,-.039,.228),0x665148);
    m.tri(H(.035,.058,.206),H(.117,.075,.174),H(.062,.047,.201),0xf38447,-1);
    m.tri(H(.053,.06,.207),H(.083,.064,.196),H(.064,.049,.204),0xffda86,-1);
    m.glow(...H(.066,.06,.195),.072,0xa9340f);
    m.tri(H(.129,.123,.142),H(.069,.103,.188),H(.208,.127,.121),0xa8a399,5);
    m.tri(H(.135,.102,.127),H(.08,.111,.183),H(.188,.071,.144),0x777069,5);
    m.tri(H(.143,.028,.114),H(.217,.084,-.014),H(.171,-.039,.004),0x8a796b);
    for(let i=0;i<3;i++) {
      m.tri(H(.093,.052-i*.008,.188),H(.147,.066-i*.016,.151),H(.141,.068-i*.016,.154),0x644d43);
      m.tri(H(.034,.033-i*.007,.203),H(.069,.019-i*.019,.199),H(.076,.03-i*.014,.194),0x756559);
    }
    // Whiskers curve around the cheeks and mingle with the longest strands.
    for(let i=0;i<8;i++){
      const start=H(.003+.011*i,-.039+.002*i,.255-i*.003);
      const bend=add(H(.071+.009*i,-.089,.253-i*.008),[0,0,.009*sin(t+i)]);
      const tip=add(bend,[s*(.026+.037*sin(i)),-.117-.053*cos(i*9.2),.016+.044*sin(i*.82)]);
      m.tri(start,bend,add(bend,[-s*.016,.016,-.016]),i%2?0xa29889:0xe1d6c6,5);
      m.tri(add(bend,[-s*.016,.016,-.016]),bend,tip,i%2?0xbcb9ae:0xccbfad,5);
    }
  }
  // The beard splits into tapered locks, each with a little delayed motion.
  const chin=head(0,-.085,.183);
  const tip=add(chin,[.049*sin(t*2.57)-.079*hit,-.779+.063*hit,.167+.092*hit+.044*sin(t*2.71)]);
  const beardMid=add(mid(chin,tip,.41),[.019,-.017,.031]);
  const beard0=oval(10,space(chin),.042,.149,.084,0);
  const beard1=oval(10,space(beardMid),.03,.095,.089,0);
  band(beard1,beard0,0xa39e92,5,.14);cap(beard1,tip,0x878376,5);
  for(let i=-6;i<=6;i++){
    const s=i/6,r=.5+.5*cos(i*83),h=i===0 ? .077:.018;
    const a=head(s*.147,-.035+h*.19,.238-.107*s*s);
    const b=add(beardMid,[s*.132,.112*s*s,.123-.054*s*s]);
    const c=add(tip,[s*.161+.022*sin(t*3.33+i),.228*s*s+.156*r,.027+.085*r]);
    const k=0xb3aea2;
    m.tri(a,b,add(b,[.036,.01,-.024]),tone(k,.67+.42*r),5);
    m.tri(a,b,add(b,[-.032,.024,-.027]),tone(k,.89+.35*r),5);
    m.tri(add(b,[.036,.01,-.024]),b,c,tone(k,.78+.29*r),5);
    m.tri(add(b,[-.032,.024,-.027]),b,c,tone(k,.98+.17*r),5);
    m.tri(a,head(s*.145+.037,-.015,.219-.079*s*s),b,tone(k,.74+.21*r),5);
  }
  const crown=lathe(13,head,[
    [.123,.193,.212,0],[.153,.22,.245,-.009,0xaea393],[.176,.214,.241,-.012,wool],
    [.204,.225,.238,-.014,0xc4b49f],[.261,.211,.218,-.022,0xded7c7],
    [.302,.167,.188,-.028,0xa89b87],[.341,.091,.13,-.031,0xc6bfb7]],5);
  cap(crown,head(0,.35,-.033),0xdad7ce,5);
  for(const s of [-1,1]){
    const H=(x,y,z)=>head(s*x,y,z),C=(x,y,z)=>chest(s*x,y,z);
    m.quad(H(.019,.123,.21),H(.208,.152,.036),H(.201,.22,.063),H(.026,.174,.241),wool,5);
    m.quad(H(-.02,.16,.245),H(.186,.23,.141),H(.183,.249,.145),H(-.02,.199,.241),s>0?0xc1b7a5:0x9e9282,5);
    let last;
    for(let i=0;i<7;i++){
      const ang=i*PI/12;
      const a=H(.222*cos(ang),.211,.069-.289*sin(ang));
      const b=C(.277*cos(ang),.988,.238-.513*sin(ang));
      const c=C(.49*cos(ang),.798-.16*sin(ang),.244-.703*sin(ang));
      if(last){
        const k=i%2?0x978c81:0xbcb2a2;
        m.quad(last[0],a,b,last[1],k,5);
        m.quad(last[1],b,c,last[2],tone(k,.83),5);
        const flap=add(c,[.086*sin(t*2+i),-.072-.13*(i%3),-.074]);
        m.tri(last[2],c,flap,tone(k,.76),5);
      }
      last=[a,b,c];
    }
    m.tri(H(.132,-.029,.117),H(.198,.145,.093),C(.208,.576,.351),0xa9a59b,5);
    for(let i=0;i<4;i++){
      const start=H(.155,.166,-.077-i*.031),
        knot=C(.26+i*.064,.998,-.127-i*.088),
        lap=C(.503+i*.048,.622,-.306-i*.065),
        tip=add(lap,[s*(.125+.064*sin(t*2+i)),-.689+.285*sin(i*7.31),-.243-.178*sin(t*2.7+i)]);
      const a=add(start,[0,.02,-.038]),b=add(knot,[.038*s,.029,-.071]),c=add(lap,[s*.114,.049,-.038]);
      const color=i%2?0x746a61:0x978e7c;
      m.quad(start,a,b,knot,color,5);
      m.quad(knot,b,c,lap,tone(color,1.15),5);
      m.tri(lap,c,tip,color,5);
    }
  }
  // Equine skull lashed to the left shoulder: long nasal bones and hollow orbits.
  const skull=space(chest(-.583,.959,.092),yaw-.413,-.653+.057*breath,-.249);
  const poll=lathe(10,skull,[[-.525,.072,.096,.008],[-.47,.112,.127,.005,0xb7a58d],
    [-.411,.089,.129,.003,bone],[-.285,.088,.128,.02,0xbdae91],
    [-.165,.175,.176,.022,bone],[-.037,.193,.196,.011,0xe2cca9],
    [.09,.148,.157,0,0xbaa98c],[.17,.071,.089,-.018,bone]],6);
  cap(poll,skull(0,.176,0),0xb9a285);
  cap(oval(10,skull,-.525,.072,.096,.008),skull(0,-.537,0),horn);
  for(const s of [-1,1]){
    const K=(x,y,z)=>skull(s*x,y,z);
    m.quad(K(.032,-.208,.205),K(.096,-.151,.179),K(.057,-.426,.136),K(.037,-.517,.121),0xd2c1a0);
    m.tri(K(.024,-.521,.115),K(.091,-.474,.102),K(.06,-.372,.144),0x241d1c);
    m.tri(K(.162,-.061,.132),K(.183,-.208,.069),K(.076,-.155,.178),0x978573);
    m.tri(K(.085,-.33,.102),K(.175,-.159,.006),K(.127,-.119,.159),0x89755c);
    const socket=(i,r)=>K(.146+r*sin(i*PI/4)*.058,-.026+r*cos(i*PI/4)*.089,.154-r*sin(i*PI/4)*.058);
    for(let i=0;i<8;i++){
      m.tri(socket(i,1),socket(i+1,1),K(.143,-.026,.155),0x1e1b19);
      m.quad(socket(i,1),socket(i+1,1),socket(i+1,1.21),socket(i,1.21),i>3?0xddc9a1:horn);
      m.quad(socket(i,1.21),socket(i+1,1.21),
        mid(socket(i+1,1.31),K(0,-.026,0),.375),mid(socket(i,1.31),K(0,-.026,0),.375),i>3?0xb9ac91:0x8e7f69);
    }
    taper(K(.168,.014,-.027),K(.175,-.159,.006),.039,.021,0xb8a78c);
    taper(K(.175,-.159,.006),K(.081,-.368,.059),.021,.011,0xccba97);
    m.tri(K(.079,-.139,.203),K(.082,-.274,.139),K(.008,-.236,.161),0xddd2b9);
    taper(K(.124,-.141,-.019),K(.074,-.526,.01),.053,.028,bone,5);
    for(let i=0;i<5;i++){
      const u=.061+i*.006,v=-.493+i*.054;
      m.tri(K(u,v,.029),K(u+.002,v+.037,.04),K(u+.027,v-.02,.088),0xeee0bf);
    }
  }

  // The striking arm uses an explicit wrist target, with an outward pole for
  // the elbow. Fingers open on the backswing and close on the downward stroke.
  for(const s of [-1,1]){
    const active=s>0, load=active?wind*(1-release):0;
    const swing=cos(stride-.36)*pace*s;
    const shoulder=chest(s*.525,.735,-.003);
    const idle=[s*(.821+.06*sin(t*1.713+s)+.099*watch),y-.279+.114*swing-.069*watch,z+.25+.427*swing+.102*watch];
    const wrist=active?mid(idle,mid([1.373,2.966,z+.076],[.1435-.497*trail,1.475-.421*trail,-.062+.053*trail],swipe),load)
      :add(idle,[-.162*hit,.253*hit,-.225*hit]);
    if(active) {
      wrist[1]+=.339*sin(PI*swipe);
      wrist[2]+=.257*sin(PI*swipe);
    }
    const reach=sub(wrist,shoulder),axis=norm(reach),len=hypot(...reach);
    const pole=[s,-.28,-.721];
    const h=sqrt(max(.002,.61**2-.25*len**2));
    const elbow=add(mid(shoulder,wrist,.495),norm(add(pole,axis,-dot(pole,axis))),h);
    const fore=norm(sub(wrist,elbow)),upper=norm(sub(elbow,shoulder));
    const basis=norm(cross(upper,fore));
    const ref=hypot(...basis)>.1?basis:[1,0,0];
    const sleeve=(p,n,r)=>section(p,n,ref,10,r,r*1.076);
    let loop=sleeve(add(shoulder,upper,-.095),upper,.176);
    cap(loop,chest(s*.396,.791,0),fabric,5);
    function fold(next,k){
      band(loop,next,k,5,.134);
      loop=next;
    }
    fold(sleeve(mid(shoulder,elbow,.187),upper,.246),0x373136);
    const mantle=loop;
    fold(sleeve(mid(shoulder,elbow,.415),upper,.216),0x26222c);
    fold(sleeve(mid(shoulder,elbow,.787),upper,.177),0x312c31);
    for(let i=0;i<10;i++){
      const a=mantle[i],b=mantle[(i+1)%10],c=loop[i];
      const scrap=add(c,[s*.074,-.187+.098*sin(i*5.2+t*1.6),-.141]);
      m.tri(a,b,scrap,i%2?0x19161d:0x352a2b,5);
      const bead=add(mid(a,b,.42),[s*.032,.017,.007]);
      taper(bead,add(bead,[s*.038,-.112-.061*sin(i),.026]),.024,0,i%3?0xb99f79:0x8e673a);
    }
    fold(sleeve(elbow,norm(add(upper,fore)),.199),0x241e26);
    fold(sleeve(mid(elbow,wrist,.363),fore,.186),0x352e30);
    fold(sleeve(mid(elbow,wrist,.69),fore,.214),0x2d262e);
    fold(sleeve(mid(elbow,wrist,.72),fore,.223),bronze);
    fold(sleeve(mid(elbow,wrist,.755),fore,.215),rust);
    fold(sleeve(mid(elbow,wrist,.779),fore,.225),0x6a543f);
    cap(loop,wrist,soot,5);
    for(let i=0;i<10;i++){
      const a=loop[i],b=loop[(i+1)%10];
      if(a[1]>elbow[1]&&!active)continue;
      m.tri(a,b,add(mid(a,b,.44),[.063*sin(i+t*2),-.193-.18*cos(i*7),-.082]),fabric,5);
    }
    taper(mid(elbow,wrist,.667),wrist,.105,.077,skin,7);

    const ang=2.087-.022*sin(t*4.9)-swipe*2.761-.545*trail;
    const direction=norm(mid([s*.127,-.972,.177+.128*watch],
      [.501*(1-swipe)-.307*swipe, sin(ang), cos(ang)],load));
    const across=mid([s*.436,0,.903],[1,0,0],load);
    const width=norm(add(across,direction,-dot(across,direction)));
    const curl=norm(cross(direction,width));
    const H=(u,v,w)=>add(add(add(wrist,width,u),direction,v),curl,w*s);
    const palmR=(u,r,h)=>section(H(0,u,0),direction,width,8,r,h);
    const palm=palmR(.124,.134,.072),knuckle=palmR(.186,.122,.061);
    band(palmR(-.024,.071,.067),palm,0x9b8e82);
    band(palm,knuckle,skin);
    cap(knuckle,H(0,.193,0),0x786558);
    const flex=.41+.163*sin(t*2.376+s)-.367*ready+.111*hit;
    for(let i=0;i<5;i++){
      const u=(i-1.5)*.064;
      const thumb=i===4,l=thumb ? .064:.098-.009*Math.abs(1-i);
      const a=thumb?H(-.099,.068,.012):H(u,.156,.004);
      const b=thumb?H(-.169,.138,.071):H(u*1.37,.17+l,.004);
      const c=thumb?H(-.161,.196,.131):H(u*1.47,.172+l*1.73,.019+flex*.096);
      const d=thumb?H(-.107,.239,.166):H(u*1.36,.18+l*2.37,.063+flex*.184);
      const radius=thumb ? .041:.038;
      taper(a,b,radius,radius*.798,0xb5a991,5);
      taper(b,c,radius*.814,.023,0x8c7c69,5);
      taper(c,d,.025,0,0x46332c,6);
      m.tri(c,d,add(c,[.012,.013,.008]),0xd1ae79);
      if(!thumb)m.tri(H(0,.005,-.063),H(u,.158,-.037),H(u-.015,.159,-.037),0xe6d2b2);
    }
  }
}
