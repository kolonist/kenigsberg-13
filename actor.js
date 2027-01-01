// Metres per footfall. The controller advances this same cycle by actual
// travel, including short steps on stairs and slow analogue-stick movement.
function stepLength(speed,stairs=0){
  const v=Math.abs(speed);
  const step=.39+.376*Math.min(1,v/1.81)+.674*Math.max(0,Math.min(1,(v-1.81)/2.84));
  // Step over multiple treads at speed, keeping cadence below five
  // footfalls a second without changing the speed of the controller.
  const stairStep=Math.max(.337,step*.73);
  return step+(stairStep-step)*stairs;
}

function locomotion(phase,speed,stairs){
  const v=Math.abs(speed);
  const blend=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const walk=blend(v/1.29),run=blend((v-1.86)/2.48);
  const stride=stepLength(speed,stairs);
  // Double support gives way to a flight phase. Limit distance under
  // load, including in the middle of the walk-to-run transition.
  const stance=Math.min(.574-.276*run,.444/stride);
  const p=speed<0?Math.PI*2*stance-phase:phase;
  return {walk,run,stance,stride,p};
}

// Read the same curve when drawing a stride or interrupting it between frames.
function strideFoot({stride,stance,p},s,run){
  const {PI,sin}=Math,tau=2*PI;
  const sat=t=>Math.max(0,Math.min(1,t)),ease=t=>sat(t)**2*(3-2*sat(t));
  const step=p+(s===1?0:PI), t=step/tau-Math.floor(step/tau);
  // During support the sole rolls on the heel, rests flat and pivots
  // on the toe. In flight, match ground velocity at both ends of a
  // cubic sweep. The heel folds up early and clears the floor late.
  const swing=sat((t-stance)/(1-stance)),off=sat(t/stance);
  const reach=2*stance*stride,travel=2*(1-stance)*stride;
  const arc=sin(PI*swing),lift=arc*arc;
  const toeRoll=ease((off-.64+.13*run)/(.36+.13*run))*(1-ease((swing-.08)/.61));
  const sole=(.238-.148*run)*(1-ease(off/.238)+ease((swing-.54)/.31))
    -(.72+.34*run)*toeRoll-.213*run*lift*(1-ease((swing-.32)/.4));
  const advance=reach*(off-.414+.064*run-ease(swing))
    +travel*swing*(1-swing)*(1-2*swing)-(.017+.017*run)*lift
    +run*lift*(.19*ease((swing-.57)/.27)-.078*(1-ease(swing/.38)));
  // Ground falls away fastest after push-off. Hold some knee flexion
  // through the forward reach, until the heel is ready to take weight.
  const clearance=lift*(.051+.245*run)*(1.57-1.54*swing)
    +arc*(.012+run*(.07+.104*ease((swing-.55)/.34)));
  return {advance,sole,clearance,lift};
}

// Coordinates at the sole, before rolling around the toe or heel.
function walkingSole(gait,s,pin){
  const {walk,run}=gait;
  const {advance,sole,clearance,lift}=strideFoot(gait,s,run);
  return {x:s*(.106-.035*walk-.016*run+.018*lift*walk)+(pin?pin.dx*pin.release*walk:0),
    z:advance*walk+.044*s*(1-walk)+(pin?pin.dz*pin.release*walk:0),
    yaw:-s*(.105-.041*walk),pitch:sole*walk,lift:clearance*walk};
}

function changePace(kind,phase,speed,pins,previous){
  const gait=locomotion(phase,speed,0);
  const from=previous?.feet||[-1,1].map((s,i)=>walkingSole(gait,s,pins[i]));
  // If the next boot is already reaching for the ground, let it take
  // the weight. Otherwise finish the push from the previous support.
  const beat=Math.floor(phase/Math.PI+(kind==='start'?0:.27));
  const support=beat%2?-1:1;
  const scale=kind==='stop'?Math.min(1,Math.abs(speed)/1.32):1;
  return {kind,phase,support,from,scale,t:0,travel:0,feet:from,hit:0,
    resume:kind==='start'&&!!previous,previousLoad:previous?.load||0,
    previousPress:previous?.press||0,previousFollow:previous?.follow||0};
}

// Total braking distance is the integral of the same velocity curve
// used by the controller. It fixes both landing points before touchdown.
const brakeDuration=.58;
function brakeDistance(speed,remaining){
  const f=remaining/brakeDuration;
  return speed*brakeDuration*f*f*(.18+.64*f/3);
}

function advancePace(state,dt,moved,phase,speed,pins,remaining){
  const {sin,PI,min,max,abs}=Math;
  const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const {kind,support,from,scale}=state;
  const starting=kind==='start',running=kind==='brake';
  const before=state.t;
  const t=state.t+=dt;
  const distance=state.travel+=moved;
  const pulse=(a,b,c)=>ease((t-a)/(b-a))*(1-ease((t-b)/(c-b)));
  const gait=locomotion(phase,speed,0);
  state.hit=0;
  if(starting){
    if(abs(distance)>.53||t>.49)return null;
    const push=pulse(0,.117,.42);
    state.press=state.follow=0;
    state.drive=Math.sign(distance)*push;
    state.load=support*.82*push*(1-gait.walk*.58);
  }else{
    if(t>(running?.82:.61))return null;
    state.press=running?.28*pulse(0,.12,.25)+pulse(.135,.28,.46)+.41*pulse(.43,.56,.75):.82*pulse(0,.172,.39);
    state.load=support*(running?.51*pulse(0,.091,.18)-pulse(.16,.33,.57)+.46*pulse(.47,.59,.79):
      .86*pulse(0,.13,.29)-.69*pulse(.22,.34,.58));
    state.follow=running?pulse(.3,.43,.57)+.62*pulse(.55,.65,.82):.44*pulse(.16,.29,.49);
  }
  // A tap or a quick reversal can interrupt either transfer.
  const fade=ease(t/.143);
  state.load=mix(state.previousLoad,state.load*scale,fade);
  state.press=mix(state.previousPress,state.press*scale,fade);
  state.follow=mix(state.previousFollow,state.follow*scale,fade);
  state.feet=from.map((foot,i)=>{
    const s=i?1:-1,loaded=s===support;
    if(starting){
      const target=walkingSole(gait,s,pins[i]);
      const u=abs(distance),blend=loaded?ease((u-.17)/.31):ease((u-.009)/.187);
      const w=state.resume?fade:max(blend,ease((t-.28)/.2));
      const roll=loaded?-.46*ease((u-.095)/.182):0;
      return {x:mix(foot.x,target.x,w),z:mix(foot.z+(state.resume?0:distance),target.z,w),
        lift:mix(foot.lift,target.lift,w),pitch:mix(foot.pitch+roll,target.pitch,w),yaw:mix(foot.yaw,target.yaw,w)};
    }
    // Long braking stride followed by a much shorter gathering step.
    // Walking only needs a small recovery, with one boot down at all times.
    const land=running?(loaded?.507:.248):(loaded?.436:.224);
    const start=running?(loaded?.065:0):(loaded?.229:0);
    const u=min(1,max(0,(t-start)/(land-start))),w=ease(u);
    const arc=sin(PI*u)**2;
    const z=.044*s;
    const travel=foot.z+distance;
    const size=running?1:min(1,abs(travel-z)*3.1+foot.lift*3);
    const heel=running?(loaded?.086:.21):.08*size;
    const roll=loaded?(running?-.73*pulse(0,.165,.37):
      -.48*ease((travel-.12)/.27)*pulse(0,.142,.407)):0;
    const pitch=foot.pitch*(1-ease(t/.18))+roll+heel*pulse(land-.12,land,land+.086);
    const lift=foot.lift*(1-ease(t/(loaded&&foot.z<0?.065:.19)))+arc*(running?(loaded?.128:.096):.058*size);
    if(t>=land&&before<land&&(running||size>.31))state.hit=s;
    // The rear knee folds as the heel comes up. Limit the trailing
    // ankle until it is ready to pass the supporting leg.
    const offset=running&&loaded?mix(foot.z,.415,ease(t/.18))+
      min(.19,distance,max(0,.53-foot.z))*(1-ease(t/.135)):travel;
    const pass=running&&loaded?ease((u-.24)/.76):w;
    return {x:mix(foot.x,s*.106,w),z:mix(offset,z-remaining,pass),
      lift,pitch,yaw:mix(foot.yaw,-s*.105,w)};
  });
  return state;
}

// Keep the point under each sole fixed in the world while the body
// turns or changes pace. Release that correction during the next swing.
// Only the controller owns this history. Drawing twice never advances it.
function plantBoots(feet,position,phase,speed,stairs){
  const {walk,run,stance,stride,p}=locomotion(phase,speed,stairs);
  const c=Math.cos(position.a),s=Math.sin(position.a);
  const limit=(v,d)=>Math.min(d,Math.max(-d,v));
  for(let i=0;i<2;i++){
    const u=p/(Math.PI*2)+(i?0:.5),t=u-Math.floor(u);
    const foot=feet[i]??={dx:0,dz:0};
    if(t<=stance&&walk>.05){
      const x=(i?1:-1)*(.106-.035*walk-.016*run);
      const z=2*stride*(t-stance*(.414-.064*run))*walk+.044*(i?1:-1)*(1-walk);
      if(!foot.down){
        foot.x=position.x+c*x-s*z;
        foot.z=position.z+s*x+c*z;
      }
      const dx=foot.x-position.x,dz=foot.z-position.z;
      // Let the sole slip a little on a tight pivot instead of pulling
      // the leg across the other knee or beyond its reach.
      foot.dx=limit(c*dx+s*dz-x,.049);
      foot.dz=limit(c*dz-s*dx-z,.069);
      foot.down=true;
      foot.release=1;
    }else{
      const swing=(speed<0?1-t:t-stance)/(1-stance);
      const f=Math.max(0,Math.min(1,1-swing*1.65));
      foot.release=f*f*(3-2*f);
      foot.down=false;
    }
  }
}

