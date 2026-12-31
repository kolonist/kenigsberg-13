'use strict';
// The last twenty seconds of the broadcast. All motion is a function of scene time,
// so skipping frames during a camera cut does not desynchronise the traffic.
function drawSkyFinal(m,t){
  const {sin,cos,PI:pi,sqrt,max,min}=Math,tau=2*pi;
  const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
  m.at();
  if(t<8){
    const approach=1-smooth(t*.5),launch=max(0,(t-6)*.5),rise=launch**4;
    const cx=-39+approach*9+1.2*sin(t*1.12)+7*rise;
    const cy=12+approach*10+.35*sin(t*2.35)+144*rise;
    const cz=-92-approach*48+1.8*cos(t*1.23)-110*rise;
    const roll=.075*sin(1.71*t)+.18*approach-.26*rise,pitch=-.058+.049*cos(1.39*t)+.5*launch*launch;
    const rc=cos(roll),rs=sin(roll),pc=cos(pitch),ps=sin(pitch);
    function rim(r,y,a){
      const u=r*sin(a),v=r*cos(a),h=y*pc-v*ps;
      return [cx+u*rc-h*rs,cy+u*rs+h*rc,cz+v*pc+y*ps];
    }
    const spin=.32*t+2.6*rise;
    const n=48,sector=tau/n;
    const hull=[
      [0,4.42],[2.09,4.07,0xa9bbc0],[3.58,3.35,0x758e99],[4.63,2.1,0x45535e],
      [4.76,1.88,0x1b2b36],[5.01,1.86,0xadc2c8],[8.95,1.11,0x647684],
      [11.36,.41,0x424e5b],[11.68,.22,0x9ca9b0],[11.68,-.18,0x131a25],
      [11.56,-.27,0x83a6b0],[11.14,-.38,0x53616e],[10.78,-.56,0x182028],
      [9.44,-.91,0x55606c],[9.36,-1.03,0x222730],[7.38,-1.51,0x65727a],
      [6.79,-1.53,0x323d47],[6.55,-1.76,0x929ca6],[5.87,-1.72,0x1c2531],
      [3.73,-2.36,0x526372],[3.58,-2.52,0xa3b7c0],[3.09,-2.51,0x263344],
      [2.78,-2.71,0x527282],[2.45,-2.74,0x182432],[2.31,-2.87,0xadeeff],[0,-3.11,0xdafbff]
    ];
    for(let i=0;i<n;i++){
      const a=i*sector+spin,b=a+sector;
      let p,q;
      for(let j=0;j<hull.length;j++){
        const [r,y,c]=hull[j],P=rim(r,y,a),Q=rim(r,y,b);
        const sheen=.79+.17*cos(a+1.38)+.079*sin(i*3.77);
        if(j>0){
          if(j===1)m.tri(p,P,Q,tint(c,sheen),10);
          else if(j===hull.length-1)m.tri(p,q,P,c,-1);
          else m.quad(p,q,Q,P,tint(c,sheen),j===24?-1:10);
        }
        p=P;q=Q;
      }
      const col=i%6===0?0xff7357:i%3===0?0xfef1c7:0x9bdffc;
      // The rotating running lights follow the flange, independently of the search beam.
      m.quad(rim(11.71,-.11,a+.024),rim(11.71,-.11,b-.024),rim(11.71,.15,b-.024),rim(11.71,.15,a+.024),col,-1);
      if(i%3===0){
        m.glow(...rim(11.73,0,a+.064),.83,col);
        m.quad(rim(7.21,-1.55,a),rim(7.21,-1.55,b),rim(6.91,-1.58,b),rim(6.91,-1.58,a),col,-1);
        m.glow(...rim(7.03,-1.59,a+.064),.69,col);
        const u=rim(3.82,-2.38,a),v=rim(6.33,-1.79,a);
        m.beam(u,v,.115,0x26323b,10);
      }
      if(i%2===0)m.quad(rim(3.77,3.17,a),rim(3.77,3.17,b),rim(4.44,2.37,b),rim(4.44,2.37,a),0x6bb2c2,-1);
      const alpha=i*sector-spin*.69;
      m.quad(rim(3.45,-2.56,alpha),rim(3.45,-2.56,alpha+.105),rim(3.18,-2.56,alpha+.105),rim(3.18,-2.56,alpha),i%4?0x9deaff:0xfe6242,-1);
    }
    const beam=smooth((t-1.38)/.89)*(1-smooth((t-5.87)/.54));
    if(beam>.005){
      const x=-39+sin(1.18*t)*2.1,z=-74.3+cos(1.4*t)*.96;
      const r=beam*(4.4+.22*cos(t*3));
      const edge=(a,f=1)=>[x+r*sin(a)*f,.085,z+.84*r*cos(a)*f];
      const emit=(p,c)=>m.point(p,c,-2,0,0);
      // Zero billboard offsets let additive vertices describe a tapered shaft,
      // with no opaque cone to hide the wires and road markings behind it.
      for(let i=0;i<36;i++){
        const a=tau*i/36,b=tau*(i+1)/36;
        const u=rim(1.91*beam,-3.03,a),v=rim(1.91*beam,-3.03,b),U=edge(a),V=edge(b);
        const high=tint(0x244557,beam*(1+.18*sin(i*13+t)));
        const low=tint(0x0d293e,beam);
        emit(u,high);emit(v,high);emit(V,low);
        emit(V,low);emit(U,low);emit(u,high);
        emit(edge(a,0),tint(0x78cdff,beam));emit(edge(a,1.3),0);emit(edge(b,1.3),0);
        const h=(i*.618+t*.29)%1;
        const mote=u.map((d,j)=>d+(U[j]-d)*h);
        m.glow(...mote,.23,tint(0x72bdcf,beam));
      }
    }
    return;
  }
  const time=t-8;
  // All positions in the street sequence are relative to the old origin.
  // Keep the new actors and the wheels on the sloping far carriageway.
  const floor=(x,z)=>relief.grade(x-92,z-73)+.028;
  // Follow the bend of the two one-way carriageways on Moskovsky Prospekt.
  for(const [x0,speed,paint,plate] of [
    [-61,6.6,0xc85839,'А 403 ММ  39'],[-97,6.6,0xe9b52d,'Т 103 АК  39'],
    [-24,-6,0x44728d,'В 805 ЕТ  39'],[10,-6,0xced1ce,'К 250 ТА  39']
  ]){
    const x=x0+time*speed;
    const east=speed>0,dx=x+(east?48.22:46.06),grade=east?(dx>0?.1781:.1948):(dx>0?.1982:.1743)
    const lane=(east?-83.6:-94.65)+dx*grade
    m.at(x,lane,(east?-pi/2:pi/2)-Math.atan(grade),floor(x,lane));
    winterCar(m,x0===-61?3:x0===-97?2:x0===-24?1:4,paint,plate);
    for(const s of [-1,1]){
      m.glow(s*.591,.699,-2.301,.49,0xffe6bb);
      m.glow(s*.66,.709,2.314,.31,0xc92313);
      for(const wheel of [-1.4,1.4]){
        const hub=(a,r)=>[s*.947,.333+r*cos(a),wheel+r*sin(a)];
        for(let i=0;i<3;i++){
          const a=time*Math.abs(speed)/.333+i*tau/3;
          m.quad(hub(a,.05),hub(a+.26,.05),hub(a+.24,.181),hub(a-.02,.181),0x8e969c,10);
        }
      }
    }
    if(x0===-97){
      m.box(0,1.501,.143,.54,.162,.29,0xffb52b,-1);
      for(let s of [-1,1])for(let i=0;i<6;i++)m.box(.276*s,1.49+(i%2)*.049,.021+i*.047,.02,.048,.045,0x151515);
    }
  }

  // Distinct silhouettes on the two sidewalks. Stride and contact phase are in metres.
  const walkers=[
    // x, z, speed, height scale, overcoat, scarf, hat/hair, trousers, hem, style
    [-44.4,-63.28,1.26,.925,0xb74035,0xe2c495,0xd8c8a9,0x343f50,.55,0],
    [-28.2,-64.62,-1.41,1.02,0xc9983f,0x412d22,0x372b25,0x404a5c,.79,1],
    [-30.3,-60.65,-1.6,.982,0x33578c,0x9a3924,0x263445,0x394252,.83,2],
    [-50.6,-63.47,1.1,.963,0x497657,0x8d3c36,0x4a3733,0x373439,.56,3],
    [-60,-82.63,1.45,1.04,0x455574,0xafa997,0x57534c,0x4b4846,.69,2],
    [-42.82,-84.09,-1.28,.92,0xb66551,0x493436,0x433431,0x433f42,.48,3],
    [-38.43,-82.38,1.39,.964,0xe1b789,0x983229,0x9d302e,0x4f5656,.6,0],
    [-24.36,-84.36,-1.21,.999,0x5c655c,0x24365d,0x432624,0x344961,.8,1],
    [-46.676,-102.81,1.23,.99,0x263344,0xb18458,0x392c22,0x383c43,.55,2],
    [-47.31,-102.13,1.214,.951,0x646e60,0xe5cc92,0xb28c69,0x403f35,.49,0],
    [-32.2,-103.43,-1.47,1.02,0x67788b,0x524038,0x36322e,0x363739,.71,1]
  ];
  for(const [j,[x0,z,speed,h,coat,scarf,hat,pants,hem,style]] of walkers.entries()){
    const x=x0+speed*time,phase=j*1.53+tau*time*Math.abs(speed)/(1.39*h);
    const verge=j>=4?3.98+.185*(x+48):0
    m.at(x,z+verge,(speed>0?-pi/2:pi/2)-(j>=4?.18:0),floor(x,z+verge));
    winterWalker(m,phase,h,coat,scarf,hat,pants,hem,style);
  }
  // The passing navy coat crosses the figure at 15.46 s.
  // The cut happens at the point of maximum overlap.
  if(t<15.46){
    m.at(-37.5,-98.41,-.077,floor(-37.5,-98.41))
    winterWave(m,t)
  }
  m.at();
}

