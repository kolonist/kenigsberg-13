// A low-floor bus resting against the kerb on its left side. Build everything
// in the caller's coordinate frame, including the lettering on rotated panels.
function wreck(m,variant=0){
  const {sin,cos,PI,max,min}=Math;
  const n=Math.abs(variant|0),rnd=rng(6391341+n*937);
  const orange=[0xff591e,0xef4319,0xe37529,0xf75b20,0xd03119,0xe78735][n%6];
  const white=0xeedbc0,steel=0x938e81,brass=0xc7904e,oxide=0x8e4829,
    rail=0x494647,black=0x1b1b20,rubber=0x23252a,glass=0x7894a4,ice=0xd4e1e9;
  const display=['13   В ПАРК','18   ЦЕНТР','3   ЮЖНЫЙ ВОКЗАЛ','9   БАЛТРАЙОН','40   ВОКЗАЛ'][n%5];
  const reg=['О313ВУ39','Н547СК39','С217РХ39','У185АР39','М494ОА39','А091ТТ39'][n]||
    'Р'+String(100+(n*173+42)%900)+'ЕХ39';
  // u is across the vehicle, h is the original height. Roll is almost 73°.
  // The roof is lower at the impact end. The whole shell including glazing
  // and trim shares this deformation and stays attached along the seams.
  const crush=.28+.23*rnd();
  function p(x,h,u){
    const t=max(0,(x-4.11)/1.44),j=t*t;
    x-=j*(crush*(.49+.32*h)+.164*u+.084*sin(7*h));
    u-=j*(.192+.124*cos(4*h+u));h-=j*max(0,h-1.11)*.19;
    return [x,max(0,(u+1.23)*.937+h*.298),1.466+(u-1.23)*.274-h*.798];
  }
  const q=(...a)=>m.quad(...a),line=(a,b,w,c,t=10)=>m.beam(p(...a),p(...b),w,c,t);
  const face=(x,h,u,w,d,c,t=0)=>{
    if(w>6&&x+w*.5>4.1)return face(x-w*.075,h,u,w*.85,d,c,t),face(x+w*.425,h,u,w*.15,d,c,t);
    q(p(x-w/2,h-d/2,u),p(x+w/2,h-d/2,u),p(x+w/2,h+d/2,u),p(x-w/2,h+d/2,u),c,t,w,d);
  };
  const end=(x,h,u,w,d,c,t=0)=>q(p(x,h-d/2,u+w/2),p(x,h-d/2,u-w/2),p(x,h+d/2,u-w/2),p(x,h+d/2,u+w/2),c,t,w,d);
  const belly=(x,h,u,w,d,c,t=0)=>{
    if(w>6&&x+w*.5>4.1)return belly(x-w*.075,h,u,w*.85,d,c,t),belly(x+w*.425,h,u,w*.15,d,c,t);
    q(p(x-w/2,h,u-d/2),p(x+w/2,h,u-d/2),p(x+w/2,h,u+d/2),p(x-w/2,h,u+d/2),c,t,w,d);
  };
  // Sparingly use closed solids. Most of the vehicle is a folded skin.
  function part(x,h,u,w,d,b,c,t=10){
    if(w>6&&x+w*.5>4.1)return part(x-w*.075,h,u,w*.85,d,b,c,t),part(x+w*.425,h,u,w*.15,d,b,c,t);
    const X=x-w/2,H=h-d/2,U=u-b/2;
    const A=p(X,H,U),B=p(X+w,H,U),C=p(X+w,H,U+b),D=p(X,H,U+b),
      E=p(X,H+d,U),F=p(X+w,H+d,U),G=p(X+w,H+d,U+b),I=p(X,H+d,U+b);
    q(A,B,C,D,c,t,w*.7,b);
    q(D,C,G,I,tint(c,1.1),t,w*.7,d);
    q(E,F,G,I,tint(c,.87),t,w*.7,b);
    q(A,D,I,E,tint(c,.71),t,b,d);q(B,C,G,F,tint(c,.85),t,b,d);
    if(U>-.98)q(A,B,F,E,tint(c,.62),t,w*.7,d);
  }
  function lettering(a,b,c,d,word,ink,bg,aspect,style='glass'){
    const tile=atlas.label(word,ink,bg,style,aspect);
    const [id,v,V,u=.005,U=.995]=Array.isArray(tile)?tile:[tile,0,1];
    for(const i of [0,1,2,0,2,3])m.point([a,b,c,d][i],0xffffff,id,i===1||i===2?U:u,i<2?V:v);
  }
  const placard=(x,h,u,w,d,word,ink,bg,style)=>lettering(p(x-w/2,h-d/2,u),p(x+w/2,h-d/2,u),p(x+w/2,h+d/2,u),p(x-w/2,h+d/2,u),word,ink,bg,w/d,style);
  function number(s,x,h,u,w,d,word,ink,bg,style){
    lettering(p(x,h-d/2,u+s*w/2),p(x,h-d/2,u-s*w/2),p(x,h+d/2,u-s*w/2),p(x,h+d/2,u+s*w/2),word,ink,bg,w/d,style);
  }
  function rod(path,width,color){
    for(let i=1;i<path.length;i++)line(path[i-1],path[i],width,color);
  }
  function pane(at,broken,light){
    const A=at(0,0),B=at(1,0),C=at(1,1),D=at(0,1);
    // Crop the panes out of the window atlas. The rubber seals are geometry.
    for(const [v,x,y] of [[A,0,0],[B,1,0],[C,1,1],[A,0,0],[C,1,1],[D,0,1]])
      m.point(v,broken?0x688190:light,16,.432+.452*x,.871-.736*y);
    if(!broken)return;
    const cx=.289+.467*rnd(),cy=.341+.338*rnd();
    let prev=null;
    for(let j=0;j<=12;j++){
      const a=j*PI/6,r=.11+rnd()*.171;
      const X=cos(a),Y=sin(a),A=at(cx+X*r,cy+Y*r,.015);
      if(prev)m.tri(at(cx,cy,.021),prev,A,0x15171d);
      prev=A;
      const U=cx+X*.342,V=cy+Y*.336;
      if(j%2)m.beam(A,at(U,V,.02),.014,0xb7d4da);
      if(j%3===0)m.tri(A,at(U,V,.019),at(U-.063*Y,V+.055*X,.026),0x92afba);
    }
  }
  m.shadow(0,.01,0,11.19,2.973);
  for(let i=-1;i<=1;i++)m.shadow(3.21*i,.012,.02,4.76,2.925);

  // Cradle and exposed drive train. Space between the two longitudinal rails
  // contains the gearbox, reservoirs, suspension, battery tray and air lines.
  part(-.017,.694,0,10.717,.489,2.298,0x484441,23);
  for(let s of [-1,1]){
    part(-.04,.434,.803*s,10.522,.205,.152,rail,23);
    part(-.03,.256,.985*s,10.595,.117,.161,orange);
    belly(-.08,.194,s*.988,10.41,.039,white);
    for(let j=0;j<7;j++){
      const x=-4.988+j*1.521;
      line([x,.32,.771*s],[x+.446,.304,.325*s],.074,0x65594f);
    }
  }
  for(const x of [-4.94,-4.21,-2.16,-1.23,.09,1.44,2.112,3.519,4.413,4.889])part(x,.391,0,.097,.154,1.519,0x605854,23);
  part(-4.419,.28,.144,1.219,.281,1.251,0x514339,23);
  for(let j=0;j<10;j++)belly(-4.897+j*.105,.132,.115,.051,1.092,black);
  part(-1.587,.268,-.297,1.126,.31,.749,0x69625b,23);
  for(let j=-1;j<2;j++)part(-1.581+j*.405,.111,-.287,.061,.041,.833,0x958975);
  part(1.142,.311,.152,1.653,.276,1.142,0x463f3e,23);
  for(let j=0;j<6;j++)belly(1.128,.162,-.265+j*.143,1.374,.042,black);
  for(let i=0;i<5;i++){
    const X=.609+i*.294;
    belly(X,.159,.119,.036,1.044,0x645449,10);
    for(let s of [-1,1])belly(X,.155,.119+.449*s,.067,.053,steel,10);
  }
  rod([[-5.382,.216,-.693],[-3.73,.216,-.693],[-3.066,.329,-.463],[-1.88,.257,.396],[2.12,.279,.396],[2.584,.312,.519],[4.724,.312,.491]],.101,0x7f6d5f);
  for(let j=0;j<3;j++){
    const u=j*.082-.66;
    rod([[-2.711,.247,u],[-1.791,.18,u-.061],[-.93,.185,u-.056],[-.408,.214,u+.144],[1.918,.19,u+.144],[2.619,.131,u]],.034,j===1?oxide:black);
  }
  for(const x of [-3.046,2.836]){
    part(x,.309,0,.186,.216,1.925,0x756861,23);
    part(x,.259,0,.411,.321,.475,0x5c504a,23);
    for(const s of [-1,1]){
      const U=s*1.022;
      line([x-.497,.367,s*.492],[x,.247,s*.851],.111,steel,23);
      line([x+.506,.353,s*.541],[x,.231,s*.831],.071,oxide,23);
      // A split steering knuckle twists the high front tyre off its axle.
      const tilt=x>0&&s>0?.29+.12*rnd():0;
      const wheel=(j,r,a)=>{
        const t=PI*j/8,y=r*sin(t);
        return p(x+r*cos(t),.518+y*cos(tilt)-a*sin(tilt),U+s*(a*cos(tilt)+y*sin(tilt)));
      };
      for(let j=0;j<16;j++){
        const w=(r,t,c)=>q(wheel(j,r,t),wheel(j+1,r,t),wheel(j+1,r,c),wheel(j,r,c),j%2?0x1d1b20:0x28272b,0);
        w(.493,-.188,.182);
        if(s>0){
          q(wheel(j,.493,.182),wheel(j+1,.493,.182),wheel(j+1,.305,.212),wheel(j,.305,.212),rubber);
          q(wheel(j,.305,.212),wheel(j+1,.305,.212),wheel(j+1,.244,.191),wheel(j,.244,.191),steel,10);
          m.tri(wheel(j,.245,.191),wheel(j+1,.245,.191),wheel(0,0,.211),j%2?0x635146:0x7e7160);
          if(!(j%2))m.tri(wheel(j-.416,.197,.212),wheel(j+.419,.191,.212),wheel(j,.104,.227),black);
          if(j<8)q(wheel(j,.501,.157),wheel(j+1,.501,.157),wheel(j+1,.585,.157),wheel(j,.585,.157),0x382a26);
        }
        m.tri(wheel(j,.49,-.185),wheel(j+1,.49,-.185),wheel(0,0,-.183),0x252326);
      }
    }
  }
  // Body belt, upper side windows and folded doors.
  part(-.048,2.567,-.028,10.623,.179,2.31,orange);
  part(-.037,2.545,1.166,10.622,.178,.192,orange);
  part(-.036,1.264,1.163,10.611,.119,.126,white);
  for(const s of [-1,1]){
    const U=s*1.151;
    face(-.02,1.18,U,10.68,.388,orange,10);
    face(-.02,1.265,U+s*.015,10.67,.074,white);
    face(-.02,1.897,U-s*.081,10.62,1.224,black,10);
    for(let j=0;j<9;j++){
      const x=-4.68+j*1.166;
      if(s>0&&(j===0||j===4||j===8)){
        face(x,1.453,1.186,1.114,2.131,black);
        for(let a of [-1,1]){
          const X=x+.267*a,U=1.214;
          face(X,1.462,U,.499,2.031,orange,10);
          pane((t,r,d=0)=>p(X+(t-.5)*.436,.876+r*1.552,U+.015+d),j===8||a<0&&j===4,0x90a7b3);
          face(X,1.267,U+.021,.452,.065,white);
          face(X,.666,U+.014,.366,.113,rail);
        }
        line([x,.512,1.246],[x,2.426,1.246],.047,black);
      }else{
        const broken=s>0&&(j===2||j===6+(n%2));
        if(s>0)pane((t,r,d=0)=>p(x+(t-.5)*1.087,1.39+r*1.053,U+.021+d),broken,j%2?0x8ca4b4:glass);
        else face(x,1.876,U,1.064,1.16,0x344351);
        face(x,2.176,U+s*.048,1.095,.042,black);
        if(Math.abs(x+3.046)>.931&&Math.abs(x-2.836)>.978)face(x,.682,U,1.156,.721,orange,10);
      }
      line([x+.563,.963,U],[x+.563,2.514,U],.081,black);
    }
  }
  placard(1.294,1.094,1.201,1.953,.206,'КАЛИНИНГРАД','#f8eadd','#ad411f');
  // Roof vents and a torn access hatch remain readable from the far bank.
  part(.641,2.732,-.104,2.834,.133,1.29,0x8a8882,23);
  for(let i=0;i<10;i++)belly(-.611+i*.139,2.808,-.136,.072,1.064,0x332f31);
  for(let j=0;j<18;j++){
    const fan=(t,r,d)=>p(1.434+r*cos(t*PI/9),2.811+d,-.094+r*sin(t*PI/9));
    m.tri(fan(j,.474,0),fan(j+1,.474,0),fan(0,0,0),black);
    if(j%3===0)m.tri(fan(j,.421,.008),fan(j+1.654,.406,.008),fan(j+6,.084,.013),0x726556,23);
    if(j<9)belly(1.434,2.84,-.537+.109*j,1.002,.021,rail,10);
  }
  for(let j of [-3.59,3.207]){
    part(j,2.701,.24,1.111,.108,.924,0x6a6361,10);
    belly(j,2.762,.24,.962,.807,black);
    const shear=j<0?.132:-.189;
    q(p(j-.455,2.77,.658),p(j+.47,2.77,.658),p(j+.47+shear,2.941,.07),p(j-.455+shear,2.941,.07),0x69767a,23);
    line([j-.445,2.94,.07],[j+.466+shear,2.94,.07],.041,steel);
    for(let s of [-1,1])line([j+.35*s,2.78,.09],[j+.35*s+shear,2.931,.092],.047,black);
  }
  // A fleet stencil is made from seven reusable strokes per numeral, so even
  // fifty-one different buses do not consume fifty-one extra texture layers.
  const digits=String(63100+n),segments=[63,6,91,79,102,109,125,7,127,111];
  for(let j=0;j<5;j++){
    const X=-1.944+(.326*(2-j));
    const segs=[[0,.29,.232,.052],[-.117,.151,.044,.251],[-.117,-.151,.044,.251],[0,-.29,.232,.052],[.117,-.151,.044,.251],[.117,.151,.044,.251],[0,0,.233,.051]];
    for(let i=0;i<7;i++)if(segments[digits[j]]&(1<<i)){
      const [x,y,w,d]=segs[i];
      belly(X+x,2.672,.039+y,w,d,white,10);
    }
  }
  rod([[-4.82,2.71,-.491],[-2.65,2.751,-.61],[-1.776,2.775,-.522],[-1.112,2.829,-.71],[-.422,2.834,-.641]],.037,black);
  for(let j=0;j<26;j++){
    const X=-5.12+rnd()*9.72,U=-.962+rnd()*.458;
    m.tri(p(X,2.676,U),p(X+.052,2.682,U+.073),p(X+.194+rnd()*.671,2.676,U+.173),j%3?oxide:0x9b8270);
  }
  for(let u of [-.822,.801])line([-5.06,2.687,u],[4.786,2.687,u],.054,white);
  // Front and rear. Sloping laminated glass and a full row of split lamps.
  for(let s of [-1,1]){
    const x=5.372*s;
    part(x,.799,0,.178,.931,2.295,orange);
    part(x,1.874,0,.159,1.375,2.233,black);
    part(x,.371,.021,.212,.211,2.336,0x4d4541,23);
    pane((t,r,d=0)=>p(x+s*(.112+d*1.94),1.213+r*1.001,1.029-2.078*t),s>0||n%3===0,0x869ba4);
    for(let k of [-1,1]){
      end(x+s*.103,.782,k*.851,.477,.316,black,10);
      end(x+s*.113,.784,k*.82,.318,.183,s>0?(k>0?0xffdda3:0x909a98):0xbb2c16,k===1?-1:10);
      end(x+s*.121,.788,k*1.043,.089,.182,0xe47530);
      if(k>0)m.glow(...p(x+s*.172,.782,k*.837),.514,s>0?0xffc28a:0xe32a11);
      line([x+s*.117,1.241,k*.739],[x+s*.123,1.665,k*.552],.025,black);
      line([x+s*.128,1.552,k*.234],[x+s*.127,1.741,k*.869],.037,rubber);
    }
    number(s,x+s*.125,2.391,0,1.987,.293,display,'#ffb354','#151316');
    number(s,x+s*.136,.588,0,.664,.154,reg,'#eeeeea','#282831','plate');
    for(let j=0;j<4;j++)end(x+s*.104,.752+j*.075,0,1.09,.036,black);
  }
  // A detached destination box and bent frame lean against the gearbox.
  const L=-1.396+rnd()*.36,R=L+2.356,H=.199+.334*rnd(),K=H+.114+rnd()*.138;
  const tag=(u,v,d=0)=>[L+u*(R-L),H+u*(K-H)+v*.41,1.368-v*.273+d];
  q(tag(0,0),tag(1,0),tag(1,1),tag(0,1),black,10);
  lettering(tag(.026,.096,.012),tag(.975,.096,.012),tag(.975,.904,.012),tag(.026,.904,.012),display,'#ffb354','#151316',6.78);
  for(let j=0;j<2;j++){
    m.beam(tag(j,0),tag(j,1),.072,orange,10);
    m.beam(tag(0,j),tag(1,j),.059,steel,10);
    m.beam(tag(j,.07),[j?R+.158:L-.13,.049,1.424],.038,rail,10);
  }
  for(let i=0;i<3;i++){
    const u=.356+i*.096,X=L+.594+i*.064;
    m.beam([X,H+.581,1.141],[X+.094,1.246,1.118],.019,black);
    m.beam([X+.094,1.246,1.118],p(X-.299, .221,u),.019,i===2?oxide:black);
  }
  // Split skirt, folded cab panel and the mirror hanging by one cable.
  const panel=[[3.33,1.567,1.012],[4.93,1.337,1.214],[4.63,2.287,1.156],[3.489,2.51,.887]];
  q(...panel,orange,10,1.6,.847);
  for(let j=0;j<4;j++)m.beam(panel[j],panel[(j+1)%4],.047,j===0?white:rail,10);
  lettering([3.535,1.807,1.055],[4.717,1.656,1.242],[4.657,1.99,1.211],[3.574,2.132,1.024],'КАЛИНИНГРАД','#f8eadd','#ad411f',4.49);
  m.beam([4.86,1.706,1.097],[5.344,.946,1.292],.031,black);
  m.box(5.337,.766,1.293,.205,.398,.095,rubber,10);
  m.box(5.337,.765,1.342,.169,.341,.016,glass,10);
  // Flaking paint, frozen puddles, laminated glass and snow along the new
  // horizontal surfaces. Loose pieces deliberately stay within the collider.
  for(let j=0;j<29;j++){
    const X=3.54+.98*rnd(),Y=1.607+.498*rnd(),Z=1.046+.142*(X-3.63)-.131*(Y-1.918);
    m.tri([X,Y,Z],[X+.132*rnd(),Y+.078,Z+.008],[X-.037,Y+.031,Z-.004],j%4?oxide:steel);
  }
  for(let i=0;i<38;i++){
    const x=5.213-rnd()*10.42,z=1.187+rnd()*.24,r=.022+rnd()*.133;
    m.tri([x,.026,z],[x+r,.035+r*rnd()*.4,z+.047],[x-r*.432,.025,z-.042],i%4?glass:orange,i%4?0:10);
  }
  for(let j=0;j<3;j++){
    const x=-4.92+4.249*j;
    m.shadow(x,.019,1.122,1.205,.716);
    m.beam([x,.049,1.18],[x+.57,.097,1.318],.085,orange,10);
    m.beam([x+.57,.097,1.318],[x+.834,.046,1.247],.061,steel,10);
  }
  for(let h of [.854,1.284,2.516]){
    for(let j=0;j<18;j++){
      const x=-5.195+j*.569,u=(h<1?1.208:1.276)+.017*rnd(),w=.228+.261*rnd();
      if(rnd()<.17||h<1&&(Math.abs(x+3.33)<.82||Math.abs(x-2.592)<.827))continue;
      const base=h<1?1.139:h<2?1.208:1.234;
      const A=p(x,h,base),B=p(x+w,h-.058,base),C=p(x+w+.127,h+.127,base),D=p(x-.047,h+.128,base);
      const E=p(x+w*.28,h+.049,u),F=p(x+w*.71,h+.068,u-.004);
      q(A,B,F,E,ice,3);q(C,D,E,F,0xe7eeee,3);
      m.tri(B,C,F,0xc0cbd9,3);m.tri(D,A,E,0xc0cbd9,3);
    }
  }
}
