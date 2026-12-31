"use strict";
// Fixtures are batched into their street's cell. Coordinates in each job are local.
function streetDetails({job,wall,plant,light,spot,walks}){
  const iron=0x3c4148,dark=0x20232b,metal=0x8e9599,ice=0xd3dadf,ivory=0xd9ccb1;
  const red=0x9d3029, windowColor=0x303a49;
  function panel(m,x,y,z,w,h,col,t=0){
    m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,t);
  }
  function side(m,x,y,z,w,h,col,t=0){
    m.quad([x,y-h/2,z+w/2],[x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],col,t);
  }
  function signal(x,z,a,cycle) {
    wall(x,z,.17,.17,3.8);
    // The pedestrian lantern faces the far kerb, slightly in towards
    // the centreline. Use the same anchor and ground height for both heads.
    const b=a-PI/2-.16
    const chunk=job(x,z,m=>{
      for(const h of [2.12,2.68]){
        m.box(0,h,.17,.082,.054,.336,metal,10)
        m.box(0,h,0,.146,.069,.146,iron,10)
      }
      m.box(0,2.4,.405,.456,.874,.19,dark,10)
      m.box(0,2.85,.405,.47,.03,.214,ice,3)
      for(const h of [2.607,2.193]){
        m.box(0,h,.502,.421,.407,.016,0x15191c)
        streetDisk(m,0,h,.514,.197,0x3c4041,0,24)
        streetDisk(m,0,h,.518,.182,0x080c10,0,24)
        m.quad([-.195,h+.176,.51],[.195,h+.176,.51],[.17,h+.167,.617],[-.17,h+.167,.617],iron)
      }
    },true,b)
    chunk.signals??=[]
    chunk.signals.push({x,z,y:relief.grade(x,z),a,b,cycle})
    job(x,z,m=>{
      m.box(0,1.76,0,.112,3.52,.112,metal,10);
      m.box(0,2.88,.059,.434,1.178,.257,dark,10);
      m.box(0,3.487,.08,.456,.06,.33,ice,3);
      for(let i=0;i<3;i++){
        const y=3.23-.349*i;
        streetDisk(m,0,y,.194,.143,0x101011,0,20);
        streetDisk(m,0,y,.199,.117,[0x412326,0x40331b,0x17342a][i],0,20);
        m.quad([-.158,y+.103,.196],[.158,y+.103,.196],[.138,y+.094,.368],[-.138,y+.094,.368],iron);
      }
      const u=.684;
      // The clamp ends inside the edge. Paint both faces in the same
      // physical direction, so the pair of walkers heads towards the road.
      for(const h of [2.478,3.012])m.box(.196,h,0,.161,.047,.044,metal);
      m.box(u,2.745,0,.897,.897,.056,0xcac958);
      for(const face of [-1,1]){
        const p=(x,y,d=.041)=>[u-x,2.745+y,face*d]
        panel(m,u,2.745,face*.031,.746,.746,0x184689)
        m.tri(p(-.351,-.309,.036),p(.351,-.309,.036),p(0,.307,.036),0xf5f3ed)
        for(let i=-2;i<=2;i++)panel(m,u+.132*i,2.464,face*.041,.076,.034,dark)
        function stroke(x,y,X,Y,r){
          const n=r/hypot(X-x,Y-y),a=(y-Y)*n,b=(X-x)*n
          m.quad(p(x+a,y+b),p(X+a,Y+b),p(X-a,Y-b),p(x-a,y-b),dark)
        }
        stroke(-.019,-.082,.04,.042,.034)
        stroke(-.003,-.077,-.114,-.244,.019)
        stroke(-.003,-.081,.062,-.148,.022)
        stroke(.062,-.134,.099,-.243,.019)
        stroke(.032,.026,-.058,-.023,.016)
        stroke(-.053,-.017,-.107,-.096,.016)
        stroke(.025,.025,.076,-.049,.016)
        stroke(.068,-.044,.143,-.071,.016)
        streetDisk(m,u-.051,2.836,face*.042,.041,dark,0,18)
      }
    },true,a);
  }
  for(const p of walks)if(p.lit){
    for(const side of p.ends)signal(...signalSite(p,side),p.cycle)
  }
  for(let j=0;j<7;j++)wall(35.05+(.251*(j-3)*2.5),-10+(j-3)*2.5,2.4,2.55,3.55)
  light(37.2,.72,-.44,4.41,0xe9b870)
  light(32.4,1.03,-19.35,4.52,0xe44931)
  job(35.05,-10,m=>{
    const tramRed=0xb63b30, yellow=0xe0d4b8;
    const sill=0x843430, rubber=0x181a1d;
    m.shadow(0,.066,0,4.7,24);
    for(const end of [-1,1]){
      const P=(u,y,v)=>[u,y,end*v], z=end*4.29;
      m.box(0,.672,z,1.88,.36,7.99,iron,10);
      m.box(0,1.03,z,2.165,.755,8.06,tramRed,10);
      m.box(0,1.464,z,2.195,.214,8.087,yellow,10);
      if(end<0)m.box(0,2.136,z,2.161,1.201,8.056,0x252731,10);
      else {
        // The cab opens from the partition at 7.61 to the inclined glass.
        m.box(0,2.136,3.95,2.161,1.201,7.32,0x252731,10)
        m.box(0,2.122,7.63,2.12,1.194,.047,0x3e3933,8)
        m.box(.351,2.26,7.668,.84,.665,.033,0x141b20)
        m.box(.34,2.092,7.884,.445,.636,.186,0x35312d,10)
        m.cushion(.34,2.329,7.881,.447,.174,.198,0x3b342f,.054)
        for(const x of [-.786,-.091,.827])m.box(x,2.17,7.7,.038,1.12,.043,0x887459,10)
        for(const s of [-1,1]){
          m.box(s*1.065,2.13,7.972,.04,1.17,.728,0x242729)
          m.beam([s*.853,1.59,8.969],[s*.788,2.697,8.766],.081,rubber)
          m.beam([0,2.674,8.735],[s*.787,2.674,8.735],.049,rubber)
        }
        m.box(0,1.564,8.373,1.75,.123,1.074,0x262625,10)
        m.cushion(.456,1.638,8.389,.567,.039,.517,0x49453d,.016)
        m.box(-.38,1.646,8.461,.604,.097,.463,0x232925)
        for(let i=0;i<6;i++)m.cone(-.59+i*.078,1.686,8.57,.026,.023,.042,i===1?0xbe7033:0x161b1f,9)
        m.beam([-.11,1.685,8.424],[-.086,1.854,8.363],.021,metal)
        m.cushion(-.086,1.854,8.363,.062,.047,.061,0x712b17)
        m.beam([0,1.567,8.949],[0,2.713,8.732],.057,rubber)
      }
      m.box(0,2.824,z,2.18,.289,8.093,yellow,10);
      m.box(0,2.98,z,2.213,.117,8.101,metal,10);
      m.box(0,3.058,z,2.153,.063,8.042,ice,3);
      m.box(0,3.106,z+.878,.913,.211,1.45,0x6a6d6c,10);
      m.box(0,3.232,z+.878,.937,.052,1.46,ice,3);
      for(const s of [-1,1]){
        const endcap=(u,y,v)=>P(u*s,y,v);
        const bands=[
          [.575,1.032,.828,8.921],[.74,1.084,.877,8.965,iron],
          [1.357,1.084,.893,8.97,tramRed],[1.566,1.097,.896,8.975,yellow],
          [2.717,1.08,.824,8.752,yellow],[2.962,1.09,.787,8.68,yellow],
          [3.066,1.047,.759,8.63,ice]
        ];
        for(let i=1;i<bands.length;i++){
          const [a,w,b,k]=bands[i-1],[h,W,B,K,col]=bands[i];
          m.quad(endcap(w,a,8.31),endcap(b,a,k),endcap(B,h,K),endcap(W,h,8.31),col,10);
          m.quad(endcap(0,a,k),endcap(b,a,k),endcap(B,h,K),endcap(0,h,K),i===4?0x28313c:col,i===4&&end===1?-8:10);
        }
        m.quad(endcap(0,3.066,8.63),endcap(.759,3.066,8.63),endcap(1.047,3.066,8.31),endcap(0,3.066,8.31),ice,3);
        m.beam(endcap(.835,1.56,8.992),endcap(.796,2.698,8.779),.066,metal);
        const lens=end===1&&s===1,tail=end===-1&&s===-1;
        streetDisk(m,.69*s,1.072,end*8.989,.158,rubber);
        streetDisk(m,.69*s,1.072,end*9,.119,lens?0xffefbf:tail?0xff4324:end>0?0x808287:0xad2924,lens||tail?-1:0);
        if(lens||tail)m.glow(.69*s,1.072,end*9.071,1.37,lens?0xffdea6:0xf72d11);
        if(end<0){
        m.beam(endcap(.563,1.584,8.988),endcap(.183,2.174,8.876),.024,dark);
        m.beam(endcap(.162,1.965,8.919),endcap(.209,2.463,8.826),.036,dark);
        }
        m.box(1.104*s,1.352,z,.035,.044,8.06,sill);
        m.box(1.107*s,2.746,z,.028,.052,8.085,tramRed);
        for(let i=0;i<6;i++){
          const f=end*(.94+i*1.342);
          // Two folding door pairs on each section, on the right of the driver.
          if(s<0&&(i===1||i===5)){
            for(let pane=0;pane<4;pane++){
              const v=f+(pane-1.5)*.291;
              side(m,-1.121,1.654,v,.293,2.085,rubber);
              side(m,-1.126,1.659,v,.253,2.043,pane%2?yellow:0xc2b599,10);
              side(m,-1.129,1.951,v,.185,1.087,windowColor,10);
              side(m,-1.131,1.263,v,.142,.054,red);
              side(m,-1.131,.822,v,.183,.124,metal);
              side(m,-1.135,1.182,v-.099,.022,.286,dark);
            }
            m.box(-1.102,.546,f,.114,.079,1.203,iron);
            continue;
          }
          side(m,s*1.085,2.112,f,1.327,1.151,yellow);
          side(m,s*1.092,2.12,f,1.246,1.085,dark);
          side(m,s*1.096,2.12,f,1.189,1.037,0x414c5b,10);
          side(m,s*1.098,2.492,f,1.181,.239,i===2&&end===1?0x84775f:0x566373,10);
          side(m,s*1.101,2.365,f,1.184,.031,metal);
          side(m,s*1.102,2.503,f,.039,.249,metal);
          side(m,s*1.102,1.577,f,1.29,.041,metal);
          const streak=(u,v)=>[s*1.105,v,f+u];
          m.tri(streak(-.586,1.61),streak(.497,1.61),streak(-.556,1.68),0xadb3b4,3);
          m.tri(streak(-.255,1.61),streak(.588,1.611),streak(.575,1.704),0x899199,3);
          // Thin streaks where the paint has failed below the window drains.
          for(let j=0;j<4;j++){
            const u=j<2?-.473+j*.086:.463+(j-2)*.057;
            m.tri(streak(u,1.539),streak(u+.034,1.538),streak(u-.022,1.207+.136*sin(i*7+j)),j%2?0x905441:0xa36248,10);
          }
          side(m,s*1.107,.823,f,.011,.251,0x762e24);
          if(i===3)side(m,s*1.103,1.815,f,.27,.39,0xd3c7b1,14);
        }
        for(const u of [3.55,5.32]){
          const v=end*u;
          function rim(i,r,h){
            return [s*h,.406+r*cos(i*PI/6),v+r*sin(i*PI/6)];
          }
          for(let i=0;i<12;i++){
            const a=rim(i,.364,.576),b=rim(i+1,.364,.576);
            m.quad(a,b,rim(i+1,.364,.429),rim(i,.364,.429),iron);
            m.tri(a,b,[s*.576,.406,v],0x212329);
          }
          side(m,s*.58,.396,v,.295,.259,metal);
          m.box(s*.596,.433,v,.154,.172,.349,iron,10);
          m.box(s*.652,.308,v,.047,.051,.303,metal);
          side(m,s*1.088,.71,v,.962,.205,0x25282b);
        }
        side(m,s*1.109,1.125,z,1.11,.151,sill);
        for(let i=0;i<8;i++)side(m,s*1.113,1.125,z+(i-3.5)*.122,.048,.118,dark);
        m.label(s*1.117,1.081,end*6.456,.742,.323,'413','#f9e3be','#96382e',s*PI/2);
        m.box(s*.692,.39,end*4.44,.115,.127,2.029,iron,10);
        m.box(s*.912,.662,end*4.44,.064,.276,.317,0x443f3a);
        for(let i=0;i<4;i++)m.box(.741*s,.267+i*.063,end*4.44,.135,.041,.356,metal);
        if(end===1){
          m.beam(P(.961*s,2.603,8.558),P(1.376*s,2.504,8.622),.035,iron);
          m.box(s*1.369,2.309,8.616,.183,.417,.093,dark,10);
          panel(m,1.369*s,2.307,8.558,.139,.372,metal);
        }
        m.box(s*.728,2.956,end*8.717,.086,.081,.152,red);
        m.box(s*.917,1.431,end*8.75,.076,.081,.117,0xd18e36);
        m.tri(endcap(.817,1.587,8.993),endcap(.112,1.587,8.993),endcap(.831,1.668,8.983),0xb5b8b8,3);
        m.beam(endcap(.17,.695,9.015),endcap(.461,.697,9.017),.051,metal);
        for(let i=0;i<5;i++){
          const x=.879*s,y=.845+.08*i;
          m.quad(P(x,y,8.996),P(x+.022*s,y,8.99),P(x+.022*s,y+.038,8.99),P(x,y+.038,8.996),sill);
        }
      }
      panel(m,0,2.842,end*8.77,1.395,.235,dark);
      m.label(0,2.842,end*8.781,1.249,.188,'5    В ДЕПО','#ffe6ab','#292721',end<0?PI:0);
      m.label(0,1.05,end*8.988,.532,.245,'413','#f9e3be','#96382e',end<0?PI:0);
      m.beam(P(0,1.566,8.988),P(0,2.707,8.772),.035,metal);
      m.box(0,.616,end*8.957,1.794,.161,.163,dark,10);
      m.box(0,.471,end*9.054,.274,.151,.239,iron,10);
    }
    m.box(0,1.754,0,1.983,2.405,.559,dark,5);
    for(let i=0;i<6;i++)m.box(0,1.819,(i-2.5)*.086,2.088,2.325,.041,iron);
    m.box(0,3.138,5.612,1.39,.225,1.615,iron,10);
    for(const s of [-1,1]){
      m.beam([.569*s,3.233,5.335],[.552*s,4.268,3.908],.078,dark);
      m.beam([.552*s,4.268,3.908],[.503*s,5.382,5.178],.057,iron);
      m.beam([.48*s,3.25,4.786],[.48*s,4.318,4.165],.035,red);
      m.beam([.57*s,5.382,5.178],[.857*s,5.285,5.178],.039,dark);
    }
    m.box(0,5.399,5.178,1.226,.051,.172,dark);
    m.box(0,4.268,3.908,1.205,.045,.045,metal);
    m.box(-.576,1.779,8.65,.296,.497,.043,iron);
    m.label(-.576,1.847,8.677,.283,.342,'5','#30291f','#c9bc94');
  },false,.251);

  function shelter(x,z,a,name){
    const c=cos(a),s=sin(a),vert=abs(s)>.5;
    const sheet=vert?'lostMitten':'flats',schedule=vert?'lastRoute':'firstRoute';
    const notice=(u,v,id,turn)=>spot(x+u*c+v*s,z-u*s+v*c,'notice',id,a+turn);
    notice(-1.335,-.43,sheet,0); notice(1.967,.052,schedule,-PI/2);
    wall(x-.4*s,z-.4*c,vert?.76:4.39,vert?4.39:.76,2.52);
    wall(x+1.92*c,z-1.92*s,vert?1.32:.24,vert?.24:1.32,2.52);
    light(x,2.18,z,4.7,0xe3cd9d);
    job(x,z,m=>{
      m.flat(0,.028,0,4.92,1.96,metal,2);
      m.box(0,2.47,0,4.721,.145,1.852,iron,10);
      m.box(0,2.555,0,4.746,.042,1.879,ice,3);
      m.box(0,2.364,0,2.537,.057,.118,0xf5ddb3,-1);
      m.glow(0,2.25,0,.733,0xffd69f);
      m.box(0,2.34,.836,4.381,.341,.118,0x263e5c,10);
      m.label(-.19,2.344,.907,3.575,.264,name,'#f1eada','#24374c');
      m.label(1.803,2.344,.909,.426,.276,'А','#23384f','#dcdcd7');
      for(const u of [-2,-.69,.69,2]){
        m.box(u,1.21,-.632,.085,2.423,.089,iron);
        m.beam([u,1.977,-.632],[u,2.42,.508],.056,metal);
        if(u!==2)panel(m,u+.67,1.286,-.63,1.321,2.179,0x697683,10);
      }
      m.box(1.967,1.201,.018,.088,2.37,1.285,iron,10);
      for(const t of [-1,1]) {
        // The schedule is printed on both sides. The inner face has its
        // own reading direction when seen from the bench.
        side(m,1.966+.051*t,1.321,.052,.916*t,1.274,0xe3d3be,atlas.paper?.(schedule)??14);
        m.label(1.966+.057*t,2.094,0,1.09,.204,'РАСПИСАНИЕ','#f2dfc1','#2c405b',t*PI/2);
        m.box(t*1.164,.242,-.237,.102,.492,.401,iron);
      }
      for(let j=0;j<4;j++)m.box(0,.521,-.482+j*.129,3.391,.075,.113,0x816451,8);
      panel(m,-1.335,1.677,-.615,.471,.698,0xdfd7bf,atlas.paper?.(sheet)??13);
    },true,a);
  }
  shelter(-68,-141.31,PI,'МОСКОВСКИЙ ПРОСПЕКТ');
  shelter(77,57.84,-1.03,'РЫБНАЯ ДЕРЕВНЯ');

  for(const [x,z] of [[-66,-141.4],[75,55.4],[-32,15.2],[24.8,17.5],[-82,-31],[-186,-145],[13,135],[34,-123],[-484,-663],[-504,-719],[-298,-704],[-164.15,-381]]){
    wall(x,z,.51,.51,.86);
    job(x,z,m=>{
      m.cone(0,.009,0,.179,.235,.73,iron,8,10);
      m.cone(0,.704,0,.242,.25,.057,metal,8);
      m.cone(0,.751,0,.213,.212,.018,0x18181b,8);
      m.box(-.029,.778,.024,.153,.045,.089,ivory,14);
      m.flat(.334,.035,.224,.165,.247,0xcac5b9,14,.218);
      m.shadow(0,.051,0,.879,.825);
    },true);
  }
  // Light-box posters, drawn as two printed faces under a snow-capped frame.
  function poster(x,z,a,id) {
    wall(x,z,1.52,.244,2.51);
    if(id==='recital'||id==='hands')spot(x,z,'notice',id,a);
    if(id==='letter')light(x,2.05,z,3.54,0xffdca2)
    job(x,z,m=>{
      m.box(0,.344,0,.416,.694,.19,iron);
      m.box(0,1.471,0,1.458,2.142,.232,iron,10);
      m.box(0,2.57,0,1.51,.063,.253,ice,3);
      for(const s of [-1,1]){
        const face=(u,y,v)=>[u*s,y,v*s],yaw=s<0?PI:0;
        if(id!=='letter'){
          panel(m,0,1.478,.121*s,s*1.332,2.017,0xeee7d9,atlas.paper?.(id)??13)
          continue
        }
        panel(m,0,1.478,.121*s,1.332,2.017,0x163746,10);
        streetDisk(m,.294*s,1.756,.127*s,.287,0xe0b478,0,16);
        for(let i=0;i<34;i++){
          const u=.629*sin(752*i+.4),v=1.424+.592*sin(i*7.01-.61);
          m.tri(face(u-.019,v,.133),face(u+.01,v+.019,.133),face(u+.015,v-.017,.133),ice);
        }
        for(const [cx,h] of [[-.36,1.194],[.39,.724],[.045,.918]]){
          for(let j=0;j<4;j++){
            const y=.803+h*.175*j,w=(.279-.047*j)*h;
            m.tri(face(cx-w,y,.141),face(cx+w,y,.141),face(cx,y+h*.492,.141),0x071719);
            m.tri(face(cx-w,y,.144),face(cx+.069,y+.034,.144),face(cx,y+h*.49,.144),0x94acb1);
          }
        }
        m.label(0,2.238,s*.146,1.265,.28,'С НОВЫМ ГОДОМ!','#f9e5be','#913f35',yaw);
        m.label(0,.623,s*.147,1.168,.181,'КАЛИНИНГРАД','#f8eaca','#243d45',yaw);
        // A separate photograph wedged under the glass on the moon poster.
        const q=(u,v)=>face(.315+u*1.017-v*.172,1.343+v+u*.173,.167);
        m.quad(q(-.229,-.34),q(.229,-.34),q(.229,.34),q(-.229,.34),0xfff2d5,atlas.paper?.('letter')??13)
        m.box(.341*s,1.702,.172*s,.182,.06,.021,0xcaad7f,21)
      }
    },false,a);
  }
  poster(25.2,15.19,0,'lightbox');
  poster(-501,-740,PI,'hands');
  poster(-62,-140,PI,'letter');
  poster(-12,132,PI,'recital');

  // The crews have left their vehicles behind. A single blue beacon is still on.
  wall(-299,-702,4.71,2.038,1.56);
  job(-299,-702,m=>{
    sedan(m,false,0,0xcfd4d9,'А 462 МУ  39');
    for(const s of [-1,1]){
      side(m,s*.949,.678,0,4.307,.126,0x254979,10);
      side(m,s*.951,.626,0,2.199,.181,0x254979,10);
      m.label(s*.956,.632,-.283,1.232,.153,'ПОЛИЦИЯ','#eef1ef','#234276',s*PI/2);
      m.box(s*.431,1.552,.201,.378,.155,.258,s>0?0x354c9b:0x912522);
    }
    m.box(0,1.47,.201,1.205,.078,.247,iron);
    m.box(0,1.55,.201,.531,.143,.206,ivory);
    m.label(0,.951,2.312,.679,.117,'ДПС','#f6e8cd','#234276');
  },false,PI/2);
  wall(-194.4,-420.4,5.763,2.18,2.729);
  light(-193.6,2.92,-420.4,4.84,0x4156d8);
  job(-194.4,-420.4,m=>{
    const pale=0xcfcfc4,warning=0xb4322b;
    m.shadow(0,.052,0,4.02,8.36);
    m.box(0,.836,.017,2.058,.978,5.706,pale,10);
    m.box(0,1.846,.654,2.021,1.559,4.324,pale,10);
    m.box(0,2.638,.568,2.043,.121,4.561,ice,3);
    m.box(0,1.67,-1.614,2,.924,.701,windowColor,10);
    m.box(0,.523,-2.841,2.07,.371,.186,iron,10);
    m.box(0,.526,2.851,2.071,.254,.193,iron,10);
    for(const s of [-1,1]){
      const P=(u,y,v)=>[s*u,y,v];
      m.quad(P(0,1.252,-2.517),P(.984,1.252,-2.517),P(.962,2.131,-1.956),P(0,2.131,-1.956),0x404c59,10);
      m.tri(P(1,1.259,-2.505),P(1,2.131,-1.953),P(1,1.259,-1.954),windowColor);
      m.quad(P(0,2.123,-1.962),P(.975,2.123,-1.962),P(1,2.643,-1.56),P(0,2.643,-1.56),pale,10);
      m.tri(P(1,2.104,-1.964),P(1,2.651,-1.481),P(1,2.102,-1.469),pale,10);
      m.beam(P(.993,1.247,-2.534),P(.975,2.137,-1.958),.067,pale);
      m.beam(P(.864,1.339,-2.484),P(.156,1.382,-2.46),.029,dark);
      m.beam(P(.971,1.521,-1.955),P(1.191,1.643,-2.01),.043,dark);
      m.box(s*1.209,1.735,-2.01,.209,.242,.082,dark);
      panel(m,s*1.209,1.733,-1.964,.193,.206,metal);
      side(m,s*1.019,1.674,-1.344,.937,.738,windowColor,10);
      side(m,s*1.024,1.675,-.929,.029,.751,metal);
      side(m,s*1.043,.911,-.986,.215,.063,iron);
      side(m,s*1.036,.597,-1.509,1.47,.041,metal);
      side(m,s*1.027,1.33,-.683,.038,1.84,metal);
      side(m,s*1.019,1.685,1.645,1.696,.527,0x6a7281,16);
      side(m,s*1.038,1.104,.05,5.603,.207,warning);
      side(m,s*1.023,1.674,.04,.67,.193,warning);
      side(m,s*1.023,1.674,.04,.201,.668,warning);
      m.label(s*1.025,2.274,.712,3.445,.282,'СКОРАЯ ПОМОЩЬ','#ae2727','#e8e4d7',s*PI/2);
      m.label(s*1.045,1.097,-1.457,.417,.188,'103','#ede5d3','#a52b23',s*PI/2);
      panel(m,.468*s,1.673,2.823,.83,.563,windowColor,10);
      panel(m,.441*s,1.021,2.886,.52,.153,warning);
      panel(m,.441*s,1.021,2.887,.162,.52,warning);
      panel(m,.763*s,.936,-2.843,.419,.27,0xdedbc3,10);
      m.box(.891*s,.958,2.889,.177,.542,.061,warning);
      m.box(.577*s,2.76,-1.046,.305,.149,.229,s<0?0x506ef9:0x343a64,s<0?-1:0);
      for(const zc of [-1.824,1.807]){
        const rim=(i,r,x)=>[s*x,.402+r*cos(i*PI/6),zc+r*sin(i*PI/6)];
        for(let j=0;j<12;j++){
          m.quad(rim(j,.38,1.088),rim(j+1,.38,1.088),rim(j+1,.38,.831),rim(j,.38,.831),dark);
          m.quad(rim(j,.38,1.088),rim(j+1,.38,1.088),rim(j+1,.23,1.096),rim(j,.23,1.096),0x222328);
          m.tri(rim(j,.23,1.096),rim(j+1,.23,1.096),rim(0,0,1.119),j%2?metal:iron);
        }
      }
    }
    m.glow(-.577,2.826,-1.046,.81,0x446aff);
    panel(m,0,.912,-2.844,.964,.313,dark);
    for(let i=0;i<4;i++)panel(m,0,.786+i*.076,-2.851,.947,.015,metal);
    panel(m,0,1.771,2.822,.031,1.569,iron);
    m.label(0,.583,-2.949,.596,.141,'В 103 КГ  39','#161c22','#c8cacc',PI);
    m.label(0,.583,2.959,.596,.141,'В 103 КГ  39','#161c22','#c8cacc');
    m.label(0,2.29,2.828,1.775,.269,'СКОРАЯ ПОМОЩЬ','#ae2727','#e8e4d7');
  },false,-PI/2);

  // A clump of uneven snow-covered conifers among the island's bare trees.
  for(const [x,z,h] of [[-82,-15,6.6],[-86,-11,5.3],[-81,-8,4.5],[-73,-17,5.7],
    [-92,-14,4.8],[-89,-8,5.5],[-14,-19.8,4.3],[-12,-15.8,5.4]]){
    // Keep even the outer skirt of the spruce off the cleared footway.
    if(!plant(x,z,h*.22))continue;
    wall(x,z,.529,.529,1.96);
    job(x,z,m=>{
      const r=rng(floor((x+120)*29+z));
      m.shadow(0,.039,0,.721*h,.675*h);
      m.cone(0,-.08,0,.153,.028,h,0x493a30,10,8);
      for(let j=0;j<90;j++){
        const f=j/90,w=h*(.24-.225*f)*(.75+r()*.33),y=h*(.36+.643*f),a=j*2.399+r()*.6;
        const p=(l,d,k)=>[w*(cos(a)*l-sin(a)*d),y+w*k,w*(sin(a)*l+cos(a)*d)];
        const bark=tint(0x2c4537,.59+r()*.55);
        let q=p(0,0,0);
        const fall=.51+r()*.32;
        for(let i=1;i<=5;i++){
          const t=i*.2,H=-fall*t-.12*sin(PI*t),tip=p(t,0,H);
          for(let side of [-1,1]){
            const leaf=p(t+.09,side*(.48-.36*t)*(.7+r()*.46),H-.11-r()*.11);
            m.tri(q,tip,leaf,tint(bark,.77+.48*r()),5);
            if(r()<.59)m.tri(p(t-.19,0,H+.148),p(t+.06,0,H-.035),p(t+.013,side*(.31-.23*t),H-.138),tint(0xbfc6bf,.54+r()*.49),3);
          }
          q=tip;
        }
      }
    });
  }
}