// This is the only person who looks back at Ilya.
function winterWave(m,t){
 const ivory=0xefe3c9,red=0xc51b23,wine=0x8e111d,coat=0xbd8038,
       skin=0xe6b18b,coffee=0x512d25,boots=0x473431
 const ease=x=>(x=clamp(x),x*x*(3-2*x))
 const raise=ease((t-11.94)/.86)*(1-ease((t-14.69)/.73))
 const wave=sin((t-12.72)*7.29)*raise,sway=.02*sin(t*3)-.013*raise
 const P=(x,y,z)=>[x+sway*y,y,z]
 function hoop(o,w,d,n=12){
  return Array.from({length:n},(_,i)=>[o[0]+w*sin(i*2*PI/n),o[1],o[2]+d*cos(i*2*PI/n)])
 }
 function seam(a,b,c,tex=0){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   m.quad(a[i],a[j],b[j],b[i],c,tex)
  }
 }
 function oval(o,w,h,d,c,n=10){
  let prev
  for(let i=-3;i<=3;i++){
   const a=i*PI/6
   const next=hoop([o[0],o[1]+h*sin(a),o[2]],w*cos(a),d*cos(a),n)
   if(prev)seam(prev,next,c)
   prev=next
  }
 }
 function tube(a,b,r,s,c){
  const u=Math.atan2(b[1]-a[1],b[0]-a[0])
  const ring=(o,r)=>Array.from({length:9},(_,i)=>{
   const v=i*2*PI/9,k=cos(v)*r
   return [o[0]-sin(u)*k,o[1]+cos(u)*k,o[2]+r*sin(v)]
  })
  seam(ring(a,r),ring(b,s),c)
 }
 m.shadow(0,.022,0,.962,.568)
 for(const s of [-1,1]){
  const x=s*.089
  oval([x,.061,.022],.074,.06,.139,boots)
  seam(hoop([x,.051,0],.067,.096),hoop([x,.271,0],.071,.078),boots)
  seam(hoop([x,.241,0],.063,.068),hoop(P(x*.9,.568,0),.079,.077),0x364556,5)
  seam(hoop([x,.238,0],.078,.087),hoop([x,.275,0],.078,.087),ivory,5)
  const lift=s<0?raise:0,o=P(s*.172,.865,0)
  const a=-1.291+1.026*lift,e=P(s*(.172+.236*cos(a)),.865+.236*sin(a),.038)
  const b=-1.507+lift*(2.834+.51*wave)
  const pt=(d,z)=>[e[0]+s*d*cos(b),e[1]+d*sin(b),e[2]+z]
  const w=pt(.232,.055)
  tube(o,e,.08,.066,coat);oval(e,.066,.066,.067,coat)
  oval(o,.081,.078,.081,coat);tube(e,w,.066,.054,coat)
  tube(pt(.201,.05),w,.058,.06,0x683c27)
  tube(w,pt(.291,.059),.044,.053,wine)
  oval(pt(.298,.059),.053,.066,.047,red)
  oval(pt(.275,.091),.03,.038,.029,wine)
 }
 const hem=hoop(P(0,.436,0),.218,.164),waist=hoop(P(0,.676,0),.168,.14)
 const shoulder=hoop(P(0,.873,0),.208,.133)
 seam(hem,waist,0xa96a2d,5);seam(waist,shoulder,coat,5)
 seam(shoulder,hoop(P(0,.97,0),.118,.113),coat,5)
 for(let j=0;j<4;j++)oval(P(-.018,.507+j*.103,.158),.014,.016,.009,boots,7)
 // Fringe, two braids and wool cap.
 const nod=.012*sin(3.88*t)
 oval(P(0,1.079+nod,-.022),.154,.167,.139,coffee,14)
 oval(P(0,1.069+nod,.023),.135,.145,.126,skin,16)
 for(const s of [-1,1]){
  const x=s*.053
  const blink=1-.92*Math.exp(-((t-13.067)**2)*238)
  oval(P(x,1.079+nod,.141),.016,.009*blink,.007,0xf5dbc3)
  oval(P(x-.003,1.079+nod,.146),.01,.011*blink,.005,0x302529)
  m.beam(P(x-s*.015,1.106+nod,.143),P(x+s*.022,1.101+nod,.132),.006,coffee)
  for(let i=0;i<4;i++){
    const u=s*(.038+i*.022),y=1.153+nod,z=.147-.552*u*u*10
    m.tri(P(u-.024,y,z),P(u+.019,y,z),P(u+s*.013,y-.041-.027*sin(i+1),z+.003),coffee)
  }
  oval(P(s*.079,1.044+nod,.116),.028,.018,.009,0xcf886f)
  oval(P(s*.129,1.078+nod,.013),.032,.084,.085,coffee)
  for(let j=0;j<6;j++)oval(P(s*(.147+j*.003),1.03-j*.029+nod,.016),.034,.036,.034,coffee,7)
  oval(P(s*.164,.886+nod,.031),.038,.017,.041,red)
 }
 oval(P(0,1.043+nod,.149),.016,.016,.015,0xe2a581)
 oval(P(0,1.006+nod,.134),.027,.007,.006,0x913e37)
 oval(P(.011,1.19+nod,-.014),.16,.124,.164,ivory,16)
 seam(hoop(P(0,1.125+nod,0),.162,.166,16),hoop(P(0,1.182+nod,0),.164,.168,16),0xe2ccb0,5)
 for(let i=-9;i<=9;i++){
   const x=.164*sin(i*.158),z=.167*cos(i*.158)
   m.beam(P(x,1.133+nod,z),P(x+.003,1.179+nod,z),.009,ivory)
 }
 oval(P(.03,1.334+nod,-.013),.052,.052,.052,ivory)
 // Two loops and a trailing end of red wool, caught in the west wind.
 for(let j=0;j<2;j++)oval(P(0,.919+j*.047,.018),.179,.059,.172,j?red:wine,16)
 let prev
 for(let i=0;i<=15;i++){
  const u=i/15,y=.94-.24*u+.05*sin(6*t-8*u)*u
  const p=P(.098+(.493-.377*ease((t-14.74)/.677))*u,y,.164-.244*u+.045*u*cos(7*t-5*u))
  const q=[p[0]-.009,y-.088,p[2]+.01]
  if(prev)m.quad(prev[1],q,p,prev[0],i===13?0xf08b69:red,5)
  prev=[p,q]
 }
}
