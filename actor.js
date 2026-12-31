// The rig faces -Z. Distances are in metres, phase zero is the right heel strike.
function drawActor(m, phase, speed, time, turn=0, crouch=0, phoneTime=-1, ending=null, reaction=null, distance=0, floorAt=null, stairs=0, brake=0, held) {
  const far=distance>2.65;
  const {sin, cos, abs, max, min, sqrt, PI} = Math, tau = PI * 2;
  const sat = x => max(0, min(1, x)), ease = x => sat(x) ** 2 * (3 - 2*sat(x));
  const mix = (a,b,t) => a+(b-a)*t;
  const lerp = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  const tint = (rgb,k) => (min(255,(rgb>>16)*k)<<16) | (min(255,(rgb>>8&255)*k)<<8) | min(255,(rgb&255)*k);
  const dye=(a,b,u)=>((mix(a>>16,b>>16,u)|0)<<16)|((mix(a>>8&255,b>>8&255,u)|0)<<8)|(mix(a&255,b&255,u)|0);
  // A local coordinate frame: nod, lean sideways, then turn.
  function frame([x,y,z], yaw=0, pitch=0, roll=0) {
    const c=cos(yaw), s=sin(yaw), f=cos(pitch), g=sin(pitch), u=cos(roll), v=sin(roll);
    return (a,b,d) => {
      const h=b*f-d*g, i=b*g+d*f, j=a*u-h*v;
      return [x+c*j+s*i, y+a*v+h*u, z+c*i-s*j];
    };
  }

  // The renderer reserves five material indices for normal-mapped actor vertices.
  // Position and normal use the same local-to-world rotation. No extra GPU buffer.
  const skin=300,hide=301,cloth=302,hair=303,trim=304;
  const mesh=m,worldC=m.c??1,worldS=m.s??0;
  let fallPoint,fallDirection,record;
  const normal=(x,y,z)=>{
    const l=1/sqrt(x*x+y*y+z*z+1e-18);
    return [l*x,l*y,l*z];
  };
  const axis=(a,b)=>normal(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function transport(x,a,b){
    const t=dot(x,b)/max(.00001,1+dot(a,b));
    return normal(x[0]-t*(a[0]+b[0]),x[1]-t*(a[1]+b[1]),x[2]-t*(a[2]+b[2]));
  }
  function smoothPoint(a,n,k,t){
    if(record){record.push(...a,...n,k,t);return}
    if(cabinShade)k=tint(k,1-(t===skin?.19:t===hair?.05:.118)*cabinShade);
    if(fallPoint){a=fallPoint(a);n=fallDirection(n)}
    mesh.point(a,k,t+.4*(worldC*n[2]-worldS*n[0]),worldC*n[0]+worldS*n[2],n[1]);
  }
  // Rigid pieces are sculpted at rest, including the vertex normals. Reapply
  // their joint basis directly to the packed data without rebuilding the rows.
  function rigid(points,put){
    if(!mesh.point){
      for(let i=0;i<points.length;i+=24){
        const vertex=k=>put(points[k],points[k+1],points[k+2]);
        m.tri(vertex(i),vertex(i+8),vertex(i+16),points[i+6],0);
      }
      return;
    }
    const o=put(0,0,0),column=(...v)=>put(...v).map((a,i)=>a-o[i]);
    const X=column(1,0,0),Y=column(0,1,0),Z=column(0,0,1);
    const pos=[0,0,0],n=[0,0,0];
    for(let i=0;i<points.length;i+=8){
      const x=points[i],y=points[i+1],z=points[i+2];
      const a=points[i+3],b=points[i+4],d=points[i+5];
      for(let j=0;j<3;j++){
        pos[j]=o[j]+x*X[j]+y*Y[j]+z*Z[j];
        n[j]=a*X[j]+b*Y[j]+d*Z[j];
      }
      smoothPoint(pos,n,points[i+6],points[i+7]);
    }
  }
  // Loft an open strip or a closed surface; the tangent across the row and
  // the tangent along the profile are shared by all triangles at a vertex.
  function skinRows(rows,col,material=cloth,open=false,flip=false){
    const L=rows.length,N=rows[0].length,colors=typeof col==='function'?col:null;
    let prev,prior;
    for(let i=0;i<L;i++){
      const row=rows[i],lo=rows[max(0,i-1)],hi=rows[min(L-1,i+1)];
      const norm=[],tints=[];
      for(let j=0;j<N;j++){
        const a=row[j?j-1:open?0:N-1],b=row[j<N-1?j+1:open?N-1:0];
        const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
        const X=hi[j][0]-lo[j][0],Y=hi[j][1]-lo[j][1],Z=hi[j][2]-lo[j][2];
        norm.push(flip?normal(z*Y-y*Z,x*Z-z*X,y*X-x*Y):normal(y*Z-z*Y,z*X-x*Z,x*Y-y*X));
        tints.push(colors?colors(i,j):col[i]??col);
      }
      if(i){
        for(let j=open?1:0;j<N;j++){
          const k=j?j-1:N-1;
          if(!mesh.point&&!record){m.quad(lo[k],lo[j],row[j],row[k],tints[j],0);continue}
          smoothPoint(lo[k],prev[k],prior[k],material);
          smoothPoint(lo[j],prev[j],prior[j],material);
          smoothPoint(row[j],norm[j],tints[j],material);
          smoothPoint(lo[k],prev[k],prior[k],material);
          smoothPoint(row[j],norm[j],tints[j],material);
          smoothPoint(row[k],norm[k],tints[k],material);
        }
      }
      prev=norm;prior=tints;
    }
  }
  function shell(n,place,levels,mat,warp,paint){
    const rows=[];
    for(let j=0;j<levels.length;j++){
      const [y,w,d,z,,x=0]=levels[j],row=[];
      for(let i=0;i<n;i++){
        const a=i*tau/n;
        let u=x+w*sin(a),v=z+d*cos(a);
        row.push(warp?warp(u,y,v,a,j,i):place(u,y,v));
      }
      rows.push(row);
    }
    skinRows(rows,paint||levels.map(l=>l[4]),mat);
    return rows;
  }
  function line(a,b,c,d,k,t=0){m.quad(a,b,d,c,k,t)}
  function stitch(outer,inner,k,f=.13){
    for(let i=1;i<outer.length;i++){
      const u=outer[i-1],v=outer[i],a=inner[i-1],b=inner[i];
      const A=lerp(u,v,.16),B=lerp(u,v,.78);
      line(A,B,lerp(A,lerp(a,b,.16),f),lerp(B,lerp(a,b,.78),f),k);
    }
  }
  function cap(ring,point,color) {
    for(let i=0,j=ring.length-1;i<ring.length;j=i++) m.tri(ring[j],ring[i],point,color);
  }
  function panel(place,x,y,z,w,h,col) {
    m.quad(place(x,y,z),place(x+w,y,z),place(x+w,y+h,z),place(x,y+h,z),col);
  }
  const driver=typeof crouch==='object'?crouch:null;
  const cabinShade=driver?ease((driver.x+1.052)/.58):0;
  if(driver)crouch=driver.seat;
  const lost=ending?.kind==='lost', sky=ending?.kind==='sky', hell=ending?.kind==='hell';
  const cue=(a,b)=>ease((ending.t-a)/(b-a));
  const kneel=lost?cue(2.07,3.8):0, slump=lost?cue(3.77,4.52):0;
  const recoilBack=hell?cue(4,5.25)*.46+cue(5.85,6.9)*.54:0;
  const shock=hell?cue(7,7.12)*(1-cue(7.16,7.72)):0;
  const rest=hell?cue(7.18,8.29):0, fear=recoilBack*(1-rest);
  const still=hell?1-cue(7.56,8.27):1;
  const shield=sky?cue(2,2.85)*(1-cue(8,9.24)):0;
  const upward=sky?cue(.27,2.03)*(1-cue(8.03,9.73)):0;
  const scan=lost ? .69*cue(.05,.72)-1.21*cue(.74,1.56)+.52*cue(1.59,2.47):
    sky?-.85*cue(9.1,10.45)+1.62*cue(10.98,12.78)-.77*cue(13.16,14.74):0;
  if(ending) {
    phase=speed=turn=crouch=0;
    phoneTime=-1;
  }
  if(hell && ending.t>7){
    // The heels stay down as the body tips backwards. Compress the soft bag
    // and jacket at contact with the ground, then settle after a short bounce.
    const t=sat((ending.t-7)/.98);
    const angle=PI*.5*(.25*t+.75*t*t)-.048*sin(PI*cue(7.98,8.27));
    const c=cos(angle), s=sin(angle), base=.172*s;
    const fall=([x,y,z])=>[x,max(.013,base+y*c-z*s),y*s+z*c];
    fallPoint=fall;
    fallDirection=([x,y,z])=>[x,y*c-z*s,y*s+z*c];
    m={
      tri(a,b,c,k,t){mesh.tri(fall(a),fall(b),fall(c),k,t)},
      quad(a,b,c,d,k,t){mesh.quad(fall(a),fall(b),fall(c),fall(d),k,t)}
    };
  }
  // A sound catches him off guard: the eyes lead, the shoulders follow,
  // then he catches the strap at his chest until the street is quiet again.
  const react=(!driver&&!ending&&phoneTime<0&&reaction)?sat(reaction.t):0;
  const sideLook=reaction?.side===-1?-1:1;
  const envelope=(a,b,c,d)=>ease((react-a)/(b-a))*(1-ease((react-c)/(d-c)));
  const startle=envelope(.014,.117,.141,.32)*(reaction?.alarm?2.18:1);
  const wary=envelope(.054,.34,.67,.99);
  const glance=(reaction?.alarm?.045:reaction?.focus ? .085 : 1)*sideLook*(envelope(0,.224,.52,.9)*.91-.158*envelope(.54,.65,.82,.99));
  const clutch=envelope(.035,.31,.674,.991);
  const stand=1-crouch, velocity=abs(speed);
  const reach=ease((phoneTime-.04)/.76), listen=ease((phoneTime-.8)/.65);
  const grip=reach*(1-ease((phoneTime-2.55)/.49));
  const recoil=ease((phoneTime-2.4)/.15)*(1-ease((phoneTime-2.55)/.74));
  const walk=ease(velocity/1.35)*stand, run=ease((velocity-1.6)/3)*stand;
  const p=phase*(speed<0?-1:1), cycle=cos(p), bob=cos(2*p-.66-run*.94);
  const twist=turn*stand, breath=sin(time*2.35+.3*sin(time*.8))*still, look=sin(time*1.1)*cos(.41*time)*still;
  const side=(.027-.01*run)*sin(p+.33)*walk+.006*look+.013*twist-.027*wary*sideLook;
  const hipY=driver?driver.y:mix(.48, .937-.026*walk+.011*run-(.022*walk+.015*run)*bob,stand)
    -.468*kneel-.098*slump-.045*fear-.067*shock-.024*rest-.018*startle-.033*brake;
  const hipZ=-.057*kneel+.106*slump+.083*fear+.069*shock;
  const hipYaw=(.135-.048*run)*cycle*walk-.095*twist;
  const hips=frame([side,hipY,hipZ],hipYaw,0,.032*walk*sin(p));
  const torsoYaw=(driver?.shoulders||0)-.145*cycle*walk-.015*run*cycle-.18*twist+.028*look-.16*grip*(1-listen)+.12*recoil
    +scan*.32+.121*fear-.172*shock-(reaction?.alarm?.105:.32)*wary*sideLook;
  const lean=driver?driver.lean+.009*breath:-.038-.04*walk-.097*run+.012*breath-.14*crouch-.117*grip*(1-listen)+.142*recoil
    -.311*kneel-.467*slump+.157*upward+.188*fear+.233*shock+.067*rest+.073*startle-.061*wary+.165*brake;
  const tilt=(driver?.roll||0)+.035*walk*sin(p-.35)-.09*twist-.01*look+.043*grip-.127*recoil+.083*fear-.16*shock+.043*sideLook*wary;
  const body=frame([side,hipY+.004*breath,hipZ],torsoYaw,lean,tilt);

  // Leather upper, welt, stacked heel and a worn tread. The sections are
  // shared with the eyelets and the laces. Only build each boot once.
  function shoeShape(s){
    record=[];
    const curve=x=>Math.sign(x)*abs(x)**.79;
    const steps=far?16:24;
    const profile=[
      [-.102,.067,.137,-.054,0x211e1d],[-.098,.070,.141,-.054,0x312c29],
      [-.087,.072,.143,-.054,0x473d35],[-.083,.073,.144,-.054,0x292323],
      [-.075,.073,.145,-.054,0x4c3b30],[-.071,.074,.145,-.054,0x926949],
      [-.067,.073,.144,-.054,0x6a4835],[-.064,.068,.14,-.054,0x32221c],
      [-.048,.068,.14,-.054,0x5c3c2b],[-.032,.067,.136,-.053,0x6a4934],
      [-.022,.066,.132,-.051,0x79553e],[-.015,.065,.123,-.047,0x704f37],
      [-.009,.063,.107,-.034,0x5c3929],[.002,.063,.095,-.024,0x5e3d2c],
      [.016,.062,.084,-.014,0x664532],[.029,.058,.075,-.009,0x493227],
      [.043,.055,.067,-.004,0x52382d],[.053,.052,.059,-.003,0x352623]
    ];
    const upper=shell(steps,null,profile,hide,(x,y,z,a,i)=>{
      const [,w,d,axis]=profile[i],u=curve(sin(a)),v=curve(cos(a));
      const toe=max(0,-v),heel=max(0,v),inside=max(0,-u*s);
      const arch=inside*max(0,1-abs(v-.19)*2.65);
      const X=w*u*(1-.12*heel+.069*toe-.157*arch)-.0058*s*toe;
      const Y=y+.008*toe**6*(1-ease((y+.048)/.06))+.011*arch*(1-ease((y+.102)/.026));
      return [X,Y,axis+d*v];
    },(i,j)=>tint(profile[i][4],.94+.073*sin(11*j)+.061*cos(5.3*j+i*.74)));
    const bottom=upper[0],top=upper.at(-1);
    const patch=(a,b,c,k,n)=>{for(const p of [a,b,c])smoothPoint(p,n,k,trim)};
    const sole=[0,-1,0];
    for(let i=0;i<steps;i++){
      const j=(i+1)%steps;
      patch(bottom[i],bottom[j],[0,-.101,-.055],0x211e1d,sole);
      patch(top[j],top[i],[0,.055,0],0x281f1b,[0,1,0]);
    }
    const tread=(x,z)=>[x,-.1026+.008*ease((-z-.116)/.088),z];
    for(let j=0;j<8;j++){
      const z=-.156+j*.029;
      const w=j===0||j===7?.045:.054;
      for(const k of [-1,1]){
        const a=tread(0,z),b=tread(w*k,z+.011),c=tread(w*k,z+.023),d=tread(0,z+.012);
        patch(a,b,c,0x584943,sole);patch(a,c,d,0x433832,sole);
      }
    }
    // Trace the boot surface between two rings at an exact lace height.
    function upperAt(x,h,offset=0){
      const section=i=>{
        const row=upper[i];
        let k=steps/4;
        while(k<steps*3/4-1&&row[k+1][0]>x)k++;
        return lerp(row[k],row[k+1],sat((row[k][0]-x)/(row[k][0]-row[k+1][0])));
      };
      const j=Math.floor(h);
      const p=lerp(section(j),section(j+1),h-j);
      p[1]+=.76*offset;p[2]-=.64*offset;
      return p;
    }
    const tongue=[11.6,12.2,13,14,15,16];
    for(const k of [-1,1]){
      const strip=tongue.map(h=>[.019,.021,.033,.036].map((x,i)=>upperAt(x*k,h,[.003,.005,.004,.001][i])));
      skinRows(strip,(i,j)=>[0x291e1a,0x77523c,0x483123,0x9b775b][j],hide,true,k>0);
      if(!far)for(const h of [11.99,13,14,15]){
        const stud=t=>upperAt(.027*k+.004*sin(t),h+.21*cos(t),.006);
        for(let i=0;i<6;i++)patch(stud(i*PI/3),stud((i+1)*PI/3),upperAt(.027*k,h,.006),0xb08256,[0,.77,-.64]);
      }
    }
    for(let j=0;j<4;j++)for(const k of [-1,1]){
      const rows=(far?[-1,0,1]:[-1,-.72,-.34,0,.34,.72,1]).map(u=>{
        const h=12+j+(u*k+1)*.49;
        const p=upperAt(.027*u,h,.005+.002*(k>0));
        return [[p[0],p[1]-.0019,p[2]-.0014],[p[0],p[1]+.0019,p[2]+.0014]];
      });
      skinRows(rows,(i,j)=>j?0xb3946c:0x694e37,cloth,true);
    }
    const heel=upper.slice(7,16).map(row=>[-1,0,1].map(k=>{
      const v=lerp(row[0],row[k<0?steps-1:1],abs(k)*steps*.025);
      v[2]+=.003;
      return v;
    }));
    skinRows(heel,(i,j)=>j===1?0x49352c:0x826046,trim,true);
    const points=new Float32Array(record);
    record=null;
    return points;
  }
  for(const s of [-1,1]) {
    const step=p+(s===1?0:PI), t=step/tau-Math.floor(step/tau);
    // The stride length matches the distance integrator in walk(). Move the
    // ankle around a grounded heel, then a grounded toe, before lifting off.
    const stance=.597-.263*run, stride=mix(mix(.72+.644*sat((velocity-1.7)/2.9),.337,stairs),.455,brake);
    const swing=sat((t-stance)/(1-stance));
    const off=sat(t/stance), reach=2*stance*stride;
    const lift=sin(PI*swing), toeRoll=ease((off-.692)/.308)*(1-ease((swing-.1)/.657));
    const plant=sin(time*9.4+s*PI/2)*twist*(1-walk);
    const sole=(.202-.103*run)*(1-ease(off/.241)+ease((swing-.647)/.252))-(.66+.448*run)*toeRoll;
    const sink=lost?cue(2.27+s*.098,3.76):0;
    const stepBack=hell?cue(s>0?4.22:5.86,s>0?4.87:6.62):0;
    const foot=driver?.foot[(s+1)/2];
    const footPitch=foot?foot.pitch||0:walk*sole-.17*crouch-1.024*sink+.12*rest;
    const heel=max(.084*sin(footPitch),-.188*sin(footPitch))-.102*(1-cos(footPitch));
    const pivot=(footPitch<0?-.188:.084)*(1-cos(footPitch))+.102*sin(footPitch);
    const advance=(off-.444-ease(swing))*reach+1.79*stride*(1-stance)*swing*(1-swing)*(1-2*swing);
    const ankle=[s*(.106-.036*walk-.025*run+.014*lift+.052*stepBack+.048*rest)+side*.13,
      .104+heel+(.074+.266*run)*walk*lift*(1.12-.63*swing)+.032*max(0,plant)+.216*crouch
         +.079*sin(stepBack*PI)+.086*shock*(s>0?1:.21),
      mix(mix((advance+pivot)*walk+.044*s*(1-walk)+.06*plant,-.58,crouch)
        +stepBack*(s>0 ? .179:.053),.139,sink)];
    if(rest) ankle[2]=mix(ankle[2],.085,rest);
    if(foot) for(let j=0;j<3;j++)ankle[j]=mix(ankle[j],foot.p[j],driver.active);
    // Both shoes sample support independently before solving the knee.
    // The trailing foot rolls off the riser while the free foot clears it.
    const support=floorAt?floorAt(ankle[0],ankle[2]):0;
    ankle[1]+=support+.102*stairs*lift*walk;
    const hip=hips(s*.093,0,0);
    const yaw=foot?mix(-s*.105,foot.yaw,driver.active):-s*(.105-.041*walk)-.22*plant-.454*s*rest;
    const boot=frame(ankle,yaw,footPitch);
    // The pole follows each knee through the doorway. Keeping both hinge
    // axes in the same bend plane prevents the side seams twisting around.
    const along=axis(ankle,hip),ray=hip.map((x,i)=>x-ankle[i]);
    const pole=foot?(foot.pole||[.123*s-.38*sin(yaw),.88,-1]):[.143*s-.12*s*run,.17,-1];
    const hinge=normal(...cross(pole,along)),forward=cross(along,hinge);
    const bend=sqrt(max(.00059,.422**2-.25*dot(ray,ray)));
    const knee=hip.map((x,i)=>(x+ankle[i])*.5+bend*forward[i]);
    if(lost) {
      const down=cue(3.19,3.8);
      knee[0]+=s*.035*down;
      knee[1]=max(.071,mix(knee[1],.071,down));
      knee[2]=mix(knee[2],-.257,down);
    }
    const shin=axis(ankle,knee),thigh=axis(knee,hip),cuff=axis(ankle,boot(0,1,0));
    const shoeX=axis(ankle,boot(1,0,0));
    const count=far?12:16;
    let idx=0;
    const legRing=(a,b,u,y,w,d,fold=0,loose=0)=>{
      const center=lerp(a,b,u),row=[];
      y=normal(...y);
      const x=loose?normal(...lerp(hinge,shoeX,loose)):hinge,z=cross(x,y);
      const j=idx++;
      for(let i=0;i<count;i++){
        const angle=i*tau/count,S=sin(angle),C=cos(angle);
        const wrinkle=fold*(.52*sin(3*angle+1.93*j)+.23*cos(5*angle+.42*j));
        const l=(w+wrinkle)*S,r=(d+wrinkle)*C-.006*loose;
        const f=fold*(.67*cos(angle+s*1.1)+.52*sin(3*angle+j*.46));
        row.push([center[0]+l*x[0]+r*z[0]+f*y[0],center[1]+l*x[1]+r*z[1]+f*y[1],center[2]+l*x[2]+r*z[2]+f*y[2]]);
      }
      return row;
    };
    const lower=(v,w,d,q,f=0)=>legRing(ankle,knee,v,lerp(shin,cuff,f),w,d,q,f);
    const higher=(v,w,d,q)=>legRing(knee,hip,v,thigh,w,d,q);
    const ankleTop=boot(0,.072,0);
    const hem=(h,w,d)=>legRing(ankle,ankleTop,h/.072,cuff,w,d,.003,1);
    const loop=[
      hem(.017,.073,.085),hem(.02,.076,.087),hem(.033,.077,.089),hem(.039,.075,.084),
      lower(.137,.077,.084,.008,.78),lower(.185,.073,.076,.006,.56),
      lower(.221,.076,.081,.013,.33),lower(.285,.069,.076,.009,.087),
      lower(.412,.071,.079,.005),lower(.555,.076,.084,.004),lower(.701,.073,.079,.009),
      lower(.761,.071,.075,.013),lower(.813,.07,.07,.01),lower(.869,.072,.079,.014),
      legRing(ankle,knee,.933,lerp(shin,thigh,.19),.068,.073,.012),
      legRing(knee,hip,0,along,.072,.08,.008),
      legRing(knee,hip,.089,lerp(shin,thigh,.78),.071,.079,.006),
      higher(.136,.076,.084,.012),higher(.198,.073,.08,.009),
      higher(.299,.079,.087,.011),higher(.488,.087,.097,.005),
      higher(.726,.097,.107,.005),higher(.869,.1,.111,.008),higher(1,.096,.109,.003)
    ];
    const denim=[0x302f33,0x545e6a,0x646e77,0x303743,0x5a6472,0x3e4650,0x566270,
      0x394252,0x434e5d,0x454f5e,0x515e6b,0x3b414f,0x343e4a,0x5d6973,
      0x414c5b,0x5d6b79,0x505969,0x65727c,0x394153,0x4c5a6b,0x485666,0x434e5d,0x38414f,0x272b35];
    skinRows(loop,(i,j)=>{
      const a=tau*j/count;
      const fade=.067*cos(2*a+.021*i)+.053*sin(5*a+.79*i)-.24*max(0,-s*sin(a));
      return tint(denim[i],.93+fade);
    },cloth);
    cap(loop.at(-1),hip,0x292d32);
    const seam=s>0?count/4:count*3/4;
    for(let i=1;i<loop.length;i++){
      const left=(row,k)=>{
        const a=lerp(row[seam],row[seam+1],k);
        for(let j=0;j<3;j++)a[j]+=.0017*s*hinge[j];
        return a;
      };
      const a=loop[i-1],b=loop[i];
      line(left(a,0),left(a,.119),left(b,0),left(b,.119),0x6a6c68);
      if(!far)line(left(a,.128),left(a,.195),left(b,.128),left(b,.195),0x31343b);
    }
    const key=(far?'boot':'bootClose')+s;
    rigid(drawActor[key]||(drawActor[key]=shoeShape(s)),boot);
    if(!hell&&ankle[1]<.29){
      const opacity=1-ease((ankle[1]-.11)/.18);
      const shade=frame([ankle[0],.011+support,ankle[2]],yaw);
      const u=.159*opacity,v=.264*opacity;
      m.quad(shade(-u,0,-.061+v),shade(u,0,-.061+v),shade(u,0,-.061-v),shade(-u,0,-.061-v),0x141519,-3);
    }
  }

  if(driver&&driver.seat){
    shell(16,hips,[[-.112,.074,.058,.022,0x22252c],[-.103,.147,.105,.023,0x303743],
      [-.076,.181,.126,.024,0x3c4653],[-.026,.189,.132,.011,0x36404c],
      [.035,.171,.12,.004,0x282f38]],cloth);
  }
  // Waxed leather. Each horizontal section follows the pelvis at the bottom,
  // tapering into the opposite turn of the shoulder girdle at the yoke.
  const coat=[
    [-.102,.218,.173,.006,0x392722],[-.098,.225,.179,.006,0x82604a],
    [-.087,.226,.179,.006,0x724e39],[-.078,.223,.171,.006,0x483027],
    [-.036,.217,.165,.006,0x72503c],[.011,.209,.154,.005,0x694736],
    [.039,.201,.147,.001,0x51362b],[.054,.198,.142,.002,0x493128],
    [.07,.203,.149,.004,0x88624a],[.094,.202,.152,.003,0x7b5541],
    [.114,.196,.145,.004,0x694434],[.132,.193,.14,.003,0x493028],
    [.147,.192,.142,.002,0x63422f],[.166,.2,.151,.001,0x846047],
    [.191,.202,.153,.001,0x744f3b],[.208,.201,.15,.003,0x5c3c2f],
    [.228,.203,.151,.002,0x674433],[.257,.211,.157,.002,0x795742],
    [.301,.215,.158,.005,0x694838],[.347,.22,.163,.006,0x694636],
    [.383,.226,.161,.008,0x59382b],[.41,.231,.164,.009,0x7e5843],
    [.444,.234,.163,.011,0x73503e],[.478,.232,.149,.007,0x76513b],
    [.511,.223,.139,.005,0x866047],[.536,.208,.126,.003,0x785643],
    [.554,.176,.112,0,0x654333],[.591,.092,.081,-.008,0x382820]
  ];
  const breadth=far?24:36;
  function crease(x,y,z,a,j){
    const u=sin(a),v=cos(a),rear=max(0,v),chest=max(0,-v);
    const waist=1-ease(abs(y-.142)/.231),blade=ease((y-.211)/.161)*(1-ease((y-.41)/.138));
    const hem=1-ease((y+.108)/.27),follow=(hipYaw-torsoYaw)*hem;
    const ripple=.0036*sin(a*8+y*11.3)+.0023*cos(a*13-y*6)+.0017*sin(a*4-.32);
    const ridge=sin(77*y-3.1*a+.48*walk*cycle+.34*sin(7*a));
    const pleat=.0058*ridge+.0031*cos(121*y+a*5.7)+.004*abs(u)*sin(2*a-y*39);
    const shoulder=.006*cos(7*a-y*9)+.0042*sin(12*a+y*32);
    const draw=waist*pleat+blade*shoulder+ripple;
    const tuck=.018*sin(2*a+1.38)+.0095*sin(5*a+11*y)+.018*cos(3*a-8*y+.5*walk*cycle);
    const lift=hem*(.008*sin(3*a+walk*sin(p))+.021*walk*max(0,u*cycle)*chest);
    const b=y+waist*tuck+lift+.009*blade*cos(a*3+1.5);
    // Gather the leather over the lap without reversing any adjacent rows.
    const seated=crouch*chest*(1-sat((y+.102)/.537));
    const walkUp=chest*hem*walk*(.053+.066*run);
    const tail=hem*rear*walk*(.017+.034*run)*(.81+.19*sin(p*2));
    const lateral=x+u*draw+z*follow*.77;
    const depth=z+v*(.015*u*u+draw)-x*follow*.77+tail-.057*seated;
    return body(lateral,b+.303*seated+walkUp,depth);
  }
  const leather=shell(breadth,body,coat,hide,crease,(i,j)=>{
    const a=tau*j/breadth,u=sin(a),v=cos(a),y=coat[i][0];
    const sides=abs(u)**3*(.16+.31*ease((y-.03)/.29));
    const wear=.055*sin(18.64*j+1.13*i)+.074*sin(2.94*j-i*.97);
    const buckle=max(0,1-abs(u*.211+y*.64-.174)*14)*max(0,v);
    const neck=.28*ease((y-.457)/.116)*(1-u*u);
    return tint(coat[i][4],.94+wear-sides-buckle*.31-neck);
  });
  cap(leather[0],body(0,-.076,0),0x241e1c);
  cap(leather.at(-1),body(0,.595,0),0x271f1c);
  // Sew details against the deformed rows. Distances are measured along
  // the undeformed pattern so a running stitch follows the moving cloth.
  const origin=body(0,0,0),outward=body(0,0,1).map((a,i)=>a-origin[i]);
  function onCoat(x,y,face=1,pad=.004){
    let j=0;
    while(j<coat.length-2&&coat[j+1][0]<y)j++;
    function sample(i){
      const theta=Math.asin(max(-.995,min(.995,x/coat[i][1])));
      const q=((face>0?theta:PI-theta)/tau+1)*breadth;
      const k=Math.floor(q);
      return lerp(leather[i][k%breadth],leather[i][(k+1)%breadth],q-k);
    }
    const a=lerp(sample(j),sample(j+1),sat((y-coat[j][0])/(coat[j+1][0]-coat[j][0])));
    for(let i=0;i<3;i++)a[i]+=outward[i]*pad*face;
    return a;
  }
  const front=(x,y,k)=>onCoat(x,y,-1,k);
  function binding(left,right,shade,edge,highlight=false){
    for(let i=1;i<left.length;i++){
      const a=left[i-1],b=right[i-1],c=left[i],d=right[i];
      line(a,b,c,d,shade,5);
      line(a,lerp(a,b,.14),c,lerp(c,d,.14),edge);
      if(highlight)line(lerp(a,b,.91),b,lerp(c,d,.91),d,0x997458);
    }
  }
  const row=Array.from({length:27},(_,j)=>(j-13)*.0153);
  const yoke=(x,h,pad)=>onCoat(x,.383+.052*(x/.205)**2+h,1,pad);
  const flapEdge=[[-.008,.004],[-.005,.009],[-.001,.014],[.004,.016],[.012,.013],[.035,.007]];
  const shoulder=flapEdge.map(([h,pad])=>row.map(x=>yoke(x,h,pad)));
  skinRows(shoulder,[0x302019,0x432820,0x8e694e,0x936b52,0x785440,0x664737],hide,true);
  stitch(shoulder[3],shoulder[4],0xba9679,.17);
  for(const s of [-1,1]){
    const backSeam=(x,y)=>onCoat(x*s,y,1,.005);
    const seam=coat.slice(2,22).map(([y])=>[.141+.028*((y-.16)/.27)**2,y]);
    binding(seam.map(([x,y])=>backSeam(x,y)),seam.map(([x,y])=>backSeam(x+.008,y)),0x4b3027,0xb18765);
    const frontPart=(x,y,k)=>front(x*s,y,k);
    // Pleated chest pockets and leather flaps rolled over the top edge.
    const px=[.041,.051,.069,.086,.093,.099,.111,.127,.144,.158,.171,.179];
    const pocket=(x,y,k)=>frontPart(x,y+.13*(x-.05),k);
    const pleats=[.001,.006,.008,.01,.004,.012,.014,.011,.008,.007,.005,.001];
    const clothPiece=(rows,tints,fold)=>skinRows(rows.map(([y,pad])=>px.map((x,j)=>
      pocket(x,y+(fold?.008:-.006)*(abs((x-.11)/.07))**3,pad+pleats[j]*(fold?.21:1)))),tints,hide,true,s>0);
    clothPiece([[.269,.002],[.275,.012],[.306,.011],[.343,.009],[.363,.009]],
      [0x412c24,0x825c43,0x6d4a36,0x513429,0x37251d],false);
    clothPiece([[.345,.014],[.35,.025],[.355,.027],[.365,.023],[.39,.015],[.396,.006]],
      [0x291e1a,0x4d3025,0xa0775a,0x744f3a,0x77523e,0x4c3227],true);
    const welt=coat.slice(5,16).map(([y])=>[.117+.24*y,y]);
    binding(welt.map(([x,y])=>frontPart(x,y,.012)),welt.map(([x,y])=>frontPart(x+.019,y,.009)),0x412b24,0xb58a65,true);
    for(const [x,y,h] of [[.113,.376,.029],[.152,.107,.015]]){
      const circle=Array.from({length:8},(_,j)=>frontPart(x+.007*sin(j*PI/4),y+.007*cos(j*PI/4),h));
      cap(circle,frontPart(x,y,h+.003),0xb08b60);
    }
    const lapel=[[.024,.429],[.056,.474],[.11,.528],[.12,.558]];
    binding(lapel.map(([x,y])=>frontPart(x,y,.016)),lapel.map(([x,y],j)=>frontPart(x+[.015,.057,.06,.021][j],y-.021,.019)),0x463129,0x856353);
    for(let j=0;j<20;j++){
      const x=.081+.0051*j,y=.481+.064*(.5+.45*sin(j*8.16));
      m.tri(backSeam(x,y),backSeam(x+.004+.002*sin(j),y-.003),backSeam(x+.004,y+.006),j%3?0xabaaa6:0xd9d8d0);
    }
  }
  const placket=coat.slice(1,24).map(q=>q[0]);
  binding(placket.map(y=>front(-.022,y,.007)),placket.map(y=>front(.017,y,.007)),0x4d392f,0x896e57,true);
  for(let i=0;i<7;i++){
    const y=-.055+i*.084;
    cap(Array.from({length:8},(_,j)=>front(.002+.006*sin(j*PI/4),y+.006*cos(j*PI/4),.011)),front(.002,y,.014),0xbc916b);
  }
  shell(18,body,[[.492,.117,.098,0,0x49302b],[.608,.07,.08,-.021,0x75463b],
    [.669,.065,.071,-.033,0x93604c],[.712,.061,.067,-.036,0x795041]],skin);
  // A folded leather storm collar with a narrow turned lining.
  shell(far?18:26,body,[
    [.492,.149,.116,-.008,0x422921],[.51,.162,.137,-.012,0x744d38],
    [.526,.168,.143,-.016,0x936448],[.536,.163,.146,-.015,0x523429],
    [.565,.153,.156,-.02,0x694433],[.583,.156,.159,-.019,0x57352a],
    [.591,.159,.162,-.018,0xa17755],[.598,.158,.159,-.018,0xb69270],
    [.604,.151,.152,-.018,0x765642],[.601,.132,.131,-.016,0x362620]],hide,
    (x,y,z,a)=>body(x,y+.015*cos(a)+.008*sin(a*3)+.007*sin(a*6+y*21),z));
  const crimson=0xaf342b;
  const scarf=frame(body(0,.615,-.026),torsoYaw,lean+.013,tilt-.043);
  const wrap=[
    [-.081,.105,.117,-.003,0x501613],[-.06,.119,.14,-.005,0x89251e],
    [-.042,.125,.146,-.008,0xa92e23],[-.03,.129,.15,-.005,0xc83527],
    [-.022,.127,.149,-.005,0x8f221b],[-.017,.12,.143,-.004,0x641919],
    [-.009,.127,.151,-.005,0xa22820],[.001,.129,.151,-.006,crimson],
    [.018,.128,.145,-.005,0xc73426],[.025,.124,.139,-.006,0x94211a],
    [.03,.117,.129,-.006,0x721612],[.035,.121,.133,-.006,0xb72d25],
    [.044,.122,.128,-.004,0xbd3526],[.052,.119,.122,-.003,0xd94731],
    [.057,.11,.115,-.004,0xb52f22],[.049,.079,.087,-.001,0x741916],
    [.027,.05,.058,-.003,0x47100f]
  ];
  shell(far?20:32,scarf,wrap,cloth,(x,y,z,a,i)=>{
    const rib=.0041*sin(6*a+y*26)+.0021*sin(11*a-y*14);
    return scarf(x+rib*sin(a),y+.017*cos(a)+.011*sin(a*2+1.13+y*14)+.008*sin(a*3-.53)-.006*i*sin(a)/16,z+rib*cos(a)+.022*max(0,-cos(a))*(1-ease((y+.03)/.035)));
  },(i,j)=>tint(wrap[i][4],.91+.084*cos(2.48*j+.44*i)+.068*sin(1.33*j)));
  // A weighted, knitted end curls over the shoulder and streams behind the
  // sling. The motion travels towards the fringe a little after each step.
  const ends=[];
  const samples=[0,.05,.091,.145,.216,.32,.443,.57,.694,.773,.806,.823,.866,.875,.898,.94,.984,1];
  const weft=[-.5,-.476,-.38,-.228,-.062,.083,.231,.39,.476,.5];
  for(const t of samples){
    const advance=sin(p-2.85*t)*walk,flutter=sin(p*2-4.1*t)*walk+.41*sin(time*2.7-2*t)*still;
    const rear=.13+.067*ease(t/.41)-.014*t-.074*(1-ease(t/.14))+.021*sin(t*PI);
    const flow=t*(.015*walk+.087*run+.017*flutter+.015*twist);
    const width=.102+.011*sin(PI*t);
    const x=-.048-.073*ease(t/.86)+t*(.047*advance+.013*flutter-.043*twist);
    const y=.674-.389*t+.026*run*t+.016*t*flutter;
    ends.push(weft.map(e=>body(x+width*e,y+.025*e-.006*cos(7*e+3*t)+.014*e*advance,
      rear+flow+.009*sin(9*e+4*t)+.032*e+.012*e*advance-.008*(abs(e)>.49))));
  }
  const yarn=[0x591415,0x821b1a,0x9d221c,0x84211b,0xad2e21,0xc23427,0xb22820,0xa0221b,
    0xad281f,0x9e261e,0xd9975c,0xe5a46d,0x88211b,0xe59552,0xa7261e,0x8f231e,0xb32820,0x6f1817];
  skinRows(ends,(i,j)=>tint(yarn[i],.93+.131*sin(2.68*j-.36*i)-.13*(j===0||j===9)),cloth,true,true);
  const last=ends.at(-1);
  for(let j=0;j<17;j++){
    const u=j/17*9,k=Math.floor(u);
    const v=lerp(last[k],last[k+1],u-k),w=lerp(last[k],last[k+1],u-k+.39);
    const d=body(.004*sin(j+time),-.012-.012*(.5+.5*sin(j*3.1)),.002+.008*run);
    m.tri(v,w,v.map((x,i)=>x+d[i]-origin[i]),j%2?0xa23224:0x792221);
  }
  // Face, ears and swept hair are rigid. Build their smooth local surface once,
  // then carry it with the head joint. Eyelids and gaze remain independent.
  const nod=driver?driver.nod+.025*breath:-.069+.025*breath-.24*crouch-.022*walk*bob+.176*recoil
    -(lost?.26+.451*kneel+.513*slump:0)+1.046*upward+.336*fear+.342*shock+.255*rest
    +.14*startle+(.083+(reaction?.focus||0))*wary;
  const headYaw=torsoYaw+.105*cycle*walk+.059*run*cycle-.49*twist-.113*look-.226*recoil+.68*scan+(driver?.glance||0)-glance;
  const headRoll=tilt*.3+.012*look+.138*grip*listen+.476*rest-.048*sideLook*wary;
  const head=frame(body(0,.693-.011*crouch,-.043),headYaw,nod,headRoll);
  function faceMesh(){
    record=[];
    const mm=(x,y,z)=>[x*.001,y*.001,z*.001];
    const sq=x=>x*x, bell=x=>Math.exp(-x*x);
    // Horizontal sections in mm from chin to crown. The nose, eye sockets,
    // cheek bones and temples share one surface with the jaw and forehead.
    // y, half width, profile, ear plane, back, bridge height & radius, skin.
    const facial=[
      [-53,15,-93,-83,-70,0,9,0x684d44],
      [-50,26,-100,-69,-42,0,9,0x956854],
      [-45,39,-104,-52,-20,0,9,0xb47960],
      [-37,51,-105,-33,-2,0,9,0xc58569],
      [-29,59,-103,-19,10,0,9,0xbf846b],
      [-22,63,-101,-10,24,0,9,0xb47c65],
      [-17,65,-101,-5,35,0,9,0xae735e],
      [-10,67,-103,-3,44,0,9,0xc3826c],
      [-3,69,-103,-2,53,0,9,0xcc9079],
      [5,71,-102,0,67,0,9,0xc5836b],
      [12,72,-101,1,77,1,6,0xc48469],
      [15,73,-100,1,81,4,6,0xc78269],
      [18,74,-99,1,84,12,7,0xc98871],
      [21,74.5,-98,1,87,20,8.5,0xcb8b73],
      [25,75,-97,1,91,26,10,0xd18e72],
      [29,76,-96,1,96,26,10.5,0xd49074],
      [34,77,-95,1,101,22,10,0xd59073],
      [42,78,-94,1,107,18,10,0xd5987d],
      [49,78,-93,2,110,15,10.5,0xcc8d73],
      [55,78,-93,3,111,12,10.5,0xce9278],
      [61,78,-94,4,112,10,10.6,0xd1977f],
      [67,78,-96,5,112,9,11.5,0xcd9276],
      [73,78.5,-98,6,111,7,12.5,0xce9277],
      [79,79,-100,6,110,4,14,0xd99e80],
      [88,80,-99,7,108,2,17,0xd4997b],
      [104,80,-95,8,103,0,17,0xca9276],
      [119,77,-90,8,96,0,17,0xbd866a],
      [138,68,-76,9,82,0,17,0xad755c],
      [158,47,-50,9,59,0,17,0x99624d],
      [168,12,-8,10,23,0,17,0x845342]
    ];
    // Concentrate the samples along the sides of the nose and the eyelids.
    const spacing=[0,.049,.093,.132,.169,.207,.251,.31,.389,.484,.586,.69,.79,.875,.94,.982,1];
    const arc=[...spacing.slice(1).reverse().map(v=>-v),...spacing];
    function sculpt(x,y,section){
      const [,w,depth,plane,,ridge,r]=section;
      const a=abs(x);
      let z=plane+(depth-plane)*max(0,1-sq(x/w))**.386;
      z-=ridge*bell(x/r);
      z-=9.6*bell((a-12)/5.7)*bell((y-21)/5.9); // alae
      z+=1.2*bell(x/3)*bell((y-8)/5.5);
      z-=5.9*bell((a-43)/20)*bell((y-36)/22);
      z+=5.1*bell((a-32)/16)*bell((y-59)/10);
      z-=4.6*bell((a-33)/19)*bell((y-76)/7.6);
      z+=2.9*bell((a-29)/13)*bell((y+21)/8.5);
      z+=1.6*bell((a-22+.58*(y-7))/3.2)*bell((y-3)/12);
      z-=2.4*bell((a-15)/12)*bell((y+7)/8);
      return z;
    }
    const rings=facial.map(l=>{
      const [y,w,,plane,back]=l;
      const row=arc.map(t=>mm(w*t,y,sculpt(w*t,y,l)));
      for(let i=1;i<12;i++){
        const a=i*PI/12;
        row.push(mm(w*cos(a),y,plane+(back-plane)*sin(a)));
      }
      return row;
    });
    function front(x,y,lift=0){
      let j=0;
      while(j<facial.length-2&&facial[j+1][0]<y)j++;
      function surface(j){
        const t=x/facial[j][1];
        let k=0;
        while(k<arc.length-2&&arc[k+1]<t)k++;
        return mix(rings[j][k][2],rings[j][k+1][2],sat((t-arc[k])/(arc[k+1]-arc[k])));
      }
      return [x*.001,y*.001,mix(surface(j),surface(j+1),sat((y-facial[j][0])/(facial[j+1][0]-facial[j][0])))-lift*.001];
    }
    const levels=far?[0,2,4,6,8,10,12,14,15,17,18,20,22,23,25,27,29]:facial.map((_,i)=>i);
    const surface=far?levels.map(i=>rings[i].filter((_,j)=>!(j%2))):rings;
    skinRows(surface,(l,k)=>{
      const i=levels[l],j=far?k*2:k;
      const [y,w,,,,,,base]=facial[i],x=abs(rings[i][j][0])*1000;
      const socket=bell((x-32)/21)*bell((y-61)/14);
      const age=bell((x-36)/18)*bell((y-50)/6);
      const flush=bell((x-47)/17)*bell((y-33)/16);
      const jaw=ease((x*.55-y-6)/17),moustache=ease((16-y)/14)*(1-ease((x-14)/15));
      const stubble=max(jaw,moustache*.63)*(.85+.15*sin(i*8+j*4.27));
      const beard=dye(dye(base,0xc67461,.48*flush),0x55403a,.74*stubble);
      const shade=.97-.19*socket-.105*age+.053*flush-.18*(x/w)**3-.21*ease((y-102)/28);
      return tint(beard,(j<arc.length?1:.75)*shade);
    },skin,false,true);
    for(const s of [-1,1]){
      const cheek=(x,y,h)=>front(x*s,y,h);
      const patch=(rows,tints,mat=skin)=>skinRows(rows.map(row=>row.map(p=>cheek(...p))),tints,mat,true,s>0);
      patch([[[4.5,18.1,.42],[8.6,17.1,.75],[12.6,18.1,.7],[15,20,.23]],
             [[5.3,18.7,.65],[9.6,20.1,1],[12.7,20.9,1.3],[15,20.3,.44]]],[0x82483d,0x47231f]);
      const brow=[[10,74,2.91],[15,74,5.87],[21,74.9,6.1],[31,76,6.2],[40,77,5.4],[47,76,4.1],[55,73,3],[61,69,.65]];
      patch([-.38,0,.42,.68].map((k,j)=>brow.map(([x,y,d],i)=>
         [x+k*(i<2?.51:2.55),y+d*k+s*(i<3?1.31:-.39)+.63*sin(i*3.1*s),j===3?.67:1.55])),
         [0x56372e,0x302526,0x48322b,0x915c47],hair);
      const lower=[[16,55],[20,52],[29,49],[37,49],[44,51],[51,55]];
      patch([-1.9,0,1.8].map((k,j)=>lower.map(([x,y],i)=>[x,y+k*(.02+sin(i*PI/5)),j===1?.59:.79])),
        [0xb47760,0x996050,0xc78b74]);
      // Helix turns into the ear lobe. The outer rim rolls back around
      // the concha instead of ending in a flat coloured patch.
      const contour=far?[[5,25],[-3,31],[-6,46],[-6,67],[1,75],[15,79],[25,76],[30,67],[29,54],[24,41],[15,29]]:[[5,25],[0,26],[-4,31],[-4,37],[-2,48],[-4,56],[-6,65],[-4,71],[0,75],[7,77],[16,77],[23,74],[27,68],[28,59],[25,50],[21,41],[15,31],[10,27]];
      const earRows=[[.04,79],[.34,84],[.58,83],[.67,88],[.77,86],[.89,90],[1,87],[.94,77],[.65,70]];
      skinRows(earRows.map(([r,width])=>contour.map(([z,y])=>{
        const f=55+(y-55)*r,g=10+(z-10)*r;
        return mm(s*(width+.12*(f-55)+.09*(g-10)),f,g);
      })),[0x6e3a32,0x864939,0x8c5142,0xa16a52,0x8e5849,0xaf7158,0xa66c53,0x8b5848,0x593e34],skin,false,s<0);
    }
    const lip=[-1,-.82,-.67,-.49,-.29,-.16,0,.16,.29,.49,.67,.82,1];
    skinRows([-15.2,-12,-8.7,-7.8,-6.8,-5.7,-3.1,-2].map((y,i)=>lip.map(x=>{
      const b=1-x*x;
      return front(24.9*x,-8.6+(y+8.6)*b+(i>4?.64*sin(abs(x)*8):.31*cos(x*8)),
        .57+[0,2.83,1.9,2,1.9,2.7,1.6,.01][i]*b);
    })),[0x735143,0xa56b5c,0x815345,0x36201c,0x56352c,0x75463b,0x7d4d40,0x8e5c4c],skin,true,true);
    // A cold shadow of beard on the chin and sideburns.
    if(!far)for(let i=0;i<452;i++){
      const s=i%2?1:-1,x=(.5+.5*sin(i*193.79))**.63*62,y=-44+(x/64)**2*27+(.5+.5*cos(i*97.35))*(26+x*.38);
      if(x<27&&y>-16||x>56&&y<-28||x>38&&y<-42||x>34&&y>x*.66-24)continue;
      const n=[s*.36,-.17,-.91];
      for(const d of [[0,0],[.8,.31],[.82,1.9]])smoothPoint(front((x+d[0])*s,y+d[1],1.3),n,i%3?0x573e38:0x684d42,skin);
    }
    // A continuous swept cut. A strand follows a meridian of the scalp,
    // curving over the temple and curling under at the nape. The surface
    // and fine strands use the same irregular hairline and side part.
    function scalp(t,q,d=0){
      const c=cos(t),s=sin(t),fore=max(0,-c),back=max(0,c);
      const nape=-3+84*(1-ease((c-.14)/.55));
      const temple=81-37*bell((c+.25)/.105);
      const bang=ease((-c-.29)/.48)*(32+11*sin(2*t+.55)-9*bell((t-2.42)/.51));
      const roots=1.77*sin(19*t+.41)+1.62*sin(31*t)+1.87*sin(9*t-1);
      const fall=(c>0?nape:temple+bang)+roots;
      const theta=Math.acos((fall-57)/128)*(1-q);
      const sweep=(.12+.39*fore)*sin(PI*q)-.46*q+.065*sin(6*t+q*7)*sin(PI*q);
      const a=t+sweep,C=cos(a),S=sin(a),radius=sin(theta);
      const part=bell((c+.891)/.049)*max(0,-s)*ease(q/.3)*(1-ease((q-.65)/.35));
      const strand=.61*sin(23*t+q*2.7)+.52*sin(31*t-.96*q)+.48*cos(17*t+q*.5);
      const lift=(d+strand*(.7+.3*sin(PI*q))-2.3*part)*ease((1-q)/.21);
      const h=57+(126+lift)*cos(theta)+3.6*fore*sin(PI*q);
      const taper=1-ease((h+12)/72);
      const width=90+lift+4*ease((h-71)/49)-5*bell((c+.25)/.15)*(1-ease(q/.23));
      const x=width*S*radius*(1-.105*taper)-.052*max(0,53-h)*S;
      const z=C>0?C*(114+lift)*(1-.39*taper):-((-C)**.83)*(122+lift);
      return mm(x+7*q,h,8+z*radius-7*q);
    }
    const locks=far?38:76;
    const spread=far?[-.011,0,.071,.18,.33,.51,.69,.83,.94,1]:[-.011,0,.026,.067,.137,.22,.33,.449,.56,.67,.769,.861,.938,.981,1];
    const crown=spread.map((q,i)=>Array.from({length:locks},(_,k)=>scalp(k*tau/locks,q,i===0?-14:0)));
    skinRows(crown,(i,j)=>{
      const a=j*tau/locks,u=spread[i];
      const shade=.91+.071*sin(a*23+u*2.7)+.089*cos(a*31-.96*u)+.052*sin(a*17+.41);
      return tint(dye(0x231e21,0x4c3a31,ease((u+.15)/.94)),i?shade:.59);
    },hair);
    if(!far)for(let j=0;j<93;j++){
      const t=(j+.21*sin(j*27.13))*tau/93;
      const h=.68+.16*sin(j*18.1),f=.14+.06*sin(j*1.72);
      const bottom=j%4?-.024-.026*sin(j*3.18):.22;
      const rows=[0,.12,.28,.46,.64,.82,1].map((u,i)=>{
        const q=mix(h,bottom,u);
        const b=t+.03*sin(u*6+j*.738)+.025*u;
        const w=(.012+.009*sin(j*7.31))*(.34+sin(PI*u));
        const p=.79+.61*sin(PI*u)-1.13*(i===0);
        return [scalp(b-w,q,p),scalp(b+w,q,p+.16)];
      });
      const base=j%4?0x504033:0x292222;
      skinRows(rows,(i,k)=>tint(base,(.71+f*cos(j*4.56)+.1*k)*(1-.32*(i/6)**2)),hair,true,true);
    }
    const points=new Float32Array(record);
    record=null;
    return {points,front};
  }
  const face=far?(drawActor.distant||(drawActor.distant=faceMesh())):(drawActor.face||(drawActor.face=faceMesh()));
  rigid(face.points,head);
  const blinkTime=(time+.31*sin(.82*time))%4.66;
  const closed=rest||crouch*(driver?1-ease((time-2.25)/.66):1);
  const blink=max(closed,still*max(0,1-abs(blinkTime-1.83)*11));
  for(const s of [-1,1]){
    const gaze=.225*sideLook*startle+.079*look+(driver?.eyes||0);
    const eye=(u,h,depth=0)=>{
      const x=32*s+u*14.6,y=60.3+.64*s*u+h+.42*s;
      return head(...face.front(x,y,1.71+4.4*(1-u*u)+depth));
    };
    const lidU=far?[-1,-.64,-.34,0,.34,.64,1]:[-1,-.91,-.76,-.55,-.39,-.27,-.11,0,.11,.27,.39,.55,.76,.91,1];
    const rim=(u,f)=>((f*(1-blink))-.34)*(1-u*u)**.77;
    const eyes=[[-3.4,-.17],[-2.2,.06],[1,.18],[3.6,.22],[4.4,.15],[5.3,-.25],[8.9,-1.7]];
    skinRows(eyes.map(([f,d])=>lidU.map(u=>eye(u,rim(u,f),d))), (i,j)=>{
      if(i>3)return [0x3f2521,0x795044,0xb87e68][i-4];
      if(blink>.79)return 0x7f5341;
      const u=lidU[j],dx=abs(u-gaze),shade=abs(u)*.33+(i===3?.21:0);
      return tint(dx<.225?0x171417:dx<.39?0x393e3d:0xae9081,1-shade);
    },skin,true,true);
    if(blink<.62)m.tri(eye(gaze-.12,1,1),eye(gaze+.01,.73,1),eye(gaze-.058,2.47,1),0xffead1);
  }

  // Rounded gussets and a turned top flap on the old leather field bag.
  const swingBag=walk*sin(2*p-.48);
  const bag=frame(body(.132+.014*walk*sin(p-.73),.018+.016*swingBag,.162+.021*walk*sin(p*2)-.072*crouch),
    torsoYaw+.51+.081*walk*cycle,lean-.119-.117*swingBag,tilt-.086-.106*walk*sin(p-.27));
  const gusset=[[0,.05],[.068,.049],[.104,.044],[.115,.035],[.118,.019],[.119,-.018],
    [.114,-.037],[.102,-.043],[0,-.045],[-.102,-.043],[-.114,-.037],[-.119,-.018],
    [-.118,.019],[-.115,.035],[-.104,.044],[-.068,.049]];
  const pouch=(y,w,d)=>gusset.map(([x,z])=>bag(x*w,y,z*d));
  const rows=[pouch(-.108,.88,.68),pouch(-.106,.957,.92),pouch(-.094,1,.983),
    pouch(-.085,1.005,1.021),pouch(-.081,1,.996),pouch(.037,.998,1),pouch(.078,.972,.96),
    pouch(.092,.935,.866),pouch(.097,.902,.67),pouch(.099,.84,.3)];
  cap(rows[0],bag(0,-.109,0),0x241d1c);
  skinRows(rows,[0x342824,0x423027,0x674a36,0x826348,0x473326,0x58402f,0x654730,0x755039,0x6a4836,0x423026],trim);
  cap(rows.at(-1),bag(0,.102,0),0x5e4232);
  const flap=[];
  for(const [j,y] of [-.008,-.005,0,.052,.082,.093,.1,.104,.097].entries()){
    const depth=[.055,.058,.059,.058,.053,.041,.02,-.008,-.033][j];
    const row=[];
    for(const x of [-.109,-.096,-.058,0,.058,.096,.109]){
      const f=abs(x/.109)**4;
      row.push(bag(x,y+f*(.017-.023*j/8)+.0023*sin(42*x+j*.36),depth-.007*f+.007*(1-f)*cos(24*x)));
    }
    flap.push(row);
  }
  skinRows(flap,[0x36251f,0x604435,0x997355,0x614532,0x6e513c,0x775842,0x755238,0x62442e,0x493729],trim,true);
  stitch(flap[2],flap[3],0xba9672,.03);
  for(const s of [-1,1]){
    const x=.072*s;
    const strap=[[-.079,.054],[-.068,.058],[-.024,.061],[-.012,.063],[.032,.061],[.079,.058],[.094,.045]];
    skinRows(strap.map(([y,z])=>[-.013,-.009,.009,.013].map(u=>bag(x+u,y,z+.003*(1-abs(u)/.013)))),
      (i,j)=>j===0||j===3?0x755142:0x382620,trim,true);
    panel(bag,x-.016,-.05,.062,.032,.029,0xb69b77);
    panel(bag,x-.012,-.046,.063,.024,.021,0x342820);
    panel(bag,x-.002,-.04,.064,.004,.018,0xbc9965);
    for(let i=0;i<5;i++)panel(bag,x-.0017,-.015+i*.016,.066,.0034,.004,0x241b1b);
    panel(bag,x-.003,.069,.061,.006,.007,0xd1a87c);
  }
  // Leather sling. It bridges the coat folds and rises over the pockets
  // and rear yoke. The free ends follow the moving satchel.
  const belts=[];
  const span=far?[-1,-.74,.74,1]:[-1,-.82,-.63,.63,.82,1];
  function band(put){
    belts.push(span.map(k=>put(k,.003*(1-k*k))));
  }
  band((k,d)=>bag(-.082+.019*k,.068+.007*k,.017+d));
  for(const [x,y,h] of [[.078,.129,.024],[.063,.166,.019],[.044,.199,.018],[.027,.227,.018],
    [.006,.266,.018],[-.021,.312,.019],[-.046,.352,.022],[-.06,.377,.027],[-.075,.4,.031],
    [-.09,.427,.026],[-.108,.458,.02],[-.121,.481,.019],[-.135,.505,.017]]){
    band((k,d)=>onCoat(x+.018*k,y+.01*k,1,h+d));
  }
  for(const [x,y,z] of [[-.152,.528,.105],[-.163,.55,.062],[-.167,.564,.024],
    [-.167,.563,-.032],[-.163,.55,-.076],[-.149,.53,-.115]]){
    band((k,d)=>body(x+.019*k,y+.006*k+d,z));
  }
  for(const [x,y,h] of [[-.129,.51,.035],[-.1,.469,.036],[-.074,.435,.032],[-.052,.408,.033],
    [-.026,.374,.035],[.001,.335,.027],[.026,.302,.034],[.053,.267,.04],
    [.079,.23,.033],[.109,.192,.026],[.138,.153,.025],[.161,.123,.024],[.184,.101,.024]]){
    band((k,d)=>front(x+.017*k,y+.012*k,h+d));
  }
  for(const [x,y,z] of [[.205,.078,-.084],[.211,.064,-.037],[.213,.058,.021]]){
    band((k,d)=>body(x+d,y+.021*k,z-.006*k));
  }
  band((k,d)=>bag(.102,.068+.019*k,.013+d));
  skinRows(belts,(i,j)=>tint((far?[0x583625,0x956b4a,0x483126,0x6a4830]:[0x362620,0x956b4a,0x523828,0x422c23,0x7d5e43,0x302320])[j],
    .97+.044*sin(i*3.1)),trim,true);
  if(!far)stitch(belts.map(t=>t[1]),belts.map(t=>t[2]),0xd1ae79,.34);
  if(!far)stitch(belts.map(t=>t[4]),belts.map(t=>t[3]),0xa5885d,.34);
  const buckle=(u,v)=>{
    const a=belts[4],b=belts[5];
    const p=lerp(lerp(a[0],a.at(-1),u),lerp(b[0],b.at(-1),u),v);
    return p.map((a,i)=>a+.006*outward[i]);
  };
  for(const v of [.09,.79]){
    line(buckle(-.107,v),buckle(1.107,v),buckle(-.107,v+.115),buckle(1.107,v+.115),0xb6956c);
  }
  for(const u of [-.107,1]){
    line(buckle(u,.09),buckle(u+.107,.09),buckle(u,.905),buckle(u+.107,.905),0xb99d73);
  }
  line(buckle(.44,.16),buckle(.56,.16),buckle(.44,.59),buckle(.56,.59),0xc8ab76);

  for(const s of [-1,1]){
    const wave=s*cos(p-.21), bend=walk*.327+run*.33;
    let upper=mix(-.112-.156*run-bend*wave,driver ? .24 : .55,crouch)+.3*recoil
      +fear*(.64+.16*s)-.635*shock+.051*rest+.029*look+.046*startle+.037*wary;
    if(driver && s===1)upper-=.094*driver.balance;
    let fore=mix(upper+.29+.19*walk+.87*run-.13*wave*walk,driver?1.27:1.99,crouch)+.71*recoil
      +fear*(1.691+.312*s)-.774*shock-.323*rest;
    const shoulder=body(.204*s,.456+.006*breath+.012*startle,-.005);
    const flail=.142*shock+.122*rest, drop=.113*rest+.11*shock;
    const yaw=torsoYaw;
    const link=(a,x,y,z)=>[a[0]+x*cos(yaw)+z*sin(yaw),a[1]+y,a[2]+z*cos(yaw)-x*sin(yaw)];
    let elbow=link(shoulder,s*(.079+.017*(driver?.balance||0)-.022*run+.01*walk*wave+.026*startle+.029*crouch+.1*recoil+flail),
      -(.297-.074*rest)*cos(upper),-(.297-.074*rest)*sin(upper));
    let wrist=link(elbow,s*(-.018+.016*(driver?.balance||0)-.078*run+.018*wave*walk+drop+.008*look+.013*wary),
      -(.257-.031*rest)*cos(fore),-(.257-.031*rest)*sin(fore));
    const catchStrap=s===sideLook?clutch:0;
    const grab=lost?cue(2.56+s*.119,4.104+s*.142):catchStrap||(s>0?shield:0);
    const restFore=fore,contact=driver?.hand[(s+1)/2];
    if(contact && contact.weight>0) {
      const a=contact.weight;
      wrist=lerp(wrist,contact.wrist,a);
      const axis=wrist.map((v,i)=>v-shoulder[i]), len=Math.hypot(...axis);
      const n=axis.map(v=>v/len);
      // Keep the hinge behind the line of reach, in the rotating
      // shoulder frame. The former car-space pole could flip as the
      // shoulder turned past the door post.
      const f=n[0]*sin(yaw)+n[2]*cos(yaw)
      const pole=lerp(contact.pole,[s*.47*cos(yaw)-n[1]*sin(yaw),f,-s*.47*sin(yaw)-n[1]*cos(yaw)],driver.transfer)
      const dot=n.reduce((v,k,i)=>v+k*pole[i],0);
      const plane=pole.map((v,i)=>v-dot*n[i]);
      const x=(len*len+.302**2-.257**2)/(2*len);
      const h=sqrt(max(0,.302**2-x*x))/Math.hypot(...plane);
      elbow=lerp(elbow,shoulder.map((v,i)=>v+x*n[i]+h*plane[i]),ease(a*4));
      upper=Math.atan2(shoulder[2]-elbow[2],shoulder[1]-elbow[1]);
      fore=Math.atan2(elbow[2]-wrist[2],elbow[1]-wrist[1]);
    }
    if(grab>0) {
      // Bend at the elbow as the wrists approach the temples or the brow.
      const target=catchStrap?body(.107*s,.353+.018*startle,-.196):
        lost?head(s*.117,.019,-.046):head(.105,.129,-.177);
      wrist=lerp(wrist,target,grab);
      wrist[2]-=(catchStrap?.173:.319)*sin(grab*PI);
      const ray=wrist.map((v,i)=>v-shoulder[i]);
      const len=Math.hypot(...ray), n=ray.map(v=>v/len);
      const pole=catchStrap?[s*.61,-1,-.38]:[s*(lost ? .796:.466),-.94,mix(.337,-.872,ease((grab-.28)/.59))];
      const projection=n.reduce((a,v,i)=>a+v*pole[i],0);
      const perp=pole.map((v,i)=>v-projection*n[i]);
      const x=(len*len+.302**2-.257**2)/(2*len);
      const bend=sqrt(max(0,.302**2-x*x))/Math.hypot(...perp);
      const aim=shoulder.map((v,i)=>v+x*n[i]+bend*perp[i]);
      elbow=lerp(elbow,aim,ease(grab*4));
      upper=Math.atan2(shoulder[2]-elbow[2],shoulder[1]-elbow[1]);
      fore=Math.atan2(elbow[2]-wrist[2],elbow[1]-wrist[1]);
      if(fore<-.7)fore+=tau;
    }
    if(s<0 && grip>0) {
      // The receiver and wrist share an anchor until the instant of release.
      const {wrist:target}=receiverGrip(min(2.55,phoneTime),held);

      wrist=lerp(wrist,target,grip);
      wrist[2]-=.16*sin(grip*PI);
      const axis=wrist.map((v,i)=>v-shoulder[i]);
      const length=Math.hypot(...axis), dir=axis.map(v=>v/length);
      const pole=[-.57,-1,-.06-.25*listen];
      const dot=dir.reduce((v,k,i)=>v+k*pole[i],0);
      const side=pole.map((v,i)=>v-dot*dir[i]);
      const projection=(length*length+.302**2-.257**2)/(2*length);
      const height=sqrt(max(0,.302**2-projection*projection))/Math.hypot(...side);
      const solve=shoulder.map((v,i)=>v+projection*dir[i]+height*side[i]);
      elbow=lerp(elbow,solve,ease(grip*4));
      upper=Math.atan2(shoulder[2]-elbow[2],shoulder[1]-elbow[1]);
      fore=Math.atan2(elbow[2]-wrist[2],elbow[1]-wrist[1]);
      if(fore<-.7)fore+=tau;
    }
    // Parallel transport from the shoulder to the elbow, then around the
    // elbow to the cuff. It stays continuous as the arm reaches sideways.
    const lower=axis(wrist,elbow),upperArm=axis(elbow,shoulder);
    const capY=axis(origin,body(0,1,0)),capX=axis(origin,body(1,0,0));
    const armX=transport(capX,capY,upperArm);
    const cuffX=transport(armX,upperArm,lower);
    const around=far?12:16;
    let ringIndex=0;
    const armRing=(center,y,w,d,crease=0)=>{
      y=normal(...y);
      const x=transport(armX,upperArm,y),z=cross(x,y);
      const ring=[],idx=ringIndex++;
      for(let j=0;j<around;j++){
        const a=tau*j/around,c=cos(a),u=sin(a);
        const bunch=crease*(.9*cos(a*3+idx*.47)+.47*sin(a*5-idx*.53));
        const l=(w+.31*bunch)*u,r=(d+.41*bunch)*c;
        const f=crease*(.79*sin(2*a+.53*s+idx*.18)+.6*u+.18*sin(5*a));
        ring.push([center[0]+l*x[0]+r*z[0]+f*y[0],center[1]+l*x[1]+r*z[1]+f*y[1],center[2]+l*x[2]+r*z[2]+f*y[2]]);
      }
      return ring;
    };
    const up=(v,w,d,q=0,f=0)=>armRing(lerp(elbow,shoulder,v),lerp(upperArm,capY,f),w,d,q);
    const low=(v,w,d,q=0)=>armRing(lerp(wrist,elbow,v),lower,w,d,q);
    const sleeves=[
      low(-.061,.046,.048),low(-.05,.053,.054),low(.037,.055,.057),
      low(.061,.056,.058),low(.076,.056,.057),low(.095,.052,.054),
      low(.14,.063,.071,.003),low(.183,.065,.073,.006),low(.229,.062,.066,.007),
      low(.28,.067,.073,.01),low(.346,.066,.071,.009),low(.512,.071,.073,.011),
      low(.653,.072,.077,.014),low(.709,.068,.07,.009),low(.756,.071,.077,.013),
      low(.804,.074,.078,.015),low(.846,.065,.071,.014),
      armRing(lerp(wrist,elbow,.907),lerp(lower,upperArm,.168),.069,.074,.011),
      armRing(elbow,lerp(lower,upperArm,.5),.072,.079,.007),
      armRing(lerp(elbow,shoulder,.093),lerp(lower,upperArm,.79),.075,.079,.01),
      up(.16,.073,.076,.008),up(.204,.07,.075,.011),up(.257,.078,.083,.012),
      up(.33,.079,.086,.013),up(.453,.08,.092,.008),up(.602,.085,.097,.007),
      up(.783,.087,.104,.005,.187),up(.917,.091,.109,.002,.412),
      armRing(shoulder,lerp(upperArm,capY,.72),.091,.108),
      armRing(body(.2*s,.481,-.005),capY,.087,.104),
      armRing(body(.193*s,.508,-.004),capY,.072,.088),
      armRing(body(.184*s,.526,-.004),capY,.055,.071),
      armRing(body(.179*s,.538,-.004),capY,.034,.045)
    ];
    const shades=[0x302421,0x684933,0x563925,0x936a48,0x714931,0x382620,
      0x71503d,0x805941,0x533627,0x916547,0x6a4834,0x5e3f31,0x76513a,0x513328,0x835d43,
      0x78523e,0x4a2d24,0x674430,0x805b43,0x704933,0x805640,0x523729,0x956b4c,
      0x704834,0x5e3e2e,0x714c35,0x76513a,0x654331,0x79543b,0x80583e,0x896046,0x815b44,0x71513d];
    skinRows(sleeves,(i,j)=>{
      const u=s*sin(j*tau/around);
      return tint(shades[i],.92+.094*cos(2.4*j+i*.45)+.072*u-.17*max(0,-u)*ease((i-12)/12));
    },hide);
    cap(sleeves[0],wrist,0x211c1a);
    cap(sleeves.at(-1),body(.177*s,.541,0),0x6e5143);
    const seam=s>0?around/4-1:around*3/4;
    function sleeveLine(row,f){
      const p=lerp(row[seam],row[seam+1],f);
      p[0]+=.0017*s*cos(torsoYaw);p[2]-=.0017*s*sin(torsoYaw);
      return p;
    }
    const panels=sleeves.slice(6,31);
    binding(panels.map(a=>sleeveLine(a,.03)),panels.map(a=>sleeveLine(a,.241)),0x4b3225,0xa9744c);
    // Faded chevrons in the leather over the outside of the left arm.
    if(s<0){
      const mid=around*3/4;
      const sew=(i,k,f)=>{
        const vertex=j=>lerp(sleeves[i][j],sleeves[i+1][j],k);
        const v=lerp(vertex(mid),vertex(mid+(f>0?1:-1)),abs(f)*.047*around);
        v[0]-=.004*cos(torsoYaw);v[2]+=.004*sin(torsoYaw);
        return v;
      };
      for(const j of [24,25])for(const k of [-1,0]){
        line(sew(j,0,k),sew(j,0,k+1),sew(j,1,k),sew(j,1,k+1),0x493b32,5);
        line(sew(j,.07,k),sew(j,.07,k+1),sew(j,.87,k),sew(j,.87,k+1),0x3b342e,5);
      }
      for(const a of [-1,1])for(const u of [.32,.66]){
        line(sew(24,u,a*.77),sew(24,u+.137,a*.77),sew(24,u+.21,0),sew(24,u+.347,0),0xc69764);
      }
    }
    const wristA=sleeves[1],wristB=sleeves[2];
    stitch(wristA,wristB,0xb38a5f,.088);
    const stud=(u,v)=>{
      const k=s===1?around/4:around*3/4;
      const point=row=>lerp(row[k],row[k+Math.sign(u)],abs(u)*.0043*around);
      const p=lerp(point(wristA),point(wristB),.51+.27*v);
      return p.map((a,i)=>a+.002*s*cuffX[i]);
    };
    cap(Array.from({length:8},(_,j)=>stud(sin(PI*j/4),cos(PI*j/4))),stud(0,0),0xba986a);
    const grasp=s<0?grip:0;
    let hand=frame(wrist,mix(torsoYaw+.2*s,lost ? .307*s:PI/2,catchStrap?0:grab),
      mix(mix(fore-.07,1.87+1.53*listen,grasp),lost?PI+nod:PI/2,grab),
      mix(-s*.02-.39*grasp*listen+s*.426*rest,lost ? .37*s:1.04,grab));
    if(grasp>0){
      const free=hand,{X,Y,Z}=receiverGrip(min(2.55,phoneTime),held);
      hand=(x,y,z)=>lerp(free(x,y,z),wrist.map((v,i)=>v+x*X[i]+y*Y[i]+z*Z[i]),grasp);
    }
    if(contact && contact.weight>0){
      const a=contact.weight;
      const palmAxis=axis(contact.target,contact.wrist),armAxis=axis(wrist,elbow)
      const angle=Math.acos(sat((dot(palmAxis,armAxis)+1)*.5)*2-1)
      const limit=mix(PI,.59,driver.straighten)
      const up=angle<limit?palmAxis:normal(...armAxis.map((v,i)=>v*sin(angle-limit)+palmAxis[i]*sin(limit)))
      const out=contact.back.map(k=>k*s);
      const base=frame(wrist,torsoYaw+.2*s,restFore-.07,-s*.02);
      const oldX=axis(wrist,base(1,0,0)),oldY=axis(wrist,base(0,1,0));
      const theta=Math.acos(max(-1,min(1,dot(up,oldY))));
      const handY=theta<1e-4||a>=1?up:normal(...oldY.map((v,i)=>v*sin(theta*(1-a))+up[i]*sin(theta*a)));
      const startX=transport(oldX,oldY,handY);
      const endX=transport(cross(up,normal(...cross(out,up))),up,handY);
      const orthogonal=cross(handY,startX);
      const twist=a*Math.atan2(dot(orthogonal,endX),dot(startX,endX));
      const X=startX.map((v,i)=>cos(twist)*v+sin(twist)*orthogonal[i]),Z=cross(X,handY);
      hand=(x,y,z)=>wrist.map((v,i)=>v+x*X[i]+y*handY[i]+z*Z[i]);
    }
    if(catchStrap>0){
      const base=hand,o=body(0,0,0);
      hand=(x,y,z)=>{
        const local=body(s*(.868*y-.497*z),-.497*y-.868*z,-s*x);
        return lerp(base(x,y,z),local.map((v,i)=>wrist[i]+v-o[i]),catchStrap);
      };
    }
    // Fingerless riding gloves. The web of the hand narrows towards the
    // wrist. Offset the knuckles, then articulate the three phalanges
    // independently so that a clenched hand keeps its finger lengths.
    const curl=sat(.265+.072*walk+.389*run+.69*grasp-.233*grab-.24*rest);
    const close=mix(curl,contact?.curl??.88,contact?.weight||0);
    const palm=shell(12,hand,[
      [-.095,.014,.036,.001,0x29211f],[-.086,.021,.044,.001,0x422f28],
      [-.078,.024,.047,.001,0x655040],[-.068,.022,.047,.001,0x4f3d32],
      [-.055,.024,.046,0,0x5b4638],[-.032,.023,.039,.001,0x42362f],
      [-.023,.024,.037,0,0x2d2322],[-.021,.028,.04,0,0x856347],
      [-.009,.029,.041,0,0x473225],[.016,.031,.042,0,0x352925]
    ],cloth,(x,y,z,a,i)=>hand(x+.0028*s*cos(a*4)*(i<5),y+.009*max(0,cos(a))*(i<4),z));
    cap(palm[0],hand(0,-.09,0),0x2d2828);
    cap(palm.at(-1),hand(0,.026,0),0x2b2223);
    const fingerCount=far?6:8;
    for(let i=0;i<4;i++){
      const z=-.032+.0215*i,l=[.073,.081,.076,.062][i];
      const flex=sat(close*(.884+i*.079)+.032*sin(i*3.1));
      const splay=(i-1.6)*.0032*(1-.83*flex);
      const girth=[.0108,.0114,.0106,.00945][i];
      let u=.004*s,v=[-.081,-.085,-.081,-.073][i],last=0,prev=.016+.73*flex;
      const rows=[];
      const sections=far?[[0,1.08],[.23,1.07],[.28,.97],[.48,.93],[.74,.81],[.94,.76],[1,.37]]:
        [[0,1.08],[.183,1.06],[.24,1.1],[.271,.991],[.411,.918],[.49,1.01],
          [.56,.931],[.695,.83],[.754,.89],[.843,.814],[.907,.82],[.959,.72],[1,.4]];
      for(const [t,r] of sections){
        const angle=.07+flex*(.73+1.23*ease((t-.404)/.133)+.84*ease((t-.698)/.126));
        const ds=l*(t-last),mid=(angle+prev)*.5;
        u-=s*ds*sin(mid);v-=ds*cos(mid);
        const ring=[];
        for(let j=0;j<fingerCount;j++){
          const a=tau*j/fingerCount,k=girth*r*sin(a);
          ring.push(hand(u+k*cos(angle),v-s*k*sin(angle),z+girth*r*cos(a)+splay*t));
        }
        rows.push(ring);last=t;prev=angle;
      }
      skinRows(rows,(j,k)=>{
        const t=sections[j][0];
        const shade=t<.21?0x45352b:t<.25?0x715442:t<.32?0x86513e:t<.56?0xb87a60:t<.74?0xa86653:t<.931?0xbe8167:0xd08b72;
        return tint(shade,.91+.11*s*sin(k*tau/fingerCount)+.042*cos(k*PI+j));
      },skin,false,true);
      cap(rows.at(-1),hand(u-s*.002*sin(prev),v-.002*cos(prev),z+splay),0xad715c);
      if(!far){
        const k=s>0?2:6;
        function nail(j,f){
          const p=lerp(rows[j][k],rows[j][k+Math.sign(f)],abs(f)*.69);
          const center=lerp(rows[j][0],rows[j][4],.5);
          return lerp(center,p,1.077);
        }
        skinRows([9,10,11,12].map((j,i)=>[-1,0,1].map(f=>nail(j,f*(i===0?.73:i===3?.5:1)))),
          [0xaa6958,0xc9967e,0xcf9d83,0xd4ae98],skin,true,true);
      }
    }
    const pull=.014*close;
    const thumb=shell(fingerCount,hand,[
      [-.107,.006,.007,-.048+pull,0xb4735c,-.032*s],
      [-.1,.01,.011,-.051+pull,0xca8b70,-.033*s],
      [-.09,.012,.012,-.052+.66*pull,0xad6d55,-.03*s],
      [-.079,.012,.013,-.053+.31*pull,0xc07d61,-.025*s],
      [-.074,.013,.014,-.051,0x966049,-.022*s],
      [-.071,.015,.017,-.048,0x634737,-.021*s],
      [-.064,.016,.018,-.044,0x48362d,-.02*s],
      [-.051,.019,.02,-.033,0x4e3b31,-.014*s],
      [-.029,.015,.017,-.023,0x3f3129,-.009*s]
    ],skin);
    cap(thumb[0],hand(-.031*s,-.109,-.047+pull),0xbe7e67);
  }
}

// The same gait on the pavement and through a gap in the shop shelves.
function winterWalker(m,phase,h,coat,scarf,hat,pants,hem,style){
    const {sin,cos,sqrt,max,min,PI:pi}=Math,tau=2*pi;
    const smooth=x=>x*x*(3-2*x);
    m.shadow(0,.01,0,1.14,.91);m.shadow(.21,.006,-.34,1,1.43);
    const fac=style===0||style===3?.92:1;
    const bob=.025*cos(phase*2-.45),hip=.909-bob,sway=.021*sin(phase+.12);
    const twist=.092*cos(phase),skin=[0xe4b28b,0xb78764,0xd3a485,0xe7b690][style];
    const hair=style===0?0x632f21:style===2?0x4e3d32:hat;
    const ring=(x,y,z,w,d,n=5,a=0)=>{
      const arr=[];
      for(let i=0;i<n;i++){
        const angle=(i+.5)*tau/n;
        arr.push([h*(x+w*sin(angle)),h*y,h*(z+d*cos(angle)+sin(angle)*w*a)]);
      }
      return arr;
    };
    function band(lo,hi,c,tex=0){
      for(let i=0,n=lo.length;i<n;i++){
        const b=(i+1)%n;m.quad(lo[i],lo[b],hi[b],hi[i],tint(c,i===0||i===n-1?.89:1.04),tex);
      }
    }
    for(const s of [-1,1]){
      const f=((phase/tau)+(s<0?.5:0))%1;
      const swing=max(0,(f-.57)/.43),toe=sin(pi*swing);
      const ankleZ=(min(1,f/.57)-.46-smooth(swing))*.79;
      const ankleY=.095+.114*toe;
      const dy=hip-ankleY,L=sqrt(dy*dy+ankleZ*ankleZ),bend=sqrt(max(.002,.438**2-L*L*.25));
      const kneeY=(ankleY+hip)*.5-bend*ankleZ/L,kneeZ=ankleZ*.5-bend*dy/L;
      const knee=ring(s*.097,kneeY,kneeZ,.078,.082),ankle=ring(s*.103,ankleY,ankleZ,.068,.075);
      band(ankle,knee,pants,5);band(knee,ring(s*.09+sway,hip,0,.099,.113),pants,5);
      const sole=ring(s*.103,ankleY-.088,ankleZ-.055,.088,.161);
      const leather=ring(s*.103,ankleY-.057,ankleZ-.057,.087,.162);
      band(sole,leather,0x1d1b1a);band(leather,ankle,0x483a32);
      const arm=s*.234*cos(phase+.22),X=s*.254*fac+sway;
      const elbow=ring(X+s*.017,hip+.187,arm*.51-.023,.076,.085);
      const wrist=ring(X+s*.014,hip-.052,arm-.143,.059,.069);
      const sleeve=ring(X,hip+.475,-.036,.092,.103);
      band(ring(X-s*.053,hip+.54,-.038,.052,.061),sleeve,coat);
      band(sleeve,elbow,coat);
      band(elbow,wrist,tint(coat,.87));
      band(wrist,ring(X,hip-.17,arm-.17,.048,.057),0x382f2a);
      if(s>0&&style===0)m.box(X*h,(hip-.28)*h,(arm-.18)*h,.114,.238,.274,0x54382a,5);
    }
    const body=(y,w,d,z=0)=>ring(sway,y-bob,z,w*fac,d,6,twist);
    const bottom=body(hem,.24+(.83-hem)*.21,.201+(.83-hem)*.22),waist=body(1.055,.205,.168);
    const shoulder=body(1.411,.298,.186,-.035),neck=body(1.51,.131,.126,-.051);
    band(bottom,waist,tint(coat,.89));band(waist,shoulder,coat);band(shoulder,neck,coat);
    band(body(1.45,.182,.176,-.05),body(1.59,.131,.142,-.071),scarf,5);
    const lower=body(1.562,.083,.101,-.071),brow=body(1.731,.115,.132,-.069);
    band(lower,brow,skin);
    const rear=(x,y,z)=>[h*(sway+x),h*(y-bob),h*z];
    m.quad(rear(-.106,1.706,-.13),rear(.106,1.706,-.13),rear(.111,1.805,-.1),rear(-.111,1.805,-.1),hair);
    m.tri(rear(-.044,1.676,-.181),rear(.044,1.676,-.181),rear(.003,1.647,-.216),skin);
    if(style===3){
      m.quad(rear(-.128,1.448,.064),rear(.128,1.448,.064),rear(.106,1.78,.033),rear(-.106,1.78,.033),hair);
    }
    for(let s of [-1,1]){
      // Hairline, brow and eyes in profile, as the camera sees the passers-by.
      const f=(x,y,z)=>rear(s*x,y,z);
      m.quad(f(.093,1.724,-.121),f(.11,1.728,.006),f(.096,1.621,.016),f(.098,1.654,-.073),hair);
      m.tri(f(.106,1.684,-.012),f(.111,1.651,-.024),f(.112,1.661,.021),skin);
      m.tri(f(.09,1.68,-.125),f(.041,1.685,-.177),f(.056,1.666,-.173),0x43332a);
      if(style===1)m.tri(f(.095,1.636,-.045),f(.077,1.555,-.116),f(.012,1.606,-.186),hair);
      m.quad(f(.025,1.4,-.203),f(.15,1.435,-.149),f(.111,1.503,-.168),f(.023,1.459,-.234),tint(coat,.65));
      m.tri(f(.082,1.172,-.164),f(.152,1.039,-.118),f(.132,1.05,-.149),tint(coat,.61));
    }
    if(style===0||style===2){
      const fall=.035*cos(phase+.31);
      m.quad(rear(-.154,1.514,-.133),rear(-.164,1.49,-.018),rear(-.192,1.118,.019+fall),rear(-.173,1.123,-.079+fall),scarf,5);
    }
    const brim=body(1.716,.132,.153,-.065);
    const top=body(1.826,.097,.106,-.071);
    const cuff=body(1.751,.136,.152,-.065);
    band(brow,brim,tint(hat,.73));band(brim,cuff,tint(hat,1.19),5);band(cuff,top,hat,5);
    for(let i=0;i<6;i++)m.tri(top[i],top[(i+1)%6],rear(0,1.862,-.049),hat);
    if(style===0)m.box(sway*h,(1.882-bob)*h,-.025,.089,.092,.092,hat,5);
}