function streetDisk(m,x,y,z,r,col,t=0,n=10){
  const p=i=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n),z];
  for(let i=0;i<n;++i)m.tri(p(i),p(i+1),[x,y,z],col,t);
}

// One clock per crossing. Two seconds of clearance after pedestrians,
// red + amber for two, traffic green for 18, amber for three, all red for one.
function signalPhase({walk,offset},time){
  const period=walk+26,t=(time+offset)%period
  const stop=t>=walk,remaining=(stop?period:walk)-t
  const car=t-walk,blink=t%1<.5
  return {
    red:car<4||car>=25,
    amber:car>=2&&car<4||car>=22&&car<25,
    green:car>=4&&car<22&&(car<19||blink),
    stop,person:stop||remaining>3||blink,seconds:Math.ceil(remaining)
  }
}

// Seven-segment LED strokes in the inactive aperture. Positions are in
// the face plane, so the lens, digits and visor occlude each other in 3D.
const digitSegments=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f]
const ledBars=[[0,1.9,1],[1,.95,0],[1,-.95,0],[0,-1.9,1],[-1,-.95,0],[-1,.95,0],[0,0,1]]
function pedestrianDisplay(m,state,time){
  const {stop,seconds,person}=state
  const color=stop?0xff3820:0x16ff86
  const row=stop?2.193:2.607,y=stop?2.607:2.193
  const led=(x,h)=>[x,h,.526]
  function digit(n,center){
    const mask=digitSegments[n]
    for(let i=0;i<7;i++)if(mask&(1<<i)){
      const [u,v,horizontal]=ledBars[i],x=center+.047*u,h=row+.048*v
      const p=(s,r)=>horizontal?led(x+s,h+r):led(x+r,h+s)
      m.quad(p(-.035,-.013),p(.035,-.013),p(.035,.013),p(-.035,.013),color,-1)
      for(const d of [-1,1])m.tri(p(d*.035,-.013),p(d*.046,0),p(d*.035,.013),color,-1)
    }
  }
  const center=seconds>=10&&seconds<20?-.021:0
  if(seconds>9)digit(floor(seconds/10),center-.067)
  digit(seconds%10,seconds>9 ? center+.067 : seconds===1 ? -.047 : 0)
  if(!person)return
  function line(x,h,u,v,r){
    const k=r/hypot(u-x,v-h),dx=(h-v)*k,dy=(u-x)*k
    m.quad(led(x-dx,y+h-dy),led(x+dx,y+h+dy),led(u+dx,y+v+dy),led(u-dx,y+v-dy),color,-1)
  }
  if(stop){
    streetDisk(m,0,y+.116,.526,.032,color,-1,14)
    line(0,.067,0,-.038,.036)
    for(const d of [-1,1]){
      line(.042*d,.061,.061*d,-.025,.012)
      line(.021*d,-.025,.021*d,-.14,.015)
    }
  }else{
    // Alternate contact and passing poses like a two-frame crossing lantern.
    const step=time%.6<.36
    streetDisk(m,-.03,y+.118,.526,.031,color,-1,14)
    line(-.02,.072,.012,-.032,.029)
    line(-.026,.05,-.063,.008,.014)
    line(-.058,.01,-.108,-.009,.013)
    line(-.003,.061,.063,.029,.013)
    line(.056,.035,.086,-.015,.013)
    const knee=step?-.046:-.022,foot=step?-.074:.006
    line(.012,-.018,knee,-.071,.018)
    line(knee,-.055,foot,-.139,.016)
    line(.014,-.023,.053,-.094,.017)
    line(.049,-.085,.103,step?-.116:-.072,.015)
  }
}

