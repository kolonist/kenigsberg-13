// Bespoke front elevations on the existing OSM street walls. The centre of
// the usable opening stays at local x=0, facing +z, at all three addresses.
function entranceModel(m,id,portalOnly=false){
  const {sin,cos,hypot,PI}=Math,tau=2*PI;
  const snow=0xd4d8da,stone=0xbcb7a9,cream=0xefe9d8,white=0xf5f2e7;
  const steel=0x7d8383,iron=0x383c40,glass=0x263341,dark=0x231f22;
  const brass=0xb38a51,gold=0xd6ac6c,wood=0x55382d;
  const box=(...args)=>m.box(...args);
  const panel=(x,y,z,w,h,k,t=0,u=1,v=1)=>m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],k,t,u,v);
  const bar=(a,b,w,k=iron,t=0)=>m.beam(a,b,w,k,t);
  function line(x,y,X,Y,z,w,k){
    const h=w/(2*hypot(X-x,Y-y)),u=(Y-y)*h,v=(x-X)*h;
    m.quad([x+u,y+v,z],[X+u,Y+v,z],[X-u,Y-v,z],[x-u,y-v,z],k);
  }
  function arc(x,y,z,r,R,h,k,n=12,angle=PI){
    const point=(i,d)=>[x+d*cos(angle*i/n),y+d*h*sin(angle*i/n),z];
    for(let i=0;i<n;i++){
      if(r)m.quad(point(i,r),point(i,R),point(i+1,R),point(i+1,r),k);
      else m.tri(point(i,R),point(i+1,R),[x,y,z],k);
    }
  }
  function column(x,z,n,profile){
    const p=(j,r,y)=>[x+r*sin(tau*j/n),y,z+r*cos(tau*j/n)];
    for(let i=1;i<profile.length;i++){
      const [y,r]=profile[i-1],[Y,R,k,t=0]=profile[i];
      for(let j=0;j<n;j++){
        const c=tint(k,.864+.123*cos(tau*(j+.5)/n+.255));
        m.quad(p(j,r,y),p(j+1,r,y),p(j+1,R,Y),p(j,R,Y),c,t,.16,(Y-y)/2.3);
      }
    }
  }
  // Pale timber sashes, with a returned reveal and a separate stone sill.
  function sash(x,y,z,w,h,cols,k,lit=false){
    panel(x,y,z,w,h,0x423e3d);
    panel(x,y+.051,z+.024,w-.108,h-.102,k);
    panel(x,y+.123,z+.043,w-.244,h-.251,lit?0xe9b273:0x9cabb7,lit?12:16);
    for(let i=1;i<cols;i++)panel(x+(w-.175)*(i/cols-.5),y+.098,z+.058,.052,h-.191,k);
    panel(x,y+h*.621,z+.061,w-.181,.061,k);
    for(const s of [-1,1])panel(x+s*(w/2+.033),y-.063,z+.051,.075,h+.12,stone);
    panel(x,y-.083,z+.168,w+.216,.105,stone);
    m.quad([x-w/2-.108,y+.022,z+.168],[x+w/2+.108,y+.022,z+.168],[x+w/2+.108,y+.022,z-.021],[x-w/2-.108,y+.022,z-.021],stone);
    panel(x,y+.011,z+.184,w+.162,.026,snow);
  }
  function flag(x,y,z,w,h,kind){
    const sign=x<0?-1:1;
    const pin=[x,y,z],tip=[x+sign*.297,y+h*1.35,z+.84];
    bar(pin,tip,.042,steel);box(...tip,.073,.073,.073,brass);
    const at=(u,v)=>[tip[0]+u*w-v*.241*sign,tip[1]-.042-v*h-.21*u+.073*sin(7*u+v),
      tip[2]-.608*v+.265*u+.171*sin(6.11*u+v*1.2)];
    const colors=[[white,0x375692,0xaf3435],[0xa32a2c,0xa32a2c,0x304f7d],[0x4470a4,0x4470a4,0x32547f]][kind];
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const a=i/8,b=a+.125,v=j/3,V=(j+1)/3;
      m.quad(at(a,v),at(b,v),at(b,V),at(a,V),tint(colors[j],.91+.117*cos(i*.9)),5);
    }
    if(kind===1){
      for(const v of [.632,.665]){
        for(let i=0;i<8;i++){
          const a=i/8,b=a+.125;
          m.quad(at(a,v),at(b,v),at(b,v+.017),at(a,v+.017),gold);
        }
      }
    }
  }
  function access(x,y,z){
    box(x,y,z,.139,.273,.077,iron,10);
    panel(x,y+.032,z+.044,.096,.052,0xe54432,-1);
    for(let j=0;j<3;j++)panel(x,y-.086+j*.034,z+.043,.088,.013,steel);
    m.glow(x,y+.056,z+.071,.138,0xfe3930);
  }
  function steps(w,z){
    // Thin treads keep the player's feet and the interaction point at ground level.
    box(0,.044,z+.297,w+.097,.075,.886,0x82766c,21);
    box(0,.094,z+.172,w,.055,.617,0xab9d8e,21);
    panel(0,.119,z+.484,w-.026,.019,0xc0b29d);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=s*(w/2-.224-i*.193);
      m.flat(x,.127,z+.179,.153,.544,snow,3);
    }
    m.shadow(0,.04,z+.803,w*1.36,2.214);
  }
  if(id==='hall'){
    const pale=0xe6d9bf,grey=0x938776,trim=0xe7ddc7;
    // Victory Square. The long plaster elevation is articulated by vertical
    // bays. Only the central seven break forward to form the pale portico.
    box(.788,6.854,.138,31.866,13.71,.328,pale,6,5.63);
    box(.788,.423,.244,31.891,.846,.174,grey,21,2.38);
    for(const [y,h,d,k] of [[.829,.077,.39,stone],[2.415,.286,.632,pale],[2.552,.068,.656,cream],
        [2.78,.148,.447,stone],[2.901,.089,.504,trim],[12.974,.189,.518,stone],
        [13.301,.416,.513,trim],[13.62,.233,.641,stone],[13.771,.067,.692,snow]]){
      box(.788,y,d*.5,31.887,h,d,k);
    }
    for(let i=-9;i<=10;i++){
      const x=1.575*i;
      if(Math.abs(i)>3){
        sash(x,.913,.343,.906,1.323,2,trim);
        for(let j=0;j<4;j++)sash(x,3.376+2.457*j,.352,.953,1.55,2,trim,i===-6&&j===2);
        for(let j=0;j<4;j++){
          const y=3.171+2.457*j;
          panel(x,y+1.829,.362,1.141,.071,cream);
        }
      }else{
        // The middle strip has taller windows between projecting masonry fins.
        box(x,7.982,.357,1.566,10.05,.247,0xbfb097,6,3.53);
        for(let j=0;j<4;j++){
          const y=3.292+j*2.452;
          panel(x,y-.154,.496,1.335,2.033,0x635f55);
          panel(x,y-.017,.503,1.189,1.833,0xb8c4cc,16);
          for(const s of [-1,1])panel(x+s*.603,y-.059,.527,.065,1.909,cream);
          panel(x,y-.027,.532,.053,1.815,cream);
          panel(x,y+1.31,.536,1.191,.046,cream);
          box(x,y-.106,.507,1.334,.091,.18,stone);
          for(let k=-2;k<=2;k++)panel(x+k*.209,y+1.982,.512,.129,.169,0xa09381);
        }
      }
    }
    for(let j=-3.5;j<4;j++){
      const x=j*1.575;
      box(x,8.059,.489,.265,10.207,.421,trim,6,6);
      box(x,8.051,.706,.167,9.957,.056,cream);
      box(x,12.984,.531,.375,.186,.462,stone);
    }
    for(const [y,h,d,k] of [[13.041,.153,.762,stone],[13.299,.363,.854,cream],[13.553,.128,.909,stone],
        [13.67,.126,.989,white],[13.761,.046,1.013,snow]])box(0,y,d/2,11.796,h,d,k);
    for(let j=-19;j<=19;j++)panel(.29*j,13.009,.862,.121,.133,trim);
    for(const s of [-1,1]){
      box(s*5.683,7.989,.504,.263,10.047,.456,stone);
      box(s*5.683,7.982,.749,.141,9.909,.064,cream);
      box(s*4.541,1.476,.3,2.41,2.951,.371,trim,6);
      panel(s*4.541,.069,.502,2.253,.531,grey,21);
      sash(s*4.649,.913,.491,1.101,1.549,2,trim);
    }
    // Glazed bronze doors set back between pairs of warm limestone shafts.
    box(0,1.574,.36,7.289,3.101,.193,0x716356,21);
    for(const x of [-2.114,0,2.114]){
      panel(x,.081,.464,1.828,2.643,0x302a28);
      panel(x,2.218,.487,1.498,.398,glass);
      for(let j=-3;j<=3;j++)panel(x+j*.222,2.219,.506,.029,.396,brass);
      for(const s of [-1,1]){
        const u=x+s*.374;
        panel(u,.128,.489,.724,2.054,wood,8);
        panel(u,.31,.521,.606,1.743,0x956c46);
        panel(u,.345,.533,.531,1.666,0x31333a);
        panel(u,.395,.541,.477,1.569,0x637279,16);
        for(const y of [.491,.622,1.301,1.861])panel(u,y,.563,.569,.029,brass);
        panel(u,.149,.576,.713,.147,0x977649,23);
        const h=x+s*.113;
        for(const y of [.863,1.246])bar([h,y,.551],[h,y,.648],.032,brass);
        bar([h,.84,.645],[h,1.266,.645],.041,gold);
      }
      box(x,2.193,.523,1.578,.071,.108,0x946241);
      box(x,2.688,.54,1.737,.121,.168,stone);
      // Broad, arched steel ribs under the square canopy.
      for(let j=-2;j<=2;j++){
        const u=x+j*.342;
        for(let k=0;k<7;k++){
          const p=i=>[u,2.705+.559*sin(i*PI/14),.582+1.617*i/7];
          bar(p(k),p(k+1),.086,0x82766b);
        }
      }
      for(let i=0;i<6;i++){
        const p=(u,j)=>[x+u,2.714+.561*sin(j*PI/12),.579+1.623*j/6];
        m.quad(p(-1.06,i),p(1.06,i),p(1.06,i+1),p(-1.06,i+1),0xb6b8ad,10);
      }
      box(x,2.944,1.116,.847,.045,.122,0xffdb9f,-1);
      m.glow(x,2.878,1.162,.45,0xfacb89);
    }
    for(const x of [-3.171,-1.057,1.057,3.171]){
      box(x,.407,.641,.527,.634,.512,grey,21);
      column(x,.671,14,[[.69,.251],[.789,.263,stone],[.857,.212,grey],[2.674,.193,stone,6],
          [2.736,.219,cream],[2.873,.258,stone],[2.938,.262,trim]]);
      box(x,2.946,.68,.531,.102,.592,trim);
      box(x,2.978,1.301,.119,.122,1.54,grey);
    }
    box(0,3.401,1.216,7.28,.302,2.091,0xd3c6ae,11);
    box(0,3.23,1.215,7.426,.078,2.193,grey);
    box(0,3.575,1.215,7.438,.074,2.208,snow,3);
    box(0,3.41,2.284,5.817,.363,.087,0x4c4237);
    m.label(0,3.413,2.337,5.767,.346,'АДМИНИСТРАЦИЯ  КАЛИНИНГРАДА','#f5d992','#3d3632');
    for(const s of [-1,1]){
      const x=s*3.766;
      box(x,1.553,.523,.584,.77,.131,0x6a543c,23);
      panel(x,1.239,.595,.508,.635,0x733729);
      for(let i=0;i<6;i++)panel(x,1.347+i*.052,.604,i%3?.338:.259,.013,0xc1ac77);
      arc(x,1.738,.609,0,.079,1.14,gold,12,tau);
      for(const y of [1.223,1.877])for(const q of [-1,1])arc(x+.223*q,y,.603,0,.013,1,brass,6,tau);
      flag(s*2.24,3.565,1.823,.889,.698,s===-1?1:2);
    }
    flag(0,3.566,1.952,1.126,.767,0);
    m.label(5.415,2.38,.722,1.201,.287,'ПЛ. ПОБЕДЫ, 1','#fff1d2','#293f5d');
    access(.838,1.221,.564);
    steps(7.229,.394);
    return;
  }
  if(id==='school'){
    // The entrance facing the river on Epronovskaya is offset along the wall.
    const earth=0x9e8671;
    const oak=0x48281c,edge=0x815439,inset=0x603827,brown=0x301f1b,black=0x262524;
    if(!portalOnly){
      const left=-6.414,right=10.311,centre=(left+right)*.5,width=right-left;
      const mortar=0xdfcca3,brick=0xa8583c,russet=0x7d3f30;
      const bays=[-5.391,-3.948,-2.505,0,2.52,4.189,5.858,7.527,9.196];
      for(const [a,b] of [[left,-1.062],[1.062,right]]){
        const x=.5*(a+b);
        box(x,.305,.034,b-a,.612,.107,0x927766,21,2.6);
        box(x,.634,.067,b-a,.076,.134,earth,21);
        box(x,.694,.063,b-a,.044,.158,brick,7);
        box(x,2.858,.031,b-a,.389,.091,mortar,6,6);
        box(x,3.092,.047,b-a,.079,.13,cream);
        box(x,2.625,.046,b-a,.102,.127,russet,7,2.3);
      }
      for(const y of [5.232,7.928,10.631]){
        box(centre,y,.016,width,.131,.118,russet,7,2.33);
        box(centre,y+.104,.021,width,.073,.165,brick,7,2.38);
      }
      box(centre,10.835,.031,width,.155,.212,0x783c2d,7,2.39);
      for(const x of [left+.396,right-.361]){
        bar([x,.308,.154],[x,10.862,.154],.112,0x72594d,23);
        bar([x,.325,.154],[x,.194,.357],.122,0x69524a,23);
        for(const y of [.879,3.054,5.481,8.094,10.525])box(x,y,.173,.153,.042,.153,0x393638);
      }
      // White T-mullions, weathered timber reveals, a shallow relieving arch
      // above each window, and basement lights behind semicircular grilles.
      for(const x of bays){
        if(x!==0){
          arc(x,.127,.097,0,.419,.803,0x11151c,9);
          arc(x,.127,.103,.383,.438,.827,black,9);
          arc(x,.127,.109,.437,.488,.83,earth,9);
          for(let i=-4;i<=4;i++){
            const dx=i*.078;
            panel(x+dx,.128,.116,.024,.319*Math.sqrt(1-(dx/.401)**2),iron);
          }
          panel(x,.202,.121,.802,.024,iron);
          box(x,.114,.099,.939,.055,.091,black);
        }
        for(let j=x===0?1:0;j<4;j++){
          const w=x===0?1.485:1.168;
          const y=j?j*2.68+.54:.883,h=j?1.44:1.368;
          const bright=x===-3.948&&j===2;
          panel(x,y-.05,.026,w+.168,h+.161,0x4e3028);
          for(const s of [-1,1]){
            const u=x+s*(w/2+.059);
            panel(u,y-.023,.036,.091,h+.089,russet,7,.053,.68);
            panel(x+s*(w/2+.013),y-.013,.054,.047,h+.022,0xd4c4a8);
          }
          // Three pieces of unbroken glass, with white transom only across the top.
          panel(x,y,.044,w,h,0xd8d5c6);
          for(const s of [-1,1]){
            const u=x+s*(w-.071)*.25;
            panel(u,y+.076,.058,w*.5-.101,h*.637,bright?0xd4a669:0x354352,10);
            panel(u,y+h*.468,.063,w*.5-.106,h*.209,bright?0xe3b977:0x435366);
            panel(u,y+.069,.065,w*.5-.109,.046,glass);
          }
          panel(x,y+h*.744,.063,w-.133,h*.203,bright?0xb99365:0x455362,10);
          panel(x,y+h*.687,.08,w-.041,.073,white);
          panel(x,y+.051,.082,.064,h*.654,white);
          panel(x,y+h-.049,.085,w,.045,white);
          const top=y+h+.039;
          for(let i=-3;i<=3;i++){
            const block=(u,v)=>[x+u*(w+.148+.081*v)/7,top+.139*v-.049*(u/3.5)**2,.043];
            m.quad(block(i-.478,0),block(i+.478,0),block(i+.478,1),block(i-.478,1),i%2?0xa35b43:0x944632);
          }
          panel(x,y-.114,.176,w+.226,.119,j===1?mortar:brick,7,.635,.061);
          m.flat(x,y+.009,.107,w+.202,.183,snow,3);
          panel(x,y+.002,.189,w+.093,.021,snow);
        }
      }
    }
    // Three sandstone treads, returned plinth and black iron scrollwork.
    for(let i=0;i<3;i++){
      const d=1.599-.282*i,w=2.86-i*.046;
      box(0,.046+i*.073,d/2,w,.083,d,0xc0a37a,21,2.77);
      box(0,.077+i*.073,d-.009,w+.024,.035,.086,0xd1bb93,6,3.18);
      for(const s of [-1,1]){
        m.flat(s*(w/2-.157),.099+i*.073,d-.162,.264,.217,snow,3);
        m.tri([s*.956,.103+i*.073,d-.029],[s*1.286,.103+i*.073,d-.036],[s*1.241,.103+i*.073,d-.222],snow,3);
      }
    }
    m.shadow(0,.039,1.127,4.622,3.445);
    for(const s of [-1,1]){
      const x=s*1.298;
      for(const z of [.222,1.432]){
        const y=z>1?.102:.237;
        box(x,y+.071,z,.203,.153,.218,black,23);
        column(x,z,7,[[y+.131,.093],[y+.197,.095,black],[y+.259,.071,iron],[.892,.06,black,23],
          [1.029,.056,iron],[1.058,.077,0x473b32],[1.101,.075,black],[1.171,.046,iron],
          [3.057,.046,0x413631,23],[3.131,.062,black],[3.19,.084,iron],[3.222,.087,black]]);
        box(x,3.202,z,.213,.057,.203,black);
        bar([x,2.789,z],[x-s*.384,3.191,z],.041,black);
        bar([x,2.775,z],[x,3.204,z+(z>1?-.394:.39)],.039,black);
      }
      for(const y of [.368,1.106]){
        bar([x,y,.166],[x,y,1.067],.051,black);
        bar([x,y,1.067],[x,y-.122,1.548],.051,black);
      }
      for(let j=0;j<4;j++){
        const v=.384+.294*j,Y=.723-.073*(j===3);
        bar([x,Y-.32,v],[x,Y+.334,v],.023,black);
        for(const a of [-1,1]){
          const curl=(t,d)=>[x,Y+a*(.143+(.118*(1-t*.54)+d)*sin(t*6.155)),v+(.116*(1-t*.54)+d)*cos(t*6.155)];
          bar([x,Y+.035*a,v],curl(0,0),.021,iron);
          for(let k=0;k<8;k++)m.quad(curl(k/8,-.012),curl(k/8,.012),curl((k+1)/8,.012),curl((k+1)/8,-.012),black);
        }
      }
    }
    // Milled wooden leaves, chamfered panels and a four-pane transom.
    panel(0,.212,.031,2.146,2.721,0x281b17);
    for(const s of [-1,1]){
      const x=s*.443;
      box(x,1.275,.076,.877,2.104,.082,inset,8,2.013);
      box(s*.969,1.556,.096,.167,2.717,.161,brown,8);
      box(s*.918,1.545,.177,.045,2.651,.055,edge,8);
      box(s*.041,1.279,.13,.067,2.099,.044,oak,8);
      for(const [y,h] of [[.328,.393],[.799,.394],[1.266,.573]]){
        const border=(u,v,d,k)=>{
          const w=.636-2*u;
          panel(x,y+u,d,w,h-2*u,k,8,w/1.26,h/1.51);
          for(const j of [-1,1]){
            const a=x+j*(w/2-.012);
            bar([a,y+u,d],[a,y+h-u,d],.021,v);
          }
          panel(x,y+u,d+.014,w,.023,v);
        };
        border(0,brown,.126,oak);
        border(.032,0x92603e,.144,0x37231c);
        border(.067,0x6f462c,.156,0x623620);
      }
      for(const [r,d,k] of [[.323,.127,oak],[.291,.145,0x845031],[.267,.154,brown],[.239,.158,inset]]){
        arc(x,1.813,d,0,r,1.228,k,14);
      }
      arc(x,1.811,.165,.238,.256,1.228,edge,10);
      arc(x,1.812,.169,.207,.218,1.228,oak,10);
      panel(x,1.757,.175,.458,.097,inset,8);
      box(x,.276,.143,.837,.056,.061,0x49332b,23);
      for(const y of [.981,1.294]){
        arc(s*.136,y,.163,0,.041,1.149,brass,10,tau);
        bar([s*.136,y,.164],[s*.136,y,.237],.032,brass);
      }
      bar([s*.136,.984,.235],[s*.136,1.294,.235],.043,gold);
      arc(s*.138,.852,.168,0,.023,1.491,black,9,tau);
      for(const y of [.424,1.213,2.016])box(s*.857,y,.159,.059,.127,.054,0x513f33,23);
    }
    box(0,2.357,.123,1.978,.116,.133,oak,8);
    box(0,2.841,.124,2.156,.136,.173,oak,8);
    box(0,2.939,.113,2.252,.079,.234,0x553928,8);
    for(let i=-1.5;i<2;i++){
      panel(i*.447,2.417,.102,.436,.349,0x394550,10);
      panel(i*.447,2.667,.115,.436,.099,0x586371);
      box((i+.5)*.447,2.591,.147,.058,.405,.076,oak,8);
    }

    // The low pitched porch roof is folded sheet metal with standing seams.
    for(const s of [-1,1]){
      const roof=(u,v,h=0)=>[s*u,3.618-.245*u+h,v];
      m.quad(roof(1.591,1.736),roof(1.591,-.019),roof(0,-.019),roof(0,1.736),0x59362a,10,2,2);
      bar(roof(1.578,.026),roof(1.578,1.754),.087,brown);
      bar(roof(1.609,1.75),roof(0,1.75),.101,oak,8);
      bar(roof(1.593,1.756,.059),roof(.021,1.756,.059),.032,snow,3);
      for(let i=0;i<5;i++)bar(roof(.097,.154+i*.351,.014),roof(1.543,.154+i*.351,.014),.018,0x81523d);
      m.tri(roof(1.55,1.639),roof(0,1.639),[0,3.22,1.639],0x423128,8);
      box(s*1.289,3.195,.86,.143,.107,1.605,brown,8);
    }
    bar([0,3.64,-.017],[0,3.64,1.775],.071,brown,10);
    box(0,3.184,1.59,3.009,.099,.115,black);
    box(0,3.176,.749,.416,.054,.146,0xf5c990,-1);
    m.glow(0,3.1,.888,.281,0xf6b56f);
    // A linen admissions notice is hung from the front truss.
    for(const s of [-1,1]){
      bar([1.019*s,3.216,1.611],[1.019*s,3.069,1.611],.023,brass);
      bar([1.156*s,2.517,1.615],[1.156*s,3.118,1.615],.019,earth);
    }
    box(0,2.811,1.61,2.306,.662,.027,0xe7d2ab);
    // Narrow hand-painted letters remain legible as the camera approaches.
    // Pairs of digits are x and y on a 6 x 8 grid, spaces lift the brush.
    const type={
      Ш:'00086860 3038',К:'0008 600468',О:'100107185867615010',Л:'08106068',А:'08204068 1555',
      И:'00086068',С:'6050100107185867',У:'003460 3408',Т:'0060 3038',В:'080050616354045465675808',
      Б:'6000085867655404',Ъ:'0020285867655424',Я:'68601001031464 3408',Е:'60000868 0454',Н:'0008 0464 6068',
      Р:'08005061635404',Ы:'00083847453404 6068',Й:'00086068',Ч:'00031464 6068',Г:'080060',Д:'080668 16105056 6668'
    };
    for(const [y,w,h,str] of [[3.024,1.767,.126,'ШКОЛА ИСКУССТВ'],[2.814,1.872,.129,'ОБЪЯВЛЯЕТ НАБОР'],[2.608,2.181,.118,'НА НОВЫЙ УЧЕБНЫЙ ГОД']]){
      const pitch=w/str.length;
      [...str].forEach((ch,i)=>{
        if(!type[ch])return;
        const x=-w/2+i*pitch;
        if(ch==='Й')panel(x+pitch*.5,y+h*.54,1.633,pitch*.432,.013,0x472b1e);
        for(const path of type[ch].split(' '))for(let j=2;j<path.length;j+=2){
          const X=k=>x+pitch*(.152+.116*path[k]),Y=k=>y+h*(.5-path[k+1]/8);
          line(X(j-2),Y(j-2),X(j),Y(j),1.633,.019,0x472b1e);
        }
      });
    }
    for(const y of [2.484,3.137])box(0,y,1.609,2.417,.035,.042,brown);
    // Municipal brass dedication plaque and separate enamel house number.
    box(-1.593,1.595,.061,.576,.443,.071,0x43332a);
    panel(-1.593,1.398,.103,.548,.391,brass,23);
    panel(-1.593,1.419,.107,.518,.346,0xd3a963);
    for(let i=0;i<7;i++)panel(-1.593,1.469+i*.026,.114,i%3===0?.282:.417,.011,brown);
    arc(-1.593,1.692,.121,0,.038,1.26,0x704830,10,tau);
    for(const s of [-1,1])for(const q of [-1,1])arc(-1.593+.235*s,1.594+q*.152,.117,0,.009,1,black,6,tau);
    box(1.72,2.412,.084,.328,.315,.084,iron);
    m.label(1.72,2.412,.132,.312,.294,'31','#eff1eb','#1e3755');
    access(1.146,1.27,.11);
    return;
  }
  if(id==='mall'){
    const granite=0x9b665b,metal=0xa9ada5,pale=0xd9d3c5;
    // At Teatralnaya the glass curtain wall turns a corner on the right.
    // Rounded atrium above the entrance, recessed at pavement level.
    box(-8.217,1.543,.244,24.647,3.126,.641,iron,10,3.35);
    box(-8.217,.271,.421,24.659,.512,.347,0x765d51,21);
    for(let i=0;i<5;i++){
      const x=-19.001+i*3.015;
      panel(x,.536,.591,2.964,2.379,0x8aa1ab,17);
      panel(x,1.989,.604,2.971,.042,steel);
      for(const s of [-1,1])box(x+s*1.448,1.695,.601,.107,2.473,.151,metal);
    }
    // The muted terracotta blocks frame the circular glazing and the crown.
    for(const [x,w] of [[-5.809,2.091],[3.673,.808]]){
      box(x,7.36,.452,w,14.792,.55,granite,11,4.46);
      for(let j=0;j<21;j++)panel(x,.327+j*.684,.736,w-.025,.019,0x684940);
      for(const s of [-1,1])box(x+s*(w/2-.078),7.375,.657,.126,14.749,.243,0x864f44);
      box(x,14.696,.547,w+.129,.181,.613,pale,11);
      box(x,14.823,.543,w+.173,.062,.676,snow,3);
    }
    box(-13.611,3.092,.497,13.858,.329,.638,granite,11);
    box(-13.611,9.98,.401,13.853,2.989,.364,0xa96d5d,11,3.47);
    for(let j=0;j<8;j++){
      const x=-19.471+j*1.661;
      panel(x,9.259,.598,1.379,1.932,0x87615b,27,1,1);
      panel(x,9.102,.625,1.462,.103,metal);
      box(x+.737,10.049,.621,.093,2.361,.237,pale);
    }
    box(-13.611,14.461,.448,13.858,.736,.494,pale,11);
    for(const y of [3.345,8.558,11.601])box(-13.611,y,.698,13.784,.133,.326,metal,10);
    // The drum is assembled in sectors, with a different reflection in each
    // pane. Mullions, opaque spandrel panels and continuous metal fascias.
    const N=18;
    const rot=(j,y,d=0)=>{
      const a=(j/N-.5)*1.938;
      return [-.741+(4.949+d)*sin(a),y,-2.163+(4.949+d)*cos(a)];
    };
    function band(y,h,d,D,k,t=0){
      for(let j=0;j<N;j++){
        m.quad(rot(j,y,D),rot(j+1,y,D),rot(j+1,y+h,D),rot(j,y+h,D),tint(k,.936+.063*sin(j*.849)),t);
        for(const v of [y,y+h])m.quad(rot(j,v,d),rot(j+1,v,d),rot(j+1,v,D),rot(j,v,D),v>y?k:tint(k,.572),t);
      }
    }
    for(let i=0;i<N;i++){
      const k=[0x3f5362,0x3e5362,0x3a4d5b,0x344555,0x405265,0x384956][i%6];
      for(let j=0;j<4;j++){
        const low=3.339+j*2.868;
        const mid=low+1.246,high=low+2.886;
        m.quad(rot(i,low),rot(i+1,low),rot(i+1,mid),rot(i,mid),k,10);
        m.quad(rot(i,mid),rot(i+1,mid),rot(i+1,high),rot(i,high),tint(k,1.167),10);
        m.quad(rot(i,mid-.036,.018),rot(i+1,mid-.036,.018),rot(i+1,mid+.037,.018),rot(i,mid+.037,.018),iron);
        if(j>0){
          const a=i/18,u=Math.max(0,Math.sin(a*8-.4));
          const y=low+.336+.93*u,v=low+.312+1.07*Math.max(0,sin((a+.055)*8-.4));
          m.quad(rot(i,y,.014),rot(i+1,v,.014),rot(i+1,v+.103,.014),rot(i,y+.103,.014),tint(k,1.26));
        }
      }
      m.tri(rot(i,14.853,.164),rot(i+1,14.853,.164),[-.736,14.853,.012],snow,3);
      m.tri(rot(i,3.336),rot(i+1,3.336),[-.736,3.336,.556],iron,10);
    }
    for(let i=0;i<=N;i++){
      const major=i%3===0;
      bar(rot(i,3.302,.041),rot(i,14.729,.041),major ? .117 : .056,major?metal:0x303743);
      if(major)bar(rot(i,3.301,.102),rot(i,14.793,.102),.034,pale);
    }
    for(let j=1;j<=3;j++){
      const y=3.324+j*2.868;
      band(y-.204,.337,0,.137,metal,11);
      band(y+.134,.067,.017,.19,pale);
    }
    band(14.21,.543,.01,.202,pale,11);
    band(14.755,.119,.037,.24,snow,3);
    band(3.314,.197,.008,.182,metal,10);
    band(3.518,1.957,.021,.167,0x393e43,10);
    band(5.479,.121,.013,.21,metal);
    // Built-up red letters on the curve, each stroke has real depth.
    const glyphs=[
      [[.09,0,.09,1],[.09,0,.75,0],[.09,.5,.66,.5],[.09,1,.75,1]],
      [[.09,0,.09,1],[.09,1,.523,1],[.523,1,.694,.867],[.694,.867,.694,.65],[.694,.65,.523,.507],[.523,.507,.09,.507],
        [.523,.507,.739,.399],[.739,.399,.739,.146],[.739,.146,.551,0],[.551,0,.09,0]],
      [[.09,0,.09,1],[.09,1,.518,1],[.518,1,.713,.86],[.713,.86,.713,.613],[.713,.613,.539,.478],[.539,.478,.09,.478]],
      Array.from({length:16},(_,i)=>[.403+.338*cos(i*PI/8),.5+.498*sin(i*PI/8),.403+.338*cos((i+1)*PI/8),.5+.498*sin((i+1)*PI/8)]),
      [[.09,0,.09,1],[.09,1,.715,1],[.715,1,.715,0]],
      [[.018,0,.372,1],[.372,1,.477,1],[.477,1,.823,0],[.161,.348,.711,.348]]
    ];
    for(let j=0;j<6;j++){
      const p=(u,v,d)=>rot(2.651+j*2.201+u*2.077,3.943+v*1.124,d);
      for(const [x,y,X,Y] of glyphs[j]){
        const a=Math.atan2(Y-y,X-x),dx=.062*cos(a),dy=.062*sin(a);
        bar(p(x-dx,y-dy,.25),p(X+dx,Y+dy,.25),.174,0x8d211b);
        const A=p(x-dx,y-dy,.369),B=p(X+dx,Y+dy,.369);
        const edge=(q,s)=>[q[0]-s*.077*sin(a),q[1]+s*.077*cos(a),q[2]];
        m.quad(edge(A,1),edge(B,1),edge(B,-1),edge(A,-1),0xe65037,-1);
      }
    }
    // Folding curved glass-and-steel canopy. The soffit has its own lights.
    const awning=(j,d,y)=>[j*.388,3.394-.209*d-.127*(j/11)**2+y,.579+d*(2.821-.689*(j/11)**2)];
    for(let j=-11;j<11;j++){
      for(let i=0;i<3;i++){
        const a=i/3,b=(i+1)/3;
        m.quad(awning(j,a,0),awning(j+1,a,0),awning(j+1,b,0),awning(j,b,0),i===2?0x72838a:0x576871,10);
        bar(awning(j,b,-.037),awning(j+1,b,-.037),.067,metal);
      }
      bar(awning(j,1,-.141),awning(j+1,1,-.141),.213,metal,10);
      bar(awning(j,1,-.006),awning(j+1,1,-.006),.058,snow);
      if(j%2===0)bar(awning(j,0,-.013),awning(j,1,-.029),.111,steel,10);
      if(j%4===0){
        const [x,y,z]=awning(j,.752,-.143);
        box(x,y,z,.144,.034,.14,0xffddb5,-1);
        m.glow(x,y-.05,z,.412,0xf6c48c);
      }
    }
    for(const s of [-1,1]){
      for(const x of [1.775,3.237]){
        column(s*x,.741,12,[[.048,.154],[.213,.154,iron],[.254,.113,metal],[3.169,.107,metal,10],[3.255,.147,steel]]);
        bar([x*s,2.645,.748],[x*s,3.123,2.362],.083,steel);
      }
      panel(2.493*s,.173,.591,1.382,2.957,0x3b4e56,16);
      panel(2.493*s,.244,.608,1.257,2.764,0x7d939a,17);
      for(let i=0;i<9;i++)panel(2.493*s,1.223+i*.055,.622,1.357,.019,0xb8c3c0);
    }
    // Closed automatic doors with their rubber seams and safety markings.
    box(-.303,3.123,.593,7.287,.538,.156,0x354352,10);
    for(const x of [-3.423,-1.741,0,1.741,3.223])panel(x,2.899,.684,.053,.478,steel);
    box(0,.134,.647,4.307,.087,.408,iron,23);
    box(0,2.782,.704,3.686,.341,.367,0x535e66,10);
    box(0,2.587,.698,3.598,.058,.191,metal);
    box(0,2.686,.934,.265,.133,.183,dark);
    m.glow(.04,2.676,1.019,.096,0xff2518);
    for(let i=-1.5;i<2;i++){
      const x=i*.803;
      panel(x,.138,.608,.812,2.476,0x526372,16);
      panel(x,.196,.62,.739,2.316,0x263645,10);
      panel(x,.382,.624,.739,.562,0x3b4e5e);
      panel(x,1.359,.626,.739,.038,0x7c8689);
      panel(x,1.407,.627,.739,.012,0x8a999d);
      panel(x,1.245,.634,.739,.088,0xd4a37e);
      panel(x,1.283,.639,.739,.019,0xa03e30);
      arc(x,1.654,.633,0,.104,1,0xecc268,14,tau);
      box(x,.214,.667,.813,.112,.088,steel,10);
      for(const s of [-1,1])box(x+s*.388,1.366,.652,.039,2.405,.098,s===1?steel:metal);
      if(Math.abs(i)<1){
        const s=Math.sign(i);
        for(const q of [-1,1])line(x-.103*s,1.034+.087*q,x+.036*s,1.034,.655,.038,pale);
      }
    }
    for(const x of [-1.631,0,1.631])box(x,1.391,.694,.038,2.424,.082,iron);
    m.label(0,2.313,.706,.938,.268,'ВХОД','#f6f1db','#34383a');
    m.label(2.453,1.924,.669,1.026,.256,'ЕВРОПА','#ebdfc6','#852c2a');
    access(1.789,1.473,.864);
    m.flat(0,.056,1.309,3.423,1.021,iron,10);
    for(let j=0;j<13;j++)m.flat(0,.061,.842+j*.077,3.394,.021,steel);
    m.shadow(0,.037,1.307,10.727,5.32);
  }
}
