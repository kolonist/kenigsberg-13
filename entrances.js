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
  function access(x,y,z){
    box(x,y,z,.139,.273,.077,iron,10);
    panel(x,y+.032,z+.044,.096,.052,0xe54432,-1);
    for(let j=0;j<3;j++)panel(x,y-.086+j*.034,z+.043,.088,.013,steel);
    m.glow(x,y+.056,z+.071,.138,0xfe3930);
  }
  if(id==='hall'){
    // Ploshchad Pobedy 1. Eleven vertical strips rise above the two
    // rusticated floors. The six square piers stand clear of the glazing.
    const frost=0xdedbcf,ash=0xa9a8a4,granite=0x5c5753;
    box(.788,6.53,.026,31.87,13.43,.338,frost,6,5);
    box(.788,2.13,.185,31.88,5.25,.182,0xcac9c4,6);
    for(let i=0;i<12;i++)panel(.788,.17+i*.39,.283,31.87,.022,0x848682);
    for(const [y,h,d,k] of [[.199,.422,.36,granite],[4.817,.18,.49,stone],[4.961,.086,.565,white],
      [12.818,.683,.379,cream],[13.218,.133,.523,snow]])box(.788,y,d/2,31.88,h,d,k);
    box(0,9.356,.327,14.747,8.739,.367,ash,6);
    for(let i=-5;i<=5;i++){
      const x=i*1.263;
      panel(x,5.028,.523,.768,7.88,0x94938d);
      for(let j=0;j<4;j++)sash(x,5.212+j*2,.537,.826,1.203,1,frost);
    }
    for(let i=-6;i<=5;i++){
      const x=(i+.5)*1.263;
      box(x,8.994,.572,.566,8.041,.318,cream,6);
      panel(x,5.136,.737,.425,7.766,frost);
    }
    for(const s of [-1,1]){
      const mid=s*10.535;
      for(let i=-2;i<=1;i++){
        const x=mid+(i+.5)*1.43;
        panel(x,5.021,.213,1.042,7.438,ash);
        for(let j=0;j<3;j++)sash(x,5.306+j*2.351,.255,1.022,1.441,1,cream);
      }
      for(let j=0;j<4;j++){
        const x=s*(4.28+3.031*j);
        sash(x,.571,.313,1.934,1.831,3,frost,j===0);
        sash(x,3.396,.311,1.369,1.061,2,frost);
      }
      box(s*1.789,1.52,.434,.44,2.983,.351,granite,21);
      box(s*1.751,1.669,.628,.417,.541,.058,brass);
      panel(s*1.751,1.426,.664,.385,.482,0x7d2821);
      for(let j=0;j<5;j++)panel(s*1.751,1.55+j*.057,.671,j===4?.179:.31,.018,gold);
    }
    box(0,13.363,.387,14.992,.781,.793,cream,6);
    box(0,13.783,.423,15.117,.076,.906,snow,3);
    box(0,1.51,.371,3.236,3.035,.316,iron,10);
    for(let i=-2;i<=2;i++){
      const x=i*.611;
      panel(x,.194,.551,.578,2.619,0x8e9da5,17);
      box(x,2.369,.586,.611,.058,.085,steel);
      box(x,.282,.59,.614,.144,.082,steel);
      if(Math.abs(i)<2){
        box(x+.217,1.226,.651,.036,.582,.119,brass);
        panel(x,1.094,.623,.581,.039,0xdecd9f);
      }
    }
    m.tread(0,.026,1.161,4.267,.296,1.629,granite,21);
    m.tread(0,.008,2.151,4.47,.176,.356,stone,21);
    // Flat tiled soffit, fascia and thin overhanging lip.
    box(0,3.324,1.981,20.387,.725,3.622,0x837f75,11);
    box(0,3.717,2.151,21.111,.126,4.144,0xbab7a8,10);
    box(0,3.812,2.151,21.152,.073,4.188,snow,3);
    for(let j=-13;j<=13;j++)panel(j*.748,2.978,3.798,.724,.677,0xbbb5a7);
    for(let j=-3;j<=2;j++){
      const x=(j+.5)*3.519;
      box(x,1.429,3.072,.484,3.101,.512,ash,11);
      box(x,.271,3.072,.541,.563,.553,granite,21);
      m.guard(x,3.072,.484,.512,3.015);
    }
    for(let j=-4;j<=4;j++){
      box(j*2.18,2.944,1.705,.412,.053,.141,0xffdca2,-1);
      m.glow(j*2.18,2.903,1.705,.48,0xffc478);
    }
    m.label(12.374,2.671,.402,3.975,.431,'Мои Документы','#852f27','#e2ddd0',0,'office');
    m.label(-14.261,1.788,.402,1.201,.287,'ПЛ. ПОБЕДЫ, 1','#fff1d2','#293f5d');
    access(1.381,1.318,.634);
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
    // Dark standing seams and folded fascia against the brick wing.
    for(const s of [-1,1]){
      bar([s*1.578,3.183,1.789],[0,3.578,1.789],.062,black);
      bar([s*1.28,2.714,1.589],[s*1.28,3.178,1.076],.074,brown);
    }
    // A linen admissions notice is hung from the front truss.
    for(const s of [-1,1]){
      bar([1.019*s,3.216,1.611],[1.019*s,3.069,1.611],.023,brass);
      bar([1.156*s,2.517,1.615],[1.156*s,3.118,1.615],.019,earth);
    }
    box(0,2.811,1.61,2.306,.662,.027,0xc0ad8e);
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
    // Separate street and number plaques, on the left end of the brick wing.
    box(-5.14,2.721,.119,1.04,.21,.079,iron);
    m.label(-5.14,2.721,.164,1.02,.191,'ЭПРОНОВСКАЯ','#eff1eb','#1e3755');
    arc(-5.14,2.424,.166,0,.163,1.36,0x183950,16,tau);
    m.label(-5.14,2.424,.171,.268,.212,'31','#eff1eb','#1e3755');
    access(1.146,1.27,.11);
    return;
  }
  if(id==='mall'){
    // Two glazed bays. The hotel side has a raised granite landing.
    const steps=portalOnly,green=0x163c39,granite=0x946c60,landing=1.008;
    const floor=steps?1.008:0;
    for(const s of [-1,1]){
      box(s*3.79,7.287,.336,.756,15.148,.758,0x724738,7);
      box(s*3.79,14.895,.393,.784,.184,.814,cream);
      box(s*3.79,.511,.373,.783,1.085,.821,granite,21);
    }
    // Set the bottom rail above the paving. Leave the granite landing
    // and door positions independent of the full-height glass.
    const sill=.124;
    panel(0,sill,.224,6.87,11.22-sill,0x62bbc9,17,1,1);
    for(let i=-3;i<=3;i++)box(i*1.137,5.55,.274,.049,11.12,.084,green);
    for(let i=0;i<9;i++)box(0,3.37+i*.96,.277,6.86,.049,.112,green);
    box(0,3.98+floor,.327,6.876,.63,.152,0xd1b384,11);
    box(0,12.941,.283,6.857,3.684,.204,cream,11);
    // Seasonal advertising board, inset from the brick end piers.
    panel(0,11.28,.393,6.48,3.27,steps?0x253749:0xe9eff0);
    for(let i=0;i<6;i++){
      const X=-2.24+i*.9,H=1.06+.55*sin(i*1.3);
      box(X,12.82,.431,.71,H,.056,[0xb23338,0xce9052,0x47787b][i%3]);
      box(X,12.82,.469,.074,H,.025,gold);
      for(let j of [-1,1])arc(X+j*.105,12.85+H/2,.462,.076,.114,1,gold,10,tau);
    }
    m.label(0,11.69,.448,6.42,.61,'ЕВРОПА     •     1 ЯНВАРЯ','#faf2d8','#204387',0,'glass');
    m.y+=floor-landing;
    // A flat steel lattice on tie rods, with three rows of translucent panes.
    for(let i=-4;i<4;i++)for(let j=0;j<3;j++){
      const x=(i+.5)*.844,z=.837+j*.911;
      m.flat(x,4.339,z,.831,.903,0x79968d,17);
      box(x,4.293,z+.46,.852,.085,.071,green);
    }
    for(let j=-4;j<=4;j++)box(j*.844,4.275,1.748,.068,.14,2.936,green);
    for(const s of [-1,1]){
      for(let j=1;j<=2;j++)bar([s*2.758,5.715,.335],[s*2.758,4.323,1.399*j],.027,steel);
      box(s*3.361,4.289,1.75,.116,.135,3.07,green);
    }
    box(0,4.298,3.2,6.948,.164,.125,green);
    box(0,4.396,3.2,6.96,.042,.127,snow,3);
    for(let i=-1;i<=1;i++){
      box(i*1.69,4.185,1.753,.133,.052,.319,0xffedc9,-1);
      m.glow(i*1.69,4.128,1.753,.43,0xffd2a3);
    }
    if(!steps){
      for(const s of [-1,1]){
        const x=s*1.67;
        box(x,2.218,.427,3.31,2.461,.225,green);
        for(const j of [-1,1]){
          const u=x+j*.58;
          panel(u,1.04,.55,1.128,2.18,0x60959e,17);
          box(u,2.077,.567,1.12,.046,.039,cream);
          box(x+j*.105,2.1,.635,.052,.548,.055,steel);
          arc(u,2.31,.59,.082,.107,1,gold,16,tau);
        }
        for(const j of [-1,1]){
          const u=x+j*1.413;
          box(u,2.205,.58,.427,2.36,.218,0x1d4986);
          for(let k=0;k<4;k++)panel(u,1.2+k*.47,.697,.33,.06,k===1?0xffc767:0x83caff,-1);
        }
        m.label(x,3.189,.591,1.33,.207,s<0?'ВЫХОД':'ВХОД','#f6f1db','#34383a');
      }
      m.y+=landing;
      return;
    }
    // The drum and sensor stay in the static street mesh.
    // The outer shell stops short of the opening on the landing.
    const drum=(i,y,r=1.063)=>[r*sin(i*tau/32),y,.449+r*cos(i*tau/32)];
    for(let i=-16;i<16;i++){
      const arcBand=(y,h,r,k,t=0)=>m.quad(drum(i,y,r),drum(i+1,y,r),drum(i+1,y+h,r),drum(i,y+h,r),k,t);
      arcBand(3.292,.273,1.105,iron,10);
      arcBand(3.548,.046,1.116,steel);
      arcBand(1.015,.043,1.077,steel);
      m.tri(drum(i,3.291,1.106),drum(i+1,3.291,1.106),[0,3.291,.449],dark);
      if(i>=4&&i<10||i>=-10&&i< -4){
        arcBand(1.048,2.25,1.063,0x528586,27);
        arcBand(1.19,.762,1.069,0x31787b);
        arcBand(2.083,.058,1.072,cream);
      }
    }
    for(const i of [-8,-6,-4,4,6,8])bar(drum(i,1.047),drum(i,3.307),.047,steel);
    box(0,2.147,.449,.102,2.293,.102,steel);
    m.guard(0,1.184,1.334,.08,3.29);
    box(0,3.432,1.558,.256,.113,.11,dark);
    for(const s of [-1,1]){
      const x=s*2.173;
      box(x,2.216,.422,2.081,2.435,.193,green);
      for(const j of [-1,1]){
        const u=x+j*.497;
        panel(u,1.13,.533,.941,2.14,0x649096,27);
        panel(u,2.067,.548,.976,.049,cream);
        arc(u,2.354,.557,.068,.094,1,gold,12,tau);
        box(x+j*.114,2.094,.596,.039,.488,.079,steel);
      }
      m.label(x,3.034,.569,.786,.179,s<0?'ВЫХОД':'ВХОД','#f6f1db','#34383a');
      // Ornamental rails follow the stair pitch, with a level return.
      const u=s*3.808;
      for(let i=0;i<=8;i++){
        const z=2.286+i*.297,y=landing-i*.112;
        box(u,y+.421,z,.047,.889,.047,iron);
        if(i<8)for(const d of [-1,1])bar([u,y+.398,z],[u,y+.342+d*.226,z+.148],.022,iron);
      }
      bar([u,1.907,.746],[u,1.907,2.286],.061,iron);
      bar([u,1.907,2.286],[u,1.011,4.662],.061,iron);
      m.guard(u,2.699,.074,3.935);
    }
    m.tread(0,.438,1.314,7.799,1.14,2.02,granite,21);
    for(let i=0;i<8;i++){
      const top=.112*(8-i),z=2.472+i*.297;
      m.tread(0,top*.5-.061,z,7.799,top+.122,.299,granite,21);
      m.flat(0,top+.006,z+.121,7.781,.052,0xc7ac96);
    }
    m.flat(0,1.015,1.163,5.217,.819,iron,10);
    for(let i=-20;i<=20;i++)m.flat(i*.158,.042,4.981,.087,.519,0xe3b44a,21);
    access(3.211,2.211,.536);
  }
}

// One 120-degree index when the sensor sees an approach. The three
// identical wings come to rest in the same openings after each visit.
function europaRotor(m,angle){
  const [x,z,a]=europaSquareDoor()
  m.at(x+.449*sin(a),z+.449*cos(a),a+angle,relief.grade(x,z))
  for(let j=0;j<3;j++){
    const b=PI+j*2*PI/3
    const tip=h=>[.897*sin(b),h,.897*cos(b)]
    m.quad([0,1.06,0],tip(1.06),tip(3.289),[0,3.289,0],0x769899,27)
    m.beam(tip(1.06),tip(3.286),.057,0x7d8383)
    for(const y of [1.124,2.022,3.245])m.beam([0,y,0],tip(y),.061,y===2.022?0xd6ac6c:0x7d8383)
  }
}