function drawSignals(m,signals,time,cam,P,lights){
  for(const {x,y,z,a,b,cycle} of signals){
    const dist=(P.x-x)**2+(P.z-z)**2
    const state=signalPhase(cycle,time)
    const front=(angle)=>(cam[0]-x)*sin(angle)+(cam[2]-z)*cos(angle)
    const visible=front(a)>.2
    if(visible)m.at(x,z,a,y)
    function lamp(i,color){
      const h=3.23-.349*i
      if(visible){
        streetDisk(m,0,h,.206,.115,color,-1,20)
        m.glow(0,h,.243,.79,color)
      }
      if(dist<23*23)lights.push([x+.26*sin(a),h+y,z+.26*cos(a),state.red&&state.amber?4.7:5.7,color])
    }
    if(state.red)lamp(0,0xff2411)
    if(state.amber)lamp(1,0xffac0b)
    if(state.green)lamp(2,0x0aff77)
    if(front(b)>.52)pedestrianDisplay(m.at(x,z,b,y),state,time)
  }
}

// A corner camera can follow a passer-by even with its cable severed.
function streetRecorder(m,P,age,lights){
 const x=-334.1973,z=-697.9716,y=relief.grade(-332.54,-689.205)+3.129
 const steel=0x54565a,black=0x151b1c,bone=0xaba498
 const v=clamp(age/.48),yaw=mix(-1.59,clamp(Math.atan2(min(P.x-x,-.03),P.z-z),-2.883,-.263),v)
 m.at(x,z,4.868173,y)
 m.box(0,0,-.214,.274,.32,.109,steel,10)
 m.box(0,-.087,.026,.097,.092,.592,steel,10)
 m.cone(0,-.098,.277,.051,.056,.248,steel,9)
 for(let s of [-1,1])m.beam([s*.092,.093,-.126],[s*.084,-.086,.164],.022,black)
 m.beam([0,.086,-.111],[0,-.524,-.08],.021,black)
 m.beam([0,-.524,-.08],[.055,-.699,.046],.02,black)
 m.at(x-.272,z+.042,yaw,y)
 m.box(0,.229,0,.343,.246,.602,bone,10)
 m.box(0,.372,.059,.399,.048,.719,0xccc6b6,10)
 m.box(0,.212,.31,.294,.215,.05,black)
 m.box(0,.208,.346,.133,.132,.055,0x454954,10)
 m.box(0,.208,.381,.097,.097,.021,0x121418)
 const f=clamp(1-abs(age-.64)*4.81)
 m.box(.104,.272,.348,.03,.028,.018,0xff4332,-1)
 m.glow(.104,.272,.37,.352,0xf43119)
 if(f>0){
   m.glow(0,.224,.426,f*3.1,0x9ecfff)
   lights.unshift([x-.996,y+.279,z+.394,4+10*f,tint(0xb7daff,f)])
 }
}
function emptySedan(m,t,lights){
 const k=clamp(t*10)*clamp((2.56-t)*9)+clamp((t-3.54)*12)*clamp((6.82-t)*4)
 if(!k)return
 const x=-187,z=-165,a=2.97,y=relief.grade(x,z)
 m.at(x,z,a,y)
 for(const s of [-1,1]){
   const f=tint(0xffe6ad,k)
   m.glow(s*.611,.687,-2.323,2.1*k,f)
   m.box(s*.594,.698,-2.264,.393,.151,.02,f,-1)
   m.glow(s*.571,.738,2.331,1.211*k,tint(0xf34527,k))
   m.box(s*.547,.681,2.298,.327,.072,.036,tint(0xe15031,k),-1)
   // Downward spill along the road and two weak patches in the frozen mist.
   for(let j=0;j<8;j++){
    m.glow(s*(.611+j*.055),.631-j*.045,-2.68-j*.563,.893+j*.139,tint(f,.218-j*.016))
   }
 }
 lights.unshift([x-.961,y+.95,z+4.41,7.44*k,0xf5c789],[x+.56,y+.763,z-2.73,3.98*k,0xbf3926])
}