// A stationary boot keeps its own world heading. Its ankle orbits the
// standing centre only during a step. The controller can turn immediately.
function turnInPlace(pose,heading,turn,dt){
  const {abs,cos,sin,PI,min,max,exp}=Math;
  const ease=t=>t*t*(3-2*t);
  const feet=pose.feet;
  let landed=null;
  if(!pose.step){
    const gap=feet.map(f=>heading-f.a);
    // Open with the inside foot. Once the stance is split, bring the
    // trailing foot round, even if the player has released the key.
    const parallel=abs(gap[0]-gap[1])<.09;
    const right=parallel?gap[0]+gap[1]>0:abs(gap[0])<abs(gap[1]);
    const f=feet[Number(right)];
    // Let a slow stick deflection accumulate before opening a new step.
    const threshold=.18+.16*min(1,abs(turn)*5)*(1-abs(turn));
    if(abs(heading-f.a)>threshold){
      pose.step={f,start:f.a,t:0,duration:.342-.052*abs(turn),
        target:heading+.67*turn,size:min(1,abs(heading-f.a)+.55*abs(turn))};
    }
  }
  const step=pose.step;
  let load=0,flex=0;
  if(step){
    const {f,start,duration,size}=step;
    step.t+=dt;
    // Transfer weight before toe-off. Steer the landing early, then
    // commit to it so a reversal cannot whip the airborne foot around.
    const u=min(1,max(0,(step.t-.06)/(duration-.06)));
    const arc=sin(PI*u)**2;
    const aim=heading+turn*(.13+2.26*max(0,duration-step.t));
    step.target+=(aim-step.target)*(1-exp(-dt*20*(1-u*u)));
    // Stop the closing boot short of an inward twist across the other toe.
    const other=feet[f.side>0?0:1];
    const target=other.a+f.side*max(-.59,(step.target-other.a)*f.side);
    f.a=start+(target-start)*ease(u);
    f.lift=arc*(.029+.054*size);
    f.pitch=arc*(.35*u-.27);
    load=-f.side*(.54+.46*size)*sin(PI*(.09+.91*min(1,step.t/duration)));
    flex=(.5+.5*size)*(1-.55*arc);
    if(u===1){
      f.lift=f.pitch=0;
      pose.step=null;
      landed=f;
    }
  }
  pose.shift+=(load-pose.shift)*(1-exp(-dt*25));
  pose.bend+=(flex-pose.bend)*(1-exp(-dt*17));
  pose.lead+=(turn-pose.lead)*(1-exp(-dt*12));
  for(const f of feet){
    const a=heading-f.a,x=f.side*(.106+.32*f.lift),z=.044*f.side;
    f.x=x*cos(a)+z*sin(a);
    f.z=z*cos(a)-x*sin(a);
    f.yaw=a;
  }
  return landed;
}

// Weight changes run on their own clock. A look lasts a couple of seconds,
// with longer, uneven pauses between the two kinds of hand gesture.
function idleMotion(state,dt,waiting,outside,random=Math.random){
  if(!waiting||state?.leaving){
    if(!state)return null;
    state.leaving=true;
    state.blend-=dt/.32;
    return state.blend>0?state:null;
  }
  if(!state){
    const side=random()<.5?-1:1;
    state={blend:1,age:0,side,from:0,to:side*.86,shift:-.72,nextShift:4+2*random(),
      action:'look',t:-1.9-random()*1.5,scarf:outside&&random()<.7};
  }
  state.age+=dt;
  state.shift+=dt;
  if(state.age>=state.nextShift){
    state.from=state.to;
    state.to=-Math.sign(state.from)*(.72+.28*random());
    state.shift=0;
    state.nextShift+=3.8+random()*3.7;
  }
  state.t+=dt;
  if(state.t>=3.3){
    if(state.action==='look'){
      state.action=outside&&state.scarf?'scarf':'bag';
      state.scarf=!state.scarf;
      state.t=-1.9-3.1*random();
    }else{
      state.action='look';
      state.side*=-1;
      state.t=-3.2-5*random();
    }
  }
  return state;
}

// Measure the run along the actual heading, including oblique approaches
// and flights made from separate boxes. Distances increase towards the toes.
function stairPath(city,P){
  const {sin,cos,abs,min,max}=Math;
  const c=cos(P.a),s=sin(P.a);
  const top=d=>{
    const x=P.x+s*d,z=P.z-c*d;
    if(city.treadAt)return city.treadAt(x,z,P.y);
    return city.onStairs(x,z,P.y)?city.surface(x,z,P.y):null;
  };
  if(top(0)===null&&top(.42)===null&&top(-.42)===null&&top(.81)===null&&top(-.81)===null)return null;
  const at=d=>top(d)??city.surface(P.x+s*d,P.z-c*d,P.y)??P.y;
  const edges=[];
  let prev=at(-1.35),near=-1;
  for(let i=-17;i<=18;i++){
    const d=i*.075,h=at(d),rise=h-prev;
    if(abs(rise)>.048&&abs(rise)<=.26){
      let a=d-.075,b=d;
      for(let j=0;j<8;j++){
        const m=(a+b)*.5;
        if(abs(at(m)-prev)<abs(rise)*.5)a=m;else b=m;
      }
      const edge=(a+b)*.5;
      if(near<0||abs(edge)<abs(edges[near]))near=edges.length;
      edges.push(edge);
    }
    prev=h;
  }
  if(near<0||abs(edges[near])>=.82)return null;
  // Extend the rhythm a short way onto each landing. Never stretch a
  // stride across an entire landing or around a corner.
  const edge=i=>edges[near+i],d=edge(0);
  function run(i){
    const width=edge(i+1)-edge(i);
    return width>=.16&&width<.54?width:.38;
  }
  const width=run(d<0?0:-1);
  const before=at(d-.04),after=at(d+.04),up=after>before;
  // Measure the edge at the two boot tracks as well. A diagonal stride
  // reaches the same riser earlier on one side than on the other.
  function crossing(x){
    let a=d-.116,b=d+.116;
    for(let i=0;i<8;i++){
      const m=(a+b)*.5,X=P.x+s*m+c*x,Z=P.z-c*m+s*x;
      const h=city.treadAt?.(X,Z,P.y)??city.surface(X,Z,P.y)??P.y;
      if((h>(before+after)*.5)===up)b=m;else a=m;
    }
    return (a+b)*.5;
  }
  const skew=(crossing(.085)-crossing(-.085))*.5;
  const blend=min(1,max(0,(.82-abs(d))/.4));
  const q=-d/width+(up?0:.26);
  // The ankle sits behind the centre of the sole. Allow the heel to
  // overhang a narrow tread going up, or the toe going down.
  function place(i){
    let start=d;
    for(let k=0;k<i;k++)start+=run(k);
    for(let k=-1;k>=i;k--)start-=run(k);
    const depth=run(i),mid=start+depth*.5;
    const margin=.48*abs(skew);
    const offset=up?min(-.055,depth*.5-.211-margin):max(-.055,.097+margin-depth*.5);
    // On a short descent the toe hangs over the edge. Pivot on the
    // last supported part of the sole instead of pushing off thin air.
    const toe=up?-.188:-min(.188,depth*.5-offset-.02);
    return {z:-mid-offset,y:at(mid),toe};
  }
  const j=Math.floor(q);
  return {q,width,up,skew,blend:blend*blend*(3-2*blend),back:place(j-1),plant:place(j),next:place(j+1)};
}

// Each integer beat is a landing. The free boot passes two risers
// while the other one remains planted on the intervening tread.
function stairPose(path,phase,motion){
  const {floor,round,PI,sin}=Math;
  const {back,plant,next,up,q}=path;
  const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const u=q-floor(q),beat=round(phase/PI-q)+floor(q);
  const roll=up?.32:.26,arc=sin(PI*u)**2;
  const base=up?mix(back.y,plant.y,ease(u/.84)):mix(plant.y,next.y,ease(u));
  const swing=up?ease((u-.17)/.73):ease((u-.07)/.72);
  // Clear the lip before moving forward. On descent keep the heel
  // high until it has passed the edge, then lower the leg under load.
  const rise=ease((u-.025)/.23),drop=ease((u-.74)/.26);
  const y=up?mix(mix(back.y,plant.y,rise),next.y,ease((u-.25)/.29)):
    mix(mix(back.y,plant.y,ease((u-.46)/.28)),next.y,drop);
  const fixed={toe:plant.toe,z:plant.z,y:plant.y,pitch:-roll*ease((u-.66)/.34)*motion};
  const free={toe:back.toe,z:mix(plant.z,mix(back.z,next.z,swing),motion),
    y:mix(plant.y,y+.095*arc,motion),pitch:-roll*(1-ease((u-.05)/.55))*motion};
  const feet=beat%2?[fixed,free]:[free,fixed];
  feet[0].z+=path.skew;
  feet[1].z-=path.skew;
  return {feet,base:mix(plant.y,base,motion),width:path.width,
    phase:(beat+u)*PI,up,blend:path.blend,motion,arc};
}

