// Buildings adjoining the Honey Bridge. All coordinates are local to the job.
var {newSynagogue,village}=(()=>{
  const {PI,sin,cos,hypot}=Math, TAU=2*PI;
  const snow=0xd0d5da, iron=0x323136, bronze=0xc19d63, dark=0x292831;

  // Place ornament in the plane of a facade, including angled faces on the towers.
  function wall(m,x,z,a=0) {
    const c=cos(a), s=sin(a);
    const p=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
    function panel(u,y,w,h,d,k,t=0,b=1,f=1){
      const l=u-w/2,r=u+w/2;
      m.quad(p(l,y,d),p(r,y,d),p(r,y+h,d),p(l,y+h,d),k,t,b,f);
    }
    // Narrow extrusion without hidden faces. Textures tile in metres.
    function ledge(u,y,w,h,d,k,t=0,base=0,l=2){
      const left=u-w/2,right=u+w/2;
      panel(u,y,w,h,d,k,t,w/l,h/l);
      for(const i of [left,right])m.quad(p(i,y,base),p(i,y,d),p(i,y+h,d),p(i,y+h,base),tint(k,.68),t,(d-base)/l,h/l);
      for(const i of [y,y+h])m.quad(p(left,i,d),p(right,i,d),p(right,i,base),p(left,i,base),tint(k,i===y?.57:1.16),t,w/l,(d-base)/l);
    }
    function stripe(u,y,U,Y,w,d,k,t=0){
      const len=hypot(U-u,Y-y),dx=(Y-y)*.5*w/len,dy=(u-U)*.5*w/len;
      m.quad(p(u+dx,y+dy,d),p(U+dx,Y+dy,d),p(U-dx,Y-dy,d),p(u-dx,y-dy,d),k,t,len/2,w/2);
    }
    function star(u,y,r,d,k,w=.12){
      for(let j=0;j<6;j++){
        const a=j*PI/3,b=a+TAU/3;
        stripe(u+r*sin(a),y+r*cos(a),u+r*sin(b),y+r*cos(b),w*r,d+.002*j,k);
      }
    }
    function arc(u,y,r,R,d,k,n=10,sweep=PI){
      const A=(j,q)=>p(u+q*cos(j*sweep/n),y+q*sin(j*sweep/n),d);
      for(let j=0;j<n;j++){
        if(r)m.quad(A(j,r),A(j,R),A(j+1,R),A(j+1,r),Array.isArray(k)?k[j%k.length]:k);
        else m.tri(A(j,R),A(j+1,R),p(u,y,d),k);
      }
    }
    function label(u,y,d,w,h,text,fg,bg){m.label(...p(u,y,d),w,h,text,fg,bg,a)}
    return {p,panel,ledge,stripe,star,arc,label};
  }
  function lathe(m,x,z,n,rows,phase=0){
    const pt=(i,r,y)=>[x+r*sin(phase+i*TAU/n),y,z+r*cos(phase+i*TAU/n)];
    for(let j=1;j<rows.length;j++){
      const [y,r]=rows[j-1],[Y,R,k,t=0]=rows[j];
      for(let i=0;i<n;i++){
        const shade=tint(k,.91-.12*sin(phase+(i+.5)*TAU/n));
        if(R)m.quad(pt(i,r,y),pt(i+1,r,y),pt(i+1,R,Y),pt(i,R,Y),shade,t,r*PI/n,hypot(y-Y,r-R)/2);
        else m.tri(pt(i,r,y),pt(i+1,r,y),pt(i,0,Y),shade,t);
      }
    }
  }
  function lantern(m,f,u,y,k) {
    const [x,,z]=f.p(u,y,.31);
    m.beam(f.p(u,y+.17,.01),[x,y+.17,z],.05,iron,23);
    m.box(x,y,z,.135,.29,.135,k||0xe7d3a8,k ? -1 : 0);
    for(const dy of [-.157,.157])m.box(x,y+dy,z,.196,.035,.196,iron);
    m.cone(x,y+.17,z,.144,0,.115,iron,4,23);
    if(k)m.glow(...f.p(u,y,.412),.51,0xffac57);
  }
  function newSynagogue(m){
    const brick=0xab674d,red=0x9b4435,light=0xe6d7bd,stone=0xc4b79e;
    const slate=0x505872,blue=0x4a5565,sand=0xdfae78,band=0x742f2a;
    // Narrow round-headed windows have masonry reveals and pale mullions.
    function arched(f,u,y,w,h,detail=0){
      const b=y+h-w*.5,r=w*.5,edge=.043+w*.06;
      f.panel(u,y,w,b-y,.018,stone);
      f.arc(u,b,0,r,.018,stone,w>.78 ? 8:5);
      f.panel(u,y+.086,w-2*edge,b-y-.086,.034,dark);
      f.arc(u,b,0,r-edge,.034,dark,w>.78 ? 8:5);
      f.panel(u,y+.139,w-2*edge-.055,b-y-.139,.051,detail?0xc0ad9a:0xbbc5d5,detail?24:16,1,detail?2:1);
      if(detail){
        f.arc(u,b,r-.012,r+.096,.047,[sand,light,light],8);
        f.panel(u,y+.094,.07,b-y+.11,.068,light);
        f.panel(u,b-.03,w-.12,.056,.069,light);
        f.ledge(u,y-.074,w+.137,.102,.136,stone);
      }else f.panel(u,y-.052,w+.075,.087,.078,light);
    }
    // Low wings on either side of the main hall.
    m.box(0,3.519,-.47,15.77,7.038,12.77,brick,7,2.1);
    m.box(0,5.804,-.157,9.428,11.608,13.366,0xb9684c,7,2.1);
    for(const [w,h,y,d,k,t] of [[15.94,.691,.34,12.93,0x897566,21],[15.98,.17,.74,12.96,stone,6],
        [15.96,.171,3.364,12.88,light,6],[15.957,.164,6.771,12.872,band,7],
        [16.004,.148,7,13.027,stone,6],[16.024,.075,7.11,13.05,snow,3]]){
      m.box(0,y,-.47,w,h,d,k,t,2.1);
    }
    for(const s of [-1,1]){
      const side=wall(m,s*7.885,-.47,s*PI/2);
      for(let i=-3;i<=3;i++){
        arched(side,i*1.73,.99,.873,1.98);
        arched(side,i*1.73,3.851,1.094,2.45,i%2===0);
      }
      for(let i=-3.5;i<4;i++){
        side.ledge(i*1.73,.19,.3,6.574,.145,red,7);
        for(const y of [.742,3.346,6.453])side.ledge(i*1.73,y,.368,.153,.177,light,6);
      }
      for(let i=-15;i<=15;i++)side.panel(i*.407,6.726,.18,.142,.16,sand);
      const f=wall(m,s*4.714,-.157,s*PI/2);
      for(let i=-3;i<=3;i++){
        arched(f,i*1.84,8.448,1.161,2.472,1);
        f.ledge(i*1.84-.798,7.196,.213,4.212,.177,red,7);
      }
      for(const y of [8.102,11.091,11.38])f.ledge(0,y,13.352,.132,.187,stone);
      // Low standing-seam roof falls away to the side gutter.
      const roof=(x,y,z)=>[x*s,y,z];
      m.quad(roof(8.061,7.113,6.049),roof(8.061,7.113,-6.99),roof(4.642,8.012,-6.99),roof(4.642,8.012,6.049),slate,25,6,2);
      for(const z of [-6.951,5.99])m.tri(roof(8.02,7.087,z),roof(4.69,7.087,z),roof(4.69,8.02,z),red,7);
      for(let i=-6;i<=5;i++)m.beam(roof(8.068,7.141,i),roof(4.669,8.02,i),.045,blue);
      m.beam(roof(8.027,7.146,-6.974),roof(8.027,7.146,6.027),.124,snow);
      for(const z of [-6.853,5.93]){
        m.beam(roof(7.996,.3,z),roof(7.996,7.108,z),.084,iron,23);
        m.beam(roof(7.996,.3,z),roof(8.192,.165,z),.084,iron,23);
      }
    }
    for(const s of [-1,1]){
      const f=wall(m,0,s===1?5.915:-6.855,s===1?0:PI);
      for(const t of [-1,1]){
        for(const x of [5.66,6.481,7.302]){
          arched(f,x*t,1,.626,1.924);
          arched(f,x*t,3.926,.679,2.211);
        }
        f.ledge(t*7.709,.142,.271,6.535,.138,band,7);
      }
    }
    for(const s of [-1,1]){
      // Raised, gabled side bays frame the stratified central facade.
      const x=6.47*s,f=wall(m,x,5.932);
      m.box(x,8.87,5.296,2.839,3.741,1.247,brick,7);
      m.tri(f.p(-1.424,10.679,.001),f.p(1.424,10.679,.001),f.p(0,12.603,.001),sand,6);
      for(const sign of [-1,1]){
        f.stripe(sign*1.41,10.632,0,12.629,.147,.089,light);
        f.ledge(sign*1.282,3.424,.17,7.41,.138,light);
      }
      for(const u of [-.657,0,.657])arched(f,u,7.539,.539,1.94);
      arched(f,0,9.557,.691,1.733);
      f.ledge(0,7.264,2.8,.127,.144,light);
    }
    const back=wall(m,0,-6.84,PI);
    for(let i=-3;i<=3;i++){
      for(const y of [.942,3.951,7.919])arched(back,i*1.293,y,.899,y<1?2.103:y<7?2.548:2.956,y>7);
    }
    for(const y of [.654,3.526,7.239,11.145])back.ledge(0,y,9.531,.21,.209,light,6);
    const front=wall(m,0,6.526);
    for(const y of [.345,3.392,11.416])front.ledge(0,y,9.504,.185,.255,light,6);
    // Oktyabrskaya. The rose sits inside a tall pointed blue light.
    // Alternating courses continue out to the two slender turrets.
    for(let i=0;i<13;i++){
      const y=3.507+i*.615;
      front.panel(0,y,7.35,.618,.035,i%2?0xce8966:0xecd2a4,6,3,.3);
    }
    function lancet(f,w,y,spring,peak,d,k){
      f.panel(0,y,w,spring-y,d,k);
      const point=i=>f.p(i*w/12,peak-(peak-spring)*Math.pow(Math.abs(i)/6,1.42),d);
      for(let j=-6;j<6;j++)m.tri(f.p(0,spring-.015,d),point(j),point(j+1),k);
    }
    m.tri(front.p(-3.64,11.43,.05),front.p(3.64,11.43,.05),front.p(0,14.01,.05),sand,6);
    for(const s of [-1,1]){
      front.stripe(0,13.964,s*3.773,11.337,.236,.146,red);
      front.stripe(0,13.815,s*3.628,11.294,.129,.17,light);
      front.ledge(s*2.091,4.094,.316,5.222,.177,light,6);
    }
    lancet(front,4.63,5.672,9.201,11.834,.077,light);
    lancet(front,4.19,5.728,9.104,11.571,.109,band);
    lancet(front,3.892,5.835,9.069,11.364,.135,0x364f6a);
    for(let i=-3;i<=3;i++){
      const x=i*.529;
      front.panel(x,5.932,.043,2.103,.174,bronze);
      front.stripe(x-.26,6.03,x+.26,6.903,.047,.176,0x829396);
      front.stripe(x+.26,6.03,x-.26,6.903,.047,.176,0x829396);
      arched(wall(m,0,6.58),i*.54,4.193,.479,1.383);
    }
    front.ledge(0,5.683,4.733,.161,.245,stone);
    front.arc(0,8.874,0,1.591,.183,0x253548,32,TAU);
    for(let i=0;i<8;i++){
      const x=1.026*sin(i*PI/4),y=8.874+1.026*cos(i*PI/4);
      front.arc(x,y,0,.354,.198,i%2?0x507995:0x636b84,10,TAU);
      front.arc(x,y,.345,.406,.203,bronze,10,TAU);
    }
    front.arc(0,8.874,1.469,1.553,.211,red,32,TAU);
    front.arc(0,8.874,0,.606,.211,0x597789,14,TAU);
    front.star(0,8.874,.562,.224,sand,.089);
    front.arc(0,12.148,0,.294,.158,stone,12,TAU);
    front.arc(0,12.148,0,.189,.17,band,12,TAU);
    // Three recessed doors, paired colonnettes, sloping vestibule roof.
    for(let i=0;i<3;i++){
      const z=6.793+.142*i;
      m.box(0,.381-.139*i,z,7.344+.184*i,.154,1.014+.234*i,stone,21);
    }
    m.box(0,.059,7.027,7.854,.118,1.53,0x80695d,21);
    for(const x of [-2.112,0,2.112]){
      front.panel(x,.426,2.046,2.048,.055,0x302620);
      front.arc(x,2.449,0,1.014,.055,0x362b24,12);
      front.panel(x,.436,1.61,1.966,.091,0xd3ac85,26);
      front.panel(x,2.283,1.692,.137,.129,0x563826);
      front.panel(x,.472,.049,1.828,.122,0x492c21);
      for(const s of [-1,1])front.ledge(x+s*.116,1.217,.043,.297,.164,bronze,0,.099);
      front.arc(x,2.449,0,.731,.126,blue,14);
      front.arc(x,2.449,.717,.79,.139,sand,14);
      for(let j=1;j<8;j++)front.stripe(x,2.449,x+.71*cos(j*PI/8),2.449+.71*sin(j*PI/8),.047,.149,stone);
      for(const [r,R,k,d] of [[.782,.874,band,.235],[.872,.963,stone,.339],[.959,1.062,[red,red,light],.419]]){
        front.arc(x,2.449,r,R,d,k,18);
        for(const s of [-1,1])front.panel(x+s*(r+R)*.5,.416,R-r,2.038,d,Array.isArray(k)?brick:k);
      }
    }
    for(const x of [-3.168,-1.056,1.056,3.168]){
      for(const s of [-1,1]){
        lathe(m,x+s*.087,6.935,8,[[.411,.124],[.634,.124,light],[.724,.081,stone],[2.242,.081,sand],[2.369,.146,stone]]);
      }
      front.ledge(x,2.382,.472,.092,.567,light,0,.27);
    }
    m.box(0,3.559,6.794,7.028,.168,.662,light);
    m.quad([-3.604,3.648,7.238],[3.604,3.648,7.238],[3.389,4.13,6.511],[-3.389,4.13,6.511],slate,25,4,1);
    m.beam([-3.613,3.661,7.201],[3.613,3.661,7.201],.075,snow);
    for(const s of [-1,1]){
      const X=4.335*s;
      m.box(X,4.544,5.927,1.588,9.088,1.859,brick,7,2.1);
      const f=wall(m,X,6.857);
      for(const y of [.57,3.398,6.77,8.981])m.box(X,y,5.927,1.72,.184,2.055,stone);
      for(const u of [-.658,.658])f.ledge(u,.669,.131,8.275,.106,band,7);
      arched(f,0,4.268,.658,1.972);
      arched(f,0,7.244,.552,1.345);
      f.arc(0,2.062,0,.501,.145,0xe7d2af,16,TAU);
      f.arc(0,2.062,.353,.408,.157,bronze,16,TAU);
      f.star(0,2.062,.302,.173,blue,.16);
      lantern(m,f,0,2.962,0xe9b061);
      f.label(0,1.102,.138,1.018,.289,'СИНАГОГА','#e8d0a6','#483327');
      lathe(m,X,5.927,8,[[8.958,1.099],[9.46,.961,red,7],[9.57,1.029,stone],[9.719,.957,light],
        [12.992,.957,brick,7],[13.162,1.037,stone],[13.289,1.027,band],[13.394,1.099,light],
        [13.449,1.107,snow],[13.877,.827,slate,25],[15.758,.111,blue,25],[15.85,0,slate]],PI/8);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        const g=wall(m,X+.885*sin(a),5.927+.885*cos(a),a);
        arched(g,0,10.225,.53,1.451);
        g.arc(0,12.363,0,.242,.051,light,6,TAU);
        g.arc(0,12.363,0,.171,.067,blue,6,TAU);
        g.panel(-.292,9.856,.074,2.896,.032,stone);
      }
      m.cone(X,15.724,5.927,.091,.032,.411,bronze,6);
      wall(m,X,5.927).star(0,16.383,.254,.008,bronze,.179);
      m.box(s*3.308,11.816,6.341,.584,1.34,.573,red,7);
      m.cone(s*3.308,12.432,6.341,.547,0,1.25,blue,4,25);
    }
    // Tall round dome on a polygonal drum. Copper ribs catch the pale sky.
    m.box(0,11.521,-.157,9.798,.235,13.638,slate,25);
    m.box(0,11.652,-.157,9.857,.052,13.717,snow,3);
    const drum=[[11.614,5.038],[12.197,4.693,slate,25],[12.352,4.627,stone],
      [12.522,4.611,light],[14.127,4.611,brick,7],[14.283,4.721,band],
      [14.416,4.865,stone],[14.536,4.875,light],[14.598,4.876,snow]];
    lathe(m,0,.213,12,drum,PI/12);
    for(let i=0;i<12;i++){
      const a=i*PI/6,f=wall(m,4.462*sin(a),.213+4.462*cos(a),a);
      for(const u of [-.612,0,.612])arched(f,u,12.751,.479,1.133);
      f.panel(-1.064,12.535,.122,1.61,.045,sand);
    }
    const dome=[[14.589,4.714],[14.823,4.748,slate,25],[15.884,4.566,blue,25],
      [16.887,4.166,slate,25],[17.815,3.46,blue,25],[18.626,2.524,slate,25],
      [19.391,1.288,blue,25],[19.768,.548,slate,25],[19.812,0,blue]];
    lathe(m,0,.213,24,dome);
    for(let i=0;i<24;i++){
      const a=i*PI/12;
      const point=([h,r])=>[(r+.016)*sin(a),h+.018,.213+(r+.016)*cos(a)];
      for(let j=1;j<dome.length-1;j++){
        const A=point(dome[j-1]),B=point(dome[j]);
        const edge=p=>[p[0]+.053*cos(a),p[1]+.014,p[2]-.053*sin(a)];
        m.quad(A,B,edge(B),edge(A),i%2?0x77828d:0x9aa3ae);
      }
    }
    lathe(m,0,.213,12,[[19.767,.764],[19.97,.536,blue],[20.093,.261,bronze],[20.281,.073,bronze]]);
    m.cone(0,20.149,.213,.053,.025,.456,bronze,6);
    wall(m,0,.213).star(0,20.823,.407,.013,bronze,.167);
  }
  function village(m){
    const lime=0xe7d9c0, cream=0xf4e6d0, earth=0xb5967c, timber=0x51382f;
    const oak=0x795141, board=0x3c2d2b, roof=0x99533c, rust=0x835044, base=0x847267;
    const front=wall(m,0,4.3), back=wall(m,0,-4.3,PI), bay=11.6/3;
    const timberFrame=(f,u,y,w,h,d=.128)=>{
      for(const s of [-1,1])f.ledge(u+s*(w/2-.046),y,.098,h,d,timber,8);
      for(const a of [y,y+h-.108])f.ledge(u,a,w,.108,d+.014,timber,8);
    };
    function pane(f,u,y,w,h,kind=0){
      f.panel(u,y,w,h,.023,board);
      f.panel(u,y+.086,w-.142,h-.152,.045,kind===1?0xe5ccab:0xe9ebea,kind===2?17:16);
      f.panel(u,y+.1,.061,h-.18,.061,oak);
      f.panel(u,y+h*.662,w-.117,.051,.07,oak);
      if(kind===1||kind===2){
        f.ledge(u,y-.023,w+.159,.091,.2,earth,21);
        f.panel(u,y+.052,w+.156,.031,.211,snow);
      }
    }
    function balcony(f,u,y,w,d){
      const top=y+.895;
      f.ledge(u,y-.12,w,.146,d,board,8);
      f.panel(u,y-.094,w-.073,.042,d+.025,oak,8);
      for(const s of [-1,1]){
        const x=u+s*(w/2-.047);
        m.beam(f.p(x,y,.084),f.p(x,y,d-.056),.077,timber,8);
        m.beam(f.p(x,top,.047),f.p(x,top,d-.081),.059,iron);
        m.beam(f.p(x-s*.09,y-.551,.112),f.p(x-s*.09,y-.12,d-.133),.081,timber,8);
        m.beam(f.p(x,y,d-.078),f.p(x,top+.035,d-.078),.068,iron);
        for(let i=1;i<5;i++){
          const v=.089+(d-.122)*i/5;
          m.quad(f.p(x,y,v-.012),f.p(x,y,v+.012),f.p(x,top,v+.012),f.p(x,top,v-.012),iron);
        }
      }
      f.ledge(u,top-.05,w,.063,d-.019,timber,8,d-.12);
      f.panel(u,top+.008,w-.066,.028,d,snow);
      f.panel(u,y+.106,w-.073,.038,d-.073,iron);
      f.panel(u,top-.142,w-.073,.037,d-.073,iron);
      for(let i=-6;i<=6;i++){
        const x=u+i*(w-.158)/14;
        f.panel(x,y+.122,.03,.654,d-.076,iron);
        if(i%2===0)for(const s of [-1,1]){
          f.stripe(x,y+.165,x+s*.112,y+.421,.027,d-.072,iron);
          f.stripe(x+s*.112,y+.421,x,top-.18,.027,d-.072,iron);
        }
      }
    }
    // Brick plinth, limestone shopfront and slightly oversailing timber floors.
    m.box(0,1.58,0,11.44,3.16,8.52,earth,2,2.95);
    m.box(0,.328,0,11.58,.656,8.619,base,21);
    m.box(0,6.025,0,11.6,5.95,8.6,lime,20,2.5);
    for(const [y,h,k] of [[.542,.13,base],[2.897,.132,timber],[3.102,.242,board],[3.284,.075,oak],
        [5.977,.096,timber],[6.128,.162,board],[8.788,.097,timber],[8.964,.221,board]]){
      m.box(0,y,0,11.862,h,8.856,k,8);
    }
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        m.box(s*5.717,1.692,t*4.192,.287,2.412,.304,0x92745f,21);
        m.box(s*5.771,6.051,t*4.243,.195,5.856,.209,timber,8);
      }
    }
    // Three riverside gables and the hotel balconies beneath them.
    for(let i=-1;i<=1;i++){
      const x=bay*i,peak=i===0?13.124:12.947;
      const slope=(u,y,v)=>[x+u,y,v];
      front.panel(x,3.219,bay-.127,5.632,.017,i?cream:0xe0c7a6,20,1.53,2.26);
      for(const y of [3.273,6.204]){
        const h=y>5?2.492:2.616;
        const w=i===0?1.828:1.756;
        for(const s of [-1,1]){
          const side=x+s*1.364;
          front.panel(side,y,.133,h,.16,timber,8);
          front.panel(x+s*.94,y,.138,h,.156,timber,8);
          front.stripe(x+s*1.829,y+.092,x+s*.991,y+h-.13,.129,.119,timber,8);
          front.stripe(x+s*1.829,y+h-.13,x+s*1.413,y+.735,.108,.122,oak,8);
        }
        pane(front,x,y+.094,w,h-.279,2);
        front.panel(x,y+h-.335,w+.198,.081,.152,board,8);
        balcony(front,x,y+.084,w+.436,i===0?.81:.691);
      }
      for(const s of [-1,1])front.ledge(x+s*(bay/2-.058),3.207,.11,5.761,.177,board,8);
      // Narrow forward-facing gable intersecting the long main roof.
      m.tri(slope(-bay/2,9,4.31),slope(bay/2,9,4.31),slope(0,peak,4.31),cream,20);
      for(const s of [-1,1]){
        const side=s*bay/2;
        const A=slope(side,8.945,4.633),B=slope(0,peak,4.633);
        const C=slope(0,peak,-.09),D=slope(side,8.945,-.09);
        m.quad(A,D,C,B,s===1?roof:rust,25,2.402,2.14);
        m.beam(A,B,.173,board,8);
        m.beam(slope(side,8.998,4.534),slope(0,peak+.061,4.534),.098,snow,3);
        m.beam(slope(side*.93,9.101,4.369),slope(0,peak-.175,4.369),.123,timber,8);
        front.panel(x+s*.853,9.02,.108,1.961,.116,board,8);
        front.stripe(x+s*.941,9.945,x+s*1.55,9.083,.112,.12,timber,8);
        front.stripe(x+s*.069,11.042,x+s*.727,11.211,.096,.112,oak,8);
        front.stripe(x+s*.064,11.105,x+s*.491,11.798,.084,.114,oak,8);
      }
      m.beam(slope(0,peak,.01),slope(0,peak,4.702),.164,roof);
      m.beam(slope(0,peak+.093,.01),slope(0,peak+.093,4.675),.059,snow);
      front.ledge(x,10.922,1.985,.137,.161,timber,8);
      front.panel(x,11.022,.113,1.765,.138,oak,8);
      pane(front,x,9.302,1.336,1.367,1);
      front.panel(x,9.105,3.427,.126,.118,oak,8);
      for(const s of [-1,1])front.panel(x+s*.408,9.334,.056,1.257,.083,oak);
      // A clinker arch and a grid of reflective shop windows under the awning.
      for(const t of [-1,1]){
        const u=x+t*.875;
        front.arc(u,2.124,0,.825,.082,iron,10);
        front.arc(u,2.124,.777,.897,.107,[earth,earth,lime],10);
        pane(front,u,.292,1.623,1.926,2);
        front.panel(u,2.172,.067,.688,.113,oak);
        front.panel(u,2.076,1.705,.081,.115,timber);
      }
      front.ledge(x,.236,.192,2.571,.145,base,21);
    }
    // The central ridge and red pantiles behind both sets of peaks.
    for(const s of [-1,1]){
      m.quad([-6,8.971,4.531*s],[6,8.971,4.531*s],[6,12.974,0],[-6,12.974,0],s===1?roof:rust,25,6,3);
      m.beam([-5.99,8.993,4.53*s],[5.99,8.993,4.53*s],.119,iron,23);
      if(s===-1)m.beam([-5.99,9.056,4.53*s],[5.99,9.056,4.53*s],.073,snow,3);
      const g=wall(m,s*5.8,0,s*PI/2);
      m.tri(g.p(-4.37,8.984,.015),g.p(4.37,8.984,.015),g.p(0,12.986,.015),cream,20);
      for(const t of [-1,1]){
        m.beam(g.p(t*4.562,8.968,.174),g.p(0,13.048,.174),.163,board,8);
        g.stripe(0,12.818,t*4.027,9.06,.169,.093,timber);
        g.stripe(t*.116,11.193,t*1.326,11.633,.13,.115,timber);
        g.panel(t*1.672,9,.145,2.072,.106,timber);
        g.stripe(t*1.817,9.045,t*2.636,10.199,.136,.121,timber);
        g.stripe(t*1.817,10.714,t*2.89,9.055,.128,.116,timber);
        pane(g,t*.773,9.516,.992,1.276,1);
      }
      g.panel(0,9,.174,3.885,.111,timber);
      g.ledge(0,11.019,4.144,.133,.154,timber,8);
      g.panel(0,9.182,7.777,.117,.127,timber,8);
    }
    m.beam([-6,13.017,0],[6,13.017,0],.184,roof,25);
    m.beam([-6,13.132,0],[6,13.132,0],.093,snow);
    for(let i=-1;i<=1;i++){
      const x=i*bay;
      // The street has the same three steep cross gables as the quay.
      const peak=i?12.947:13.124;
      m.tri(back.p(x-bay/2,8.974,.012),back.p(x+bay/2,8.974,.012),back.p(x,peak,.012),cream,20);
      for(const s of [-1,1]){
        const u=x+s*bay/2,A=back.p(u,8.964,.337),B=back.p(x,peak,.337);
        m.quad(A,back.p(u,8.964,-4.32),back.p(x,peak,-4.32),B,s>0?roof:rust,25,2.4,2.12);
        m.beam(A,B,.173,board,8);
        back.stripe(u,9.029,x,peak,.141,.129,timber,8);
        back.panel(x+s*.807,9.012,.118,2.032,.137,board,8);
        back.stripe(x+s*.825,10.152,x+s*1.56,9.094,.099,.107,timber,8);
      }
      back.ledge(x,10.914,1.94,.119,.149,board,8);
      back.panel(x,11.011,.108,1.916,.148,timber,8);
      pane(back,x,9.283,1.314,1.417,1);
    }
    for(const x of [-4.883,1.687]){
      m.box(x,12.329,-1.742,.617,2.387,.623,0xa7765c,7);
      m.box(x,13.413,-1.742,.774,.194,.771,base,21);
      m.box(x,13.526,-1.742,.797,.051,.793,snow,3);
    }
    // Both end elevations and the hotel entrance facing the street.
    for(const i of [-1,0,1]){
      const f=i?wall(m,i*5.8,0,i*PI/2):back;
      const pitch=i?1.681:bay;
      const count=i?2:1;
      for(let j=-count;j<=count;j++){
        const x=pitch*j,w=i?pitch*.709:1.596;
        if(i===-1&&j===0)continue;
        for(const y of [3.241,6.238]){
          timberFrame(f,x,y,pitch,2.523);
          if(i===-1&&Math.abs(j)===1)continue;
          pane(f,x,y+.507,w,1.782,j===1&&i===0?2:1);
          for(const s of [-1,1]){
            f.stripe(x+s*.033,y+.437,x+s*(pitch*.459),y+.136,.087,.11,timber,8);
            f.stripe(x+s*(w/2+.033),y+1.179,x+s*(pitch*.462),y+2.449,.081,.099,oak,8);
          }
          f.panel(x,y+.449,pitch-.084,.056,.118,timber);
        }
        f.arc(x,2.084,0,pitch*.386,.076,0x443630,10);
        f.arc(x,2.084,pitch*.381,pitch*.439,.096,[base,earth,earth],10);
        pane(f,x,.607,pitch*.75,1.54,2);
        for(const s of [-1,1])f.stripe(x,2.114,x+s*w*.343,2.084+w*.358,.071,.117,board);
        f.panel(x,2.075,w+.223,.105,.114,timber);
        f.ledge(x+pitch*.459,.173,.169,2.593,.107,earth,21,-.073);
      }
      for(const s of [-1,1]){
        const u=(pitch*(count+.5)+.001)*s;
        m.beam(f.p(u,.246,.17),f.p(u,8.945,.17),.093,iron,23);
        m.beam(f.p(u,.246,.17),f.p(u,.096,.399),.098,iron,23);
        for(const y of [1.124,3.988,6.61])m.beam(f.p(u,y,.138),f.p(u,y+.064,.138),.137,0x68544d,23);
      }
    }
    function entrance(f,w){
      for(let i=0;i<2;i++)f.ledge(0,.026+i*.104,w+.439-i*.1,.114,.487-i*.147,base,21);
      f.ledge(0,.237,w+.306,2.404,.143,timber,8,-.091);
      f.panel(0,.225,w,2.318,.165,0xe5bc94,26);
      f.panel(0,.225,.046,2.318,.183,board);
      for(const s of [-1,1]){
        f.ledge(.102*s,1.024,.033,.295,.229,bronze,0,.165);
        lantern(m,f,(w*.5+.414)*s,2.132,s===-1 ? 0xf3cb8b:0);
      }
      f.ledge(0,2.414,w+.114,.464,.233,board,8,.072);
    }
    entrance(back,1.68);
    back.label(0,2.639,.246,1.693,.338,'ШКИПЕРСКАЯ','#d5ba8e','#362922');
    back.ledge(0,2.948,3.122,.127,1.062,iron,23);
    back.ledge(0,3.078,3.145,.047,1.067,snow,3);
    for(const s of [-1,1])m.beam(back.p(1.412*s,2.328,.071),back.p(1.412*s,2.978,.964),.069,iron);

    // Sign painted on the bridge end, with a compass and two leaping fish.
    const side=wall(m,-5.8,0,-PI/2);
    entrance(side,1.495);
    side.label(0,2.645,.246,1.487,.308,'РЫБНЫЙ КЛУБ','#efcb99','#332729');
    side.ledge(0,3.249,4.954,5.451,.16,0x553832,8);
    side.ledge(0,3.416,4.621,5.117,.181,0xe4c89e,20);
    side.panel(0,3.527,4.402,4.902,.195,0x987045,20);
    side.panel(0,3.579,4.294,4.791,.206,0xe4ccab,20);
    side.arc(0,6.503,0,1.665,.217,0x725440,40,TAU);
    side.arc(0,6.503,0,1.59,.23,0xba9560,40,TAU);
    side.arc(0,6.503,0,1.42,.24,0x415054,40,TAU);
    for(let i=0;i<32;i++){
      const a=i*PI/16;
      side.stripe(1.436*cos(a),6.503+1.436*sin(a),1.557*cos(a),6.503+1.557*sin(a),.045,.251,timber);
      if(i%4===0){
        const r=i%8?.97:1.393;
        const tip=side.p(r*sin(a),6.503+r*cos(a),.252);
        for(const s of [-1,1])m.tri(tip,side.p(.173*s*cos(a),6.503-.173*s*sin(a),.252),side.p(0,6.503,.252),s<0?0xc0ad8e:0x9d845a);
      }
    }
    function fish(u,y,r,a){
      const at=(x,h,v=0)=>side.p(u+r*(x*cos(a)-h*sin(a)),y+r*(x*sin(a)+h*cos(a)),.28+v);
      const b=at(-.812,.015),tip=at(1.03,.099);
      const form=[b,at(-.313,.32),at(.133,.41),at(.644,.31),tip,at(.628,-.238),at(.093,-.332),at(-.383,-.245),b];
      for(let i=0;i<form.length-1;i++)m.tri(form[i],form[i+1],at(.33,.031,.011),i<4?0xd4a869:0xf0cd91);
      m.tri(b,at(-1.156,.473),at(-1.077,-.436),bronze);
      m.tri(at(-.568,.133),at(-.523,.57),at(.239,.36),bronze);
      m.tri(at(.067,.029,.03),at(-.394,-.366,.03),at(-.287,.03,.03),0x93633b);
      m.tri(at(.527,.237,.03),at(.588,.067,.03),at(.757,.143,.03),board);
    }
    fish(-.234,7.132,.73,.11);
    fish(.211,5.931,.72,PI+.103);
    side.ledge(0,3.913,4.81,.94,.276,board,8,.189);
    side.label(0,4.383,.29,4.573,.778,'РЫБНАЯ ДЕРЕВНЯ','#f0d7a9','#523629');
    for(const s of [-1,1]){
      for(const y of [3.838,8.119])side.arc(s*1.988,y,0,.101,.256,timber,8,TAU);
    }

    // Closed winter terrace. The projecting roof shelters the tables, while
    // the outer ledge, pots and rail caps have a thin layer of fresh snow.
    m.box(0,.154,5.148,11.599,.308,1.828,board,8);
    m.flat(0,.315,5.115,11.541,1.65,0xac8966,22);
    m.quad([-5.924,2.553,6.124],[5.924,2.553,6.124],[5.924,3.124,4.291],[-5.924,3.124,4.291],0x53463f,25,5.61,1.04);
    m.quad([-5.934,2.563,6.121],[5.934,2.563,6.121],[5.934,2.62,5.94],[-5.934,2.62,5.94],snow,3,7,1);
    m.box(0,2.476,6.016,11.741,.223,.171,board,8);
    m.box(0,2.382,6.029,11.887,.052,.177,oak,8);
    for(let i=0;i<7;i++){
      const x=-5.707+i*1.902;
      m.box(x,1.363,5.934,.133,2.272,.151,timber,8);
      m.box(x,.47,5.934,.182,.519,.198,board,8);
      m.box(x,2.197,5.934,.172,.074,.183,oak,8);
      m.beam([x,2.509,6.117],[x,3.105,4.284],.099,timber,8);
      m.beam([x,1.973,5.919],[x,2.72,5.183],.107,timber,8);
      for(const s of [-1,1]){
        if(i+s>=0&&i+s<7)m.beam([x,1.926,5.92],[x+s*.559,2.425,5.92],.091,oak,8);
      }
      if(i===6)break;
      const cx=x+.951;
      const z=5.144;
      m.box(cx,.757,5.937,1.807,.898,.136,0x453531,8,1.23);
      m.box(cx,1.179,5.959,1.819,.079,.206,oak,8);
      m.flat(cx,1.223,5.963,1.805,.221,snow,3);
      const tray=wall(m,cx,6.005);
      tray.panel(0,.424,1.557,.617,.021,oak,8);
      tray.panel(0,.464,1.469,.541,.026,board,8);
      for(const s of [-1,1])tray.stripe(s*.695,.494,-s*.695,.977,.08,.037,timber,8);
      for(let j=0;j<4;j++)m.tri([cx-.844+j*.298,1.219,6.071],[cx-.798+j*.298,1.219,6.071],
          [cx-.827+j*.298,1.148+.037*sin(i*19+j),6.067],0xa7b0b9);
      // Table, empty bentwood chairs and a red votive glass.
      m.box(cx,.694,z,.091,.788,.091,iron,23);
      m.box(cx,1.117,z,.671,.076,.778,oak,8);
      for(const s of [-1,1]){
        m.box(cx+s*.525,.732,z,.346,.063,.409,timber,8);
        m.box(cx+s*.679,1.071,z,.067,.623,.372,oak,8);
        m.box(cx+s*.498,.512,z,.094,.395,.126,iron,23);
      }
      m.cone(cx,1.16,z,.051,.056,.127,0xa04d38,6);
      if(i%2===0){
        m.beam([cx,2.324,z],[cx,2.839,z],.017,iron);
        m.cone(cx,2.172,z,.173,.062,.201,0x77533b,8,23);
        m.box(cx,2.127,z,.114,.11,.113,0xffd19b,-1);
        m.glow(cx,2.085,z+.126,.613,0xfea450);
      }
      if(i!==2&&i!==3){
        const v=5.974;
        m.box(cx,1.327,v,1.088,.207,.234,0x785542,8);
        m.box(cx,1.417,v,1.103,.045,.244,0x392c2b,8);
        for(let j=0;j<13;j++){
          const x=cx-.484+.081*j,y=1.417+.082*sin(i+j*3.1);
          m.tri([x-.119,y,v+.075],[x+.09,y+.051,v+.117],[x-.048,y+.192+.06*cos(j),v+.166],j%2?0x40513b:0x394135);
          m.tri([x-.079,1.391,v+.13],[x+.071,1.393,v+.13],[x+.051,1.205+.122*sin(2*j),v+.188],0x3e4538);
          m.tri([x-.048,1.482,v+.096],[x+.095,1.49,v+.1],[x-.023,1.538+.04*cos(i-j),v+.139],snow);
        }
      }
    }
    for(const s of [-1,1]){
      const x=s*5.683;
      m.box(x,.754,5.103,.103,.886,1.595,timber,8);
      m.box(x,1.176,5.103,.16,.083,1.614,oak,8);
      m.flat(x,1.219,5.103,.158,1.605,snow,3);
      m.tri([x,2.511,5.993],[x,2.511,4.299],[x,3.068,4.299],timber,8);
    }
    const terrace=wall(m,0,6.061);
    terrace.ledge(0,2.211,3.293,.435,.107,board,8,-.091);
    terrace.label(0,2.425,.119,3.136,.349,'РЫБНЫЙ КЛУБ','#e5c597','#352824');
    for(const s of [-1,1]){
      const x=s*3.791;
      terrace.arc(x,1.731,.206,.344,.039,[cream,cream,0xbb5142,0xbb5142],24,TAU);
      terrace.arc(x,1.731,.341,.367,.043,0xc0ad8e,24,TAU);
    }
  }
  return {newSynagogue,village};
})();