// Finger marks on the actual sloping windscreen of the car on the quay.
function frostWindow(m,t,lights){
 const amount=clamp((30-t)/5)*clamp(t*4)
 if(!amount)return
 const h=relief.grade(-89,73)
 m.at(-89,73,-1.58,h)
 const pane=(x,y,k)=>[x*(.858-.167*y),.909+.481*y,-.988+.648*y-k]
 const ice=tint(0x9caeb7,.53+.4*amount)
 // Frost gathers towards the two cold edges. Wipers stay in front.
 for(let s of [-1,1]){
   const lip=.046+.033*s
   m.quad(pane(s*.957,lip,.006),pane(0,.044,.006),pane(0,1,.006),pane(s*.95,1,.006),ice,10)
   const age=t-(s>0?.13:.74)
   if(age<=0)continue
   const c=tint(0x243742,1+.72*clamp((age-15)/9))
   function oval(x,y,w,d,k,rot=0){
    function p(a){
     const u=w*sin(a),v=d*cos(a)
     return pane(s*(x+u+rot*v),y+v-u*rot*1.41,k)
    }
    const o=pane(s*x,y,k)
    for(let i=0;i<11;i++)m.tri(o,p(i*.5712),p((i+1)*.5712),c,10)
   }
   const x=.218+s*.054,y=.56+.067*s
   const dy=s===-1?.124*clamp((age-.33)/1.2):0
   oval(x,y-dy*.5,.087,.108+dy*.5,.015,.075)
   oval(x+.015,y-.089-dy,.054,.047,.016)
   for(let i=0;i<4;i++){
     const a=(i-1.42)*.054,l=[.081,.102,.095,.074][i]
     oval(x+a,y+.077+l-dy*.5,.018,l+dy*.5,.016,a*3.35)
   }
   oval(x-.11,y+.02-dy*.5,.024,.081+dy*.29,.016,-.44)
 }
 const glow=.22+.78*clamp((4.8-t)*1.3)
 lights.unshift([-87.66,h+1.93,73,2.82*glow,0xb0cad4])
}