// The rig faces -Z. Distances are in metres, phase zero is the right heel strike.
function drawActor(m, phase, speed, time, turn=0, crouch=0, phoneTime=-1, ending=null, reaction=null, distance=0, floorAt=null, stairs=0, pace, held, feet, pivotPose, idle, flight) {
  const armsOnly=reaction?.armsOnly,bodyStart=armsOnly?m.used:0;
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

  // The renderer uses material indices for smooth actor vertices.
  // Position and normal use the same local-to-world rotation. No extra GPU buffer.
  const skin=300,hide=301,cloth=302,hair=303,trim=304,waxed=318;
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
    if(mesh.rigid&&!cabinShade&&!fallPoint)return mesh.rigid(points,o,X,Y,Z);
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
    if(mesh.surfaceRows&&!record&&!cabinShade&&!fallPoint)
      return mesh.surfaceRows(rows,col,colors,material,open,flip);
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
  const kneel=lost?cue(2.07,3.8):reaction?.kneel||0, slump=lost?cue(3.77,4.52):0;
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
  const stand=1-crouch;
  const reach=ease((phoneTime-.04)/.76), listen=ease((phoneTime-.8)/.65);
  const grip=reach*(1-ease((phoneTime-2.55)/.49));
  const recoil=ease((phoneTime-2.4)/.15)*(1-ease((phoneTime-2.55)/.74));
  const gait=locomotion(phase,speed,stairs);
  const {p}=gait,cycle=cos(p);
  const onSteps=flight?.blend||0,stepping=onSteps*(flight?.motion||0);
  const walk=mix(gait.walk,.82*(flight?.motion||0),onSteps)*stand,run=gait.run*stand*(1-onSteps);
  const weight=sin(p+.19+.42*run),impact=2*p-.78-.98*run;
  const bob=cos(impact)+.13*sin(2*impact);
  const twist=turn*stand, breath=sin(time*2.35+.3*sin(time*.8))*still, look=sin(time*1.1)*cos(.41*time)*still;
  // The pelvis travels over the supporting boot. The free hip drops as
  // that knee passes, then comes forward ahead of the next heel strike.
  const turning=pivotPose?stand*(1-walk)*pivotPose.blend:0;
  const shift=turning*(pivotPose?.shift||0),bendTurn=turning*(pivotPose?.bend||0);
  const lead=turning*(pivotPose?.lead||0);
  const lagYaw=turning?(pivotPose.feet[0].yaw+pivotPose.feet[1].yaw)*.5*turning:0;
  // Lead with the eyes, settle onto one leg, and let the shoulders follow.
  const quiet=idle?ease(idle.blend):0;
  const transfer=idle?ease(idle.shift/1.26):0;
  const balance=idle?quiet*mix(idle.from,idle.to,transfer):0;
  const settle=quiet*sin(PI*transfer);
  const gesture=(name,a,b,c,d)=>idle?.action===name?
    quiet*ease((idle.t-a)/(b-a))*(1-ease((idle.t-c)/(d-c))):0;
  const eyeLead=(idle?.side||0)*gesture('look',0,.14,1.73,2.1);
  const lookAside=(idle?.side||0)*gesture('look',.08,.76,1.93,2.81);
  const shoulderTurn=(idle?.side||0)*gesture('look',.23,1.01,2.11,3.06);
  const wrapHand=gesture('scarf',.14,.94,2.03,2.91);
  const snug=gesture('scarf',1.01,1.44,1.85,2.45);
  const huddle=gesture('scarf',.01,.71,2.14,3.18);
  const slingHand=gesture('bag',.14,.85,1.84,2.64);
  const tug=gesture('bag',.91,1.24,1.49,1.96);
  const bagLift=gesture('bag',1,1.35,1.58,2.22)-.2*gesture('bag',2,2.24,2.27,2.72);
  // Load one hip before toe-off. At the end of the run the first leg
  // checks the body's travel, the second catches the remaining weight.
  const loading=pace?.load||0,press=pace?.press||0,driveOff=pace?.drive||0;
  const follow=pace?.follow||0;
  const side=.051*loading+(.039-.016*run)*weight*walk+.006*look+.013*twist-.027*wary*sideLook+.055*shift+.059*balance;
  const hipY=driver?driver.y:mix(.48,mix(.937-walk*(.032+.012*run+(.021+.019*run)*bob),
    .927-(flight?.motion||0)*((flight?.up?.012:.018)-.014*(flight?.arc||0)+.41*max(0,(flight?.width||0)-.383)),onSteps),stand)
    -.468*kneel-.098*slump-.045*fear-.067*shock-.024*rest-.018*startle-.017*abs(driveOff)-.038*press-.034*bendTurn
    -.013*abs(balance)-.022*settle-.012*huddle;
  const hipZ=-.029*driveOff+(pace?.kind==='stop'?0:.043*press)-.018*follow-.057*kneel+.106*slump+.083*fear+.069*shock;
  const hipYaw=walk*(.132-.041*run)*cos(p+.24+.28*run)-.095*twist*(1-turning)+.76*lagYaw+.077*balance-.055*shoulderTurn;
  const hips=frame([side,hipY,hipZ],hipYaw,0,walk*(.046-.018*run)*sin(p-.54)+.055*shift+.082*balance+.058*loading);
  // Counter-rotation reaches the shoulder girdle after the hips. The
  // right arm has less freedom on the side of the satchel.
  const chest=walk*((.096+.079*run)*cos(p-.12+.27*run)+.013*sin(2*p-.3));
  const torsoYaw=(driver?.shoulders||0)-chest-.18*twist*(1-turning)-.19*lead+.16*lagYaw+.028*look-.16*grip*(1-listen)+.12*recoil
    +scan*.32+.121*fear-.172*shock-(reaction?.alarm?.105:.32)*wary*sideLook
    -.27*shoulderTurn-.053*balance+.112*wrapHand-.127*slingHand;
  const lean=driver?driver.lean+.009*breath:(reaction?.lean||0)-.038-.052*walk-.143*run-walk*(.014+.014*run)*sin(impact-.52)+.012*breath-.14*crouch-.117*grip*(1-listen)+.142*recoil
    -.311*kneel-.467*slump+.157*upward+.188*fear+.233*shock+.067*rest+.073*startle-.061*wary-.115*driveOff+.118*press-.065*follow
    -.069*huddle-.047*slingHand+.052*tug-stepping*(flight?.up?.125:.013);
  const tilt=(driver?.roll||0)+walk*(.024*sin(p-.87)-.011-.013*run*cos(p))-(.09+.085*run-.075*turning)*twist-.035*shift-.01*look+.043*grip-.127*recoil+.083*fear-.16*shock+.043*sideLook*wary;
  const body=frame([side,hipY+.004*breath,hipZ],torsoYaw,lean,tilt+.046*balance-.087*tug+.042*snug);

  // Leather upper, welt, stacked heel and a worn tread. The sections are
  // shared with the eyelets and the laces. Only build each boot once.
  function shoeShape(s){
    record=[];
    const curve=x=>Math.sign(x)*abs(x)**.79;
    const steps=far?12:24;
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
  const knees=[];
  for(const s of [-1,1]) {
    const planted=pivotPose?.feet[(s+1)/2];
    const {advance,sole,clearance,lift}=strideFoot(gait,s,run);
    const sink=lost?cue(2.27+s*.098,3.76):0;
    const stepBack=hell?cue(s>0?4.22:5.86,s>0?4.87:6.62):0;
    const foot=driver?.foot[(s+1)/2];
    const heelRaise=max(0,-s*balance)*(.096+.037*breath)*(1-walk);
    const contact=flight?.feet[(s+1)/2];
    const weightShift=pace&&pace.feet[(s+1)/2];
    const footPitch=weightShift?weightShift.pitch:foot?foot.pitch||0:mix(walk*sole,contact?.pitch||0,onSteps)-.17*crouch-1.024*sink+.12*rest+turning*(planted?.pitch||0)-heelRaise;
    const toe=contact?mix(-.188,contact.toe,onSteps):-.188;
    const heel=max(.084*sin(footPitch),toe*sin(footPitch))-.102*(1-cos(footPitch));
    const pivot=(footPitch<0?toe:.084)*(1-cos(footPitch))+.102*sin(footPitch);
    const ankle=[s*(.106-.035*walk-.016*run+.018*lift*walk+.052*stepBack+.048*rest)+side*.13*(1-walk),
      .104+heel+walk*clearance+.216*crouch
         +.079*sin(stepBack*PI)+.086*shock*(s>0?1:.21),
      mix(mix((advance+pivot)*walk+.044*s*(1-walk),-.58,crouch)
        +stepBack*(s>0 ? .179:.053),.139,sink)];
    if(planted){
      ankle[0]+=(planted.x-s*.106-side*.13)*turning;
      ankle[1]+=planted.lift*turning;
      ankle[2]+=(planted.z-s*.044)*turning;
    }
    if(quiet){
      // Roll the unloaded heel around the ball of the foot without
      // dragging the loaded boot along with the pelvis.
      const yaw=-s*.105+(planted?.yaw||0);
      const roll=-.188*(1-cos(heelRaise))-.102*sin(heelRaise);
      ankle[0]+=roll*sin(yaw)-side*.13*(1-turning)*(1-walk)*quiet*ease(idle.age/.72);
      ankle[2]+=roll*cos(yaw);
    }
    const pin=feet?.[(s+1)/2];
    if(pin){
      ankle[0]+=pin.dx*pin.release*walk;
      ankle[2]+=pin.dz*pin.release*walk;
    }
    if(weightShift){
      ankle[0]=weightShift.x+pivot*sin(weightShift.yaw);
      ankle[1]=.104+heel+weightShift.lift;
      ankle[2]=weightShift.z+pivot*cos(weightShift.yaw);
    }
    if(rest) ankle[2]=mix(ankle[2],.085,rest);
    if(foot) for(let j=0;j<3;j++)ankle[j]=mix(ankle[j],foot.p[j],driver.active);
    // Both shoes sample support independently before solving the knee.
    // The trailing foot rolls off the riser while the free foot clears it.
    let support=floorAt?floorAt(ankle[0],ankle[2]):0;
    ankle[1]+=support+.102*stairs*lift*walk;
    const yaw=weightShift?weightShift.yaw:foot?mix(-s*.105,foot.yaw,driver.active):-s*(.105-.041*walk)+turning*(planted?.yaw||0)-.454*s*rest;
    if(contact){
      const level=contact.y-flight.base;
      ankle[0]=mix(ankle[0],s*(.106-.021*flight.motion)+pivot*sin(yaw),onSteps);
      ankle[2]=mix(ankle[2],contact.z+pivot*cos(yaw),onSteps);
      ankle[1]=mix(ankle[1],.104+level+heel,onSteps);
      support=mix(support,level,onSteps);
    }
    const hip=hips(s*.093,0,0);
    const boot=frame(ankle,yaw,footPitch);
    // The pole follows each knee through the doorway. Keeping both hinge
    // axes in the same bend plane prevents the side seams twisting around.
    const along=axis(ankle,hip),ray=hip.map((x,i)=>x-ankle[i]);
    const pole=foot?(foot.pole||[.123*s-.38*sin(yaw),.88,-1]):[.143*s-.12*s*run-.65*turning*sin(yaw),.17,-1];
    const hinge=normal(...cross(pole,along)),forward=cross(along,hinge);
    // Round off the extension limit so the knee never snaps straight
    // as the pelvis rises past the planted foot.
    const flex=.422**2-.25*dot(ray,ray);
    const bend=sqrt(mix(max(.00059,flex),.00048+.5*(flex+sqrt(flex*flex+.000013)),walk));
    const knee=hip.map((x,i)=>(x+ankle[i])*.5+bend*forward[i]);
    if(contact)knees.push(ease((hip[1]-knee[1]-.175)/.245));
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
      const opacity=(1-ease((ankle[1]-.11)/.18))*(1-onSteps*ease(support/.12));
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
    [-.102,.218,.173,.006,0x252220],[-.098,.225,.179,.006,0x544d49],
    [-.087,.226,.179,.006,0x4a4340],[-.078,.223,.171,.006,0x2f2a28],
    [-.036,.217,.165,.006,0x4a4340],[.011,.209,.154,.005,0x443e3b],
    [.039,.201,.147,.001,0x35302d],[.054,.198,.142,.002,0x2f2b29],
    [.07,.203,.149,.004,0x58504c],[.094,.202,.152,.003,0x504945],
    [.114,.196,.145,.004,0x443e3b],[.132,.193,.14,.003,0x2f2b29],
    [.147,.192,.142,.002,0x403a37],[.166,.2,.151,.001,0x564e4a],
    [.191,.202,.153,.001,0x4b4441],[.208,.201,.15,.003,0x3c3634],
    [.228,.203,.151,.002,0x433d3a],[.257,.211,.157,.002,0x4f4744],
    [.301,.215,.158,.005,0x443e3b],[.347,.22,.163,.006,0x443e3b],
    [.383,.226,.161,.008,0x3a3532],[.41,.231,.164,.009,0x524a47],
    [.444,.234,.163,.011,0x4b4440],[.478,.232,.149,.007,0x4d4642],
    [.511,.223,.139,.005,0x574f4b],[.536,.208,.126,.003,0x4e4743],
    [.554,.176,.112,0,0x423c39],[.591,.092,.081,-.008,0x24211f]
  ];
  const breadth=far?20:36;
  // Cut the pattern once per detail level. Only the phase of the folds,
  // the pull at the hem and the pose change during a stride.
  const patterns=drawActor.patterns??=[];
  const pattern=patterns[breadth]??=coat.map(([y,,,,color],i)=>{
    const waist=1-ease(abs(y-.142)/.231),blade=ease((y-.211)/.161)*(1-ease((y-.41)/.138));
    const hem=1-ease((y+.108)/.27);
    return Array.from({length:breadth},(_,j)=>{
      const a=tau*j/breadth,u=sin(a),v=cos(a);
      const ripple=.0036*sin(a*8+y*11.3)+.0023*cos(a*13-y*6)+.0017*sin(a*4-.32);
      const pleat=.0031*cos(121*y+a*5.7)+.004*abs(u)*sin(2*a-y*39);
      const shoulder=.006*cos(7*a-y*9)+.0042*sin(12*a+y*32);
      const sides=abs(u)**3*(.16+.31*ease((y-.03)/.29));
      const wear=.055*sin(18.64*j+1.13*i)+.074*sin(2.94*j-i*.97);
      const buckle=max(0,1-abs(u*.211+y*.64-.182)*19)*max(0,v);
      const neck=.21*ease((y-.457)/.116)*(1-u*u);
      return {u,v,waist,hem,ridge:77*y-3.1*a+.34*sin(7*a),
        draw:waist*pleat*.76+blade*shoulder+ripple+.004*sin(a*9+y*10)*hem,
        tuck:.018*sin(2*a+1.38)+.0095*sin(5*a+11*y),height:y+.009*blade*cos(a*3+1.5),
        color:tint(color,.94+wear-sides-buckle*.31-neck)};
    });
  });
  const swing=walk*sin(p),flutter=.81+.19*sin(p*2);
  function crease(x,y,z,a,j,i){
    const piece=pattern[j][i],{u,v,waist,hem}=piece,rear=max(0,v),chest=max(0,-v);
    const follow=(hipYaw-torsoYaw)*hem;
    const draw=piece.draw+waist*.0058*.76*sin(piece.ridge+.48*walk*cycle);
    const tuck=piece.tuck+.018*cos(3*a-8*y+.5*walk*cycle);
    const lift=hem*(.008*sin(3*a+swing)+.021*walk*max(0,u*cycle)*chest);
    const b=piece.height+waist*tuck+lift;
    // Gather the leather over the lap without reversing any adjacent rows.
    const seated=crouch*chest*(1-sat((y+.102)/.537));
    const walkUp=chest*hem*walk*(.053+.066*run);
    const tail=hem*rear*walk*(.017+.034*run)*flutter;
    const lateral=x+u*draw+z*follow*.77;
    const depth=z+v*(.015*u*u+draw)-x*follow*.77+tail-.057*seated;
    // The longer skirt gathers at the hips when he sits or kneels.
    const skirt=(1-ease((y+.103)/.18))*(1-crouch)*(1-kneel);
    const split=rear*max(0,1-abs(u)*7);
    // Let the coat drape over the bent knee on the unloaded side.
    const raised=stepping?stepping*(1-mix(knees[0],knees[1],ease(.5+u))):0;
    const drape=skirt*(.035*max(0,-balance*u)+.014*settle+.012*huddle+(.061*stepping+.106*raised)*chest
      +chest*(.031*abs(balance)+.018*settle+.023*huddle));
    return body(lateral+(.016*skirt+drape)*u,b+.303*seated+walkUp-skirt*(.123-.049*walk-.036*run-.022*split-.079*raised*chest),
      depth+skirt*v*(.013+.022*walk+.037*run-.021*split)-drape*chest);
  }
  const leather=shell(breadth,body,coat,waxed,crease,(i,j)=>pattern[i][j].color);
  cap(leather[0],body(0,-.076,0),0x171514);
  cap(leather.at(-1),body(0,.595,0),0x191716);
  // Sew details against the deformed rows. Distances are measured along
  // the undeformed pattern so a running stitch follows the moving cloth.
  const origin=body(0,0,0),outward=body(0,0,1).map((a,i)=>a-origin[i]);
  // The seams sample the same four vertices every frame even when
  // the coat moves. Recompute the weights only for a sliding strap.
  const seams=pattern.seams??=[];
  let seamIndex=0;
  function onCoat(x,y,face=1,pad=.004){
    let sample=seams[seamIndex++];
    if(!sample||sample.x!==x||sample.y!==y||sample.face!==face){
      let j=0;
      while(j<coat.length-2&&coat[j+1][0]<y)j++;
      const column=i=>{
        const theta=Math.asin(max(-.995,min(.995,x/coat[i][1])));
        return ((face>0?theta:PI-theta)/tau+1)*breadth;
      };
      const u=column(j),v=column(j+1),a=Math.floor(u),b=Math.floor(v);
      sample=seams[seamIndex-1]={x,y,face,j,l:a%breadth,r:(a+1)%breadth,
        L:b%breadth,R:(b+1)%breadth,u:u-a,v:v-b,t:sat((y-coat[j][0])/(coat[j+1][0]-coat[j][0]))};
    }
    const {j,l,r,L,R,u,v,t}=sample,a=leather[j][l],b=leather[j][r],c=leather[j+1][L],d=leather[j+1][R];
    const p=[0,0,0];
    for(let i=0;i<3;i++)p[i]=mix(mix(a[i],b[i],u),mix(c[i],d[i],v),t)+outward[i]*pad*face;
    return p;
  }
  const front=(x,y,k)=>onCoat(x,y,-1,k);
  function binding(left,right,shade,edge,highlight=false){
    for(let i=1;i<left.length;i++){
      const a=left[i-1],b=right[i-1],c=left[i],d=right[i];
      line(a,b,c,d,shade,5);
      if(!far||highlight)line(a,lerp(a,b,.14),c,lerp(c,d,.14),edge);
      if(highlight&&!far)line(lerp(a,b,.91),b,lerp(c,d,.91),d,0x635a56);
    }
  }
  const row=Array.from({length:far?14:27},(_,j)=>(j*(far?2:1)-13)*.0137);
  const yoke=(x,h,pad)=>onCoat(x,.417-.025*(x/.205)**2+h,1,pad);
  const flapEdge=[[-.008,.004],[-.005,.009],[-.001,.009],[.003,.009],[.012,.006],[.035,.002]];
  const shoulder=flapEdge.map(([h,pad])=>row.map(x=>yoke(x,h,pad)));
  skinRows(shoulder,[0x1f1c1b,0x2c2826,0x5c5450,0x605752,0x4e4743,0x423c39],waxed,true);
  stitch(shoulder[3],shoulder[4],0x796e68,.17);
  for(const s of [-1,1]){
    const backSeam=(x,y)=>onCoat(x*s,y,1,.005);
    const seam=coat.slice(2,22).map(([y])=>[.141+.028*((y-.16)/.27)**2,y]);
    binding(seam.map(([x,y])=>backSeam(x,y)),seam.map(([x,y])=>backSeam(x+.008,y)),0x312c2a,0x736863);
    const frontPart=(x,y,k)=>front(x*s,y,k);
    // Pleated chest pockets and leather flaps rolled over the top edge.
    const px=far?[.041,.069,.093,.099,.144,.179]:[.041,.051,.069,.086,.093,.099,.111,.127,.144,.158,.171,.179];
    const pocket=(x,y,k)=>frontPart(x,y+.13*(x-.05),k);
    const pleats=far?[.001,.008,.004,.012,.008,.001]:[.001,.006,.008,.01,.004,.012,.014,.011,.008,.007,.005,.001];
    const clothPiece=(rows,tints,fold)=>skinRows(rows.map(([y,pad])=>px.map((x,j)=>
      pocket(x,y+(fold?.008:-.006)*(abs((x-.11)/.07))**3,pad+pleats[j]*(fold?.21:1)))),tints,waxed,true,s>0);
    clothPiece([[.269,.002],[.275,.012],[.306,.011],[.343,.009],[.363,.009]],
      [0x2a2624,0x544d49,0x47403d,0x35302d,0x24201f],false);
    clothPiece([[.345,.014],[.35,.025],[.355,.027],[.365,.023],[.39,.015],[.396,.006]],
      [0x1b1817,0x322d2b,0x685e5a,0x4b4441,0x4d4643,0x312d2b],true);
    const welt=coat.slice(5,16).map(([y])=>[.117+.24*y,y]);
    binding(welt.map(([x,y])=>frontPart(x,y,.012)),welt.map(([x,y])=>frontPart(x+.019,y,.009)),0x2a2624,0x766b65,true);
    for(const [x,y,h] of [[.113,.376,.029],[.152,.107,.015]]){
      const circle=Array.from({length:8},(_,j)=>frontPart(x+.007*sin(j*PI/4),y+.007*cos(j*PI/4),h));
      cap(circle,frontPart(x,y,h+.003),0x726863);
    }
    const lapel=[[.014,.429],[.043,.467],[.095,.507],[.12,.546]];
    binding(lapel.map(([x,y])=>frontPart(x,y,.016)),lapel.map(([x,y],j)=>frontPart(x+[.015,.057,.06,.021][j],y-.021,.019)),0x2e2927,0x564e4a);
    // Melted snow collects along the raised seams, with a few bright grains.
    for(let j=0;j<(far?10:48);j++){
      const x=.076+.108*(.5+.49*sin(j*77.1+s)),y=.466+.072*(.5+.49*cos(j*71.73));
      const d=.0012+.003*(.5+.5*cos(j*53.2));
      m.tri(backSeam(x,y),backSeam(x+d,y-.002),backSeam(x+d*.63,y+d*.6),j%4?0x969da4:0xd9d8d0);
    }
  }
  const vent=coat.slice(0,9).map(([y])=>y);
  binding(vent.map(y=>onCoat(-.012,y)),vent.map(y=>onCoat(.002,y)),0x221f21,0x554e49);
  const waist=Array.from({length:far?15:29},(_,i)=>(i*(far?2:1)-14)*.0133);
  binding(waist.map(x=>onCoat(x,.052)),waist.map(x=>onCoat(x,.064)),0x282426,0x6a6053);
  const placket=coat.slice(1,26).map(q=>q[0]);
  binding(placket.map(y=>front(-.022,y,.007)),placket.map(y=>front(.017,y,.007)),0x322d2b,0x59514d,true);
  for(let i=0;i<7;i++){
    const y=-.055+i*.084;
    cap(Array.from({length:8},(_,j)=>front(.002+.006*sin(j*PI/4),y+.006*cos(j*PI/4),.011)),front(.002,y,.014),0x7a6f69);
  }
  shell(18,body,[[.492,.117,.098,0,0x49302b],[.608,.07,.08,-.021,0x75463b],
    [.669,.065,.071,-.033,0x93604c],[.712,.061,.067,-.036,0x795041]],skin);
  // The storm collar hugs the neck at the back and breaks into two
  // open points over the lapels. The knit is tucked inside the leather.
  const collar=[
    [.503,.145,.116,0,0x272327],[.528,.147,.128,-.003,0x383432],
    [.551,.143,.135,-.007,0x4a4240],[.57,.14,.136,-.011,0x322d2c],
    [.598,.142,.144,-.016,0x423b39],[.618,.149,.149,-.017,0x4f4641],
    [.624,.151,.149,-.017,0x756558],[.628,.148,.148,-.016,0x51483e],
    [.629,.142,.14,-.016,0x282425],[.607,.13,.127,-.016,0x211c1c]];
  shell(far?22:32,body,collar,waxed,(x,y,z,a,i)=>{
    const h=ease(i/7),lapel=ease((-cos(a)-.34)/.63),notch=lapel**5,tip=Math.exp(-(((a-4.39)/.33)**2));
    return body(x*(1+tip*h*.26),y+.011*cos(a)+.008*sin(3*a)-.071*lapel*h-.042*tip*h-.058*notch,
      z+.004*sin(a*6+y*21)-lapel*h*.023+.038*notch);
  });
  const crimson=0xaf342b;
  const scarf=frame(body(0,.61,-.031),torsoYaw,lean+.013,tilt-.043);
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
  const ribs=far?16:34;
  shell(ribs,scarf,wrap,cloth,(x,y,z,a,i)=>{
    const rib=.0041*sin(6*a+y*26)+.0021*sin(11*a-y*14);
    const pull=snug*max(0,-cos(a-.19))**2;
    return scarf(.92*x+rib*sin(a)+.009*pull,y+.022*cos(a)+.015*sin(a*2+1.13+y*14)+.006*sin(a*3-.53)-.011*i*sin(a)/16+.039*pull,
      .93*z+rib*cos(a)+.017*max(0,-cos(a))*(1-ease((y+.03)/.035))-.016*pull);
  },(i,j)=>tint(dye(wrap[i][4],0x361c29,.32),.81+.11*cos(2.94*j+.38*i)+.074*sin(1.33*j)));
  // Face, ears and swept hair are rigid. Build their smooth local surface once,
  // then carry it with the head joint. Eyelids and gaze remain independent.
  const nod=driver?driver.nod+.025*breath:(reaction?.nod||0)-.069+.025*breath-.24*crouch+.039*driveOff-.067*press-.031*follow-walk*(.013+.011*run)*cos(impact-.75)+.176*recoil
    -(lost?.26+.451*kneel+.513*slump:0)+1.046*upward+.336*fear+.342*shock+.255*rest
    +.14*startle+(.083+(reaction?.focus||0))*wary-.141*huddle+.106*snug-.203*slingHand+.102*tug+.073*lookAside
    -stepping*(flight?.up?.066:.29);
  const headYaw=torsoYaw+.84*chest+.021*walk*sin(p-.54)-(.49-.14*turning)*twist-.113*look-.226*recoil+.68*scan+(driver?.glance||reaction?.glance||0)-glance
    -.81*lookAside+.155*slingHand+.105*huddle;
  const headRoll=tilt*.3+.012*look+.138*grip*listen+.476*rest-.048*sideLook*wary-.063*lookAside+.091*huddle;
  const head=frame(body(.009*walk*sin(p-.84),.693-.011*crouch+(.006+.006*run)*walk*bob,-.043-.011*walk),headYaw,nod,headRoll);
  function faceMesh(){
    record=[];
    const mm=(x,y,z)=>[x*.001,y*.001,z*.001];
    const sq=x=>x*x, bell=x=>Math.exp(-x*x);
    // Horizontal sections in mm from chin to crown. The nose, eye sockets,
    // cheek bones and temples share one surface with the jaw and forehead.
    // y, half width, profile, ear plane, back, bridge height & radius, skin.
    const facial=[
      [-55,14,-85,-76,-68,0,9,0x714e40],
      [-53,23,-95,-68,-46,0,9,0x946854],
      [-49,33,-99,-55,-28,0,9,0xb47c65],
      [-42,44,-103,-41,-13,0,9,0xc38970],
      [-32,55,-102,-24,2,0,9,0xc1866a],
      [-24,61,-98,-14,15,0,9,0xb47963],
      [-18,64,-98,-9,24,0,9,0xae735e],
      [-11,66,-101,-6,36,0,9,0xc3826c],
      [-3,67,-102,-4,48,0,9,0xcc9079],
      [5,68,-101,-2,61,0,9,0xc5836b],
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
      [104,77,-95,8,103,0,17,0xca9276],
      [119,70,-90,8,96,0,17,0xbd866a],
      [138,60,-76,9,82,0,17,0xad755c],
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
      z-=ridge*.84*bell(x/(r*1.11));
      // Keep the jaw angle just below the earlobe. Round the muzzle,
      // hollow the cheeks and carry the zygomatic arch to the temple.
      z+=3.1*bell((a-47)/17)*bell((y+6)/23);
      z+=4.6*bell((a-59)/14)*bell((y-72)/19);
      z+=3.8*bell((a-28)/14)*bell((y+35)/13);
      z-=9.6*bell((a-12)/5.7)*bell((y-21)/5.9); // alae
      z+=1.2*bell(x/3)*bell((y-8)/5.5);
      z-=4.6*bell((a-46)/20)*bell((y-37)/15);
      z+=6.2*bell((a-32)/18)*bell((y-58)/11);
      z-=5.1*bell((a-29)/21)*bell((y-72)/8.8);
      z+=2.9*bell((a-29)/13)*bell((y+21)/8.5);
      z+=1.6*bell((a-22+.58*(y-7))/3.2)*bell((y-3)/12);
      z-=2.4*bell((a-15)/12)*bell((y+7)/8);
      return z+9*ease((y-93)/40)+6*ease((a-53)/22)*ease((y-73)/23);
    }
    const rings=facial.map(l=>{
      const [y,w,,plane,back]=l;
      const row=arc.map(t=>mm(w*t,y,sculpt(w*t,y,l)));
      for(let i=1;i<12;i++){
        const a=i*PI/12;
        row.push(mm(w*cos(a),y,plane+(back-plane)*(1-.18*ease((y-14)/41))*sin(a)));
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
      const jaw=ease((x*.64-y+4+3*bell(x/12))/33);
      const moustache=ease((15-y)/11)*(1-ease((x-16)/13))*(1-.39*bell(x/5));
      const stubble=max(jaw,moustache*.8)*(.97+.03*sin(i*8+j*4.27));
      const beard=dye(dye(base,0xc67461,.48*flush),0x493a36,.58*stubble);
      const shade=.93-.19*socket-.12*age+.033*flush-.094*(x/w)**3
        -.31*ease((y-87+12*x/w)/37)-.078*bell((x-48)/19)*bell(y/21);
      return tint(beard,(j<arc.length?1:.75)*shade);
    },skin,false,true);
    for(const s of [-1,1]){
      const cheek=(x,y,h)=>front(x*s,y,h);
      const patch=(rows,tints,mat=skin)=>skinRows(rows.map(row=>row.map(p=>cheek(...p))),tints,mat,true,s>0);
      patch([[[4.5,18.1,.42],[8.6,17.1,.75],[12.6,18.1,.7],[15,20,.23]],
             [[5.3,18.7,.65],[9.6,20.1,1],[12.7,20.9,1.3],[15,20.3,.44]]],[0x82483d,0x47231f]);
      const brow=[[9,69,2],[13,69,5],[18,69.8,7.3],[27,71,7.7],[37,73.6,7],[44,74,5.6],[52,72,3.8],[60,68,.4]];
      patch([-.38,0,.42,.68].map((k,j)=>brow.map(([x,y,d],i)=>
         [x+k*(i<2?.51:2.55),y+d*k+s*(i<3?.86:-.39)+.51*sin(i*3.1*s),j===3?.67:1.55])),
         [0x674537,0x291f20,0x392826,0x915c47],hair);
      const lower=[[16,55],[20,52],[29,49],[37,49],[44,51],[51,55]];
      patch([-1.9,0,1.8].map((k,j)=>lower.map(([x,y],i)=>[x,y+k*(.02+sin(i*PI/5)),j===1?.59:.79])),
        [0x945844,0x815042,0xad715b]);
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
      return front(25.5*x,-10.6+1.05*b+.45*x+(y+8.6)*b+(i>4?.64*sin(abs(x)*8):.31*cos(x*8)),
        .57+[0,2.83,1.9,2,1.9,2.7,1.6,.01][i]*b);
    })),[0x81534a,0x956352,0x75463b,0x321f1d,0x472824,0x774038,0x8c5148,0x965e50],skin,true,true);
    // A cold shadow of beard on the chin and sideburns.
    if(!far)for(let i=0;i<720;i++){
      const s=i%2?1:-1,x=(.5+.5*sin(i*193.79))**.63*62,y=-45+(x/64)**2*26+(.5+.5*cos(i*97.35))*(55-x*.12);
      if(x<27&&y>-16&&y<-2||x>56&&y<-28||x>38&&y<-42||x>28&&y>x*.71-16)continue;
      const n=[s*.36,-.17,-.91];
      for(const d of [[0,0],[.52,.23],[.59,1.48]])smoothPoint(front((x+d[0])*s,y+d[1],1.3),n,i%3?0x805547:0x815b4b,skin);
    }
    // Irregular hairline and a part above the right temple. The crown
    // sweeps across the forehead, with a shorter cut behind the ears.
    function scalp(t,q,d=0){
      const c=cos(t),s=sin(t),fore=max(0,-c);
      const nape=5+76*(1-ease((c-.12)/.58));
      const temple=81-40*bell((c+.26)/.132);
      const bang=ease((-c-.27)/.51)*(36+9*sin(2*t+.45)+7*cos(5*t));
      const fall=(c>0?nape:temple+bang)+3*sin(13*t+.41)+2*sin(23*t)+4*sin(7*t-1);
      const theta=Math.acos((fall-56)/127)*(1-q);
      const wave=sin(PI*q);
      const a=t+(.14+.24*fore)*wave-.63*q+.072*sin(5*t+q*7)*wave;
      const C=cos(a),S=sin(a),radius=sin(theta);
      const strand=2.2*sin(13*t+q*4)+1.4*sin(21*t-q*3)+2.4*cos(7*t+q*2);
      const lift=(d+strand*(.43+.64*wave))*ease((1-q)/.19);
      const h=56+(125+lift)*cos(theta)+6*fore*wave;
      const width=90+lift+9*ease((h-71)/49)-6*bell((c+.26)/.15)*(1-ease(q/.23));
      const x=width*S*radius*(1-.19*(1-ease((h+11)/79)));
      const z=C>0?C*(113+lift)*(1-.32*(1-ease((h+8)/88))):-((-C)**.83)*(124+lift);
      return mm(x+7*q+4*fore*wave,h,8+z*radius-9*q);
    }
    const locks=far?30:68;
    const spread=far?[-.011,0,.071,.18,.33,.51,.69,.83,.94,1]:[-.011,0,.026,.067,.137,.22,.33,.449,.56,.67,.769,.861,.938,.981,1];
    const crown=spread.map((q,i)=>Array.from({length:locks},(_,k)=>scalp(k*tau/locks,q,i===0?-14:0)));
    skinRows(crown,(i,j)=>{
      const a=j*tau/locks,u=spread[i];
      const shade=.91+.094*sin(a*13+u*4)+.083*cos(a*21-3*u)+.1*sin(a*7+2*u);
      return tint(dye(0x171519,0x362e2c,ease((u+.15)/.94)),i?shade:.59);
    },hair);
    // Tapered ridges lift away from the head and break the outline.
    // Keep the main locks in exactly the same places at both distances.
    const steps=far?[0,.27,.54,.79,1]:[0,.13,.31,.52,.71,.88,1];
    for(let i=0;i<(far?30:72);i++){
      const high=i%2, t=(i+sin(i*51.7)*.29)*2.39996;
      const fore=max(0,-cos(t)),wave=sin(i*41.71),bend=cos(i*13.9);
      const start=high?.874+.059*bend:.58+.15*wave;
      const end=high?.33+.12*wave:-.012-.032*bend-fore*.071*(.5+.5*wave);
      const width=(high?.179:.105)+.028*bend;
      const height=(high?10:4)+3*wave+3*fore;
      const lock=(u,w,extra=0)=>{
        const arc=sin(PI*u);
        const q=mix(start,end,u);
        const curl=.157*bend*arc+.046*wave*sin(tau*u)+(.12*wave-.22*fore)*u;
        const a=t+curl+w*width*(.63+.46*arc-.629*u*u);
        const lift=height*(arc+u*u*(high?.77:.43))-9*(1-u)**5+extra;
        const point=scalp(a,q,lift-abs(w)*arc*3.1);
        point[0]+=(high?.009:.004)*u*u+.005*wave*arc;
        point[1]+=(high?.009:.002)*u**4*(1+wave);
        return point;
      };
      const cols=far?[-1,0,1]:[-1,-.28,.19,1];
      skinRows(steps.map(u=>cols.map(w=>lock(u,w))), (j,k)=>
        tint(high?0x39312f:0x30292a,(.99+.19*bend+.14*wave-.28*abs(cols[k]))*(1-.36*steps[j]**3)),hair,true,true);
      if(high&&(!far||i%4===1)){
        // A few wavy ends clear the silhouette over the crown.
        const wisps=steps.map(u=>{
          const w=.43*bend*(1-u)+.115*sin(i+5*u),r=.053*(1-u*u);
          const tip=k=>{
            const point=lock(u,w+k,1+5*u);
            point[0]+=.011*u*u+.003*wave*u;
            point[1]+=.011*u**3+.004*bend*u;
            return point;
          };
          return [tip(-r),tip(r)];
        });
        skinRows(wisps,0x322d2c,hair,true,true);
      }
      if(!far||high){
        const strand=steps.map(u=>{
          const w=.41*wave+.15*cos(i+u*5),d=.072*(1-u*u);
          return [lock(u,w-d,1.3),lock(u,w+d,1.4)];
        });
        skinRows(strand,tint(0x514840,.82+.16*wave),hair,true,true);
      }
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
    const gaze=.225*sideLook*startle+.079*look+(driver?.eyes||0)+.29*eyeLead-.106*lookAside;
    // The upper lid sweeps over a fixed iris. Sample its circular outline
    // inside the visible opening so the pupil also disappears on a blink.
    const eye=(u,h,depth=0)=>{
      const x=32*s+u*14.4,y=58.6+.94*s*u+h+.37*s;
      return head(...face.front(x,y,1.29+5.36*(1-u*u)-.062*h*h+depth));
    };
    const lidU=far?[-1,-.5,0,.5,1]:
      [-1,-.91,-.76,-.55,-.41,-.35,-.24,-.14,0,.14,.24,.35,.41,.55,.76,.91,1];
    const rim=(u,f)=>((f*(1-blink))-.85)*(1-u*u)**.76;
    const eyes=[[-3.4,0],[-2.2,.06],[0,.18],[2.5,.19],[4.4,.15],[4.4,.51],[4.4,.36],[4.4,.05],[4.4,-.78]];
    skinRows(eyes.map(([f,d],i)=>lidU.map(u=>eye(u,rim(u,f)+max(0,i-4)*(1.23+1.5*blink)*(1-u*u),d))), (i,j)=>{
      if(i>=4)return [0x35201f,0x624036,0x92614f,0x6f4939,0xa36a52][i-4];
      const u=lidU[j],dx=u-gaze,dy=rim(u,eyes[i][0])-.75;
      const r=dx*dx*207+dy*dy;
      return tint(r<7?0x171519:r<24?0x485152:r<34?0x292527:0xb6a198,1-.34*abs(u)-.18*(i===3));
    },skin,true,true);
    if(blink<.53)m.tri(eye(gaze-.111,1.29,1),eye(gaze+.009,1.18,1),eye(gaze-.048,2.61,1),0xffead1);
  }

  // Rounded gussets and a turned top flap on the old leather field bag.
  const swingBag=-.6*driveOff+.78*press-.49*follow+walk*(.66+.6*run)*sin(impact-.84)+.52*lead-.27*shift;
  const bag=frame(body(.132+.033*stand+.019*walk*sin(p-.96)-.022*bagLift,-.028+.046*crouch+.016*swingBag+.065*bagLift,.162+.015*walk*sin(impact-.54)+.012*run-.072*crouch+.029*bagLift),
    torsoYaw+.67-.16*crouch+.089*walk*cos(p-.63)+.079*bagLift,lean-.119-.117*swingBag-.123*bagLift,tilt-.086-.106*walk*sin(p-.27));
  const gusset=[[0,.05],[.068,.049],[.104,.044],[.115,.035],[.118,.019],[.119,-.018],
    [.114,-.037],[.102,-.043],[0,-.045],[-.102,-.043],[-.114,-.037],[-.119,-.018],
    [-.118,.019],[-.115,.035],[-.104,.044],[-.068,.049]];
  const pouch=(y,w,d)=>gusset.map(([x,z])=>bag(x*w,y,z*d));
  const rows=[pouch(-.108,.88,.68),pouch(-.106,.957,.92),pouch(-.094,1,.983),
    pouch(-.085,1.005,1.021),pouch(-.081,1,.996),pouch(.037,.998,1),pouch(.078,.972,.96),
    pouch(.092,.935,.866),pouch(.097,.902,.67),pouch(.099,.84,.3)];
  cap(rows[0],bag(0,-.109,0),0x1e1712);
  skinRows(rows,[0x2c221b,0x372b22,0x574335,0x6d5442,0x3c2e24,0x4a392d,0x554234,0x624c3c,0x594536,0x372b22],trim);
  cap(rows.at(-1),bag(0,.102,0),0x4f3d30);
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
  skinRows(flap,[0x2d231c,0x513e31,0x81634e,0x513f31,0x5c4838,0x644d3d,0x624c3c,0x524032,0x3d2f25],trim,true);
  stitch(flap[2],flap[3],0x9c795f,.03);
  for(const s of [-1,1]){
    const x=.072*s;
    const strap=[[-.079,.054],[-.068,.058],[-.024,.061],[-.012,.063],[.032,.061],[.079,.058],[.094,.045]];
    skinRows(strap.map(([y,z])=>[-.013,-.009,.009,.013].map(u=>bag(x+u,y,z+.003*(1-abs(u)/.013)))),
      (i,j)=>j===0||j===3?0x624c3c:0x2f241d,trim,true);
    panel(bag,x-.016,-.05,.062,.032,.029,0x99765d);
    panel(bag,x-.012,-.046,.063,.024,.021,0x2c221b);
    panel(bag,x-.002,-.04,.064,.004,.018,0x9e7a60);
    for(let i=0;i<5;i++)panel(bag,x-.0017,-.015+i*.016,.066,.0034,.004,0x1e1712);
    panel(bag,x-.003,.069,.061,.006,.007,0xb0886b);
  }
  // Leather sling. It bridges the coat folds and rises over the pockets
  // and rear yoke. The free ends follow the moving satchel.
  const belts=[];
  const span=far?[-1,-.74,.74,1]:[-1,-.82,-.63,.63,.82,1];
  function band(put){
    belts.push(span.map(k=>put(k,.003*(1-k*k))));
  }
  band((k,d)=>bag(-.082+.019*k,.068+.007*k,.017+d));
  for(const [x,y,h] of [[.096,.088,.031],[.073,.148,.026],[.049,.199,.021],[.033,.227,.018],
    [.01,.266,.018],[-.021,.312,.019],[-.046,.352,.022],[-.06,.377,.019],[-.075,.4,.021],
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
    const lift=tug*max(0,1-abs(y-.394)/.163);
    band((k,d)=>front(x+.017*k-.015*lift,y+.012*k+.042*lift,h+d+.029*lift));
  }
  for(const [x,y,z] of [[.205,.078,-.084],[.211,.064,-.037],[.213,.058,.021]]){
    band((k,d)=>body(x+d,y+.021*k,z-.006*k));
  }
  band((k,d)=>bag(.102,.068+.019*k,.013+d));
  skinRows(belts,(i,j)=>tint((far?[0x3e352d,0x6a594c,0x332b25,0x4b4036]:[0x26201c,0x6a594c,0x3a312a,0x2f2822,0x594b40,0x221d18])[j],
    .97+.044*sin(i*3.1)),trim,true);
  if(!far)stitch(belts.map(t=>t[1]),belts.map(t=>t[2]),0x947d6b,.34);
  if(!far)stitch(belts.map(t=>t[4]),belts.map(t=>t[3]),0x756354,.34);
  const buckle=(u,v)=>{
    const a=belts[6],b=belts[7];
    const p=lerp(lerp(a[0],a.at(-1),u),lerp(b[0],b.at(-1),u),v);
    return p.map((a,i)=>a+.006*outward[i]);
  };
  for(const v of [.09,.79]){
    line(buckle(-.107,v),buckle(1.107,v),buckle(-.107,v+.115),buckle(1.107,v+.115),0x816d5d);
  }
  for(const u of [-.107,1]){
    line(buckle(u,.09),buckle(u+.107,.09),buckle(u,.905),buckle(u+.107,.905),0x836f5e);
  }
  line(buckle(.44,.16),buckle(.56,.16),buckle(.44,.59),buckle(.56,.59),0x8e7866);

  // In first-person inserts the camera is inside the scarf. Keep the
  // same shoulder frames and IK, emitting only the arms into the frame.
  if(armsOnly)m.used=bodyStart;
  for(const s of [-1,1]){
    if(armsOnly&&!(s<0?reaction.left:reaction.contact)?.weight)continue;
    // Drive the upper arm from the opposite leg. The forearm trails
    // through the reversal, folds towards the ribs and crosses inward.
    const beat=p+(s>0?0:PI)+.37*run;
    const wave=cos(beat-.11),lag=sin(beat-.19);
    const swingArm=(.246+.34*run)*(s>0?.94:1.04);
    const drive=walk*(-swingArm*wave+.046*sin(2*beat-.24)-.041*s+.034*twist*s)+s*(.108*lead-.066*shift);
    let upper=mix(-.158-.108*run+drive,driver ? .24 : .55,crouch)+.3*recoil
      +fear*(.64+.16*s)-.635*shock+.051*rest+.029*look+.046*startle+.037*wary
      +s*(.047*balance+.067*shoulderTurn)-.071*settle-.105*driveOff+.136*press-.091*follow;
    if(driver && s===1)upper-=.094*driver.balance;
    const fold=walk*(.023+1.178*run-(.113+.036*run)*wave-(.129+.044*run)*lag+.037*s)+.105*bendTurn+.19*press+.075*follow;
    let fore=mix(upper+.416+fold,driver?1.27:1.99,crouch)+.71*recoil
      +fear*(1.691+.312*s)-.774*shock-.323*rest;
    const shoulder=body(.204*s,.456+.006*breath+.012*startle+walk*(.009*wave-.006*lag),-.005+.012*walk*wave);
    const flail=.142*shock+.122*rest, drop=.113*rest+.11*shock;
    const yaw=torsoYaw;
    const link=(a,x,y,z)=>[a[0]+x*cos(yaw)+z*sin(yaw),a[1]+y,a[2]+z*cos(yaw)-x*sin(yaw)];
    let elbow=link(shoulder,s*(.079-.018*stand*(1-run)*(1-grip)+.017*(driver?.balance||0)-.014*run+walk*(.013*wave+.013*lag+.012*run)+.026*startle+.029*crouch+.1*recoil+flail),
      -(.297-.074*rest)*cos(upper),-(.297-.074*rest)*sin(upper));
    // Clear the satchel on the backswing, tuck the hand towards the
    // sternum as the elbow comes forward.
    const aroundBag=s>0?walk*ease((wave+.18)/1.07)*(.026+.038*run):0;
    let wrist=link(elbow,aroundBag+s*(-.018+.016*stand*(1-run)*(1-grip)+.016*(driver?.balance||0)-.071*run+walk*(.033*wave-.012*lag-.009+.018*run*wave)+drop+.008*look+.013*wary),
      -(.257-.031*rest)*cos(fore),-(.257-.031*rest)*sin(fore));
    const adjust=s>0?wrapHand:slingHand;
    const catchStrap=adjust+(1-adjust)*(s===sideLook?clutch:0);
    const grab=lost?cue(2.56+s*.119,4.104+s*.142):catchStrap||(s>0?shield:0);
    const restFore=fore,contact=driver?.hand[(s+1)/2]||(s===1?reaction?.contact:reaction?.left);
    if(contact && contact.weight>0) {
      const a=contact.weight;
      wrist=lerp(wrist,contact.wrist,a);
      const axis=wrist.map((v,i)=>v-shoulder[i]), len=Math.hypot(...axis);
      const n=axis.map(v=>v/len);
      // Keep the hinge behind the line of reach, in the rotating
      // shoulder frame. The former car-space pole could flip as the
      // shoulder turned past the door post.
      const f=n[0]*sin(yaw)+n[2]*cos(yaw)
      const pole=lerp(contact.pole,[s*.47*cos(yaw)-n[1]*sin(yaw),f,-s*.47*sin(yaw)-n[1]*cos(yaw)],driver?.transfer||0)
      const dot=n.reduce((v,k,i)=>v+k*pole[i],0);
      const plane=pole.map((v,i)=>v-dot*n[i]);
      const x=(len*len+.302**2-.257**2)/(2*len);
      const h=sqrt(max(0,.302**2-x*x))/Math.hypot(...plane);
      elbow=lerp(elbow,contact.elbow||shoulder.map((v,i)=>v+x*n[i]+h*plane[i]),ease(a*4));
      upper=Math.atan2(shoulder[2]-elbow[2],shoulder[1]-elbow[1]);
      fore=Math.atan2(elbow[2]-wrist[2],elbow[1]-wrist[1]);
    }
    if(grab>0) {
      // Bend at the elbow as the wrists approach the temples or the brow.
      let target=catchStrap?body(.107*s,.353+.018*startle,-.196):
        lost?head(s*.117,.019,-.046):head(.105,.129,-.177);
      if(adjust){
        const hold=s>0?body(.128+.009*snug,.506+.039*snug,-.195-.016*snug):
          body(-.142-.015*tug,.332+.042*tug,-.224-.029*tug);
        target=lerp(target,hold,adjust/catchStrap);
      }
      wrist=lerp(wrist,target,grab);
      wrist[2]-=(catchStrap?.173:.319)*sin(grab*PI);
      const ray=wrist.map((v,i)=>v-shoulder[i]);
      const len=Math.hypot(...ray), n=ray.map(v=>v/len);
      const pole=catchStrap?[s*(.61+.28*adjust),-1,-.38]:[s*(lost ? .796:.466),-.94,mix(.337,-.872,ease((grab-.28)/.59))];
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
    const around=far?8:16;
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
    const up=(v,w,d,q)=>armRing(lerp(elbow,shoulder,v),upperArm,w,d,q);
    const low=(v,w,d,q=0)=>armRing(lerp(wrist,elbow,v),lower,w,d,q);
    // Cut the sleeve on a diagonal from the armpit to the yoke. Rotate
    // the lower rows with the humerus, keeping the armhole on the coat.
    const setIn=(x,y,w,h,d,motion)=>{
      const row=[];
      const rest=body(.263*s,.162,.024);
      for(let j=0;j<around;j++){
        const a=tau*j/around,u=s*sin(a),v=cos(a);
        const fold=.004*sin(3*a+1.2*s)+.002*sin(5*a);
        const at=body(s*(x+w*u),y+h*u+.004*v,-.004+(d+fold)*v);
        const follow=motion*(1-.39*u);
        row.push(at.map((k,i)=>k+follow*(elbow[i]-rest[i])));
      }
      return row;
    };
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
      setIn(.222,.374,.081,.036,.106,.236),
      setIn(.214,.412,.081,.066,.113,.154),
      setIn(.208,.427,.07,.092,.116,.085),
      setIn(.197,.432,.055,.103,.119,.039),
      setIn(.186,.43,.037,.113,.118,.016),
      setIn(.177,.429,.027,.118,.119,0),
      setIn(.17,.43,.025,.115,.118,0),
      setIn(.165,.43,.024,.121,.121,0),
      setIn(.156,.43,.021,.124,.123,0),
      setIn(.131,.432,.014,.118,.116,0)
    ];
    const shades=[0x1f1c1b,0x443d3a,0x383330,0x605752,0x49433f,0x24211f,
      0x49433f,0x534c48,0x36312e,0x5e5651,0x453f3b,0x3d3735,0x4d4642,0x35302d,0x554d49,
      0x4e4743,0x302c29,0x433d3a,0x534c48,0x49423f,0x534c48,0x35302e,0x615853,
      0x49423f,0x3d3735,0x49433f,0x4d4642,0x423c39,0x4f4744,0x534c48,0x59514d,
      0x514945,0x211f20,0x605854,0x4e4541,0x393330];
    // Continue the sleeve beyond the first-person view on tall screens.
    // The usual shoulder seam terminates inside the camera in this shot.
    if(armsOnly){
      const anchor=contact.sleeve||[.429*s,.89,.07];
      const axis=normal(...anchor.map((k,i)=>k-elbow[i]));
      for(let j=19;j<=26;j++){
        const f=(j-18)/8;
        sleeves[j]=armRing(lerp(elbow,anchor,f),lerp(lower,axis,min(1,f*3)),.076+.008*f,.081,.009);
      }
    }
    skinRows(armsOnly?sleeves.slice(0,27):sleeves,(i,j)=>{
      const u=s*sin(j*tau/around);
      return tint(shades[i],.92+.094*cos(2.4*j+i*.45)+.072*u-.17*max(0,-u)*ease((i-12)/12));
    },waxed);
    cap(sleeves[0],wrist,0x151312);
    if(!armsOnly)stitch(sleeves[33],sleeves[34],0x928576,.13);
    const seam=s>0?around/4-1:around*3/4;
    function sleeveLine(row,f){
      const p=lerp(row[seam],row[seam+1],f);
      p[0]+=.0017*s*cos(torsoYaw);p[2]-=.0017*s*sin(torsoYaw);
      return p;
    }
    const panels=sleeves.slice(6,armsOnly?27:31);
    binding(panels.map(a=>sleeveLine(a,.03)),panels.map(a=>sleeveLine(a,.241)),0x312c2a,0x6e645f);
    if(!armsOnly)for(let j=0;j<(far?9:35);j++){
      const i=28+j%6,k=(around+(s>0?around/4:3*around/4)+Math.round(around*.18*sin(j*71+s)))%around;
      const flake=(u,v)=>lerp(lerp(sleeves[i][k],sleeves[i][(k+1)%around],u),lerp(sleeves[i+1][k],sleeves[i+1][(k+1)%around],u),v);
      const u=.47+.39*sin(13.71*j),v=.41+.29*cos(j*7.71);
      m.tri(flake(u,v),flake(u+.063,v+.02),flake(u+.03,v+.2),j%3?0xb7bdbe:0x848887);
    }
    const wristA=sleeves[1],wristB=sleeves[2];
    stitch(wristA,wristB,0x746a64,.088);
    const stud=(u,v)=>{
      const k=s===1?around/4:around*3/4;
      const point=row=>lerp(row[k],row[k+Math.sign(u)],abs(u)*.0043*around);
      const p=lerp(point(wristA),point(wristB),.51+.27*v);
      return p.map((a,i)=>a+.002*s*cuffX[i]);
    };
    cap(Array.from({length:8},(_,j)=>stud(sin(PI*j/4),cos(PI*j/4))),stud(0,0),0x796e68);
    const grasp=s<0?grip:0;
    let hand=frame(wrist,mix(torsoYaw+s*(.2+walk*(.079*lag+.16*run)),lost ? .307*s:PI/2,catchStrap?0:grab),
      mix(mix(fore-.07-.105*walk*lag,1.87+1.53*listen,grasp),lost?PI+nod:PI/2,grab),
      mix(-s*.02-.39*grasp*listen+s*.426*rest,lost ? .37*s:1.04,grab));
    if(grasp>0){
      const free=hand,{X,Y,Z}=receiverGrip(min(2.55,phoneTime),held);
      hand=(x,y,z)=>lerp(free(x,y,z),wrist.map((v,i)=>v+x*X[i]+y*Y[i]+z*Z[i]),grasp);
    }
    if(contact && contact.weight>0){
      const a=contact.weight;
      const palmAxis=axis(contact.target,contact.wrist),armAxis=axis(wrist,elbow)
      const angle=Math.acos(sat((dot(palmAxis,armAxis)+1)*.5)*2-1)
      const limit=mix(PI,.59,driver?.straighten||0)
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
    const curl=sat(.265+walk*(.059-.037*lag)+.329*run+.69*grasp-.233*grab-.24*rest
      +adjust*(s>0?.24+.114*snug:.34+.174*tug));
    const close=mix(curl,contact?.curl??.88,contact?.weight||0);
    const palm=shell(far?8:12,hand,[
      [-.095,.014,.036,.001,0x29211f],[-.086,.021,.044,.001,0x422f28],
      [-.078,.024,.047,.001,0x655040],[-.068,.022,.047,.001,0x4f3d32],
      [-.055,.024,.046,0,0x5b4638],[-.032,.023,.039,.001,0x42362f],
      [-.023,.024,.037,0,0x2d2322],[-.021,.028,.04,0,0x856347],
      [-.009,.029,.041,0,0x473225],[.016,.031,.042,0,0x352925]
    ],cloth,(x,y,z,a,i)=>hand(x+.0028*s*cos(a*4)*(i<5),y+.009*max(0,cos(a))*(i<4),z));
    cap(palm[0],hand(0,-.09,0),0x2d2828);
    cap(palm.at(-1),hand(0,.026,0),0x2b2223);
    const fingerCount=far?4:8;
    for(let i=0;i<4;i++){
      const z=-.032+.0215*i,l=[.073,.081,.076,.062][i];
      const flex=sat(close*(.884+i*.079)+.032*sin(i*3.1));
      const splay=(i-1.6)*.0032*(1-.83*flex);
      const girth=[.0108,.0114,.0106,.00945][i];
      let u=.004*s,v=[-.081,-.085,-.081,-.073][i],last=0,prev=.016+.73*flex;
      const rows=[];
      const sections=far?[[0,1.08],[.25,1.07],[.48,.93],[.74,.81],[1,.58]]:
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
    if(armsOnly&&!far){
      const nail=(j,f)=>{
        const k=s>0?6:2;
        const p=lerp(thumb[j][k],thumb[j][k+Math.sign(f)],abs(f)*.72);
        return lerp(thumb[j][(k+4)%8],p,1.037);
      };
      skinRows([2,1,0].map((j,i)=>[-1,0,1].map(f=>nail(j,f*(i===0?.73:1)))),
        [0xac6f5c,0xcf9980,0xe4b89d],skin,true,true);
    }
  }
  return head;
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
