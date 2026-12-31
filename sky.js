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
