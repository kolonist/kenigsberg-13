'use strict'
// North of Sommera. Edge indices in the individual elevation plans follow
// the stored OSM polygon, starting at its first pair of coordinates.
const westend=(()=>{
 const snow=0xd6dade,ivory=0xefe9d9,trim=0xdad7cb,clay=0xb2583c,ginger=0xc86c4d,
       stone=0xaaa79c,iron=0x343b41,ink=0x202932,metal=0x73767a,brass=0xb79866,
       cedar=0x754836,sage=0x708883,burgundy=0x943d32,sky=0x718faa
 const plans={}
 // Street camera height peaks just under 4 m on level pavement. Keep
 // snow on the lower sills even at maximum downward pitch. Higher trim
 // still has its front, soffit and ends, but no horizontal sky-facing skin.
 const streetViewTop=4.4
 function panel(m,x,y,z,w,h,color,t=0,U=1,V=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,t,U,V)
 }
 function cap(m,x,y,d,w,h,k,z=0){
  // Standalone roof vents and offset hoods also expose their rear.
  if(z>0||z< -d*.5)m.box(x,y-h*.5,z+d*.46,w,h,d,k)
  else ledge(m,x,y,z+d*.96,w,h,d,k,0)
  m.flat(x,y+.008,z+d*.477,w+.031,d+.078,snow,3)
 }
 function door(m,x,y,z,w=1.38,k=iron,glass=false){
  if(m.streetLevel!=null)y=max(y,streetFoot(m,x,z+.16,w+.204,.331)[1]-.01)
  panel(m,x,y-.067,z,w+.217,2.351,ink)
  panel(m,x,y,z+.024,w,2.219,k,glass?10:8)
  const leaves=w>1.49?2:1,span=w/leaves
  for(let i=0;i<leaves;i++){
   const X=x+(i-(leaves-1)*.5)*span
   panel(m,X,y+.179,z+.045,span-.122,1.976,ink)
   if(glass){
    panel(m,X,y+.206,z+.067,span-.185,1.909,0xbfd2d7,17)
    panel(m,X,y+.915,z+.087,span-.1,.073,k)
   }else{
    panel(m,X,y+.213,z+.067,span-.18,1.916,k,8)
    panel(m,X,y+1.18,z+.074,span-.355,.692,0xacc0c6,16)
    panel(m,X,y+.34,z+.081,span-.335,.616,tint(k,.72),10)
   }
   const at=X+(i?-1:1)*(span/2-.155)
   // A folded triangular pull keeps the broad front and two bevels.
   // Both open ends terminate in the door leaf.
   const bend=(v,d,V,D)=>[[at-.025,y+v,z+d],[at+.025,y+v,z+d],[at,y+V,z+D]]
   const rings=[bend(.852,.061,.896,.061),bend(.852,.199,.896,.155),
                bend(1.221,.199,1.177,.155),bend(1.221,.061,1.177,.061)]
   for(let j=1;j<4;j++)for(let q=0;q<3;q++){
    const a=rings[j-1],b=rings[j],r=(q+1)%3
    m.quad(a[q],a[r],b[r],b[q],q%2?tint(brass,.77):brass)
   }
  }
  stoneStep(m,x,y+.058,z+.16,w+.204,.331,stone)
 }
 function canopy(m,x,y,w,k=iron,d=.73,z=0){
  cap(m,x,y,d,w,.148,k,z)
  panel(m,x,y-.118,z+d,.34,.072,0xffdb9f,-1)
  m.glow(x,y-.116,z+d+.05,.377,0xffcb92)
  for(const s of [-1,1])m.beam([x+s*w*.41,y-.53,z],[x+s*w*.41,y-.139,z+.81*d],.05,k)
 }
 function signed(m,x,y,z,w,h,name,bg='#203346',ink='#efeadd'){
  m.box(x,y,z,w+.066,h+.059,.09,iron)
  m.label(x,y,z+.051,w,h,name,ink,bg)
 }
 function shop(m,x,y,z,w,h,k,lit=false){
  panel(m,x,y-.083,z,w,h+.158,k,10,w/2.1,h/2)
  panel(m,x,y,z+.019,w-.154,h,lit?0xedc591:0xc2d0d5,lit?12:17)
  const n=Math.ceil(w/1.49)
  for(let i=1;i<n;i++)panel(m,x+(i/n-.5)*w,y,z+.045,.074,h,k)
  panel(m,x,y+h*.777,z+.048,w,.058,k)
  m.flat(x,y-.016,z+.088,w,.206,stone)
 }
 // A wall-mounted projection has no back face. The snow or stone top
 // closes the shell directly, without a second sheet just under it.
 function ledge(m,x,y,z,w,h,d,k,t,top,finish){
  const a=x-w/2,b=x+w/2,p=y-h,s=z-d,f=tint(k,.82),g=tint(k,.67)
  panel(m,x,p,z,w,h,k,t,w/2,h/2)
  if(top==null){
   m.quad([b,p,z],[b,p,s],[b,y,s],[b,y,z],g,t,d/2,h/2)
   m.quad([a,p,s],[a,p,z],[a,y,z],[a,y,s],f,t,d/2,h/2)
   m.flat(x,p,z-d/2,w,d,g,t)
   return
  }
  // Mitre the ends of the stone at the wall. Keep the nose square
  // and the underside of the lintel level with the head of the glass.
  const back=finish===3?y:p
  m.tri([b,p,z],[b,back,s],[b,y,z],g,t)
  m.tri([a,back,s],[a,p,z],[a,y,z],f,t)
  m.quad([a,p,z],[b,p,z],[b,back,s],[a,back,s],g,t,w/2,d/2)
  if(y<streetViewTop)m.quad([a,y,z],[b,y,z],[b,back,s],[a,back,s],top,finish,w/2,d/2)
 }
 function surround(m,x,y,z,w,h,k,frame){
  const Y=y+h,shade=tint(k,.76)
  windowJambs(m,x,y,z,w,h,k,shade,z-.015,z-.076)
  ledge(m,x,y,z+.252,w+.314,.1245,.314,shade,21,0xd1d7d9,3)
  if(!frame){
   ledge(m,x,Y+.125,z+.154,w+.272,.126,.214,k,21,tint(k,1.18),21)
   return
  }
  // The nine individual faces share the intrados in pairs. Interpolate
  // along each chord so the two stones meet it without a slit. The
  // projecting keystone has its own return, as on the original arch.
  const X=(i,b)=>x+(i-4.5)*(w+.34)*(.104+.009*b)
  const rise=i=>.16*(1-((i-4.5)/4.5)**2)
  for(let a=0;a<9;){
   const b=a+(a===4?1:2),d=a===4?.238:.172
   const edge=(i,k)=>[X(i,k),Y+mix(rise(a),rise(b),(i-a)/(b-a))+k*.178,z+d]
   for(let j=a;j<b;j++){
    const c=j===4?k:tint(k,.86+.13*sin(j*5))
    m.quad(edge(j+.025,0),edge(j+.975,0),edge(j+.975,1),edge(j+.025,1),c,21,.16,.13)
   }
   m.quad(edge(a,0),edge(b,0),[X(b,0),Y,z-.076],[X(a,0),Y,z-.076],tint(shade,.8))
   if(Y<streetViewTop)m.quad(edge(a,1),edge(b,1),[X(b,1),Y+rise(b)+.178,z-.076],[X(a,1),Y+rise(a)+.178,z-.076],0xd2d8d9,3)
   a=b
  }
 }
 function windowBay(m,x,y,w,h,texture=30,z=0,k=trim,frame=false){
  const deep=y<8&&w>.85
  if(!deep){
   panel(m,x,y-.058,z+.035,w+.124,h+.12,tint(k,.515))
   if(frame)panel(m,x,y-.034,z+.049,w+.076,h+.08,k)
   if(y<streetViewTop)m.flat(x,y,z+.13,w+.156,.195,snow)
   panel(m,x,y-.075,z+.227,w+.156,.078,k)
  }else surround(m,x,y,z+.076,w,h,k,frame)
  panel(m,x,y,z+.061,w,h,texture===12?0xf9d3a6:ivory,texture)
  if(frame){
   panel(m,x-w*.107,y,z+.079,.052,h,k)
   panel(m,x-w*.3,y+h*.709,z+.081,w*.4,.043,k)
  }
 }
 // The outer corners and soffit close the projecting side walls. A single
 // continuous sill casts the shadow under both casements of an enclosed bay.
 function balcony(m,x,y,w,k,closed=false,railed=false){
  const d=.685
  cap(m,x,y+.019,d,w+.033,.09,stone)
  if(!railed)panel(m,x,y,d,w,.732,k,23)
  for(const s of [-1,1]){
   const X=x+s*w/2,h=y+(closed?2.328:.782)
   m.quad([X,y,.03],[X,y,d],[X,h,d],[X,h,.03],tint(k,.73),closed?10:23)
   panel(m,X,y,d+.023,.052,h-y,iron)
  }
  if(closed){
   panel(m,x,y+.738,d,w,1.546,0xc0caca,17)
   for(let i=-1;i<=1;i++)panel(m,x+i*w*.25,y+.715,d+.027,.044,1.612,ivory)
   panel(m,x,y+.688,d+.033,w,.079,ivory)
   panel(m,x,y+2.274,d+.016,w,.104,k)
   m.flat(x,y+2.379,d*.5,w+.08,d+.049,snow,3)
  }else{
   if(railed){
    for(let i=-5;i<=5;i++)panel(m,x+i*w/12,y,d+.01,.034,.788,iron)
    panel(m,x,y+.117,d+.027,w,.05,iron)
   }
   panel(m,x,y+.76,d+.028,w,.056,iron)
   m.flat(x,y+.817,d+.04,w,.084,snow)
   // Galvanised angle brackets. The horizontal flange and upright web
   // meet along one fold. Both sides of the thin sheet are visible.
   for(const s of [-1,1]){
    const X=x+s*w*.359,A=[X,y-.449,.018],B=[X,y-.096,d*.813]
    m.quad(A,B,[X+s*.052,y-.096,d*.813],[X+s*.052,y-.449,.018],iron)
    m.quad(A,B,[X,y-.034,d*.813],[X,y-.387,.018],tint(iron,.74))
   }
  }
 }
 function wall(m,f,H,k,t=6,base=metal,plinth=.535){
  panel(m,0,-f.low,0,f.L+.009,H+f.low,k,t,f.L/(t===7?2.73:5.7),H/(t===7?2.45:5.25))
  panel(m,0,-f.low,.011,f.L,plinth+f.low,base,21,f.L/3,.49)
  panel(m,0,H-.162,.018,f.L,.148,tint(k,.68))
  // Adjacent eaves meet on the angle bisector, without overlapping
  // end walls. Limit the mitre on acute corners of very short wings.
  const l=-f.L/2,r=-l,d=.177,a=l-f.left*d,b=r+f.right*d
  panel(m,(a+b)/2,H-.113,d,b-a,.113,metal)
  m.quad([a,H-.113,d],[b,H-.113,d],[r,H-.113,0],[l,H-.113,0],tint(metal,.67))
  m.quad([l-f.left*.22,H+.008,.22],[r+f.right*.22,H+.008,.22],[r,H+.008,-.09],[l,H+.008,-.09],snow,3)
 }
 function downpipe(m,x,y,h,k=metal){
  panel(m,x,y,.15,.089,h-y,k,23,.0445,(h-y)/2)
  for(const s of [-1,1]){
   const X=x+s*.0445
   m.quad([X,y,.011],[X,y,.15],[X,h,.15],[X,h,.011],tint(k,s<0?.82:.67),23,.063,(h-y)/2)
  }
  m.beam([x,y,.11],[x,y-.128,.316],.102,k)
  for(let i=y+.56;i<h;i+=3.08)panel(m,x,i,.157,.168,.061,iron)
 }
 // Roof sheets are specified per rectangular wing. Inset the end of the
 // ridge to cut a hip. A background roof is triangulated for every recess.
 function pitched(m,L,H,depth,rise,k=clay,inset=0,end=stone,x=0){
  const l=x-L/2,r=x+L/2,z=-depth/2
  for(let v of [.114,-depth-.114])m.quad([l,H,v],[r,H,v],[r-inset,H+rise,z],[l+inset,H+rise,z],k,25,L/3.67,depth/4.91)
  for(let a of [-1,1]){
   const b=x+a*L/2
   m.tri([b,H,.114],[b,H,-depth-.114],[b-a*inset,H+rise,z],inset?k:end,inset?25:6)
  }
  m.beam([l+inset,H+rise,z],[r-inset,H+rise,z],.114,snow)
 }
 // Seven longest walls adjoin solid neighbouring buildings. Choose
 // an exterior door there, with offsets measured from the wall centre
 // as a fraction of its length. The other locks keep their original axes.
 const outsideDoors={
  117167309:[0,3/8],                  // Leninsky, arched portal
  149099462:[3,(3+.597)/5-.5],        // florist on Gorkogo
  149099498:[0,2.5/8-.5],             // market aisle, third stall of eight
  149099502:[3,(1+2*.27)/4-.5],       // clock shop
  149099504:[2,2.5/4-.5],             // market aisle, third stall of four
  175378346:[4,0],                    // round cafe, Galitskogo
  1163328421:[1,0]                     // terrace gate opposite the tracks
 }
 // Keep the original collision heights and ground point independent
 // of storey counts and the location of each street entrance.
 function construct(ctx,osm,k,n,p,t,design){
  const H=.34+n*(n===1?3.62:k==='hansa'?2.89:2.68),faces=[]
  let main
  ctx.corners(p,(x,z,u,v,L,rot)=>{
   const a=rot+PI,C=cos(a),S=sin(a),cx=(x+u)/2,cz=(z+v)/2
   function at(b,d=0){return [cx+C*b+S*d,cz-S*b+C*d]}
   const f={i:faces.length,L,a,at,x:cx,z:cz,osm}
   faces.push(f)
   if(!main||main.L<L)main=f
   ctx.lineWall(x,z,u,v,.063,H)
  },true)
  const entrance=district.doors[k],doorway=!!entrance
  const base=relief.grade(...(entrance||main.at(0)))
  const where=outsideDoors[osm],lock=where?faces[where[0]]:main
  const offset=where?lock.L*where[1]:0
  if(!where&&!doorway&&main.L>5.5)main.door=true
  for(const f of faces){
   const next=faces[(f.i+1)%faces.length]
   // Local +X runs backwards along the polygon. Reuse the same
   // tangent limit on both faces of each joint.
   const turn=clamp(Math.tan((f.a-next.a)/2),-min(2,min(f.L,next.L)*2),2)
   f.left=next.right=turn
   f.datum=base
   f.g=x=>relief.grade(...f.at(x))-base
   f.low=max(.875,.26-min(f.g(-f.L/2),f.g(f.L/2)))
  }
  function face(f,fn,detail=false){ctx.job(f.x,f.z,fn,detail,f.a,base)}
  function top(h){
   ctx.job(main.x,main.z,m=>{
    m.at()
    const pos=(p,i)=>[p[i],h,p[i+1]]
    if(t.length)for(let i=0;i<t.length;i+=6)m.tri(pos(t,i),pos(t,i+2),pos(t,i+4),snow,3)
    else for(let j=2;j<p.length-2;j+=2)m.tri(pos(p,0),pos(p,j),pos(p,j+2),snow,3)
   },false,0,base)
  }
  design({osm,H,n,faces,main,face,top})
  if(main.door||where){
   ctx.spot(...lock.at(offset,.47),'locked',undefined,lock.a)
   if(rng(osm%1327339)()<.59){
    const [x,z]=lock.at(offset,1)
    ctx.light(x,2.7,z,4.5,0xc08d60)
   }
  }
  if(doorway){
   const [x,z,a]=entrance,at=(b,d)=>[x+cos(a)*b+sin(a)*d,z-sin(a)*b+cos(a)*d]
   ctx.lineWall(...at(-4,.68),...at(4,.68),.15,3.8)
   ctx.job(x,z,m=>entranceModel(m,k),false,a,base)
   ctx.spot(...at(0,.56),'enter',k,a)
   ctx.light(x+sin(a),2.5,z+cos(a),7,0xffcf96)
   ctx.job(x,z,lightsOfVictory,false,a,base)
  }
 }
 // The central elevation with the glazed vestibule is in entrances.js.
 // At New Year the main volume reads blue, with narrow curtains of white
 // lights, a warm coat of arms above the cornice and three flags on poles.
 // The greeting hangs in front of the windows as continuous light
 // tubing. Each stroke is drawn in the plane of the centre facade.
 function greeting(m){
  // The first point starts a stroke. Four coordinates give the control
  // point and endpoint of a quadratic curve.
  const strokes=[
   [[0.87,.92],[.33,1.31,.11,.58],[-.12,-.24,.76,.12],[1.01,.27,1.12,.46]],
   [[1.44,.07],[1.71,1.03],[1.47,1.22,1.32,.90]],
   [[1.59,.55],[1.98,.46,2.19,.68]],
   [[2.32,1.02],[2.06,.15],[2.08,-.04,2.36,.22]],
   [[2.36,.22],[2.63,.83,2.86,.55],[2.99,.03,2.48,.09],[2.29,.18,2.54,.47]],
   [[2.85,.36],[3.09,.48]],
   [[3.08,.46],[3.03,.10],[3.63,.07,3.42,.33],[3.15,.33],[3.79,.69,3.23,.58],[3.09,.47]],
   [[3.43,.17],[3.74,.59]],
   [[3.74,.59],[3.64,.11],[4.05,-.03,4.06,.32],[3.73,.32]],
   [[4.21,.57],[4.13,.14],[4.17,.03,4.38,.25]],
   [[4.38,.25],[4.44,.57],[4.53,.15],[4.9,.58],[4.81,.12],[4.98,.02,5.14,.32]],
   [[5.51,.07],[5.65,.55],[6.02,.69,5.91,.36],[5.82,.08]],
   [[5.91,.36],[6.48,.73,6.31,.29],[6.04,-.12,6.48,.29]],
   [[6.48,.29],[6.87,.81,6.98,.47],[6.98,.09,6.65,.06],[6.34,.06,6.6,.46]],
   [[6.98,.27],[7.19,.34]],
   [[7.19,.34],[7.78,1.26,7.59,.56],[7.53,.17,7.16,.08],[6.98,.03,7.3,.42],[7.57,.70,7.65,.26],[7.85,.36]],
   [[7.85,.36],[8.24,.81,8.32,.47],[8.35,.09,7.98,.06],[7.63,.10,7.98,.48]],
   [[8.32,.28],[8.52,.41]],
   [[8.52,.41],[8.44,.07],[8.8,.55],[8.91,.15],[9.31,.58],[9.22,.12],[9.31,.01,9.55,.28]],
   [[9.79,.35],[10,.99]],
   [[9.73,.08],[9.74,.13]]
  ]
  const point=(x,y)=>[(x-5)*.636,9.201+y*.96,.918]
  for(const [start,...stroke] of strokes){
   let last=point(...start)
   function draw(p){
    const l=hypot(last[0]-p[0],last[1]-p[1])
    if(l<.001)return
    const x=.033*(p[1]-last[1])/l,y=.033*(last[0]-p[0])/l
    const edge=(q,s)=>[q[0]+x*s,q[1]+y*s,q[2]]
    m.quad(edge(last,-1),edge(last,1),edge(p,1),edge(p,-1),0xc4f4ff,-1)
    last=p
   }
   for(const [x,y,u,v] of stroke){
    const control=point(x,y)
    if(u===undefined){
     draw(control)
     continue
    }
    const a=last,b=point(u,v)
    for(let j=1;j<=6;j++){
     const t=j/6,q=1-t
     draw(a.map((x,k)=>x*q*q+2*q*t*control[k]+t*t*b[k]))
    }
   }
  }
  for(let i=-4;i<=4;i++)m.glow(i*.642,9.543,.951,.681,0x82cef9)
 }
 function lightsOfVictory(m){
  for(const s of [-1,1]){
   const X=11.437*s
   panel(m,X,12.81,.661,7.74,.109,0x93dfff,-1)
   panel(m,X,12.931,.667,7.74,.035,0x77addb,-1)
   panel(m,X,4.939,.579,7.74,.067,0x84b9ee,-1)
   for(let i=0;i<6;i++){
    const x=s*(i<3?(3.5+i)*1.263:10.535+(i-4)*1.43),z=i<3?.754:.443
    panel(m,x,5.093,z,.48,7.473,0x729bd0)
    for(let j=0;j<3;j++){
     const U=x+(j-1)*.186
     panel(m,U,5.113,z+.012,.021,7.421,0x80b9e8,-1)
     for(let q=0;q<29;q++){
      const y=5.137+q*.255+.055*sin(q*34+j*3)
      panel(m,U,y,z+.035,.084,.085,(q+j)%3?0xc1ebff:0x79b1f8,-1)
     }
    }
    m.glow(x,7.235,z+.097,1.56,0x5290d8)
   }
  }
  greeting(m)
  cap(m,0,13.86,.33,15.153,.286,stone,.258)
  panel(m,0,13.726,.812,15.078,.047,0x93daff,-1)
  m.box(0,12.901,1.057,1.831,2.134,.197,brass,23)
  panel(m,0,11.917,1.168,1.644,1.946,0xdec594)
  panel(m,0,12.223,1.176,1.395,1.467,0x483e30)
  for(const s of [-1,1])m.tri([0,11.973,1.176],[s*.698,12.225,1.176],[0,12.225,1.176],0x483e30)
  // Simplified ship and the wavy base on the shield.
  for(let i=0;i<3;i++){
   const x=(i-1)*.397
   panel(m,x,12.485,1.196,.051,.723+(1-abs(i-1))*.382,0xe2c588)
   m.tri([x,12.691,1.211],[x+.242,12.691,1.211],[x,13.198,1.211],0xf1d798)
  }
  m.quad([-.429,12.326,1.189],[.497,12.326,1.189],[.674,12.581,1.189],[-.655,12.581,1.189],0xe2c588)
  for(let i=0;i<6;i++)panel(m,(i-2.5)*.212,12.122+i%2*.054,1.192,.214,.066,0xe2c588)
  m.glow(0,13.482,1.363,.915,0xffd690)
  for(const s of [-1,0,1]){
   const x=s*3.415,h=s?17.239:17.412
   m.box(x,(13.715+h)/2,-.223,.049,h-13.715,.057,metal)
   for(let j=0;j<3;j++){
    const y=h-.224*(j+1),k=([ [0x97683f,0x407491,0x9f4333],[ivory,0x386095,burgundy],[burgundy,0x3f6796,ivory] ])[s+1][j]
    m.quad([x,y,-.217],[x-.981,y-.28,-.022],[x-.981,y-.056,-.022],[x,y+.224,-.217],k,5)
   }
  }
 }
 plans[101820211]=({faces,H,face,top})=>{
  top(H)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,outer=[5,6,8,10,11].includes(i)
   wall(m,f,H,0xe6decb,6,0x928879,.844)
   if(i===7)return
   const bays=({6:16,8:5,10:11,11:4,4:10})[i]||floor(w/1.94)
   panel(m,0,2.445,.061,w,.264,stone)
   cap(m,0,2.835,.211,w,.205,ivory)
   cap(m,0,H,.367,w,.311,trim)
   panel(m,0,H-.561,.077,w,.138,stone)
   for(let j=0;j<bays;j++){
    const x=((j+.5)/bays-.5)*w
    if((i===6&&j===3)||(i===10&&j===7)||(!outer&&i===3&&j===2)){
     door(m,x,f.g(x),.086,1.43,cedar,true)
     canopy(m,x,2.649,2.542,metal)
    }else windowBay(m,x,.938,.91,1.262,16,.028,trim,outer)
    for(let q=0;q<4;q++){
     const y=3.367+2.457*q
     windowBay(m,x,y,.932,1.536,(j+q*7+i)%29===2?12:16,.028,ivory,outer)
     if(outer)panel(m,x,y+1.671,.095,1.138,.061,ivory)
    }
   }
   if(w>6)downpipe(m,w/2-.133,.329,H-.287)
   if(i===6||i===10){
    for(let u of [-1,1]){
     const x=u*w*.311
     m.box(x,H+.273,-2.36,2.118,.541,2.063,stone,10)
     m.flat(x,H+.549,-2.36,2.215,2.166,snow,3)
    }
   }
  })
 }
 // Concrete landing with open treads and sloping tubular handrails. The
 // staircase ends within the sidewalk. No street furniture affects physics.
 function landing(m,x,y,h,w,N,k=iron){
  const u=h/N,v=.16,d=.39+N*v
  m.tread(x,y+h-.064,.208,w,.113,.468,stone,21)
  for(let i=0;i<N;i++){
   const Y=y+h-i*u,Z=.417+i*v
   m.tread(x,Y-.05,Z,w,.087,v+.03,metal,21)
   m.flat(x,Y,Z,w+.025,v+.035,snow,3)
  }
  for(const s of [-1,1]){
   const X=x+s*(w/2-.078)
   m.beam([X,y+.013,d-.055],[X,y+h-.113,.337],.089,k)
   for(let j=0;j<=2;j++){
    const Z=.381+(d-.387)*j/2
    m.box(X,y+h*(1-j/2)+.391,Z,.043,.811,.045,k)
   }
   for(let t of [.411,.791])m.beam([X,y+h+t,.364],[X,y+t,d],.045,k)
   m.beam([X,y+h+.791,.081],[X,y+h+.791,.372],.046,k)
  }
 }
 function shutter(m,x,y,z,w,h,color){
  panel(m,x,y-.057,z,w+.14,h+.129,iron)
  panel(m,x,y,z+.03,w,h,color,23)
  for(let i=1;i<17;i++)panel(m,x,y+h*i/17,z+.051,w,.017,tint(color,.631))
  cap(m,x,y+h+.111,.147,w+.19,.157,color,z)
  panel(m,x,y+.05,z+.066,w,.068,metal)
 }
 function condenser(m,x,y,z){
  m.box(x,y,z+.163,.591,.399,.302,trim,10)
  const pt=i=>[x-.059+.159*cos(i*PI/6),y+.159*sin(i*PI/6),z+.326]
  for(let i=0;i<12;i++)m.tri([x-.059,y,z+.326],pt(i),pt(i+1),iron)
  for(let j=-2;j<=2;j++)panel(m,x-.059,y+j*.047,z+.349,.239,.014,stone)
  panel(m,x+.192,y+.046,z+.341,.111,.065,sky)
  m.flat(x,y+.207,z+.152,.634,.331,snow,3)
 }
 function discount(m,f){
  const L=f.L/2,green=0x248461,orange=0xa5432f
  // No. 12. The broad raised porch is set off by the green rails.
  panel(m,-6.669,-f.low,.031,5.095,3.027+f.low,0xc57849,11)
  const X=-6.325,y=f.g(X)
  m.box(-6.679,y-.037,.272,5.083,.939,.571,0x904935,21)
  cap(m,-6.689,y+.406,.658,5.083,.127,0x875646)
  for(let s of [-1,1]){
   let x=s<0?-8.048:-4.953
   shop(m,x,y+.657,.111,s<0?1.778:1.168,1.643,orange,s>0)
  }
  door(m,X,y+.378,.143,1.225,green,true)
  landing(m,X,y,.396,1.548,5,green)
  for(let [a,b] of [[-L+.078,X-.746],[X+.746,-4.162]]){
   for(let j=0;j<3;j++)m.box(a+j*(b-a)/2,y+.779,.574,.052,.804,.053,green)
   for(let Y of [.604,.866,1.177])m.box((a+b)/2,y+Y,.57,b-a,.046,.048,green)
  }
  cap(m,-6.676,2.994,.351,5.074,.391,0x909da1)
  signed(m,-6.681,2.785,.356,3.554,.347,'ДИСКОНТ','#60696f','#75d780')
  signed(m,-8.841,2.196,.177,.422,.277,'12','#344c74')
  panel(m,-4.082,.031,.071,.149,2.895,orange)
  // Two salons. Keep the centre door aligned with the interaction.
  panel(m,-.271,-f.low,.056,7.408,3.05+f.low,iron,10)
  shop(m,-2.496,.471,.1,2.713,1.857,ink)
  panel(m,-2.52,.817,.176,2.432,1.065,0xb5b3b0,11)
  signed(m,-2.572,1.384,.222,2.308,.61,'СТУДИЯ','#bfbcb6','#b21656')
  cap(m,-1.556,3.009,.292,4.846,.452,ink)
  for(let i=0;i<3;i++)panel(m,-1.541,2.591+.118*i,.287,4.792,.035,0x41444a)
  door(m,0,0,.224,1.531,iron,true)
  landing(m,0,-.078,.124,1.733,3)
  m.box(0,2.692,.263,.352,.075,.09,trim)
  m.glow(0,2.641,.33,.366,0xf5c797)
  const U=2.227,g=f.g(U)
  door(m,U,g+.293,.237,1.037,0x9b7c42,true)
  for(const s of [-1,1])shutter(m,U+s*.923,g+.423,.203,.571,1.811,0x875f4f)
  landing(m,U,g,.349,1.526,5)
  shop(m,4.176,g+.476,.138,1.298,1.864,cedar)
  panel(m,4.161,g+.567,.221,1.221,.275,orange)
  for(let i=0;i<4;i++)panel(m,4.101,g+1.123+i*.27,.211,.781,.049,0xeb9273)
  cap(m,2.869,2.759,.339,3.928,.205,0x574138)
  condenser(m,3.767,.234,.098)
  condenser(m,3.239,3.452,.064)
  // No. 10. Vermilion surrounds and a partly shuttered ground floor.
  const A=(L+4.812)/2,W=L-4.812
  panel(m,A,-f.low,.097,W,2.984+f.low,0xc1bba8,11)
  panel(m,A,-f.low,.129,W,.742+f.low,orange,11)
  for(let j=-1;j<2;j++){
   const x=A+j*W/3
   panel(m,x,.794,.133,1.214,1.835,orange)
   if(j===-1){
    windowBay(m,x,1.039,.935,1.418,17,.128,ivory,true)
    signed(m,x,1.827,.264,.971,.461,'ПРОДАЖА','#a7392d')
   }else shutter(m,x,1.012,.192,.939,1.394,0x7f6456)
  }
  cap(m,A,2.941,.284,W,.177,stone)
  signed(m,L-1.621,3.441,.122,.439,.299,'10','#344c74')
 }
 function ivanShoes(m,f){
  const w=f.L,L=w/2
  // Ornamental balusters under a copper barrel-shaped porch.
  const cream=0xe6d9cd,brown=0x744132,x=-2.248,g=f.g(x)
  panel(m,-2.208,-f.low,.059,4.367,f.low+2.641,cream,6)
  shop(m,x+1.424,g+.592,.157,1.061,1.546,ivory)
  door(m,x,g+.163,.181,1.264,ivory,true)
  landing(m,x,g,.179,1.876,3,iron)
  const hood=(q,d,r=0)=>[x+1.246*cos(q*PI/12),2.638+.469*sin(q*PI/12)+r,d]
  for(let q=0;q<12;q++){
   m.quad(hood(q,.137),hood(q+1,.137),hood(q+1,.883),hood(q,.883),brown,25)
   m.quad(hood(q,.883),hood(q+1,.883),hood(q+1,.883,.071),hood(q,.883,.071),snow)
  }
  for(const s of [-1,1]){
   const X=x+s*.906
   m.box(X,1.461,.787,.052,2.603,.054,iron)
   for(let i=0;i<4;i++){
    const z=.226+i*.156
    for(let d of [-1,1])m.beam([X,.332,z],[X,.678,z+d*.076],.027,iron)
    for(let d of [-1,1])m.beam([X,.678,z+d*.076],[X,.973,z],.028,iron)
   }
  }
  signed(m,x,2.631,.213,1.714,.273,'СТУДИЯ','#e7dfd1','#57413b')
  // Shoe shop. Preserve the locked door by the shoe emblem.
  m.box(1.896,2.776,.154,3.858,.594,.432,0xa7a4a0,10)
  signed(m,2.361,2.81,.396,2.584,.441,'ОБУВЬ','#d6d3c7','#a43128')
  panel(m,.528,2.661,.394,.69,.134,burgundy)
  m.tri([.222,2.739,.404],[.859,2.739,.404],[.791,3.012,.404],burgundy)
  panel(m,.268,2.582,.402,.192,.132,burgundy)
  panel(m,3.041,1.025,.209,.548,.859,ivory)
  for(let j=0;j<6;j++)panel(m,3.029,1.121+j*.112,.221,.434,.059,0xb04533)
  signed(m,L-.682,3.414,.134,.412,.267,'14','#344c74')
  condenser(m,-6.106,3.324,.077)
  m.glow(x,2.413,.694,.448,0xffd5a2)
 }
 // Four-storey blocks at Ivannikova. End walls have two small windows per
 // landing. The shop signs and individual stoops sit beneath the balconies.
 function stoop(m,x,y,w,k=metal){
  // Lose a riser where the pavement meets the porch uphill. Keep
  // the railing and the top landing together at the door.
  const [lo,hi]=m.streetLevel==null?[y-.2,y-.2]:streetFoot(m,x,.394,w,.769)
  y=max(y,hi+.035)
  const count=min(3,max(1,Math.ceil((y+.0175-hi)/.107)))
  for(let i=0;i<count;i++){
    const d=.769-i*.1575
    stoneStep(m,x,y+.0175-(count-1-i)*(y+.0175-hi)/count,d/2+.0095,w-i*.152,d,k)
  }
  for(const s of [-1,1]){
   const X=x+s*(w/2-.138)
   m.beam([X,y+.802,.128],[X,y+.504,.751],.046,k)
   m.box(X,(y+.515+lo-.043)/2,.728,.043,y+.558-lo,.043,k)
  }
 }
 function ivanElevation(front,paint,rail,axes,stores,stacks,roof){
  return ({faces,face,top,osm})=>{
   const H=11.06,corner=osm===99248186,shoes=osm===99248188
   top(H)
   const f0=faces[front]
   face(f0,m=>{
    pitched(m,f0.L,H,6.42,1.027,roof,1.39)
    for(let i=0;i<axes/3;i++){
     const x=((i+.421)/(axes/3)-.5)*f0.L
     m.box(x,H+1.052,-3.72,.476,1.337,.391,metal,7)
     cap(m,x,H+1.791,.496,.579,.097,iron,-4.005)
    }
   })
   for(const f of faces)face(f,m=>{
    const w=f.L,street=f===f0,end=w<8,N=end?2:axes,bay=w/N
    wall(m,f,H,end?tint(paint,.907):paint,6,0x76504a,.506)
    if(!end)for(let j=1;j<N;j++){
     const x=-w/2+j*bay
     panel(m,x,street?3.117:.584,.017,.024,H-(street?3.117:.584),tint(paint,.824))
    }
    for(let i=0;i<N;i++){
     const x=((i+.5)/N-.5)*w+(street&&corner&&!i?.418:0)
     for(let j=street?1:0;j<4;j++){
      const y=j?3.076+j*2.503-2.503:.143
      if(!j&&f.door&&abs(x)<1.487)continue
      const isBay=street&&i in stacks,glass=(j===1?stacks[i]&1:j===2?stacks[i]&2:stacks[i]&4)
      windowBay(m,x,y+.51,min(1.232,bay*.7),1.386,(i+j*7+front)%37===2?12:29+(i+3*j)%4,.011,ivory,true)
      if(shoes&&street&&!isBay&&i<5)panel(m,x,y+.51,.065,.042,1.386,ivory)
      if(isBay)balcony(m,x,y+.073,bay*(corner&&!i?.864:1.047),glass?trim:rail,glass,!glass&&(j===3||corner&&(!i||i===5)))
     }
    }
    if(!end)for(let j=0;j<3;j++)panel(m,0,3.051+2.505*j,.022,w,.033,tint(paint,.718))
    if(street&&corner)discount(m,f)
    else if(street){
     panel(m,0,.115,.026,w,2.911,trim,11,w/5,.59)
     let left=-w/2
     for(const [span,doorAt,k,name] of stores){
      const size=span*bay,x=left+size*.5,y=f.g(x)+.167
      const dx=doorAt*size+left
      if(shoes&&name===null){left+=size;continue}
      panel(m,x,-f.low,.04,size,f.low+y+.26,tint(k,.808),21,size/2,.699)
      for(let s of [-1,1]){
       const width=(s<0?dx-left:left+size-dx)-.794
       if(width>.37)shop(m,dx+s*(.791+width/2),y+.282,.076,width,1.989,k)
      }
      if(!f.door||abs(dx)>1.681){
       door(m,dx,y,.134,1.278,k,true)
       stoop(m,dx,y,1.773,k)
      }
      if(shoes&&!name){left+=size;continue}
      panel(m,x,2.543,.108,size,.502,k)
      if(osm===99248195){
       panel(m,x,2.378,.241,size,.724,0xbdb9b4,11,size/2,.12)
       for(let j=1;j<span;j++)panel(m,left+bay*j,2.38,.246,.035,.711,0x93908d)
       panel(m,x,2.374,.248,size,.044,0x8c8580)
      }
      cap(m,x,3.064,.248,size-.013,.082,iron)
      if(name)signed(m,x,2.801,osm===99248195?.269:.157,min(size*.909,4.114),.389,name)
      left+=size
     }
    }
    if(street&&shoes)ivanShoes(m,f)
    if(f.door&&!corner){
     door(m,0,0,.188,1.551,street?iron:cedar,street)
     if(street&&shoes)landing(m,0,-.092,.157,1.792,3)
     else if(street){
      const at=(i,x)=>[x,2.413+.324*sin(i*PI/8),.195+i*.107]
      for(let i=0;i<8;i++)m.quad(at(i,-1.065),at(i,1.065),at(i+1,1.065),at(i+1,-1.065),burgundy,10)
      for(let s of [-1,1])m.beam([s*.909,2.141,.249],[s*.909,2.617,.77],.057,iron)
     }else canopy(m,0,2.608,2.138)
    }
    if(!end){
     cap(m,0,H,.311,w+.144,.19,ivory)
     downpipe(m,-w/2+.116,.444,H-.149)
     downpipe(m,w/2-.116,.444,H-.149)
    }
   })
  }
 }
 plans[99248186]=ivanElevation(3,0xe4cc89,0x717766,12,null,{0:2,3:0,5:4,8:2,11:4},metal)
 plans[99248188]=ivanElevation(3,0xe7be82,0x8b9b7c,12,[
  [3,.222,iron,'САЛОН'],[3,.59,trim,null],[3,.044,0x937156,''],[3,.661,sage,'ПРОДУКТЫ']
 ],{0:0,3:4,7:5,10:1},0x817771)
 plans[99248195]=ivanElevation(1,0xd4d0c8,0x928d83,18,[
  [6,.415,metal,'ИМИДЖ'],[3,.37,0x9a785b,'САЛОН'],[4,.418,burgundy,'МОДА'],[5,.548,sky,'ОПТИКА']
 ],{0:3,4:2,6:3,10:0,12:1,16:3},0x817b73)
 plans[1547150912]=({faces,top,face})=>{
  const h=5.223
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xd7d3c3,11,burgundy)
   for(let j=0;j<2;j++){
    const y=2.353*j
    if(f.door&&!j){
     for(let s of [-1,1])shop(m,s*w*.321,.218,.048,w*.339,1.742,iron)
     door(m,0,0,.088,1.6,iron,true)
    }else shop(m,0,y+.282,.042,w-.433,j?1.154:1.695,iron)
    cap(m,0,y+(j?2.176:2.545),.215,w,.412,j?0x89986a:0xd6d0c0)
    if(!j)panel(m,0,2.191,.226,w,.085,0xbb4336)
    if(!f.i)signed(m,0,y+(j?1.973:2.353),.227,w-.209,.369,j?'САЛОН':'БАР')
   }
  })
 }
 plans[148357256]=({faces,face,top,H})=>{
  top(H)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,street=i===7||i===9,groove=i===7||i===6
   wall(m,f,H,groove?0xc6988c:0xb1aba1,6)
   if(w<1.6)return
   if(groove)for(let s of [-1,1])panel(m,s*(w/2-.309),.294,.037,.614,H-.438,0xad6a64,11)
   if(street){
    const dark=i===7
    panel(m,0,-.116,.053,w,3.276,dark?iron:0xc2b7a9,11,w/4,.58)
    for(let s of [-1,1]){
     shop(m,s*w*.319,.412,.092,w*.333,1.914,iron)
     cap(m,s*w*.321,2.839,.365,w*.34,.236,dark?metal:burgundy)
    }
    door(m,0,0,.108,1.719,iron,true)
    canopy(m,0,2.752,2.669,dark?ink:burgundy)
    if(dark){
     // The low hairdresser is clad in charcoal panels with a copper return.
     const X=-w*.29,W=w*.42
     panel(m,X,0,.171,W,5.996,iron,11,1.28,1.388)
     panel(m,X+W/2-.294,0,.187,.589,6.091,0xbe7452,11)
     cap(m,X,5.88,.41,W,.206,iron)
     for(let j=0;j<2;j++)shop(m,X-.232,j*2.713+.483,.197,W-.998,1.787,ink)
     door(m,X+.946,f.g(X),.256,1.189,ink,true)
     signed(m,X-.123,2.803,.314,3.416,.447,'САЛОН')
    }else signed(m,0,2.91,.261,3.612,.349,'СТУДИЯ')
   }
   const N=street?i===7?6:4:max(1,floor(w/2))
   for(let j=street?1:0;j<5;j++)for(let q=0;q<N;q++){
    const x=((q+.5)/N-.5)*w
    if(i===7&&j===1&&q<3)continue
    const y=j?3.186+2.533*(j-1):.19
    windowBay(m,x,y+.492,min(1.26,.755*w/N),1.327,29+(q+2*j)%4,.024,ivory,street)
    if(j&&street&&(q===2||i===7&&q===4))balcony(m,x,y+.062,w/N*1.177,stone,j!==2)
   }
   if(w>5)downpipe(m,w/2-.148,.292,H-.125)
  })
 }
 function arch(m,x,y,z,w,h,k=trim,fill=ink){
  const pt=(i,r,d)=>[x+w*.5*r*cos(i*PI/12),y+h+w*.5*r*sin(i*PI/12),z+d]
  if(fill)panel(m,x,y,z,w,h,fill,17)
  for(let i=0;i<12;i++){
   m.tri([x,y+h,z],pt(i,1,0),pt(i+1,1,0),ink)
   m.quad(pt(i,1,.026),pt(i,1.128,.026),pt(i+1,1.128,.026),pt(i+1,1,.026),k)
   if(i%3===0)m.beam(pt(i,.042,.044),pt(i,1,.044),.037,k)
  }
  for(let s of [-1,1])panel(m,x+s*(w*.522),y,z+.036,w*.054,h,k)
  panel(m,x,y+h-.032,z+.064,w,.064,k)
 }
 function oculus(m,x,y,z,r,c){
  const pt=(i,d)=>[x+d*cos(i*PI/9),y+d*sin(i*PI/9),z]
  for(let i=0;i<18;i++){
   m.quad(pt(i,r),pt(i,r*1.288),pt(i+1,r*1.288),pt(i+1,r),c)
   m.tri([x,y,z],pt(i,r),pt(i+1,r),ink)
  }
  panel(m,x,y-r,z+.018,.048,r*2,c)
  panel(m,x,y,z+.018,r*2,.054,c)
 }
 // A single rectangle on Chernyakhovskogo contains three complete houses.
 // The ashlar, cream stepped gable and green attic change on party walls.
 plans[105730108]=({faces,H,face,top})=>{
  const h=10.936,green=0x7d9e8d,brown=0x725859
  top(h)
  face(faces[2],m=>{
   const w=faces[2].L/3
   pitched(m,w,h,7.287,1.674,metal,1.563,stone,-w)
   pitched(m,w,h,7.287,1.674,0x645f5f,0,stone)
   pitched(m,w,h,7.287,1.674,clay,1.563,brown,w)
   m.box(w,h+1.452,-2.783,.584,1.224,.442,ginger,7)
   cap(m,w,h+2.123,.54,.79,.142,clay,-3.04)
  })
  for(const f of faces)face(f,m=>{
   const i=f.i,n=i%2?1:3,u=f.L/n,front=i===2
   wall(m,f,h,0xcac2af,6)
   for(let j=0;j<n;j++){
    const a=front?j:i===0?2-j:i===1?2:0
    const x=(j-(n-1)/2)*u,c=[0xc9c5b5,0xdac6a0,brown][a],edge=a===2?green:a===1?0x5c5753:ivory
    panel(m,x,.388,.031,u,h-.402,c,a===2?7:6,u/3.9,h/3.9)
    panel(m,x,2.532,.078,u,a===2?.604:.467,a===2?green:trim)
    if(a===2){
     if(front)panel(m,x+u*.496,.388,.092,.091,h-.388,0xb45339)
     panel(m,x,7.891,.061,u,h-7.902,green,6)
     for(let v of [7.921,8.156,8.422])panel(m,x,v,.089,u,.069,0x556b63)
    }else{
     for(let t=0;t<6;t++)panel(m,x,.54+t*.301,.064,u,.023,tint(c,.765))
     for(let y of [2.993,5.398,7.953,10.578])cap(m,x,y,.177,u,.093,edge)
    }
    const N=a===0?6:7
    for(let b=0;b<N;b++){
     const X=x+((b+.5)/N-.5)*u,Y=2.986
     for(let q=1;q<=3;q++){
      const y=Y+(q-1)*2.564+.346
      if(a===0)panel(m,X,y-.079,.081,.98,1.672,ivory)
      windowBay(m,X,y,.749,1.414,(q*3+b*5+a)%23===2?12:16,.075,edge,true)
      if(!a)cap(m,X,y+1.606,.197,1.04,.123,ivory)
      if(a===2&&q<3&&(b===1||b===5)){
       m.box(X,y-.109,.295,.729,.473,.431,cedar,23)
       for(let s of [-1,1])m.beam([X+s*.247,y-.589,.131],[X+s*.247,y-.263,.454],.054,iron)
      }
     }
     if(b!==floor(N/2)||!front&&!f.door)windowBay(m,X,.577,.77,1.567,17,.063,trim,true)
    }
    if(front||f.door){
     door(m,x,f.g(x),.123,1.139,a?iron:cedar,true)
     signed(m,x,2.762,.184,a===1?4.128:3.073,.364,['ОПТИКА','БАНК','СТУДИЯ'][a])
    }
    if(front&&a===1){
     const peak=h+1.563
     m.tri([x-1.602,h-.319,.123],[x+1.602,h-.319,.123],[x,peak,.123],c,6)
     for(let q=-4;q<=4;q++){
      const rise=1.472-.28*abs(q)
      panel(m,x+q*.244,h-.153,.148,.073,rise,edge)
     }
     for(const s of [-1,1])m.beam([x+s*1.587,h-.234,.168],[x,peak,.168],.098,edge)
     windowBay(m,x,h-.231,.566,.828,16,.146,edge)
    }
    if(front)downpipe(m,x-u/2+.033,.23,h-.196,a===2?clay:metal)
   }
  })
 }
 plans[105730110]=({faces,face,top})=>{
  const h=6.112,yellow=0xf0d590,white=0xf7eed5
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,west=i===2,east=i===10
   wall(m,f,h,yellow,6,0xb4977a,.308)
   if(west||east){
    const W=west?w:7.96,H=h+2.412,z=.129
    m.tri([-W/2,h-.036,z],[W/2,h-.036,z],[0,H,z],yellow,6)
    for(const s of [-1,1]){
     const x=s*W*.5
     m.quad([x,h,z],[0,H,z],[0,H,-5.945],[x,h,-5.945],0xac4c36,25,2.03,1.608)
     m.beam([x,h,z+.051],[0,H,z+.051],.183,white)
     m.beam([x,h+.128,z+.105],[0,H+.128,z+.105],.081,snow)
    }
    oculus(m,0,h+.796,.176,west?.374:.267,white)
   }
   if(west){
    for(let j=-1;j<=1;j++){
     const X=w*j/3
     arch(m,X,.633,.067,1.289,4.099,ivory,0x80919c)
     for(let y of [1.907,3.257])panel(m,X,y,.158,1.305,.047,ivory)
     panel(m,X,.634,.161,.049,4.154,ivory)
    }
    for(let j=0;j<4;j++)m.box((w-.238)*(j/3-.5),h*.5,.122,.307,h,.227,white)
   }else if(east){
    for(let j=-3;j<=3;j++)if(j)windowBay(m,j*1.322,.63,.708,1.726,16,.026,ivory,true)
    door(m,0,0,.101,1.218,cedar,true)
    canopy(m,0,2.719,1.878,clay)
    for(let j=-2;j<=2;j++)windowBay(m,j*1.827,3.655,j?.927:1.415,1.472,16,.019,ivory,true)
    m.quad([-4.59,3.025,.431],[4.59,3.025,.431],[4.59,3.577,.077],[-4.59,3.577,.077],clay,25,4,.25)
   }else if(w>2.198){
    for(let j=0;j<floor(w/1.886);j++)for(let q=0;q<2;q++)
     windowBay(m,w*((j+.5)/floor(w/1.886)-.5),.838+q*2.628,.735,1.629,16,.021,white)
    if(i===7)pitched(m,w,h,4.563,1.214,clay,1.265)
   }
   if(west){
    // Gilded onion finial and small cross at the central ridge.
    for(const [y,r,R,t,k] of [[2.19,.784,.737,.67,0x9a563d],[2.86,.89,.618,.31,brass],[3.17,.617,.672,.211,0xe5bc63],[3.381,.672,.283,.329,brass],[3.71,.283,.032,.31,0xe9c57b]])
     m.cone(0,h+y,-4.766,r,R,t,k,12)
    m.box(0,h+4.486,-4.766,.069,1.027,.073,brass)
    m.box(0,h+4.612,-4.766,.582,.066,.074,brass)
    m.box(0,h+4.836,-4.766,.317,.055,.075,brass)
   }
  })
 }
 // Secondary elevations. Each plan gives the surveyed number of floors,
 // the window counts by wall, and a list of roofs on individual wings.
 // A dash in a wing plan is a party wall, with no openings or balconies.
 function wings(levels,paint,tex,foot,axes,roofs=[],detail,plinth=.605){
  return ({osm,faces,main,face,top})=>{
   const step=levels===1?3.26:levels>5?2.387:2.564,h=levels*step+.422
   top(h)
   for(const [side,d,r,k,hip=0,w,x] of roofs){
    const f=faces[side]
    face(f,m=>pitched(m,w||f.L,h,d,r,k,hip,paint,x))
   }
   for(const f of faces)face(f,m=>{
    const i=f.i,w=f.L,N=axes[i]??floor(w/2.721)
    wall(m,f,h,paint,tex,foot,plinth)
    if(detail&&detail(m,f,h,step,N))return
    for(let j=0;j<N;j++){
     const x=((j+.5)/N-.5)*w
     for(let q=0;q<levels;q++){
      if(!q&&f.door&&abs(x)<1.487)continue
      const width=min(1.256,w/N*.623),y=q*step+.729
      const sill=!q&&(osm===601604487||osm===148061692)?max(y,sillGrade(m,x,.067,width,f.datum)+.226):y
      windowBay(m,x,sill,width,1.389+y-sill,(q*11+j+osm)%37?29+(q*7+j)%4:12,.006,trim)
     }
    }
    if(f.door){
     door(m,0,0,.066,1.357,cedar)
     canopy(m,0,2.489,1.996,metal)
    }
    if(w>9)downpipe(m,w/2-.117,.361,h-.099)
   })
  }
 }
 // In the lane the pitch, footprints and relative sizes are read from
 // above. Window divisions and the trim of the six yards are estimates.
 function address(m,x,y,name){
  const w=name.length>1?.486:.366
  m.box(x,y,.147,w+.057,.383,.082,iron)
  m.label(x,y,.193,w,.339,name,'#f3edda','#244467')
 }
 function cornice(m,w,h,c){
  cap(m,0,h,.346,w+.164,.137,c,-.044)
  panel(m,0,h-.352,.064,w,.138,tint(c,.87))
  panel(m,0,h-.227,.089,w,.071,c)
 }
 function flue(m,x,h,z,w=.585,k=cedar){
  m.box(x,h-.57,z,w,1.241,.494,k,7,2.4)
  m.box(x,h+.027,z,w+.148,.125,.635,metal)
  m.flat(x,h+.099,z,w+.176,.672,snow,3)
 }
 function brickSill(m,x,y,w,k,z=.122){
  panel(m,x,y-.14,z,w+.22,.106,k,7)
  panel(m,x,y-.185,z+.023,w+.29,.057,tint(k,.72))
 }
 // No. 7. The little rectangular block has a low red hip. Two lower
 // returns tie the eaves to the bands of the small entrance bay.
 plans[103106262]=wings(3,0xe3c4a4,6,0x765d51,[5,2,5,2],[[2,6.724,1.737,0xa54e3b,3.126]],(m,f,h,step,n)=>{
  const w=f.L
  cornice(m,w,h,trim)
  for(const s of [-1,1]){
   const x=s*(w/2-.186)
   panel(m,x,.49,.032,.346,h-.82,ivory)
   for(let j=0;j<10;j++)panel(m,x,.614+.678*j,.057,.379,.56,0xcdb89c)
  }
  for(const y of [2.905,5.442])panel(m,0,y,.063,w,.113,trim)
  const front=f.i===0,office=f.i===3
  for(let i=0;i<n;i++)for(let q=0;q<3;q++){
   const x=((i+.5)/n-.5)*(w-.59),y=.866+q*step
   if(!q&&(office||f.door&&abs(x)<1.44))continue
   windowBay(m,x,y,1.194,1.488,front&&q===1&&i===1?12:29+(q*3+i)%4,.021,ivory,true)
   panel(m,x,y+1.546,.074,1.538,.112,trim)
   brickSill(m,x,y,1.216,0x986047)
  }
  if(office||f.door){
   door(m,0,0,.108,1.53,office?0x324769:0x6a483d,office)
   canopy(m,0,2.622,2.025,0x664337,.631)
   if(office){
    address(m,1.349,1.906,'7')
    // The visitor entrance is on a short end. The plaque photograph
    // is geotagged at the west end, near the centre of this wall.
    panel(m,-1.352,.584,.112,.873,1.902,0xa7473e)
    panel(m,-1.352,1.129,.134,.686,.856,0xe3af3f)
    for(let i=0;i<8;i++)panel(m,-1.352,1.219+.093*i,.146,i%2?.449:.538,.027,0x795028)
   }
  }
  if(front){
   for(const s of [-1,1])downpipe(m,(w/2-.264)*s,.283,h-.225)
   // A notice from March 2018 places a no-stopping sign near No. 7.
   // Keep the post at the wall instead of introducing a new road obstacle.
   const t=-5.572,z=.526
   m.cone(t,-.138,z,.047,.044,3.073,metal,7)
   m.box(t,1.968,z+.05,.647,.319,.048,ivory)
   panel(m,t-.13,1.949,z+.097,.259,.069,iron)
   panel(m,t+.112,1.911,z+.097,.217,.071,iron)
   for(let x of [-.209,-.074,.159])m.box(t+x,1.891,z+.099,.059,.069,.043,ink)
   m.beam([t-.007,1.945,z+.112],[t+.129,2.067,z+.112],.034,iron)
   const R=0xc23a32,pt=(i,r,d)=>[t+r*cos(i*PI/10),2.581+r*sin(i*PI/10),z+d]
   for(let j=0;j<20;j++){
    m.tri([t,2.581,z+.08],pt(j,.311,.08),pt(j+1,.311,.08),0x255286)
    m.quad(pt(j,.311,.08),pt(j,.385,.08),pt(j+1,.385,.08),pt(j+1,.311,.08),R)
   }
   for(let s of [-1,1])m.beam([t-.227,2.581+.227*s,z+.095],[t+.227,2.581-.227*s,z+.095],.061,R)
   flue(m,-3.104,h+1.766,-2.16)
   flue(m,2.43,h+1.976,-2.693,.675)
  }
  return true
 })
 // The narrow roof behind 8A is split into a shallow metal apron and
 // a long red strip, both parallel to the alley.
 plans[103106268]=wings(3,0xb1947e,7,0x5f5852,[7,1,7,1],[[0,6.591,.841,0x935045,.328]],(m,f,h,step,n)=>{
  const w=f.L,front=f.i===0
  for(const y of [2.899,5.454,h-.292])panel(m,0,y,.058,w,.125,0x735346)
  for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*w
   if(i)panel(m,x-w/(2*n),.357,.049,.15,h-.591,0xc2aa92,7)
   for(let q=0;q<3;q++){
    if(!q&&f.door&&abs(x)<1.468)continue
    windowBay(m,x,.879+q*step,1.358,1.336,front&&q===2&&i===4?12:32,.026,stone)
   }
  }
  if(f.door){
   door(m,0,0,.078,1.604,iron)
   canopy(m,0,2.566,2.334,metal)
  }
  if(front){
   const z=-3.27
   m.quad([-w/2,h+.044,.151],[w/2,h+.044,.151],[w/2,h+.933,z],[-w/2,h+.933,z],0x78838a,23,5,1.6)
   for(let x=-7.55;x<8;x+=1.69)m.beam([x,h+.056,.155],[x,h+.951,z],.05,stone)
   downpipe(m,-w/2+.116,.249,h-.195)
   condenser(m,-2.113,2.501,.072)
   condenser(m,4.603,4.921,.072)
  }
  return true
 })
 // The cul-de-sac block has a short grey, stepped roof above two
 // unequal parts. Split the rows to follow the recess at its south end.
 plans[103106291]=wings(2,0xd3c5a9,6,0x776b5e,{0:2,1:0,2:2,3:3,4:1,5:0,6:1,7:0,8:1,9:5},
  [[9,5.132,.896,0x555f64,.326],[3,4.538,.721,0x798183,.208]],(m,f,h,step,n)=>{
   const w=f.L
   panel(m,0,2.859,.063,w,.16,0xab9b82)
   if(f.i===9){
    for(let i of [-4.723,-2.294,0,2.294,4.723]){
     windowBay(m,i,3.444,1.249,1.409,30,.038,trim,true)
     if(i)windowBay(m,i,.831,1.27,1.489,i<0?31:29,.03,trim)
    }
    door(m,0,0,.101,1.445,0x54716a)
    canopy(m,0,2.474,1.995,sage)
    for(let s of [-1,1])downpipe(m,s*(w/2-.183),.139,h-.222)
    flue(m,1.958,h+1.229,-2.38,.661,0x846353)
    return true
   }
   if([4,6,8].includes(f.i))for(let q=0;q<2;q++){
    const y=.876+step*q
    windowBay(m,0,y,1.305,1.29,q===0&&f.i===6?12:29,.041,trim,true)
    brickSill(m,0,y,1.339,cedar)
   }
   return [4,6,8].includes(f.i)
  })
 // No. 8. Red hip running north to south, a lower ridge over the
 // street-facing crosspiece and a short link across the indentation.
 plans[103106273]=wings(3,0xd8c6a9,6,0x716359,{0:3,1:2,2:0,3:5,4:2,5:4,6:0,7:1,8:0,9:2},
  [[3,6.121,1.742,0xa64f3c,2.55],[0,5.357,1.321,0x8c543f,2.164]],(m,f,h,step,n)=>{
   const w=f.L
   cornice(m,w,h,0xc2b298)
   panel(m,0,2.92,.048,w,.082,0x886354)
   if(f.i===0){
    for(const s of [-1,1]){
     const x=s*2.489
     for(let q=0;q<3;q++)windowBay(m,x,.831+q*step,1.351,1.628,30+q,.032,trim,true)
     downpipe(m,s*(w/2-.26),.226,h-.255)
    }
    panel(m,0,.242,.051,2.308,h-.695,0xc3ac91,6)
    for(let y of [3.051,4.453,5.855])windowBay(m,0,y,.939,1.074,16,.061,ivory,true)
    door(m,0,.001,.137,1.56,cedar)
    canopy(m,0,2.609,2.321,0x795848)
    address(m,1.418,1.863,'8')
    return true
   }
   if(f.i===3){
    flue(m,-2.72,h+1.986,-2.589,.849)
    for(let s of [-1,1])downpipe(m,s*(w/2-.161),.234,h-.256)
   }
  })
 // No. 8A. Two symmetrical banks of tall windows face the lane,
 // with a brick stair bay between them.
 plans[103106275]=wings(3,0xb58a76,7,0x69554c,[7,2,7,2],[[2,7.636,1.998,0xb7533c,.43]],(m,f,h,step,n)=>{
  const w=f.L
  cornice(m,w,h,0xdecdb4)
  if(f.i%2!==0){
   grille(m,0,h+.438,.037,1.146,.421)
   return
  }
  for(let s of [-1,1]){
   const x=s*(w/2-.184)
   downpipe(m,x,.259,h-.174)
   for(let v of [1.672,4.173,6.726])panel(m,v*s,.512,.045,.179,h-.863,0xc59880,7)
   for(let i=0;i<3;i++)for(let q=0;q<3;q++){
    const u=s*(2.954+i*2.508),y=.813+q*step
    windowBay(m,u,y,1.296,1.588,f.i===2&&q===1&&i===1&&s===1?12:30,.023,trim)
    brickSill(m,u,y,1.417,trim)
    panel(m,u,y+1.666,.072,1.622,.133,0xd0a78b)
   }
  }
  panel(m,0,.505,.044,2.958,h-.69,0x8f6152,7,1.25,2.713)
  for(let y of [3.008,4.472,5.936]){
   windowBay(m,0,y,1.218,1.137,16,.057,stone,true)
   panel(m,0,y+.54,.171,1.214,.073,trim)
  }
  door(m,0,0,.076,1.479,0x523f35)
  canopy(m,0,2.63,2.423,0x563d37,.668)
  if(f.i===2){
   address(m,1.141,1.88,'8А')
   for(let x of [-4.898,3.316])flue(m,x,h+2.505,-3.543,.827,0x913f31)
  }
  return true
 })
 // No. 10. The plan opens into an offset group of flat-roofed
 // volumes. The iron panels interpret the fence on Gendelya.
 plans[103106281]=wings(5,0xd7ccb1,6,0x766454,{0:4,1:2,2:0,3:2,4:0,5:1,6:1,7:0,8:8,9:3,10:0,11:1,12:1,13:0,14:1,15:0},[],(m,f,h,step,n)=>{
  const w=f.L
  cornice(m,w,h,trim)
  panel(m,0,2.923,.077,w,.172,0xa18b76)
  if(f.i===8){
   for(let x of [-5.755,5.365]){
    m.box(x,h+.243,-4.55,1.445,.543,2.828,metal,23)
    m.flat(x,h+.532,-4.55,1.538,2.917,snow,3)
   }
   flue(m,2.412,h+.943,-2.259,.845,stone)
   for(let s of [-1,1]){
    for(let j=1;j<=3;j++){
     const x=s*(1.532+(j-.5)*2.429)
     panel(m,x,.126,.284,2.373,.224,0x47473d)
     for(let u of [.349,.944,1.194])panel(m,x,u,.318,2.439,.067,iron)
     for(let i=-6;i<=6;i++)panel(m,x+i*.181,.234,.344,.046,1.207,iron)
     m.box(s*(1.532+(j-1)*2.429),.659,.327,.137,1.568,.133,iron)
     m.flat(s*(1.532+(j-1)*2.429),1.459,.327,.155,.171,snow,3)
    }
   }
   if(f.door)address(m,1.381,1.871,'10')
   downpipe(m,-w/2+.213,.206,h-.27)
  }
  if(f.i===3){
   panel(m,0,.453,.064,w-.265,h-.839,0xb49b7c,6)
   for(let s of [-1,1])for(let q=0;q<5;q++){
    const y=.869+q*step,x=s*1.964
    windowBay(m,x,y,1.201,1.459,29+(q+1)%4,.053,trim,true)
   }
   for(let q=1;q<5;q++)windowBay(m,0,.751+q*step,.951,1.609,16,.069,stone)
   door(m,0,0,.142,1.563,iron)
   canopy(m,0,2.681,2.525,metal)
   address(m,1.063,1.89,'10')
   return true
  }
 })
 // Keep the rim and the foliage in the planter's own frame.
 function conifer(m,x,y,z,w,h,seed){
  m.juniper(x,y,z,w*.49,h,seed)
 }
 // The clinic's own photograph shows a single tall bank of windows
 // across both levels, with the brick ending left of the recessed door.
 plans[196110057]=({faces,face,top})=>{
  const h=5.357,panelGrey=0x6e7781,teal=0x53c3d6
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,brick=i===0
   wall(m,f,h,brick?0xc47755:panelGrey,brick?7:10,0x54616b,.272)
   if(i===3){
    panel(m,-w*.335,.246,.035,w*.33,h-.257,0xbf7452,7,w/8.35,1.855)
    for(let j=-3;j<=4;j++){
     const x=j*1.711
     if(j===0)continue
     panel(m,x,.238,.052,.943,4.114,0x2d3539)
     panel(m,x,.323,.082,.814,3.966,0xb7cfd3,17)
     for(let q=0;q<4;q++)panel(m,x,1.978+q*.187,.098,.786,.116,q>1?teal:0xd9e4e6)
     panel(m,x,.272,.117,.052,4.018,ink)
     for(const y of [1.209,2.822,3.641])panel(m,x,y,.113,.869,.056,ink)
     const t=x+(j===-1?-.82:.82)
     if(j!==4&&j!==-1){
      m.box(t,3.391,.153,.079,.253,.107,ink)
      panel(m,t,3.314,.211,.044,.064,0xffddb4,-1)
     }
    }
    for(let j=0;j<6;j++){
     const x=(j-1.5)*1.711
     panel(m,x,.268,.044,.022,h-.337,0x48515b)
     panel(m,x,3.455,.047,1.684,.031,0x48515b)
    }
    const post=0x888f99
    panel(m,0,.045,.127,2.019,2.684,0x483e38)
    door(m,0,.019,.163,1.551,iron,true)
    for(let s of [-1,1]){
     m.box(s*1.059,1.33,.327,.218,2.671,.609,post,10)
     panel(m,s*1.058,1.341,.64,.144,.247,0x39689a)
    }
    cap(m,0,3.053,.852,2.583,.415,panelGrey)
    panel(m,0,2.654,.863,.801,.046,0xd1ebec,-1)
    m.cushion(0,3.765,.138,.997,.296,.113,teal,.101,305)
    m.cushion(0,3.765,.189,.299,1.034,.137,0x43b5d5,.11,305)
    signed(m,0,4.879,.132,4.749,.451,'АРС МЕДИКА ЦЕНТР','#394451','#6bdef5')
    for(let j=0;j<9;j++){
     const x=1.529+j*.688,y=f.g(x)
     m.cone(x,y-.077,.44,.288,.313,.356,0x595b51,7,21)
     conifer(m,x,y+.187,.44,.728,j%2?.859:1.591,j+73)
    }
   }else if(i===1){
    for(let s of [-1,1]){
     shutter(m,s*w*.232,.021,.063,3.562,2.921,0xb0b1aa)
     grille(m,s*w*.232,3.738,.054,2.563,.67)
    }
    cap(m,0,3.54,.622,w-.577,.243,stone)
    m.box(0,h+.264,-4.273,2.969,.586,1.778,stone,10)
    m.flat(0,h+.581,-4.273,3.03,1.83,snow,3)
    flue(m,3.882,h+.841,-6.947,.625,stone)
    flue(m,-4.85,h+.879,-3.22,.866,iron)
   }else{
    for(let j=-3;j<=3;j++){
     const x=j*1.889
     if(brick)shop(m,x,.354,.058,1.29,3.814,iron)
     else{
      panel(m,x,.211,.04,.031,h-.343,iron)
      grille(m,x+.588,3.85,.052,.885,.535)
     }
    }
    downpipe(m,-w/2+.24,.219,h-.243)
   }
  })
 }
 // Street elevations of the red-brick administrative buildings.
 plans[103106276]=wings(4,0xb55a45,7,0x6a5246,[3,9,10,3,7,4],[[4,7.94,.941,metal,1.91]],(m,f,h,step,N)=>{
  if(f.i!==1&&f.i!==2)return
  const w=f.L
  m.box(0,h+1.153,-.694,w+.041,2.347,1.417,0xbc634c,7)
  cap(m,0,h+2.319,.311,w+.264,.166,iron)
  panel(m,0,h-.427,.075,w,.802,ivory)
  for(let j=0;j<N;j++){
   const x=((j+.5)/N-.5)*w
   if(j)m.box(x-w/(2*N),h*.456,.087,.234,h*.898,.262,0xb55443,7)
   for(let q=0;q<5;q++){
    if(!q&&f.door&&abs(x)<1.335)continue
    windowBay(m,x,.637+q*2.479,1.063,1.455,16,.061,trim,true)
   }
  }
  if(f.door){door(m,0,0,.144,1.672,cedar,true);canopy(m,0,2.635,3.283)}
  if(f.i===1){
   m.box(w*.228,h+3.173,-2.564,2.048,3.324,2.171,burgundy,7)
   cap(m,w*.228,h+4.887,2.371,2.342,.114,metal,-3.768)
  }
  return true
 })
 plans[95935567]=wings(2,0xc9734d,6,0x736e67,{5:13,7:11,13:8,15:7,16:5,18:18,19:2,20:4},[
  [18,6.312,1.211,metal,2.766],[13,10.621,1.103,metal,2.335],[16,6.886,1.745,clay,1.962]
 ],(m,f,h,step,N)=>{
  if(![18,19,20].includes(f.i))return
  const w=f.L
  cap(m,0,h,.308,w,.174,ivory)
  panel(m,0,2.827,.047,w,.069,burgundy)
  for(let q=0;q<2;q++)for(let j=0;j<N;j++){
   const x=((j+.5)/N-.5)*w,y=q*step+.802
   if(f.door&&abs(x)<1.414&&!q)continue
   panel(m,x,y-.111,.056,1.19,1.592,ivory)
   windowBay(m,x,y,.918,1.38,16,.061,trim,true)
   for(let u=-2;u<=2;u++)panel(m,x+u*.124,y,.178,.028,1.38,iron)
  }
  if(f.door){arch(m,0,.096,.138,1.724,2.241,trim);door(m,0,0,.213,1.541,cedar)}
  return true
 })
 plans[1292672725]=wings(5,0xb75c41,7,0x8c7c69,{0:9,3:7,5:2,7:2,12:4,14:10,17:5,22:5,23:8},[
  [8,7.36,2.267,0x495654,2.19],[0,6.121,1.64,0x464e4f,1.832],[14,7.294,1.966,0x454a52,2.776],[3,12.242,2.241,0x515354,3.12]
 ],(m,f,h,step,N)=>{
  if(f.i===8){
   // Gendelya return. A gridded arch between two projecting brick bays,
   // with a continuous turned stone balustrade above the keystone.
   const sand=0xd6c6a9,slate=0x485754
   arch(m,0,.667,.126,3.234,2.305,sand,0x48545a)
   for(let j=-4;j<=4;j++){
    const x=j*.337
    panel(m,x,.689,.215,.052,2.26+Math.sqrt(2.58-x*x),ivory)
   }
   for(let j=1;j<=6;j++){
    const y=.694+j*.531
    panel(m,0,y,.229,2*Math.sqrt(2.58-max(0,y-2.971)**2),.045,ivory)
   }
   cap(m,0,5.195,1.123,4.535,.219,sand)
   cap(m,0,4.983,.847,4.271,.164,stone)
   for(let i=-9;i<=9;i++){
    const x=i*.209
    m.cone(x,5.183,.966,.083,.045,.208,ivory,6)
    m.cone(x,5.391,.966,.045,.082,.281,sand,6)
    m.cone(x,5.672,.966,.082,.051,.222,ivory,6)
   }
   m.box(0,5.952,.97,4.437,.164,.252,ivory)
   for(const s of [-1,1]){
    const x=s*3.114
    m.box(s*2.091,5.569,.933,.307,.817,.303,sand)
    m.box(s*2.091,5.933,.511,.241,.179,1.032,ivory)
    m.box(x,6.561,.261,1.921,13.314,.633,0xb05a42,7)
    for(let j=0;j<5;j++){
     windowBay(m,x,.765+j*step,1.122,1.794,27,.599,ivory,true)
     panel(m,x,1.78+j*step,.703,1.146,.053,ivory)
    }
    for(const y of [.611,5.18,10.162,13.31])cap(m,x,y,.828,2.032,.129,sand)
    m.cone(x,13.3,-.239,1.407,.465,1.584,slate,8)
    m.cone(x,14.863,-.239,.463,.041,.396,slate,8)
    for(const j of [0,1]){
     m.beam([s*(1.569+.341*j),4.271,.068],[s*(1.569+.341*j),4.966,.951],.218,sand)
     windowBay(m,s*.873,5.211+j*2.77,1.208,2.113,27,.104,ivory,true)
    }
    m.box(s*2.023,2.772,.511,.186,.513,.18,0xffdba0,-1)
    m.box(s*2.023,3.063,.504,.263,.083,.284,iron)
    m.tri([0,h,.024],[s*2.315,h,.024],[0,h+1.57,.024],0xae513c,7)
    m.beam([s*2.262,h,.1],[0,h+1.614,.1],.192,sand)
   }
   for(let j=-1;j<=1;j++)windowBay(m,j*1.231,10.692,.871,1.69,27,.071,ivory,true)
   cap(m,0,h,.387,4.476,.165,sand)
   oculus(m,0,h+.525,.132,.344,sand)
   return true
  }
  if(![3,5,7,14].includes(f.i))return
  const w=f.L
  for(let q=0;q<N;q++)for(let j=0;j<5;j++){
   const x=((q+.5)/N-.5)*w
   if((f.i===3||f.door)&&abs(x)<1.637&&j<2)continue
   windowBay(m,x,.695+j*step,1.041,1.604,16,.017,ivory,true)
  }
  if(f.i===3){
   // The stepped attic over the street portal rises above the roof.
   const sand=0xc6bbac
   panel(m,0,.531,.023,w,2.412,0xac5440,7,w/3.15,.85)
   for(const y of [2.93,5.69,8.124,10.889]){
    panel(m,0,y,.077,w,.073,0x93604b)
    panel(m,0,y+.078,.087,w,.043,0xbf7056)
   }
   for(let j=0;j<4;j++){
    const span=5.781-j*1.127,y=h+j*.432
    m.box(0,y+.216,-.034,span,.452,.569,0xae563f,7)
    panel(m,0,y+.387,.264,span+.115,.082,sand)
    for(const side of [-1,1]){
     const x=side*(span*.5-.183)
     m.box(x,y+.47,.082,.281,.686,.35,0x8e4533,7)
     panel(m,x,y+.76,.273,.342,.071,sand)
    }
   }
   for(const x of [-1.492,0,1.492]){
    panel(m,x,h-.79,.295,.578,1.571,0x443c35)
    panel(m,x,h-.701,.311,.475,1.421,0x909b9d,16)
    panel(m,x,h-.73,.327,.055,1.484,ivory)
   }
   for(const s of [-1,1]){
    panel(m,s*1.518,3.892,.131,.205,h-3.982,0x84392d,7)
    panel(m,s*1.294,3.729,.358,.295,1.272,sand,21)
    cap(m,s*1.298,4.889,.545,.452,.119,sand)
   }
   cap(m,0,5.061,.547,3.471,.167,sand)
   for(let j=-5;j<=5;j++)panel(m,j*.29,4.976,.532,.116,.221,sand)
  }
  cap(m,0,8.024,.189,w,.092,ginger)
  cap(m,0,h-.381,.264,w,.188,clay)
  if(f.i===3||f.door){
   const drop=min(0,f.g(0)+.404)
   for(let s of [-1,1]){
    m.box(s*1.092,1.702+drop/2,.149,.365,3.345-drop,.373,ivory)
    cap(m,s*1.092,3.311,.41,.591,.176,stone)
    m.beam([s*1.218,4.637,.179],[0,5.21,.179],.141,trim)
   }
   arch(m,0,drop+.089,.123,1.936,2.53,ivory)
   windowBay(m,0,3.592,.906,.986,16,.091,ivory,true)
   if(f.i===3){
    for(const s of [-1,1]){
     panel(m,s*.765,3.604,.168,.561,.971,0x9ca5ae,16)
     panel(m,s*.764,3.598,.184,.049,.982,ivory)
    }
    panel(m,0,3.592,.178,2.121,.064,ivory)
   }
   door(m,0,drop,.228,1.827,cedar)
   m.approach(0,drop+.058,.553,2.031,stone)
  }
  return true
 })
 // Gendelya and Ushakova.
 plans[103106259]=wings(3,0xcead73,6,0x985442,{0:4,2:4,3:9,5:14},[
  [5,6.295,1.108,0x8e5846,2.41],[0,6.242,1.175,0x8e5846,2.69]
 ],(m,f,h,step,n)=>{
  if(f.i!==5)return
  const w=f.L
  panel(m,0,5.721,.024,w,h-5.786,0xdfd7bd,6,5,.588)
  panel(m,w*.321,.377,.027,w*.358,2.427,0xb7bca9)
  panel(m,w*.321,-f.low,.041,w*.358,f.low+.516,0x496a86)
  panel(m,0,.409,.045,5.844,2.194,0xb2a193,7)
  panel(m,0,.351,.053,1.915,2.178,burgundy)
  for(let j=0;j<n;j++)for(let q=0;q<3;q++){
   const x=((j+.5)/n-.5)*w
   if(!q&&abs(x)<1.618)continue
   windowBay(m,x,.744+q*step,1.117,1.48,30,.038,trim,true)
  }
  door(m,0,0,.126,1.188,cedar)
  return true
 })
 plans[96069473]=wings(3,0xd4cbb0,6,0x797366,{0:6,3:5,8:6},[],(m,f,h,step)=>{
  if(f.L>4.5)for(let y of [2.841,5.405,h-.18])cap(m,0,y,.169,f.L,.111,trim)
 })
 // Ushakova 7. Both floors behind the iron fence can be seen
 // from the bend at number 6. The gate is set back for the game path.
 plans[234866242]=wings(2,0xe6be59,6,0x746864,[2,3,2,3],[[3,4.91,1.39,0xb63b3f,1.985]],(m,f,h)=>{
  cap(m,0,2.733,.149,f.L,.112,0xa67841)
  cap(m,0,h-.034,.179,f.L,.194,0x754028)
  downpipe(m,f.L/2-.117,.243,h-.146,0x744934)
  if(f.i!==3)return
  for(const d of [-1,1]){
   for(let j=0;j<12;j++)m.box(d*(1.213+j*.171),.872,.747,.047,1.944,.048,iron)
   for(let y of [.182,1.562])m.box(d*2.174,y,.747,2.004,.047,.049,iron)
  }
 })
 // The camera on Ushakova catches the east wall of Bramsa 16 beyond
 // No. 5. The other elevations continue the muted rose finish. Both
 // wings of the L have red ridges, including the projecting south end.
 plans[294785378]=wings(3,0xd2958a,6,0x695e59,[2,7,1,2,4,9],
  [[5,6.657,2.518,0xa54e3f,3.115],[4,6.04,2.307,0xaf5845,2.778,7.281,1.721]],(m,f,h,step,n)=>{
   const w=f.L
   cornice(m,w,h,0xdabdb1)
   panel(m,0,2.959,.047,w,.124,0xc17e70)
   for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*(w-.344)
    for(let j=0;j<3;j++){
     const y=.808+j*step,wide=1.191
     if(!j&&f.door&&abs(x)<1.342)continue
     panel(m,x,y-.146,.059,wide+.294,1.915,0xe5c2b5)
     windowBay(m,x,y,wide,1.574,j===1&&i===2?12:29+(j+i)%3,.058,ivory,true)
     brickSill(m,x,y,wide+.022,trim,.163)
    }
   }
   for(let s of [-1,1]){
    panel(m,s*(w/2-.155),.155,.055,.244,h-.512,0xc9857d)
    if(w>9)downpipe(m,s*(w/2-.257),.168,h-.158,0x643a36)
   }
   if(f.door){
    door(m,0,0,.07,1.537,cedar)
    address(m,1.275,1.873,'16')
    canopy(m,0,2.577,2.68,0x743c35,.628)
    for(let x of [-4.94,5.878])flue(m,x,h+2.787,-3.069,.582,0x9b503d)
   }
   return true
  })
 // Full-height shop entrance with the handle projected away from the glass.
 function pairedGlass(m,w,h,frame,texture){
  panel(m,0,.011,.113,w,h,frame)
  for(const s of [-1,1]){
   const x=s*w*.249
   panel(m,x,.117,.132,w/2-.117,h-.203,0xbbc5c6,texture)
   panel(m,x,h-.601,.157,w*.5,.087,frame)
   for(let y of [.812,1.311])m.box(.113*s,y,.197,.038,.051,.157,brass)
   m.cushion(.113*s,1.06,.269,.044,.535,.047,brass,.012,306)
  }
  m.tread(0,.043,.167,w+.184,.113,.342,stone,21)
 }
 // A flattened arch as on the restaurant doors.
 function archedHead(m,x,y,z,w,h,shade){
  const pt=(i,d,k)=>[x+w*.5*d*cos(i*PI/10),y+h*d*sin(i*PI/10),z+k]
  for(let i=0;i<10;i++){
   m.tri([x,y,z],pt(i,1,0),pt(i+1,1,0),shade)
   m.quad(pt(i,1,.022),pt(i,1.098,.022),pt(i+1,1.098,.022),pt(i+1,1,.022),ink)
  }
  panel(m,x,y-.039,z+.054,w+.091,.079,iron)
 }
 // No. 3A. The row of dormers, two beige storeys and charcoal base
 // follow the 2021 panorama. The arched shopfront opened later.
 plans[1292667953]=({faces,face,top})=>{
  const h=8.391,base=0x636463,paint=0xe6cfb7
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,paint,6,base,2.815)
   panel(m,0,2.81,.089,w,.129,0xa79a8a)
   cap(m,0,3.006,.261,w+.04,.121,trim)
   cornice(m,w,h,0xb19c85)
   if(f.i===5)return // directly against No. 5
   if(f.i!==6){
    for(let j=0;j<floor(w/1.82);j++){
     const x=w*((j+.5)/floor(w/1.82)-.5)
     for(let q=0;q<2;q++)windowBay(m,x,3.585+q*2.365,1.113,1.476,31,.047,iron,true)
    }
    if(f.i===0){
     panel(m,0,.039,.081,1.925,2.271,ink)
     door(m,0,.081,.114,1.805,iron,true)
     archedHead(m,0,2.303,.135,1.88,.355,0x423e37)
     downpipe(m,w/2-.231,.202,h-.257)
    }
    if(f.i===2){
     shutter(m,0,.021,.072,2.304,2.201,metal)
     condenser(m,-2.208,2.193,.114)
    }
    return
   }
   // The front slope is terminated by dormer boxes with small stepped
   // caps. Their section closes the gap to the snow plane at the back.
   pitched(m,w,h,6.629,2.088,0x524743,0,paint)
   for(let i=0;i<7;i++){
    const x=(i-3)*w/7
    for(let q=0;q<2;q++){
     const y=3.506+q*2.44
     windowBay(m,x,y,1.158,1.61,(q===1&&i===1)?12:16,.028,0x86695a,true)
     panel(m,x,y,.126,.047,1.611,iron)
     brickSill(m,x,y,1.146,trim)
    }
    // Segmental pediment over a narrow dormer.
    const z=-.461
    m.box(x,h+.692,z-.984,1.504,1.579,1.962,0x775d4d,23)
    panel(m,x,h+.078,z+.021,1.512,1.484,paint)
    windowBay(m,x,h+.177,1.055,1.15,i===4?12:16,z+.064,iron,true)
    m.tri([x-.836,h+1.499,z+.037],[x+.836,h+1.499,z+.037],[x,h+1.916,z+.037],0xa37e60)
    for(let s of [-1,1]){
     m.quad([x+.885*s,h+1.526,z+.107],[x,h+1.945,z+.107],[x,h+1.945,-3.101],[x+.885*s,h+1.526,-3.101],0xb3ada4,3)
     m.beam([x+.891*s,h+1.518,z+.106],[x,h+1.933,z+.106],.094,trim)
    }
    m.box(x,h+1.494,z+.064,1.708,.093,.203,trim)
    m.beam([x,h+1.971,z+.053],[x,h+1.971,-3.078],.091,snow)
   }
   for(let x of [-6.954,1.175,6.968])downpipe(m,x,.244,h-.181,0x53433e)
   for(const x of [-4.15,2.411])condenser(m,x,5.468,.171)
   cap(m,0,5.64,.196,w,.095,0xe3ccb6)
   // East of the door the solid wall has a small service hatch.
   panel(m,-5.693,.068,.071,1.862,2.224,0x454947,10)
   panel(m,-5.693,.134,.093,1.653,2.079,base,10)
   grille(m,-3.274,1.262,.072,1.092,.806)
   for(let j=0;j<4;j++){
    const x=j*1.866
    if(!j){
     pairedGlass(m,1.567,2.271,iron,35)
     m.label(0,2.427,.189,1.051,.193,'TUTTO','#ead8ae','#474746',0,'metal')
    }else{
     panel(m,x,.199,.048,1.584,2.084,ink)
     panel(m,x,.257,.081,1.483,1.913,j===2?0xf9d3a6:0xd4c4a4,j===2?35:36)
     panel(m,x,.197,.133,.067,2.078,ink)
     cap(m,x,.241,.274,1.673,.094,stone)
    }
    archedHead(m,x,2.281,.071,1.557,.328,0x514b45)
    panel(m,x,2.261,.148,1.584,.049,0xb6ab99)
    const X=x-.929
    m.cushion(X,1.793,.148,.118,.334,.125,ink,.034,306)
    for(let s of [-1,1])m.glow(X,1.795+s*.211,.179,.331,0xffca8a)
   }
   for(let q=0;q<2;q++)cap(m,0,.13-.067*q,.479+.184*q,2.134+.198*q,.099,stone)
   m.cone(-1.361,.042,.493,.276,.36,.594,0xbfb8a5,10,21)
   m.cone(-1.361,.631,.493,.332,.314,.043,snow,10,3)
   conifer(m,-1.361,.585,.493,.94,1.538,34)
   // Folded winter awning, with supporting arms against the stone.
   cap(m,3.591,2.932,.49,5.644,.149,iron)
   for(let x of [1.044,3.715,6.158])m.beam([x,2.493,.19],[x,2.841,.432],.065,iron)
  })
 }
 plans[95935537]=wings(3,0xe3c7ac,6,0xb56550,[7,3,7,2],[[0,7.715,1.617,0x745d56,2.737]],(m,f,h,step,n)=>{
  if(f.i)return
  const w=f.L
  panel(m,0,.504,.043,w,3.257,0xcf8669,6,4,.763)
  cap(m,0,3.643,.422,w,.294,ivory)
  cap(m,0,3.797,.297,w,.134,stone)
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   for(let q=1;q<=2;q++){
    const y=.809+q*step
    panel(m,x,y+.161,.088,1.443,1.592,ivory)
    panel(m,x,y+.237,.106,1.328,1.449,0xa7babf,16)
    panel(m,x,y+.207,.123,1.478,.067,ivory)
    for(let d of [-.341,.341])panel(m,x+d,y+.241,.174,.059,1.423,ivory)
    panel(m,x,y+.225,.176,1.379,.092,ivory)
    cap(m,x,y+1.794,.208,1.587,.108,trim)
   }
   if(j===0||j===n-1){
    const g=f.g(x)
    arch(m,x,g+.084,.144,1.906,2.315,0xe1b293)
    door(m,x,g,.229,1.636,j===0?ivory:cedar,true)
    if(j===0){
     for(let q=-3;q<=3;q++)panel(m,x+q*.219,g+2.301,.21,.038,.771-.09*abs(q),cedar)
     panel(m,x,g+2.192,.357,1.893,.286,0x272b27)
     for(let q=0;q<16;q++)panel(m,x-.799+q*.101,g+2.319,.365,.058,.055,0x76bd95)
     panel(m,x-.416,g+.61,.343,.412,.693,ivory)
     panel(m,x+1.092,g+1.139,.061,.266,.529,ivory)
    }else{
     panel(m,x,g+2.248,.336,1.845,.348,0x965934)
     panel(m,x,g+2.211,.348,1.577,.093,0x9ca760)
     panel(m,x,g+2.714,.212,.53,.398,cedar)
    }
   }else{
    panel(m,x,1.198,.099,1.109,1.641,ivory)
    panel(m,x,1.28,.116,1.012,1.531,0xbec1bd,17)
    panel(m,x,1.287,.142,.074,1.447,ivory)
    panel(m,x,1.199,.178,1.191,.094,trim)
    // Shutters above the low hatches, with a lightly moulded panel between.
    const bottom=max(.134,f.g(x)+.11)
    panel(m,x,bottom,.077,1.013,.573,0x493729)
    panel(m,x,.771,.079,.725,.386,ivory)
    for(let q=0;q<7;q++){
     panel(m,x,2.216+q*.081,.182,1.054,.073,0x544238)
     panel(m,x,bottom+.035+q*.071,.099,.917,.056,0x664c39)
    }
    for(let d of [-.437,.437])panel(m,x+d,1.061,.124,.103,.189,ivory)
    const u=x-w/(2*n)
    m.cone(u,.233,.107,.232,.203,3.118,ivory,8)
    panel(m,u,.089,.129,.474,.197,0x745348)
    cap(m,x-w/(2*n),3.369,.451,.644,.186,stone,-.084)
   }
  }
  return true
 })
 plans[1292667952]=wings(4,0xd3cabc,6,0x89857d,{0:4,1:7,5:2,7:7,9:4,11:5},[
   [1,8.094,1.213,0xcac7bf,3.601],[7,7.512,1.289,0xcac7bf,3.388]
 ],(m,f,h,step,n)=>{
  if(![0,1,7].includes(f.i))return
  const w=f.L
  panel(m,0,.509,.031,w,2.677,0xaaa79f,21,w/4,.766)
  for(let j=0;j<7;j++){
   panel(m,0,.625+j*.33,.046,w,.021,ivory)
   for(let k=1;k<2*n;k++)panel(m,(k/(2*n)-.5)*w,.645+j*.33,.048,.019,.312,ivory)
  }
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   for(let q=0;q<3;q++){
    if(q===0&&f.door&&abs(x)<1.492)continue
    windowBay(m,x,.719+q*step,1.134,1.681,16,.051,ivory,true)
    if(!q){
     panel(m,x,.338,.095,1.157,.279,0x8e8070)
     panel(m,x,.371,.097,1.078,.207,0xb6ac9c)
     panel(m,x,1.923,.177,1.136,.055,ivory)
    }
    if(q>0){
     panel(m,x,q*step+.273,.075,.993,.269,stone)
     panel(m,x,q*step+.307,.089,.849,.182,trim)
    }
   }
   arch(m,x,h-1.339,.078,.764,.674,ivory,0x9ca8a7)
  }
  for(const y of [3.024,h-1.933,h])cap(m,0,y,.296,w+.07,.159,ivory)
  if(f.door){door(m,0,0,.087,1.421,cedar,true);canopy(m,0,2.483,2.452,burgundy)}
  if(!f.i)balcony(m,0,5.605,3.327,trim,false,true)
  return true
 })
 plans[294785377]=wings(5,0xc55d41,6,0x65443e,{0:2,1:15,2:1,5:13},[],(m,f,h)=>{
  if(f.L>7){
   cap(m,0,2.929,.169,f.L,.138,trim)
   panel(m,0,h-2.353,.031,f.L,.164,0xcbb59e)
  }
 })
 plans[1292667951]=wings(4,0xacc28b,6,0x807d72,{5:9,7:4,11:6,14:8,15:6,16:5,24:11},[
  [5,6.174,1.976,0x526962,1.507],[14,6.728,1.428,0x8d4936,2.491]
 ],(m,f,h)=>{
  if([14,15,16,19,20,21,22].includes(f.i))panel(m,0,.596,.019,f.L,h-.831,0xbb6848,7,f.L*.326,h*.407)
  if(f.i===5){
   // Lime rendered wing on Ushakova. Paired white pilasters continue
   // through the intermediate belt, with shallow lintels above each sash.
   for(let s of [-1,1])for(let x of [.186,.46])panel(m,s*x*f.L,.388,.092,.454,h-.524,ivory)
   for(let y of [2.763,5.296,7.898,h-.211])panel(m,0,y,.104,f.L,.159,ivory)
   for(let j=-4;j<=4;j++)for(let q=1;q<=3;q++){
    const x=j*f.L/9,y=q*2.564+.729
    for(let s of [-1,1])panel(m,x+s*.682,y-.036,.116,.104,1.51,ivory)
    panel(m,x,y+1.393,.119,1.613,.122,ivory)
    panel(m,x,y+1.518,.117,.467,.112,ivory)
   }
  }
  if(f.i===5)for(let j=-2;j<=2;j++){
   m.box(j*3.936,h+.551,-1.052,1.396,1.104,1.687,trim)
   windowBay(m,j*3.936,h+.153,.89,.741,16,-.209,ivory)
   cap(m,j*3.936,h+1.174,1.92,1.555,.133,0x526962,-1.857)
  }
 })
 plans[294785385]=wings(4,0x924e3f,6,0x595757,{0:14,1:13,2:5,4:5,6:5,7:12},[],(m,f,h,step,n)=>{
  const w=f.L
  if(w<6)return
  cap(m,0,h-.171,.234,w,.214,trim)
  cap(m,0,2.769,.221,w,.168,trim)
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   panel(m,x,2.837,.018,1.465,4.991,0xd3b180,6)
   cap(m,x,7.972,.186,1.648,.106,trim)
  }
  if(f.i===4){
   for(let i=-2;i<=2;i++){
    const x=i*2.166
    m.cone(x,2.718,.183,.367,.304,h-3.177,ivory,9)
    cap(m,x,h-.329,.813,.887,.234,trim,-.162)
   }
  }
 })
 // Prospekt Mira and the forecourt by the library.
 plans[1121205567]=wings(1,0x939698,11,metal,[0,0,0,0],[],(m,f,h)=>{
  const w=f.L
  if(!(f.i%2)){
   panel(m,0,.287,.058,w-.578,2.067,0x566976,17)
   door(m,.839,0,.101,1.119,cedar,true)
  }
  cap(m,0,h,.4,w+.247,.386,stone)
  return true
 })
 plans[111099680]=wings(4,0xc6b894,7,0x928979,[6,2,6,2],[],(m,f,h)=>{
  if(f.i!==2)return
  const w=f.L
  for(let j=0;j<7;j++){
   const x=(j-3)*w/7
   for(let q=0;q<4;q++){
    if(!q&&j<=4)continue
    windowBay(m,x,.938+2.519*q,1.313,1.206,30,.035,trim,true)
   }
  }
  panel(m,0,0,.098,4.417,2.588,0x60584a,6)
  door(m,0,0,.179,1.943,0x593e32)
  cap(m,0,2.814,.914,4.612,.286,trim)
  for(const s of [-1,1])m.box(s*2.081,1.276,.436,.371,2.557,.853,stone)
  signed(m,0,3.101,.219,3.556,.371,'ИНСТИТУТ')
  for(let s of [-1,1]){
   panel(m,s*2.081,.091,.872,.387,1.08,0x978e7c,21)
   foundationShrubs(m,s*4.838,0,.438,4,.726,1.448)
  }
  return true
 })
 plans[132325339]=wings(4,0xc0ad7e,7,0x735547,{1:5,2:0,4:2,6:7,8:6,12:10},[
  [2,7.351,1.164,0x686663,1.169,15.857,-32.63],[2,6.304,1.411,0x965c44,0,22.233,-13.549],
  [2,6.422,1.217,0x786864,0,23.034,9.085],[2,7.773,1.171,0x635d58,1.643,20.134,30.612]
 ],(m,f,h)=>{
  if(f.i!==2)return
  const w=f.L
  // East (3A) is yellow brick above brown tile. Widths decrease towards
  // the entrance at the far end of the shared footprint.
  for(let j=0;j<8;j++){
   const X=(j-3.5)*w/8,W=w/8
   panel(m,X,.474,.021,W,h-.711,j<3?0xc2aa76:j<5?0xb5a581:0xc2b8a2,j<5?7:6,W/3.5,h/3.6)
   panel(m,X,.207,.04,W,2.524,j<3?0x775343:0x96857a,7,W/3,.762)
   for(let t=0;t<4;t++)for(let q=0;q<4;q++){
    const x=X+(q-1.5)*W/4
    if(t===0&&(q===2&&j%2===1||abs(x)<1.569))continue
    windowBay(m,x,.794+t*2.529,1.578,1.293,29+(q*3+t)%4,.036,trim)
   }
   if(j%2===1){
    const x=X+W*.125
    door(m,x,f.g(x),.094,1.321,cedar,true)
    canopy(m,x,f.g(x)+2.628,1.798,burgundy)
   }
   if(j!==4)downpipe(m,X-W/2+.116,.375,h-.079)
  }
  door(m,0,0,.119,1.62,cedar)
  canopy(m,0,2.628,2.234)
  cap(m,0,2.777,.171,w,.156,stone)
  return true
 })
 // The museum opens into a narrow court through the older house. The
 // street-facing glass is lit by a string of bulbs above the passage.
 // The game still uses the long southern wall for its locked entrance.
 plans[1385742344]=({faces,face,top})=>{
  const h=5.929,brick=0xecddbd,black=0x1e2529
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,brick,37,0x897d6d,.157)
   panel(m,0,.156,.023,w,h-.321,brick,37,w*.635,h*.688)
   panel(m,0,h-.204,.059,w,.218,black)
   cap(m,0,h+.029,.249,w+.088,.066,metal)
   if(f.i%2){
    panel(m,0,.098,.047,w,2.351,0x585954,10)
    windowBay(m,0,3.83,w-.912,.816,17,.052,iron)
    return
   }
   const court=f.i===2
   // The centre lights span four slim panes on each level. The
   // bricks of the lintel are laid upright between the black rails.
   const opening=4.769
   for(let j=0;j<2;j++){
    const y=.097+j*2.965,H=j?2.505:2.396
    panel(m,0,y,.048,opening,H,black)
    for(let i=0;i<4;i++){
     if(!j&&(i===1||i===2))continue
     const x=(i-1.5)*1.157
     panel(m,x,y+.095,.076,1.076,H-.194,!j&&i===0?0xffdb9c:0x9ca5a5,!j?(i===0?35:34):36)
    }
    panel(m,0,y+H-.622,.105,opening,.093,black)
    panel(m,0,y+H-.099,.119,opening,.106,black)
   }
   pairedGlass(m,2.332,2.392,black,34)
   for(let s of [-1,1]){
    const x=s*1.729
    for(let j=0;j<4;j++)panel(m,x,.926+j*.157,.153,.358+.096*(j%3),.038,0xdedbc8)
    panel(m,x,1.643,.159,.721,.038,0xf5ebd2)
   }
   panel(m,0,2.449,.067,opening,.578,brick)
   for(let i=-21;i<=21;i++)panel(m,i*.108,2.476,.082,.021,.526,0x928674)
   m.label(0,2.761,.139,2.561,.346,'ДОМ КИТОБОЯ','#e8d4ff','#665071',0,'glass')
   for(let s of [-1,1]){
    panel(m,s*1.86,2.748,.132,.854,.021,0xffddb4,-1)
    panel(m,s*1.86,2.807,.128,.542,.021,0xf5c49e,-1)
   }
   // The black rain pipe separates a flush blind wall from the entrance.
   downpipe(m,2.671,.159,h-.028,black)
   for(let s of [-1,1]){
    const x=s*6.92
    panel(m,x,-.016,.031,2.987,2.647,0x4a4b4d,10)
    panel(m,x,3.829,.054,2.438,.679,black)
    panel(m,x,3.927,.091,2.286,.498,0xadc2c4,17)
    for(let t of [-1,1])panel(m,x+t*.379,3.837,.121,.056,.627,black)
    panel(m,x,1.056,.063,.952,1.207,ink)
    panel(m,x,1.103,.084,.813,1.091,0xb7c7c1,17)
   }
   for(let q=0;q<(court?2:1);q++){
     const z=.528+q*.892,y=3.246+.085*q
     const pt=i=>[i*.639,y+i*i*.014,z]
     for(let end of [-7,7]){
     const [x,t]=pt(end)
     m.beam([x,t,.028],[x,t,z+.04],.052,ink)
     m.beam([x,t-.32,.026],[x,t,z*.892],.044,iron)
    }
    for(let j=-7;j<7;j++){
      m.beam(pt(j),pt(j+1),.019,black)
      const [x,t]=pt(j)
      m.cone(x,t-.118,z,.039,.037,.103,ink,5)
      m.box(x,t-.145,z,.071,.093,.076,0xffdc9e,-1)
      m.glow(x,t-.132,z,.28,0xffcb84)
     }
   }
   if(!court){
    // A tall courtyard lantern, with a square sloping hood.
    const x=3.316,z=.407
    m.cone(x,0,z,.116,.061,.649,ink,7)
    m.cone(x,.623,z,.063,.052,2.868,ink,7)
    m.cone(x,3.443,z,.127,.218,.36,0xfcd196,4,-1)
    for(let i=0;i<4;i++)m.beam([x+.124*cos(i*PI/2),3.449,z+.124*sin(i*PI/2)],[x+.224*cos(i*PI/2),3.836,z+.224*sin(i*PI/2)],.031,ink)
    m.cone(x,3.809,z,.314,.048,.193,black,4)
    m.cone(x,3.833,z,.316,.025,.201,snow,4,3)
    m.glow(x,3.596,z,.756,0xffd697)
   }
  })
 }
 plans[132325341]=wings(4,0xc7ac78,6,0x884735,[2,6,4,0,2,1],[],(m,f,h,step,n)=>{
  if(f.i!==1)return
  const w=f.L
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   for(let q=0;q<4;q++){
    if(!q&&abs(x)<2)continue
    windowBay(m,x,.941+q*step,1.332,1.39,29+(j+q)%4)
   }
  }
  for(let x of [-4.732,0]){
   door(m,x,f.g(x),.106,1.607,cedar)
   canopy(m,x,2.689,2.481,stone)
   stoop(m,x,.112,2.317,0x895440)
  }
  return true
 })
 plans[132325338]=wings(4,0xa88470,7,0x5c595a,{0:2,1:2,2:16,3:3,4:16,5:4},[],(m,f,h,step,n)=>{
  const w=f.L
  if(f.i===5||!f.i){
   m.box(0,h+1.123,-2.116,w,2.511,4.315,0xdedacc,6)
   cap(m,0,h+2.461,.246,w+.216,.207,trim)
  }
  if(f.i!==4)return
  for(let j=0;j<n;j++){
   const x=w*((j+.5)/n-.5)
   panel(m,x,h-.402,.057,.247,.184,iron)
   for(let q=1;q<=3;q++){
    windowBay(m,x,q*step+.744,1.344,1.42,30,.037,trim,true)
    if(q<3&&[1,4,8,11,15].includes(j))balcony(m,x,q*step+.37,1.81,metal,false,true)
   }
   if(abs(x)>1.63){
    const sill=max(.163,sillGrade(m,x,.039,w/n-.113,f.datum)+.168)
    shop(m,x,sill,.039,w/n-.113,2.236-sill,metal)
   }
  }
  cap(m,0,2.984,.37,w,.711,0x414f5d)
  door(m,0,0,.096,1.714,iron,true)
  signed(m,0,2.617,.385,3.862,.413,'БАНК')
  for(let s of [-1,1]){
   const X=s*(w/2-.514)
   m.cone(X,2.188,-.161,1.312,1.312,.71,iron,14)
   m.cone(X,2.884,-.161,1.433,.312,.693,0x445661,14)
  }
  return true
 })
 plans[175378349]=wings(1,0xd2c7af,6,0x746e67,[4,1,3,1],[[0,6.178,1.886,0x48515d]],(m,f)=>{
  if(f.i!==0)return
  for(let s of [-1,1])shop(m,s*3.556,.604,.044,3.657,1.942,metal)
  door(m,0,0,.114,1.691,cedar,true)
  canopy(m,0,2.759,2.516)
  stoop(m,0,.077,2.294)
  return true
 })
 // Kvartal west of General Galitsky. The two long wings of the office
 // meet on Gvardeysky. Across the rear yard sits a much lower brick shed.
 plans[148061693]=wings(5,0xded1b5,6,0x754f44,[11,14,2,17,14,2],[],(m,f,h,step,n)=>{
  if(f.i!==3&&f.i!==4)return
  const w=f.L
  panel(m,0,.417,.027,w,2.653,0xb76659,6,w/6,.662)
  for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*w
   for(let j=0;j<5;j++){
    if(!j&&(f.door&&abs(x)<1.7||f.i===3&&i===1))continue
    const y=.876+j*step
    windowBay(m,x,y,1.916,1.666,16,.049,trim,true)
    for(let s of [-1,1])panel(m,x+s*.47,y,.155,.052,1.66,trim)
   }
  }
  if(f.i===3){
   door(m,0,0,.111,1.726,cedar,true)
   const x=1.5*w/n-w/2
   door(m,x,f.g(x),.167,1.636,cedar,true)
   stoop(m,x,f.g(x)+.169,3.612)
   const pt=(i,z)=>[x+2.437*cos(i*PI/12),2.579+.563*sin(i*PI/12),z]
   for(let i=0;i<12;i++){
    m.quad(pt(i,.061),pt(i,1.39),pt(i+1,1.39),pt(i+1,.061),0x6a685a,10)
    m.beam(pt(i,1.411),pt(i+1,1.411),.072,iron)
   }
   for(let s of [-1,1])m.box(x+s*2.284,1.34,.885,.061,2.718,.061,iron)
   for(let j=-4;j<=4;j++)m.box(x+j*.722,h+.662,-.875,.054,1.29,.061,iron)
   signed(m,x,h+1.143,-.773,6.618,.736,'ГАЗАВТОМАТИКА')
  }
  return true
 })
 plans[148061692]=wings(5,0xcfcbc2,11,0x726760,[17,1,17,2],[],(m,f,h)=>{
  if(f.i===1)panel(m,2.654,h-1.806,.043,.639,.351,iron,23)
 })
 plans[601604487]=wings(1,0xa7583f,7,0x624f49,[11,2,11,1],[],(m,f,h,step,N)=>{
  if(f.i!==0&&f.i!==2)return
  const w=f.L
  for(let q=0;q<N;q++){
   const x=w*((q+.5)/N-.5)
   if(f.door&&abs(x)<1.61){door(m,0,f.g(0),.081,1.997,iron);continue}
   const sill=max(.604,sillGrade(m,x,.079,1.183,f.datum)+.29)
   windowBay(m,x,sill,1.183,2.806-sill,17,.018,iron)
   panel(m,x,1.811,.097,1.154,.071,iron)
  }
  return true
 })
 // Supermarket deck, the optic shop, restaurant and two tiers of Hermes
 // on Sovetsky. All four have materially different street sections.
 plans[1053096493]=({faces,face,top})=>{
  const h=6.512
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,publicSide=i<=4||i>=17
   wall(m,f,h,publicSide?iron:0x66585a,publicSide?10:7)
   if(!publicSide){
    if(f.door){door(m,0,0,.048,1.836,metal);canopy(m,0,2.624,2.62)}
    if(w>5.1)for(let q=0;q<floor(w/2);q++)panel(m,(q+.5)*w/floor(w/2)-w/2,4.894,.049,1.489,.591,metal,23)
    return
   }
   const n=max(1,Math.round(w/2.431))
   panel(m,0,4.423,.04,w,1.955,ink)
   for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*w
    shop(m,x,.337,.083,w/n-.113,2.618,iron)
    m.box(x-w/(2*n),3.207,.168,.132,6.418,.236,metal,10)
   }
   cap(m,0,h,.944,w+.144,.244,iron)
   panel(m,0,3.008,.144,w,1.22,0x423e41,11)
   if(!i){
    for(let s of [-1,1])m.box(s*1.257,2.697,.297,.374,5.396,.498,0xb62726)
    m.box(0,5.183,.291,2.799,.425,.503,0xcf3128)
    door(m,0,0,.229,2.179,metal,true)
    signed(m,0,h+.317,-.211,6.861,.678,'EUROSPAR','#a62f28')
   }
   if(i===17)signed(m,0,3.594,.251,5.986,.614,'ПЕКАРНЯ')
  })
 }
 plans[171988363]=({faces,face,top})=>{
  const h=8.146
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x6d5650,7)
   panel(m,0,5.163,.041,w,2.849,0xc0ad8e)
   if(w>1.3){
    shop(m,0,.213,.053,w-.219,2.391,iron)
    shop(m,0,3.107,.046,w-.183,1.864,metal)
    shop(m,0,5.838,.054,w-.288,1.591,trim)
    cap(m,0,h,.451,w+.146,.186,metal)
    if(f.i>=4&&f.i<=8){
     panel(m,0,2.908,.149,w,.159,0x5b4c46)
     panel(m,0,5.094,.139,w,.132,0x735649)
     panel(m,0,5.487,.118,w,.146,0x745a4c)
    }
    if(f.i===7){
     door(m,0,0,.143,1.559,iron,true)
     signed(m,0,3.925,.197,3.828,.796,'ОПТИКА','#4c4143')
    }
   }
  })
 }
 plans[171988364]=wings(2,0x725441,10,iron,{7:3,8:4,9:3},[],(m,f,h)=>{
  const w=f.L
  if(w<1.6)return true
  const n=Math.ceil(w/2.656)
  for(let j=0;j<n;j++){
   const x=((j+.5)/n-.5)*w
   if(!f.door||abs(x)>1.757)shop(m,x,.214,.052,w/n-.126,2.139,iron)
   if(w>4)shop(m,x,2.937,.051,w/n-.118,2.057,iron)
  }
  cap(m,0,h,.429,w+.167,.211,iron)
  cap(m,0,2.693,.331,w,.188,metal)
  if(f.i===9){
   panel(m,0,2.685,.189,w*.362,2.337,ivory)
   signed(m,0,3.763,.221,2.033,.481,'КАФЕ')
  }
  if(f.door){door(m,0,0,.181,1.674,iron,true);canopy(m,0,2.684,2.652)}
  return true
 })
 plans[1163328421]=({faces,face,top})=>{
  top(.124)
  for(const f of faces)face(f,m=>{
   const w=f.L
   panel(m,0,-f.low,0,w,.153+f.low,stone,21)
   const sections=f.i===1?[[-w/2,-.696],[.696,w/2]]:[[-w/2,w/2]]
   for(const [a,b] of sections){
    const L=b-a,x=(a+b)/2,N=Math.ceil(L/.355)
    m.box(x,.328,.016,L,.406,.147,0x88847b,21)
    for(let j=0;j<=N;j++){
     const X=a+j*L/N
     m.box(X,.803,.036,.034,.557,.035,iron)
     if(j===N)continue
     for(let v of [-1,1])m.beam([X,.798+v*.193,.043],[X+L/N,.798-v*.193,.043],.028,iron)
    }
    cap(m,x,1.077,.132,L,.058,iron)
   }
   if(f.i===1){
    for(let s of [-1,1]){
     const x=.704*s
     m.box(x,1.033,.052,.098,2.088,.102,iron)
     m.box(x,2.024,.049,.223,.126,.214,0xe8cda3,-1)
     cap(m,x,2.194,.367,.364,.123,iron,-.101)
     m.glow(x,1.987,.171,.39,0xe7be86)
     m.box(.312*s,.684,.081,.063,1.006,.039,iron)
    }
    panel(m,0,.134,.109,1.314,.413,iron,10)
    for(let j=-4;j<=4;j++)panel(m,j*.139,.517,.118,.043,.694,iron)
    for(let y of [.591,1.161])m.box(0,y,.094,1.321,.066,.059,iron)
    cap(m,0,1.272,.119,1.333,.096,cedar,.049)
    m.box(.456,1.022,.151,.223,.172,.081,brass)
    panel(m,.459,.998,.199,.037,.066,iron)
    m.tread(0,.096,.233,1.402,.097,.475,stone,21)
   }
  })
 }
 // Sovetsky 2A. The street entrance faces the avenue. Keep the existing
 // locked door on the opposite side, where the longest edge meets the yard.
 plans[208678341]=({faces,face,top})=>{
  const front=faces[6],landing=front.g(0)+.58
  const roof=6.11,band=5.75,frame=0x20262c,fascia=0x30353b
  top(roof)
  function title(m){
   // Folded red channel letters. Each stroke has its own dark returns.
   const strokes={
    Т:'0747 2720',Ц:'07014147 415150',Г:'000747',Е:'47070040 0333',
    Р:'00073746443303',М:'0007234740',С:'4637170601103041'
   }
   for(const [i,letter] of [...'ТЦ ГЕРМЕС'].entries()){
    const x=5.49+(i-4)*.532
    for(const path of (strokes[letter]||'').split(' ')){
     for(let j=0;j+3<path.length;j+=2){
      const u=x+(+path[j]-2)*.083,v=4.60+path[j+1]*.069
      const dx=(path[j+2]-path[j])*.083,dy=(path[j+3]-path[j+1])*.069
      const r=.044/hypot(dx,dy)
      const point=(s,t)=>[u+dx*(t+r*(2*t-1))+s*dy*r,v+dy*(t+r*(2*t-1))-s*dx*r,.112]
      const back=[point(-1,0),point(1,0),point(1,1),point(-1,1)]
      const red=back.map(([b,y])=>[b,y,.253])
      m.quad(...red,0xe6342a,-1)
      for(let k=0;k<4;k++){
       const n=(k+1)%4
       m.quad(back[k],back[n],red[n],red[k],0x8c211e)
      }
     }
    }
   }
  }
  function stairs(m,f){
   const width=f.L-.016,depth=1.89,run=.37,rise=.128
   for(let j=0;j<4;j++){
    const y=landing-j*rise,d=j?run:depth
    const z=j?depth+(j-.5)*run:depth/2
    m.tread(0,(y-.18)/2,z,width,y+.18,d,0x999590,21)
    m.flat(0,y+.006,z,width,d,0xb6aca1,2,.61)
    panel(m,0,y-.045,z+d/2+.006,width,.043,0xcec7bc)
    const right=width/2,inner=z-d/2,outer=z+d/2
    const end=(v,h)=>[right+f.right*v,h,v]
    m.quad([right,y+.006,inner],end(inner,y+.006),end(outer,y+.006),[right,y+.006,outer],0xb6aca1,2,.61,.61)
    m.quad([right,y-.13,outer],end(outer,y-.13),end(outer,y),[right,y,outer],0x999590,21)
   }
   // Follow the crossfall at the foot of the longer southern end.
   const y=landing-4*rise
   m.tread(6.39,(y-.18)/2,3.185,2.68,y+.18,run,0x999590,21)
   const right=width/2
   m.quad([right,y,3],[right+f.right*3,y,3],[right+f.right*3.37,y,3.37],[right,y,3.37],0xb6aca1,2,.61,.61)
   m.quad([right,-.18,3.37],[right+f.right*3.37,-.18,3.37],[right+f.right*3.37,y,3.37],[right,y,3.37],0x999590,21)
   // Cover the mitred section with the same contact height as each tread.
   for(let j=0;j<=4;j++){
    const d=j?depth+(j-.5)*run:depth/2
    const width=f.right*(j?d+run/2:depth)
    m.contact?.(right+width/2,d,width+.012,(j?run:depth)+.012,landing-j*rise)
   }
  }
  function railing(m,x,depth){
   const rail=0x181b1c
   m.guard(x,depth/2,.076,depth,landing+1)
   for(let j=0;j<=4;j++)m.box(x,landing+.45,j*depth/4,.049,.9,.049,rail)
   for(const y of [.115,.78,.9])m.box(x,landing+y,depth/2,.043,.039,depth,rail)
   for(let j=0;j<4;j++){
    const z=(j+.5)*depth/4
    for(const s of [-1,1]){
     const arc=t=>[x,landing+.447+.32*sin(t),z+s*(.083+.083*cos(t))]
     for(let k=0;k<8;k++)m.beam(arc(k*PI/4),arc((k+1)*PI/4),.024,rail)
    }
   }
  }
  for(const f of faces)face(f,m=>{
   const w=f.L,half=w/2,street=f===front
   panel(m,0,-f.low,0,w,f.low+landing,0x625e5a,21,w/2,.65)
   // Metal panels and soffit use the same mitres around the three short
   // southern faces, keeping the projecting edge continuous at each joint.
   const end=(s,y,d)=>[s*(half+d*(s<0?f.left:f.right)),y,d]
   const strip=(y,d,h,D,k,t=0)=>m.quad(end(-1,y,d),end(1,y,d),end(1,h,D),end(-1,h,D),k,t)
   strip(band,0,band,1.08,0x24292d)
   strip(band,1.08,band+.065,1.18,0x818686)
   strip(band+.065,1.18,roof-.068,1.18,0x535e5e)
   strip(roof-.068,1.18,roof,1.1,0xb7b9b6)
   strip(roof,1.1,roof,0,snow,3)
   const panes=street?14:Math.ceil(w/1.14),step=w/panes
   for(let j=0;j<panes;j++){
    const x=(j+.5)*step-half
    for(const [y,h] of [[landing,3.24-landing],[4.06,band-4.06]]){
     panel(m,x,y,0,step,h,tint(0x87a7be,.90+.06*sin(j*2.7)),27)
    }
    if(j)panel(m,x-step/2,landing,.034,.054,band-landing,frame)
   }
   for(const y of [landing,landing+.72,2.25,3.17,4.06,4.9,band-.062])
    panel(m,0,y,.045,w,.061,frame)
   strip(3.23,.084,4.07,.084,fascia)
   for(const y of [3.23,4.02])strip(y,.137,y+.059,.137,metal)
   for(let j=1;j<panes;j++){
    const pier=street?j===4||j===9:j%5===0
    if(pier)m.box(j*step-half,(landing+band)/2,.086,.32,band-landing,.32,0xad5940,10)
   }
   if(street){
    stairs(m,f)
    door(m,0,landing,.085,2.32,frame,true)
    panel(m,5.49,4.20,.106,4.48,1.018,fascia)
    title(m)
    m.label(5.49,4.398,.125,3.71,.324,'ЗОЛОТАЯ КОМЕТА','#ffce46','#30353b',0,'glass')
    m.label(.71,3.65,.145,2.27,.657,'Ригла','#f4f2dc','#2c7251',0,'glass')
    m.label(4.44,3.65,.145,1.94,.657,'билайн','#ffca32','#202125',0,'glass')
    m.label(6.72,3.65,.145,1.68,.657,'МТС','#ffffff','#be2027',0,'glass')
   }else if(f.i===5){
    // The paved landing continues around the first chamfer. The low
    // terrace ends on the cross street, where the guard returns to the wall.
    const d=1.89
    m.tread(0,(landing-.18)/2,d/2,w,landing+.18,d,0x999590,21)
    m.flat(0,landing+.006,d/2,w,d,0xb6aca1,2,.61)
    const left=-half-f.left*d
    m.contact?.(-half-f.left*d/2,d/2,f.left*d,d,landing)
    m.tri([-half,landing+.006,0],[-half,landing+.006,d],[left,landing+.006,d],0xb6aca1,2)
    for(let j=1;j<=4;j++){
     const y=landing-j*.128,z=d+(j-.5)*.37
     m.tread(0,(y-.18)/2,z,w,y+.18,.37,0x999590,21)
     m.flat(0,y+.006,z,w,.37,0xb6aca1,2,.61)
     const turn=f.left*(z+.185)
     m.contact?.(-half-turn/2,z,turn+.012,.382,y)
     const edge=v=>[-half-f.left*v,y+.006,v]
     m.quad(edge(z-.185),[-half,y+.006,z-.185],[-half,y+.006,z+.185],edge(z+.185),0xb6aca1,2,.61,.61)
     m.quad(edge(z+.185),[-half,y+.006,z+.185],[-half,y-.128,z+.185],[-half-f.left*(z+.185),y-.128,z+.185],0x999590,21)
    }
    railing(m,half-.078,d)
    m.label(0,3.65,.145,w-.17,.639,'kdmarket.ru','#eeeada','#334259',0,'glass')
   }else if(f.i===4){
    m.label(0,3.65,.145,w-.18,.639,'ПОЧТА БАНК','#eeeada','#a52932',0,'glass')
   }else if(f.door){
    door(m,0,0,.088,1.868,frame,true)
    for(const s of [-1,1]){
     const x=s*5.09
     m.box(x,2.86,.058,2.31,5.72,.196,0xb76742,10)
     panel(m,x,4.11,.165,2.09,1.54,0xc37850,11)
     if(s>0)windowBay(m,x,4.16,1.036,1.22,16,.174,frame)
     else m.label(x,2.619,.167,2.02,.542,'ГЕРМЕС','#efeee3','#a74932',0,'glass')
    }
    m.label(4.23,3.65,.206,4.33,.642,'СБЕРБАНК','#eaeedd','#367451',0,'glass')
    m.label(-5.96,3.65,.206,3.28,.642,'ПОЧТА БАНК','#efeada','#a52932',0,'glass')
    door(m,-2.61,0,.088,1.887,frame,true)
   }
  })
 }
 // The arcade beside the station runs against the rear of a grey wing.
 plans[128027855]=wings(3,0xb5babe,6,0x996c5e,[2,6,2,6],[],(m,f,h)=>{
  if(f.i!==3)return
  for(let y of [.196,.391])panel(m,0,y,.027,f.L,.014,0x77574f)
  for(let j=1;j<39;j++)panel(m,(j/39-.5)*f.L,.041,.028,.016,.538,0x77574f)
  for(let i=-3;i<=3;i++)for(let q=0;q<3;q++){
   if(!q&&!i)continue
   const x=i*1.789,y=.792+q*2.519
   windowBay(m,x,y,.843,1.61,16,.061,ivory,true)
   panel(m,x,y+1.231,.149,.843,.049,ivory)
   panel(m,x,y,.153,.045,1.61,ivory)
   if(!q)for(let t of [.311,.614,.917])panel(m,x,y+t,.155,.843,.028,ivory)
  }
  door(m,0,0,.139,1.798,cedar,true)
  canopy(m,0,2.67,2.588,metal)
  return true
 })
 plans[1526810246]=({faces,face,top})=>{
  const h=3.884
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x976351,7,0x635952)
   const n=max(1,floor(w/2.141))
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    if(f.door&&abs(x)<1.556)continue
    const sill=max(.269,sillGrade(m,x,.082,1.553,f.datum)+.215)
    arch(m,x,sill,.082,1.553,1.893-sill,0xc19174,0x8e9795)
    panel(m,x,sill+.002,.161,.065,1.893-sill,cedar)
    panel(m,x,1.872,.163,1.549,.082,cedar)
    for(let s of [-1,1])panel(m,x+s*.699,sill,.149,.061,1.893-sill,cedar)
   }
   if(f.door)door(m,0,0,.139,1.586,cedar,true)
   cap(m,0,3.121,.427,w+.062,.138,iron)
   panel(m,0,3.151,.053,w,.563,0xb3aa9e,21)
   if(f.i<=1){
    signed(m,0,3.383,.117,w*.833,.414,f.i?'ПЕКАРНЯ':'ПИЦЦЕРИЯ','#696153')
    for(let i=-4;i<=4;i++)m.glow(i*w/10,2.927,.411,.182,0xffcb76)
   }
  })
 }
 plans[1526810245]=wings(1,0xadb4b5,10,0x635e58,[0,0,0,0],[],(m,f,h)=>{
  if(f.L<4)return true
  for(let j=-3;j<=3;j++){
   const x=j*2.453
   if(f.door&&!j){door(m,0,0,.069,1.734,iron,true);continue}
   if(f.i===0)shop(m,x,.413,.053,2.319,1.802,0x7d614e)
   else panel(m,x,.236,.043,2.354,2.317,j===2?0xa6935b:0x949692,23)
   panel(m,x,2.727,.051,2.368,.436,j%2?0x9f8465:metal)
  }
  cap(m,0,2.691,.361,f.L,.131,metal)
  return true
 })
 plans[1526810244]=wings(1,0xc9c9c4,11,0x71443a,[0,0,0,0],[],(m,f,h)=>{
  if(!f.i||f.i===2)shop(m,0,.665,.089,f.L-.371,1.648,iron)
  panel(m,0,h-.874,.114,f.L,.707,0xb52f27)
  if(f.door)door(m,0,0,.171,1.389,iron,true)
  if(!f.i)signed(m,0,h-.495,.193,3.668,.463,"ROSTIC'S",'#a62925')
  return true
 })
 // Beyond the passage, a brick screen hides the platform side of the
 // small service roof. Use only its short end, so the existing open
 // path stays open. This winter seascape is an original design.
 plans[1526810243]=({faces,face,top})=>{
  const h=2.921,sea=0x267d96,deep=0x254967
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x8e9391,23,iron,.237)
   if(!f.i){
    const L=w/2
    panel(m,0,-.116,.065,w+.067,3.162,0xe8e5d7,37,1.905,1.501)
    for(let j=0;j<3;j++){
     const Y=(x)=>.895-.208*j+.186*sin(x*2.719+j*1.39)
     for(let i=0;i<25;i++){
      const x=w*i/25-L,u=x+w/25,z=.087+j*.018
      m.quad([x,.064,z],[u,.064,z],[u,Y(u),z],[x,Y(x),z],[sea,deep,0x589ea4][j])
      if(i<22&&(i+j)%5===0)m.tri([x,Y(x),z+.009],[u,Y(u),z+.009],[u+.348,Y(u)+.165,z+.009],ivory)
     }
    }
    // A lighthouse and two broad beams of painted yellow.
    const x=.539
    m.tri([x,2.222,.087],[-L,2.609,.087],[-L,1.871,.087],0xdbaf55)
    m.tri([x,2.222,.087],[L,2.582,.087],[L,2.016,.087],0xe9c575)
    for(let j=0;j<5;j++){
     const y=.687+j*.255,d=.349-j*.031,z=.147
     m.quad([x-d,y,z],[x+d,y,z],[x+d-.031,y+.255,z],[x-d+.031,y+.255,z],j%2?0xa3342f:deep)
    }
    panel(m,x,1.961,.163,.629,.103,deep)
    panel(m,x,2.054,.129,.428,.344,0xb7453f)
    panel(m,x,2.089,.153,.273,.312,0xffdd85)
    m.tri([x-.406,2.381,.172],[x+.406,2.381,.172],[x,2.652,.172],deep)
    for(let [X,y] of [[-.681,1.464],[-1.262,1.329],[-.273,1.655]])for(let s of [-1,1]){
     m.tri([X,y,.174],[X+s*.173,y+.121,.174],[X+s*.284,y+.134,.174],deep)
     m.tri([X,y,.174],[X+s*.105,y+.134,.174],[X+s*.264,y+.131,.174],deep)
    }
    m.box(0,h+.104,.049,w+.141,.121,.295,0xb26b46,7,1.391)
    for(let j=1;j<12;j++)panel(m,0,j*.239,.183,w,.011,0x958978)
    panel(m,-1.49,2.726,.119,.783,.237,0x9c4336)
    m.tri([-1.881,2.737,.124],[-1.881,1.977,.124],[-1.11,2.737,.124],0x9c4336)
    m.flat(0,h+.183,.076,w+.153,.339,snow,3)
   }else if(f.i===1){
    // Wayfinding sign by the downhill stairs, separate from the booth.
    m.box(-1.196,2.68,.497,.059,.067,1.003,iron)
    m.beam([-1.196,2.937,.094],[-1.196,2.697,.677],.045,iron)
    m.box(-1.196,2.318,.586,.104,.649,.819,iron)
    for(let s of [-1,1])m.label(-1.196+s*.058,2.318,.586,.757,.598,'WC','#efeadd','#922430',s*PI/2)
    shutter(m,.152,.162,.126,2.194,2.274,0x6a7472)
    downpipe(m,1.365,.179,h-.219)
   }else if(f.i===2){
    const sheet=0x576364
    for(let s of [-1,1]){
     panel(m,s*1.145,.122,.043,2.181,2.566,sheet,23)
     for(let j=-4;j<=4;j++)panel(m,s*1.144+j*.224,.103,.086,.028,2.557,iron)
    }
    cap(m,0,2.806,.427,w+.117,.148,0x555e61)
    door(m,0,.031,.136,1.339,0x546864)
    grille(m,1.507,1.837,.128,.873,.474)
   }else if(f.i===3){
    grille(m,-.641,2.008,.076,.746,.346)
    m.box(.366,2.254,-.117,.603,1.871,.433,metal,10)
    m.cone(.367,h+.251,-.123,.192,.088,.224,iron,7)
   }
  })
 }
 plans[161274862]=wings(2,0xc4c7c7,11,iron,[0,0,0,0],[],(m,f,h)=>{
  if(f.i===2||f.i===1)shop(m,0,.206,.078,f.L-.357,2.056,metal)
  if(f.door)door(m,0,0,.118,1.671,iron,true)
  if(f.i===2){
   canopy(m,0,2.613,f.L,0x525850)
   signed(m,0,4.971,.153,2.513,.398,'39 PRINT')
  }
  return true
 })
 plans[105730127]=wings(2,0xe5cc8c,6,stone,[4,4,3,2],[[0,5.923,1.79,clay]],(m,f,h)=>{
  if(f.i!==2)return
  for(let s of [-1,1])for(let q of [0,1])windowBay(m,s*2.098,.81+q*2.541,1.052,1.411,16,.016,ivory,true)
  door(m,0,0,.117,1.298,cedar)
  canopy(m,0,2.618,1.978,iron)
  windowBay(m,0,3.254,1.011,1.468,16)
  return true
 })
 // The four smaller buildings along the bank-side block of Leninsky.
 plans[117167309]=({faces,face,top})=>{
  const h=9.385,orange=0xc47854,frame=0x5b4741
  top(h)
  const front=faces[0]
  face(front,m=>{
   const w=front.L,d=9.356
   for(const v of [0,-d]){
    const s=v===0?-1:1
    m.quad([-w/2,h,v],[w/2,h,v],[w/2,h+1.692,v+s*.774],[-w/2,h+1.692,v+s*.774],0x835148,25,2.77,.554)
    for(let i=0;i<6;i++){
     const x=((i+.5)/6-.5)*w
     const pt=(X,t,b)=>[X,h+t,v+s*(t*.457-b)]
     m.quad(pt(x-.477,.349,.029),pt(x+.477,.349,.029),pt(x+.477,1.311,.029),pt(x-.477,1.311,.029),iron)
     m.quad(pt(x-.388,.454,.047),pt(x+.388,.454,.047),pt(x+.388,1.267,.047),pt(x-.388,1.267,.047),0x92a9b5,17)
    }
   }
   m.flat(0,h+1.697,-d/2,w,d-1.511,snow,3)
   for(let s of [-1,1]){
    m.quad([s*w/2,h,0],[s*w/2,h,-d],[s*w/2,h+1.689,.771-d],[s*w/2,h+1.689,-.771],trim,6)
    m.box(s*w*.412,h+1.976,-3.202,.294,.666,.471,metal,10)
   }
  })
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,orange,6,0x854d41,.841)
   cap(m,0,3.717,.172,w,.139,ivory)
   cap(m,0,h-.156,.264,w+.126,.159,trim)
   if(f!==front){
    if(f.door){door(m,0,0,.142,1.589,cedar,true);canopy(m,0,2.675,2.495)}
    if(f.i!==1)for(let q=0;q<4;q++)for(let j=0;j<3;j++){
     const x=w*((q+.5)/4-.5)
     if(!j&&f.door&&abs(x)<1.531)continue
     windowBay(m,x,1.168+2.848*j,1.117,1.632,16,.049,ivory,true)
    }
    return
   }
   for(let j=0;j<4;j++){
    const x=((j+.5)/4-.5)*w
    if(j===3){
     arch(m,x,.104,.108,1.773,2.345,ivory,0x9caeb2)
     door(m,x,f.g(x),.192,1.649,frame,true)
     stoop(m,x,.063,2.01)
    }else{
     arch(m,x,1.113,.092,1.067,1.593,ivory,0xadc2c6)
     panel(m,x,1.123,.171,.061,1.554,frame)
     arch(m,x,.099,.075,.839,.311,trim,0x778383)
     cap(m,x,1.133,.239,1.414,.108,ivory)
    }
   }
   for(const s of [-1,1]){
    const X=s*2.091
    panel(m,X,4.004,.041,3.215,4.449,0xe2d9c7,6)
    panel(m,X,6.321,.065,3.182,.096,0xc3b3a5)
    for(let j=-1;j<=1;j++){
     const x=X+j*1.042
     windowBay(m,x,4.392,.788,1.737,16,.075,frame,true)
     panel(m,x,4.465,.162,.061,1.571,frame)
     panel(m,x,5.208,.166,.767,.046,frame)
     arch(m,x,6.689,.089,.783,1.404,ivory,0xadb3ba)
     panel(m,x,6.697,.155,.04,1.659,frame)
     panel(m,x,7.752,.16,.814,.042,frame)
    }
    cap(m,X,4.029,.225,3.335,.106,trim)
    downpipe(m,s*(w/2-.117),.297,h-.273,0x584d43)
   }
   signed(m,1.369,3.488,.188,3.344,.382,'ГАЗПРОМБАНК')
  })
 }
 plans[105154972]=wings(2,0x725046,6,0x88564a,[2,3,2,4],[[3,6.836,1.435,clay]],(m,f,h)=>{
  if(f.i===2||f.door){
   for(let x of [-1.766,1.766]){
    windowBay(m,x,.861,.922,1.226,30,.038,trim,true)
    windowBay(m,x,3.537,.96,1.306,16,.072,trim,true)
   }
   door(m,0,0,.122,1.479,cedar,true)
   canopy(m,0,2.74,2.371,0x453531)
   // Painted-metal outer frame and closer under the courtyard hood.
   for(const s of [-1,1])m.box(s*.879,1.261,.186,.148,2.592,.245,0x49332d,10)
   m.box(0,2.493,.19,1.875,.214,.294,0x45332c,10)
   m.box(.337,2.487,.38,.627,.112,.105,0xadada7,10)
   m.beam([.437,2.431,.391],[.141,2.308,.452],.027,iron)
   m.box(-1.442,.567,.224,.642,.492,.244,stone,10)
   panel(m,-1.442,.419,.353,.449,.321,iron,23)
   return true
  }
 })
 plans[105154964]=({faces,top,face})=>{
  const h=11.016,red=0xa6533e
  top(h)
  face(faces[1],m=>{
   pitched(m,15.914,h,6.467,1.815,0xae5a46,1.921)
   for(let x of [-3.455,1.873,5.786]){
    m.box(x,h+1.342,-3.176,.382,1.234,.32,ivory,7)
    cap(m,x,h+2.112,.483,.517,.156,ivory,-3.414)
   }
  })
  for(const f of faces)face(f,m=>{
   const w=f.L,front=f.i===1,n=front?11:w>8?8:3
   wall(m,f,h,red,7,0x674338,.546)
   // Keep the pale brick string course continuous around the court.
   cap(m,0,h-.259,.227,w+.112,.113,trim)
   cap(m,0,5.839,.168,w,.093,0xb97859)
   if(front)for(let j of [1,4,6,9]){
    const x=w*((j+.5)/n-.5)
    panel(m,x,5.917,.057,.978,.182,ivory)
    panel(m,x,8.527,.047,.961,.267,ivory)
   }
   if(f.i===3){
    // Offset stair lights and a broken band of brick dentils on
    // the opposite side of the schoolhouse (PhotoBuildings 3953).
    for(let x of [-2.886,-1.754]){
     for(let q=0;q<3;q++)windowBay(m,x,1.116+q*2.821,.573,1.51,16,.049,ivory,true)
    }
    for(let [x,W] of [[-5.276,4.981],[3.973,7.618]]){
     cap(m,x,8.589,.173,W,.138,trim)
     for(let j=0;j<Math.floor(W/.248);j++)panel(m,x-W/2+.116+j*.248,8.287,.157,.104,.18,ivory)
    }
   }
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    if(f.i===3&&(j===3||j===4))continue
    if(!front||j!==5){
     for(let q=0;q<4;q++){
      if(!q&&f.door&&abs(x)<1.426)continue
      const y=[.671,3.276,6.123,8.981][q]
      const wh=q===2?2.037:q===3?1.378:1.602
      if(front&&q===2){
       arch(m,x,y,.083,.948,1.563,trim,0xc3cfd5)
       panel(m,x,y,.137,.059,1.968,ivory)
       panel(m,x,y+.978,.139,.967,.046,ivory)
      }else windowBay(m,x,y,.967,wh,16,.032,ivory,true)
     }
    }
   }
   if(front||f.door){
    arch(m,0,.137,.099,1.558,2.081,0xceab8c,0x774f43)
    door(m,0,0,.151,1.403,0x576370,true)
    cap(m,0,2.512,.264,1.779,.145,ivory)
    for(let q=0;q<3;q++)windowBay(m,0,3.089+q*2.672,.714,1.35,16,.051,ivory,true)
    signed(m,1.427,1.882,.166,.544,.392,'13А','#214464')
    m.glow(0,2.422,.207,.28,0xffd69a)
   }
   downpipe(m,w/2-.113,.337,h-.254,iron)
  })
 }
 plans[287846916]=({faces,top,face})=>{
  const h=9.478,plaster=0xdbccb5
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,front=f.i===1,n=w>8?7:3
   wall(m,f,h,plaster,6,0x82766c)
   cap(m,0,h,.308,w+.12,.218,ivory)
   cap(m,0,3.072,.243,w,.153,trim)
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    if(front||!f.i){
     const u=x-w/(2*n)
     m.box(u,5.931,.083,.283,6.213,.252,ivory)
     cap(m,u,8.891,.286,.413,.18,stone)
     oculus(m,x,9.027,.073,.113,trim)
    }
    for(let q=1;q<=2;q++){
     const y=q*2.898+.737
     if(front&&(j===2||j===5)&&q===2)panel(m,x,y,.049,.838,1.653,0xc7b596)
     else windowBay(m,x,y,.891,1.816,16,.021,ivory,true)
    }
    if(!f.door&&f.i!==1)windowBay(m,x,.756,.927,1.689,17,.016,stone)
   }
   if(front||f.door){
    door(m,0,0,.161,1.429,cedar,true)
    for(let s of [-1,1]){
     const x=s*2.965
     door(m,x,f.g(x),.093,1.518,iron,true)
     stoop(m,x,f.g(x)+.098,2.269)
     cap(m,x,3.163,.976,3.746,.427,ivory)
     for(let j=-7;j<=7;j++){
      const X=x+j*.222
      for(let d of [-1,1])m.beam([X-.107*d,2.718,.916],[X+.107*d,2.542,.916],.024,iron)
     }
     for(const d of [-1,1]){
      const X=x+d*1.65
      m.box(X,1.383,.926,.051,2.784,.055,iron)
      m.beam([X,2.159,.924],[X-d*.563,2.709,.924],.037,iron)
      m.glow(x+d*.908,2.417,.242,.32,0xffcc92)
     }
    }
    signed(m,-2.962,2.928,.994,3.053,.319,'СТАРЫЙ ГОРОД')
   }
   if(f.i===2||!f.i)downpipe(m,w/2-.197,.226,h-.213)
  })
 }
 // Low service buildings in the two courtyards of Ivannikova.
 function grille(m,x,y,z,w,h,color=iron){
  panel(m,x,y,z,w,h,color)
  for(let i=1;i<7;i++)panel(m,x,y+i*h/7,z+.016,w,.025,metal)
 }
 // The early spring 2018 panorama shows a pale blank wall behind
 // saplings. Its vine trellises are bare in winter. Preserve the lock.
 plans[848665214]=({faces,face,top})=>{
  const h=2.868,P=0xe1dfd3
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,P,6,0x867c70,.27)
   cap(m,0,h,.198,w+.047,.178,metal)
   panel(m,0,h-.248,.091,w,.072,0x57534a)
   if(f.i===2){
    for(let i=0;i<9;i++){
     if(i===4)continue
     const x=(i-4)*w/9,d=(i%2?1:-1),K=i%3?0x675645:0x826842
     m.box(x,1.411,.05,.077,2.481,.073,stone)
     m.beam([x,.157,.128],[x+.084*d,1.487,.133],.047,K)
     for(let q=0;q<4;q++){
      const dx=(q%2?1:-1)*d,X=x+dx*(.247+q*.079),y=.454+q*.483
      m.beam([x+.051*d,y,.121],[X,y+.549,.157],.026,K)
      m.beam([X,y+.549,.157],[X+.252*dx,y+.744,.148],.019,K)
     }
    }
    door(m,0,0,.082,1.163,stone)
    m.box(0,2.448,.117,.354,.112,.178,metal)
    panel(m,0,2.412,.211,.292,.061,0xffdca9,-1)
    // The short run of orange wooden fencing on the 3A side.
    for(let j=0;j<21;j++){
     const x=w/2-.121-j*.205,Y=1.044+.023*cos(j)
     m.box(x,Y/2,.21,.179,Y,.064,j%3?0x9f542d:0x844831,8)
     m.flat(x,Y+.006,.21,.189,.078,snow)
    }
    for(let j=0;j<=2;j++)m.box(w/2-.179-2.013*j,.565,.281,.077,1.164,.093,iron)
   }else if(!f.i){
    for(let j=-3;j<=3;j++){
     const x=j*w/7
     windowBay(m,x,1.724,1.327,.552,16,.049,stone)
    }
    downpipe(m,w/2-.163,.249,h-.21)
   }else{
    for(let j=-2;j<=2;j++)panel(m,j*.762,.331,.033,.031,2.221,stone)
   }
  })
 }
 // Leninsky 25A. The painted walls face opposite sides of the substation.
 // An original ball and facets stand in for the weathered football murals.
 function football(m,x,y,z,r){
  const at=(i,t,d=0)=>[x+r*t*cos(i*PI/10),y+r*t*sin(i*PI/10),z+d]
  for(let j=0;j<20;j++){
   m.tri([x,y,z],at(j,1),at(j+1,1),j<10?ivory:0xb8c3d1)
   m.quad(at(j,1),at(j,1.067),at(j+1,1.067),at(j+1,1),iron)
  }
  for(let j=1;j<21;j+=4){
   m.tri([x,y,z+.016],at(j,.372,.016),at(j+4,.372,.016),ink)
   m.quad(at(j-.13,.202,.019),at(j+.13,.202,.019),at(j+.072,.743,.019),at(j-.072,.743,.019),ink)
   m.quad(at(j-1,1,.022),at(j,.645,.022),at(j+1,1,.022),at(j,1,.022),ink)
  }
 }
 plans[848665213]=({faces,face,top})=>{
  const h=3.686,red=0xb04250,blue=0x346789,violet=0x74648b
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,R=w/2,west=f.i===3,east=f.i===1
   wall(m,f,h,west?0xa9d0dc:0xc2c0d0,6,0x40516a,.175)
   const points=[[-R,.132],[-R,2.528],[-.487,3.519],[.275,3.656],[R,1.985],[R,.122],[.153,.125]]
   const colors=west?[0x486598,blue,burgundy,0xce5362,0x9b3044,iron,0x386850]:[violet,0x959cce,0x48447f,sky,0xad6d88,0x865483,0x4d609c]
   for(let j=0;j<7;j++){
    const pt=(i)=>[points[i%7][0],points[i%7][1],.035]
    m.tri(pt(j),pt(j+1),[west?-.58:.276,1.737,.035],colors[j],6)
   }
   if(east||west){
    const s=west?1:-1
    cap(m,s*.776,2.376,.134,w-1.602,.077,0x616d84)
    cap(m,s*.776,2.96,.156,w-1.602,.087,iron)
    for(let i=0;i<2;i++)grille(m,s*(.064+i*1.521),2.507,.081,.701,.292,0x465977)
    panel(m,s*1.292,3.004,.064,2.144,.512,ivory)
    signed(m,s*1.311,3.288,.097,1.89,.279,west?'ЛЕВ ЯШИН':'РОССИЯ','#cecfd3','#25394e')
    if(west){
     football(m,-1.207,2.109,.123,.637)
     for(let j=0;j<3;j++){
      const y=2.852+j*.145
      panel(m,-1.63+j*.133,y,.101,1.139,.053,ivory)
     }
     panel(m,.431,.044,.116,1.127,1.973,ink)
     panel(m,.431,.098,.134,1.022,1.847,0x225b98,10)
     panel(m,.446,1.429,.163,.774,.301,trim)
     for(let j=0;j<3;j++)panel(m,.396,1.49+.088*j,.186,.539,.023,iron)
     m.tri([.294,1.046,.19],[.631,1.046,.19],[.459,1.353,.19],0xdfb634)
     m.tri([.401,1.212,.211],[.527,1.212,.211],[.417,1.054,.211],ink)
     m.box(.832,.827,.191,.041,.201,.068,metal)
    }else{
     for(let j=-1;j<2;j++){
      const x=1.301+j*.449,Y=1.49-.349*abs(j)
      panel(m,x,.336,.073,.416,Y,0xa25d57,7)
      m.tri([x-.219,Y+.311,.08],[x+.219,Y+.311,.08],[x,Y+1.068,.08],j?0x3f785b:brass)
      panel(m,x,Y+1.028,.084,.032,.207,iron)
     }
     signed(m,-.944,1.865,.103,.621,.317,'25А','#344c74')
    }
   }else{
    for(let x of [-.644,.642])grille(m,x,2.452,.071,.892,.336,0x435676)
    downpipe(m,R-.126,.258,h-.166)
   }
  })
 }
 // The low square at the back of Ivannikova, 3 is a separate roof
 // turned across the garage row. Continue the pale masonry from that
 // row but turn its doors toward the paved approach on the east.
 plans[259701184]=({faces,face,top})=>{
  const h=2.919
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xcac5af,37,0x766e65,.298)
   panel(m,0,.309,.024,w,h-.49,0xc7c6ba,37,w*.529,h*.563)
   cap(m,0,h+.069,.354,w+.225,.173,0x49565c,-.069)
   panel(m,0,h-.259,.041,w,.121,0x776b5e)
   if(!f.i){
    const blue=0x536d75
    panel(m,0,.044,.036,2.952,2.466,ink)
    for(let s of [-1,1]){
     const x=s*.698
     panel(m,x,.1,.078,1.375,2.344,blue,23)
     for(const y of [.182,1.134,2.315])m.box(x,y,.119,1.311,.092,.064,tint(blue,.737))
     m.beam([x+s*.571,.207,.158],[x-s*.578,2.296,.158],.078,0x455b61)
     for(const y of [.446,2.062])m.box(s*1.362,y,.171,.112,.227,.089,iron)
     m.box(s*.133,1.141,.163,.077,.366,.12,ink)
    }
    m.box(.017,1.182,.282,.294,.094,.088,metal)
    m.cushion(.061,1.088,.343,.128,.172,.074,brass,.019,306)
    cap(m,0,2.692,.595,3.146,.092,0x677577)
    m.box(0,2.587,.323,.311,.087,.174,0xf3cb8b,-1)
    grille(m,-2.163,1.858,.086,.694,.465)
    panel(m,2.13,.685,.058,.673,.921,iron)
    panel(m,2.13,.738,.094,.604,.828,metal,10)
    m.beam([2.13,1.584,.098],[2.13,2.712,.082],.042,iron)
    downpipe(m,w/2-.186,.206,h-.163)
   }else if(f.i===2){
    for(let x of [-1.837,0,1.837])grille(m,x,1.931,.077,.949,.569)
    downpipe(m,w/2-.189,.169,h-.167)
    flue(m,-1.167,h+.497,-1.325,.349,iron)
   }else{
    for(let s of [-1,1])panel(m,s*1.926,.227,.067,.263,h-.515,0xb1a081,37)
    grille(m,0,2.171,.091,1.497,.292)
   }
  })
 }
 plans[259701185]=({faces,face,top})=>{
  const h=3.441,P=0xd1cdc3,gate=2
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,P,7,metal,.429)
   cap(m,0,h,.218,w+.052,.139,burgundy)
   if(f.door||f.i===gate){
    door(m,0,0,.065,1.847,sage)
    grille(m,0,2.353,.059,.841,.302)
   }
   if(f.i===gate){
    for(const x of [-3.637,2.753]){
     windowBay(m,x,1.057,1.371,1.651,16,.041,stone)
     for(let j=-3;j<=3;j++)panel(m,x+j*.186,1.016,.136,.038,1.782,0x775345)
     for(let j=0;j<3;j++)panel(m,x,1.216+j*.527,.151,1.403,.043,0x775345)
    }
    m.box(1.047,h+.217,-1.827,5.336,.453,1.873,0x975544,23)
    m.flat(1.047,h+.447,-1.827,5.443,1.968,snow,3)
   }else{
    for(let s of [-1,1])grille(m,s*w*.31,1.974,.051,.618,.461)
    downpipe(m,w/2-.138,.187,h-.119)
   }
  })
 }
 // The little white house at No. 8 has its own hipped end, with
 // a curved, lightly framed hood over the entrance from the street.
 plans[107141167]=wings(2,0xe8cf98,6,0xb1a797,[4,0,0,3,6,3,0,9,2,4,0],[
  [4,6.818,1.791,0xb25745,2.922],[7,6.187,1.566,0xaa5648,2.282],[0,8.263,1.523,0xb35542,2.622]
 ],(m,f,h,step,N)=>{
  const w=f.L
  cap(m,0,h,.362,w+.043,.209,ivory)
  panel(m,0,h-.352,.064,w,.106,stone)
  for(let j=0;j<N;j++){
   const x=w*((j+.5)/N-.5)
   for(let q=0;q<2;q++){
    if(!q&&(f.door||f.i===4)&&abs(x)<1.487)continue
    const y=q?.809+q*step:max(.809,sillGrade(m,x,.108,.737,f.datum)+.237)
    panel(m,x,y-.102,.038,.956,1.733,ivory)
    windowBay(m,x,y,.737,1.528,16,.047,ivory,true)
    cap(m,x,y+1.723,.185,1.073,.115,ivory)
   }
  }
  if(f.door||f.i===4){
   door(m,0,max(0,sillGrade(m,0,.102,1.738,f.datum)+.042),.102,1.738,cedar,true)
   if(f.i===4){
    for(let j=0;j<10;j++){
     const at=(i,d)=>[1.224*cos(i*PI/10),2.251+.579*sin(i*PI/10),d]
     m.quad(at(j,.062),at(j+1,.062),at(j+1,1.189),at(j,1.189),snow,3)
     m.tri(at(j,1.189),at(j+1,1.189),[0,2.251,1.189],0xcdbeab)
     m.beam(at(j,1.192),at(j+1,1.192),.034,metal)
    }
    cap(m,0,2.293,1.228,2.514,.077,metal)
    stoop(m,0,.069,2.324)
    signed(m,-1.707,2.102,.111,.399,.269,'8','#344c74')
    // Keep the passage clear. The real fence by the sidewalk is pulled
    // up against the isolated building to respect the playable courtyard.
    for(const s of [-1,1]){
     const x=s*3.294,g=f.g(x),z=.382
     m.box(x,g+.234,z,3.454,.838,.268,trim,6)
     m.box(x,g+.053,z,3.436,.262,.312,0x897761,21)
     cap(m,x,g+.719,.398,3.454,.085,metal,z-.184)
     for(const y of [.768,1.083])m.box(x,g+y,z,3.281,.044,.048,iron)
     for(let q=0;q<16;q++){
      const X=x+(q-7.5)*.198
      panel(m,X,g+.685,z+.03,.031,.522,iron)
      lozenge(m,X,g+1.231,z+.04,.047,.088,iron)
     }
     for(const v of [-1,1]){
      const X=x+v*1.561
      m.box(X,g+.517,z,.279,1.676,.398,0xe3e0d1,6)
      cap(m,X,g+1.418,.507,.381,.097,0x716356,z-.239)
     }
    }
    signed(m,1.861,1.735,.128,1.391,.387,'ОРИОН','#40505f')
    m.glow(0,2.179,.712,.294,0xedc689)
   }else canopy(m,0,2.585,2.567)
  }
  if(f.L>4.5)downpipe(m,f.L/2-.165,.285,h-.287,0x97554a)
  return true
 })
 // Shopfronts along Sommera with a metal fascia and individual transoms.
 // Widths in each list are relative. Door offsets are fractions of a bay.
 function stores(m,f,units,z=.038,h=2.881){
  const step=f.L/units.reduce((s,u)=>s+u[0],0)
  let l=-f.L/2
  for(const [span,k,r,name,lit=false] of units){
   const w=span*step,x=l+w*.5,X=r===null?null:l+w*r,y=f.g(x)
   panel(m,x,-f.low,z,w,h+f.low,k,10,w/3.478,.808)
   if(X===null)shop(m,x,y+.398,z+.036,w-.094,h-.935-y,k,lit)
   else{
    const a=clamp(X,l+.743,l+w-.743),e=f.g(a)
    for(let s of [-1,1]){
     const L=(s<0?a-l:l+w-a)-.675
     if(L>.21)shop(m,a+s*(.663+L/2),y+.418,z+.039,L-.091,h-.967-y,k,lit)
    }
    door(m,a,e,z+.106,1.121,k,true)
   }
   if(name)signed(m,x,h-.239,z+.169,min(w-.209,name.length*.271+.493),.383,name,k===ivory?'#595555':k===burgundy?'#702926':'#344046')
   cap(m,x,h,.311,w,.077,metal,z)
   l+=w
  }
 }
 plans[105154978]=wings(4,0xc0ad99,6,0x806254,[8,0,9,2],[[2,6.682,1.997,0x8e665c,2.461]],(m,f,h,step,N)=>{
  const w=f.L
  if(f.i!==2)return
  for(let j=0;j<N;j++){
   const x=(j-4)*w/N
   for(let q=1;q<=3;q++){
    const y=3.007+(q-1)*2.411,bal=j===1||j===5||j===7
    windowBay(m,x,y+(bal?.365:.547),1.324,bal?1.657:1.482,j===4&&q===2?12:30,.007,ivory,true)
    if(bal)balcony(m,x,y+.136,1.992,iron,q===2&&j===1,true)
   }
  }
  const lamp=w*((2+2*.785)/9-.5)
  stores(m,f,[[2,iron,.314,'ПРОДУКТЫ'],[2,0x492f25,.785],[1,iron,null],[2,iron,.691,'ТЕХНИКА'],[2,ivory,.379]],.054)
  shutter(m,-w*.442,.281,.172,1.712,1.988,0x949e9b)
  panel(m,lamp+.049,.161,.218,1.155,2.057,0x643a2b,8)
  for(const s of [-1,1])for(let q=0;q<2;q++){
   const X=lamp+s*.247
   panel(m,X,.341+q*.892,.249,.404,.724,q?ink:0x43281f)
   panel(m,X,.391+q*.892,.26,.328,.64,q?0xddb888:cedar,q?12:8)
  }
  m.box(lamp+.428,1.044,.311,.041,.354,.089,brass)
  cap(m,lamp,2.434,.355,1.867,.14,0x664a41)
  for(const s of [-1,1])m.box(lamp+s*.873,1.216,.255,.126,2.418,.093,cedar)
  condenser(m,2.077,3.558,.062)
  for(let i=0;i<11;i++){
   const X=lamp-.861+i*.172
   panel(m,X,2.247,.338,.083,.086,0xffd18a,-1)
   for(let a of [-1,1])panel(m,lamp+a*.853,.236+i*.182,.348,.075,.09,0xffce81,-1)
  }
  m.glow(lamp,2.217,.374,.548,0xffd18a)
  downpipe(m,6.746,.427,h-.214)
  return true
 })
 plans[117167308]=({faces,face,top})=>{
  const h=3.264,copper=0xc6a25f
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x9a7045,11,0x473633,.248)
   if(f.i===2){
    grille(m,-2.163,1.884,.067,.853,.517)
    downpipe(m,w/2-.117,.276,h-.203)
    return
   }
   for(let s of [-1,1]){
    const L=f.i===3?w*.461:(w-1.742)*.5
    if(L>.617)shop(m,s*(w/2-L*.5-.061),.233,.061,L,2.244,copper)
   }
   if(f.i!==3)door(m,0,0,.113,1.622,copper,true)
   cap(m,0,h,.391,w+.031,.634,0x735640)
   if(!f.i){
    for(const s of [-1,1])panel(m,s*1.031,.247,.179,.159,2.364,copper)
    panel(m,0,2.356,.181,w-.061,.084,copper)
    signed(m,0,h-.308,.412,3.349,.494,'БУТЫЛЬ','#51382e')
    for(let s of [-1,1]){
     const x=s*2.613
     m.tri([x,1.149,.201],[x-.433,1.682,.201],[x+.433,1.682,.201],s<0?0xad3f36:0x829e77)
     for(const a of [-1,1])m.beam([x,1.131,.212],[x+a*.46,1.71,.212],.027,ivory)
     panel(m,x,.693,.213,.041,.472,trim)
     panel(m,x,.681,.213,.416,.037,trim)
     panel(m,x,1.701,.213,.947,.031,trim)
    }
   }
  })
 }
 // Teatralnaya has been refaced in separate sections. A single storey
 // shopfront along 23–27 projects in front of the residential wall.
 function theatre(front,west){
  return ({faces,face,top})=>{
   const h=12.877
   top(h)
   const f0=faces[front]
   face(f0,m=>{
    if(west)pitched(m,f0.L*.617,h,7.805,1.016,0x655856,.782,trim,f0.L*.188)
    else pitched(m,f0.L/3,h,6.118,.972,0x665c56,.771,trim,f0.L/3)
    const X=west?-f0.L*.321:-f0.L*.176,L=f0.L*(west?.372:.662)
    panel(m,X-.013,h+.227,-.212,L,.039,iron)
    for(let i=0;i<11;i++)panel(m,X+(i-5)*L/10,h,-.213,.035,.231,iron)
   })
   for(const f of faces)face(f,m=>{
    const i=f.i,w=f.L,side=w<10
    wall(m,f,h,west?0xc1bba5:0xb8b4a9,6,0x655649,.487)
    if(side){
     if(west&&i===0){
      for(let s of [-1,1]){
       const X=s*1.791
       panel(m,X,.415,.032,2.139,h-.624,0x989252)
       for(let j=0;j<20;j++)panel(m,X,j*.596+.397,.059,2.11,.041,0x736d37)
       for(let j=0;j<5;j++)windowBay(m,X,.871+j*2.477,.892,1.341,16,.059,ivory,true)
      }
      cap(m,0,2.715,.316,w+.101,.241,0x8a8344)
     }else if(!west&&i===1){
      for(let s of [-1,1])panel(m,s*1.883,.223,.071,.697,h-.263,ivory)
     }
     return
    }
    if(i!==front){
     row(m,f,'omosonomsnoombso',{step:2.477,h,foot:cedar,rail:0x73584e,paint:0xc2b7a4},5)
     downpipe(m,w/2-.138,.287,h-.217)
     return
    }
    const B=w/3,D=B/5
    for(let u=0;u<3;u++){
     const X=(u-1)*B,orange=west&&u===0,sculpted=west&&u>0,dark=!west&&u<2
     const P=orange?0xd45d34:sculpted?0xb7af8e:dark?0x665d54:0xd9d3c7
     panel(m,X,.297,.035,B,h-.326,P,orange||dark?11:6,B/3,3.54)
     panel(m,X,.2,.04,B,orange?5.023:2.604,orange?0x997d65:sculpted?0x73683e:0x57534f,11)
     if(!orange&&!dark)cap(m,X,h-.144,.394,B+.069,.222,sculpted?0x96895b:ivory)
     for(let q=1;q<=4;q++){
      const y=q*2.461+.474
      if(orange||dark)panel(m,X,y-.234,.056,B,.179,0x494844)
      for(let j=-2;j<=2;j++){
       const x=X+j*D,bal=abs(j)===2
       if(orange||dark){
        panel(m,x,y-.221,.082,D*.684,2.428,bal?0x70685c:0xa7a3a0,11)
        if(dark&&j<2)m.box(x+D/2,h*.592,.067,.098,h*.795,.124,0x81472c,7)
       }else if(sculpted&&bal){
        panel(m,x,y-.221,.079,D-.039,2.47,0x918c53)
        for(let l=0;l<=3;l++)panel(m,x,y+l*.61,.088,D-.039,.031,0x807346)
       }
       windowBay(m,x,y+(bal?.217:.341),bal?1.175:1.021,bal?1.71:1.366,(q*11+u*7+j)%39===5?12:16,.086,ivory,true)
       if(bal&&(!orange||q>1))balcony(m,x,y+.027,D*.908,metal,false,true)
      }
     }
     if(sculpted){
      panel(m,X,h-.846,.056,B,.486,0x979054)
      for(let l=-6;l<=6;l++)panel(m,X+l*B/13,h-.76,.084,.331,.221,0x554937)
      door(m,X,f.g(X),.201,1.653,0x695840,true)
      for(let s of [-1,1])shop(m,X+s*B*.287,.361,.104,B*.321,1.863,iron)
      stoop(m,X,f.g(X)+.141,2.261)
      cap(m,X,2.721,.455,B,.236,0x8d804e)
     }
     if(orange){
      for(let l=-2;l<=2;l++){
       const x=X+l*D
       panel(m,x,.292,.082,D*.677,2.563,0xb6b8b2,11)
       windowBay(m,x,.709,D*.591,1.366,16,.073,ivory,true)
      }
     }
     if(!west){
      const k=u===2?0x59483d:0x343338
      panel(m,X,-f.low,.115,B,f.low+2.931,k,10)
      for(let j=-2;j<=2;j++){
       const x=X+j*D
       if(j===(u===2?-2:1)){
        door(m,x,f.g(x),.438,1.514,k,true)
        stoop(m,x,f.g(x)+.048,2.167)
       }else{
        const sill=max(.163,sillGrade(m,x,.381,D-.026,f.datum)+.113)
        shop(m,x,sill,.362,D-.026,2.247-sill,k,j===-1&&u!==2)
       }
      }
      const bg=u===1?'#862823':'#414343'
      signed(m,X,2.727,.567,B-.119,u===2?.682:.544,['ЯРОСЛАВНА','ТРИКОТАЖ','NAIL & BEAUTY'][u],bg)
      if(u===2)for(let j=-2;j<=2;j++){
       const x=X+j*D
       if(j===-2)continue
       panel(m,x,.292,.399,D-.093,.694,0x797671,11)
       panel(m,x,.962,.409,D-.085,.056,0x887965)
      }
      cap(m,X,3.107,.561,B+.038,.108,0x3c3936)
      for(let s of [-1,1])m.box(X+s*(B/2-.046),1.389,.268,.086,3.23,.399,0x564f43)
     }
    }
    downpipe(m,B*.5,.221,h-.185,0x675243)
    if(west)signed(m,.436,2.384,.389,3.142,.374,'СТОКГОЛЬМ','#48453e')
   })
  }
 }
 plans[90307972]=theatre(1,true)
 plans[90307962]=theatre(0,false)
 plans[90307964]=wings(5,0xe3c7a6,6,0x89524b,[1,9,2,9],[[1,8.641,2.193,clay,3.612]],(m,f,h,step)=>{
  if(f.i!==0)return
  door(m,0,0,.136,1.423,0x6a483d,true)
  canopy(m,0,2.511,2.672,iron)
  for(let q=0;q<4;q++)windowBay(m,0,3.315+q*step,1.108,1.412,16,.038,ivory,true)
  cap(m,0,h,.354,f.L+.207,.242,ivory)
  return true
 },1.166)
 plans[853199492]=({faces,face,top})=>{
  const h=3.149
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xcac9be,7,0x756b61,.264)
   if(f.i!==3&&!f.door)return
   for(let j=-3;j<=3;j++){
    const x=w*j/7,k=j===2?0x5c7061:j===-2?0x517463:0x62916c
    panel(m,x,.133,.044,2.804,2.244,iron)
    for(let s of [-1,1]){
     panel(m,x+s*.68,.162,.083,1.332,2.178,k,23)
     m.box(x+s*.382,.997,.109,.669,.074,.044,iron)
     panel(m,x+s*1.13,.221,.118,.077,2.062,tint(k,.716))
    }
    grille(m,x,2.564,.093,.494,.288)
    if(j===0||j===1){
     const paint=j===0?0xcbd6d3:0xa76b8b
     for(let q=0;q<7;q++){
      const a=x-1.071+q*.339
      lozenge(m,a,.918+.12*(q%3),.149,.204,.496,paint)
      lozenge(m,a,.934+.12*(q%3),.152,.113,.316,0x53625c)
     }
    }
   }
  })
 }
 plans[90307965]=({faces,face,top})=>{
  const h=12.85
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,front=f.i===2
   wall(m,f,h,0xbcafa1,6,0x71463b,.581)
   if(w<10){
    for(let q=0;q<5;q++)for(let s of [-1,1])windowBay(m,s*1.741,.809+q*2.451,1.119,1.308,16,.049,ivory,true)
    return
   }
   for(let j=0;j<7;j++){
    const x=(j-3)*w/7,P=[0xbab9a8,0xd39865,0xd6985e,0xbfae8a,0xb6a48a,0xbd9675,0xb5b0a5][front?j:6-j]
    panel(m,x,.625,.029,w/7,h-.814,P,j===1||j===2?7:11,2.441,3.27)
    if(front){
     m.box(x+.353,h+.327,-3.756,2.418,.712,.789,0xaaa79c,11)
     m.flat(x+.353,h+.691,-3.756,2.581,.898,snow,3)
     if(j%2)m.box(x,h+.379,-2.116,.619,.753,.521,0x89857c,23)
    }
   }
   const axes=front?'omnobomogmogbnomnobomogomobn':'mosoosnomoosgomososonbosomgo'
   row(m,f,axes,{step:2.454,h,foot:0x71463b,paint:0xb2a58c,rail:0x657961,detail:!front,grade:.72,
    shops:front?[[3,0x786040,.442],[2,iron,.398],[1,0x6c6458,.602],[2,0x975734,.541],[2,0x7d604e,.172],[2,0x874936,.533],[2,sage,.404]]:null},8)
   downpipe(m,w/2-.145,.343,h-.184)
  })
 }
 // Vertical concrete screens in front of the communal landings of
 // Sommera 24–30. Thin and thick bars alternate every third course.
 function screen(m,x,h,w){
  const n=28,L=w*.945,T=(h-2.526)/n
  panel(m,x,2.447,.101,L,h-2.438,ink)
  for(let i=0;i<n;i++){
   const y=2.462+T*i
   panel(m,x,y,.223,L,.097,i%3?stone:0xc2bbb1)
   for(let j=0;j<=4;j++){
    const u=j===0||j===4?0:.26*sin(i*7.37+.7*j)
    panel(m,x+L*(j-2+u)/4,y,.197,L*(j===0||j===4?.063:.059+.027*sin(i+2*j)),T+.069,0x939698)
   }
   for(let j=0;j<2;j++){
    const X=x+L*(j-.5)*.49
    panel(m,X,y+T*(i%2?.373:.577),.229,L*.34,.061,i%4===0?0xc1bcb1:0x858487)
    if((i+2*j)%5<3)panel(m,X+.073,y+.084,.183,L*.114,.342,metal)
   }
  }
  cap(m,x,h,.339,L+.131,.124,metal)
 }
 function lightPane(m,x,y,w,h,t,z=.032){
  panel(m,x,y-.054,z,w+.105,h+.102,0x626568)
  panel(m,x,y,z+.022,w,h,t===12?0xecd198:ivory,t)
  panel(m,x,y-.054,z+.057,w+.124,.076,snow)
 }
 plans[90441106]=({faces,face,top})=>{
  const h=21.775,step=2.32,K=0x9ca29e
  top(h)
  for(const f of faces){
   const w=f.L,front=f.i===1,end=f.i%2===0
   face(f,m=>{
    wall(m,f,h,end?0xabb0ac:K,11,0x67696a,.677)
    for(let i=1;i<=9;i++)panel(m,0,i*step+.269,.022,w,.038,0x7d7e7b)
    if(end){
     for(let j=-1;j<2;j++)panel(m,(j+.5)*w/3,0,.032,.029,h,0x7c827e)
     return
    }
    for(let j=1;j<20;j++)panel(m,w*(j/20-.5),0,.031,.048,h,0x777a76)
    if(f.door){door(m,0,0,.116,1.411,sage);canopy(m,0,2.516,2.362,iron)}
   })
   if(end)continue
   const D=w*.25
   for(let j=0;j<4;j++)face(f,m=>{
    const x=(j-1.5)*D
    if(front){
     m.box(x,h+.669,-3.246,3.257,1.387,2.663,0xa7aaa8,11)
     m.flat(x,h+1.366,-3.246,3.362,2.79,snow,3)
     m.box(x-.911,h+1.384,-3.308,.452,.731,.521,metal,10)
     screen(m,x,h,D*.211)
     door(m,x,f.g(x),.094,1.434,j%2?sage:0x315e53)
     canopy(m,x,2.502,2.562,metal)
    }
    for(let i=-2;i<=2;i++){
     if(!i&&front)continue
     const X=x+D*.2*i,side=abs(i)===1
     for(let q=0;q<9;q++){
      const y=q*step+.39
      if(!q&&f.door&&abs(X)<1.852)continue
      const glazed=side&&q&&((13*j+q*7+i+9)%11>1)
      if(!glazed)lightPane(m,X,y+.358,1.565,1.378,(q+i+j*7+6)%37?30:12,.05)
      if(!side||!q)continue
      const d=front?.663:.453,b=D*.191
      m.flat(X,y,d*.5,b,d,stone)
      panel(m,X,y,d,b,.714,(j+q)%4?0xb5b6b3:0x837164,23)
      panel(m,X,y+.721,d+.02,b,.054,snow)
      if(glazed){
       panel(m,X,y+.763,d,b,1.493,ivory,17)
       panel(m,X,y+2.238,d+.018,b,.092,trim)
       for(let s of [-1,0,1])panel(m,X+s*b/4,y+.756,d+.011,.041,1.505,ivory)
      }
      for(let s of [-1,1]){
       const u=X+s*b*.5,Y=y+(glazed?2.328:.765)
       m.quad([u,y,.047],[u,y,d],[u,Y,d],[u,Y,.047],0x858988,glazed?17:23)
      }
     }
    }
   })
  }
 }
 // The court is photographed from the park and the south end of
 // Rokossovskogo. Its stair risers have taller, uninterrupted glazing.
 plans[152625435]=wings(6,0xe1dccb,11,0x8e5146,[3,10,3,6,5,2],[[1,7.131,2.227,0xa34138,2.994,19.388,-.297],[0,8.674,2.217,0xa34138,1.891,7.982,-1.207]],(m,f,h,step,N)=>{
  const w=f.L
  if(f.i===5){
   panel(m,0,.791,.048,w,h-.796,0xd7b34d,11,w/2.5,h/2.789)
   m.box(0,h/2,.154,5.421,h,.431,0xe2dfd4,11)
   for(let s of [-1,1]){
    const x=s*1.526
    for(let q=0;q<6;q++){
     const y=.404+q*step
     panel(m,x,y,.394,1.326,step-.089,0xc09837)
     panel(m,x,y+.188,.441,1.387,step-.367,0x80939e,27)
     panel(m,x,y+.188,.452,.044,step-.367,ivory)
     panel(m,x,y+step*.693,.452,1.387,.058,ivory)
    }
   }
   cap(m,0,h+.171,.649,5.683,.209,iron)
   return true
  }
  if(f.i===0||f.i===1){
   for(let j=0;j<N;j++){
    const x=((j+.5)/N-.5)*w
    panel(m,x,.337,.044,1.437,h-.527,0xe5cf9d)
    for(let q=1;q<6;q++){
     const y=.804+q*step
     if(q<3)windowBay(m,x,y,1.084,1.438,16,.061,ivory,true)
     else{
      panel(m,x,y-.048,.092,1.246,1.534,ivory)
      panel(m,x,y,.107,1.07,1.438,0xbec5ce,16)
      panel(m,x,y,.111,.047,1.438,ivory)
      panel(m,x,y+1.052,.114,1.091,.052,ivory)
     }
     panel(m,x,y+1.482,.193,1.369,.156,ivory)
    }
    if(j&&j%3===0)panel(m,x-w/(N*2),3.619,.072,.227,h-3.8,ivory)
   }
   if(f.i===1){
    // Shallow grey fascia with champagne-coloured glazing bars.
    const awning=0x9ca5ab
    m.box(0,3.239,.302,w,.753,.59,0x697176,11)
    panel(m,0,3.383,.609,w,.234,0xb7bdc0)
    for(let j=0;j<=7;j++){
     const x=(j-3.5)*2.166
     m.box(x,1.479,.271,.267,2.964,.408,awning,11)
     panel(m,x,2.869,.619,.026,.713,0x677076)
    }
    for(let j=-3;j<=3;j++){
     const x=j*2.166
     if(!j){door(m,0,0,.181,1.879,iron,true);continue}
     panel(m,x,.251,.108,2.146,2.174,0x897d5c)
     panel(m,x,.281,.164,1.888,2.352,0x95836b,27)
     panel(m,x,2.421,.176,1.892,.422,0x68706e,27)
     panel(m,x,2.412,.187,1.96,.078,0x958263)
     panel(m,x,.249,.192,.064,2.594,0x9d8b67)
     panel(m,x,.087,.207,2.097,.203,0x9b694c,21)
     const point=(u,y,z)=>[x+u,h+y,-1.6*y+z]
     m.quad(point(-.547,.698,.132),point(.547,.698,.132),point(.547,1.482,.132),point(-.547,1.482,.132),ivory)
     m.quad(point(-.46,.762,.168),point(.46,.762,.168),point(.46,1.426,.168),point(-.46,1.426,.168),0x92a6b0,17)
    }
    signed(m,0,3.176,.621,5.431,.462,'АРБИТРАЖНЫЙ СУД', '#687176','#ebd69e')
   }else shop(m,0,.177,.125,w-.139,2.228,iron)
   if(f.i!==1)cap(m,0,2.698,.327,w,.126,iron)
   return true
  }
 })
 plans[152625427]=wings(3,0xe1e0d9,11,0x565052,[8,1,1,1,2,1,8,2,0,1,0,1],[],(m,f,h,step,N)=>{
  if(f.i!==0&&f.i!==6){
   if(f.i===1||f.i===2)panel(m,0,.758,.023,f.L,h-.891,0xb45640,7,f.L/3,h/3)
   return
  }
  const w=f.L,B=w/N
  for(let j=0;j<N;j++){
   const x=(j+.5-N/2)*B
   m.box(x-B/2,h*.536,.074,.381,h*.915,.198,0xbe593f,7)
   const glazed=!f.i&&j>3
   for(let q=0;q<3;q++){
    if(f.door&&!q&&abs(x)<1.731)continue
    const y=.904+q*2.479
    if(glazed&&q<2){
     shop(m,x,y-.242,.113,B-.415,2.347,metal)
     panel(m,x,y-.227,.157,.046,2.312,ivory)
    }else for(let s of [-1,1])windowBay(m,x+s*B*.19,y,min(.684,B*.301),1.566,16,.016)
   }
  }
  if(f.door){door(m,0,0,.203,1.835,iron,true);canopy(m,0,2.557,2.773)}
  cap(m,0,h,.416,w+.081,.271,0x774231)
  return true
 },.752)
 // A bay schedule is read from left to right when facing a wall.
 // o = standard window, n = narrow lights, s = a staircase at half levels,
 // b = open balcony, g = enclosed, m = mixed, x = blind panel.
 function row(m,f,schedule,options,section=0){
  const {step=2.44,h,foot,paint,rail,tiles,shops,shade,slab=0,grade=.693,detail=false}=options
  const w=f.L,b=w/schedule.length,bal=step<2.34?.982:1
  const axes=!shops&&courtAxes(f.osm,f.i)
  // Place landings on the numbered axis. Retain the surveyed balcony
  // schedule and brick screens wherever they clear the stair windows.
  if(axes.length){
    for(const [,x,num] of axes){
     const y=f.g(x)
     panel(m,x,.075,.039,1.66,h-.216,tint(paint,.858),11)
     door(m,x,y,.081,1.262,foot)
     canopy(m,x,y+2.439,2.214,metal)
     courtNumber(m,x+.987,y+1.949,.186,num)
     for(let q=1;q<5;q++){
       const Y=q*step+.422
       panel(m,x,Y-.06,.063,1.114,1.335,ivory)
       panel(m,x,Y,.074,1.026,1.208,0xa7b0b3,16)
       panel(m,x,Y+.818,.094,1.027,.049,ivory)
       m.flat(x,Y-.05,.108,1.159,.226,snow)
     }
    }
  }
  const service=f.door&&(!axes.length||!axes.some(q=>abs(q[1])<1.73))
  const lit=(i,q)=>((i*17+13*q+section*23+f.i*37)%47===2)
  if(tiles)for(let y=2.806;y<h-.351;y+=step)panel(m,0,y,.031,w,.041,shade)
  if(shops)stores(m,f,shops,.051,2.788)
  for(let i=0;i<schedule.length;i++){
   const symbol=schedule[i],x=(i+.5-schedule.length/2)*b
   if(axes.length&&axes.some(q=>abs(q[1]-x)<.96+b*.34))continue
   const stair=!axes.length&&symbol==='s',entry=stair&&!shops&&!f.door||stair&&!shops&&abs(x)>3.226
   if(tiles&&i)panel(m,x-b/2,.235,.028,.048,h-.261,shade)
   if(symbol==='x')continue
   if(stair)panel(m,x,shops?2.869:.069,.034,b*.817,h-(shops?2.902:.161),tint(paint,.952),11)
   if(entry){
    const y=f.g(x)
    door(m,x,y,.081,min(1.448,b*.69),foot)
    canopy(m,x,y+2.439,min(b,2.629),metal)
    if(detail)stoop(m,x,y+.012,b-.133)
   }
   for(let q=shops?1:0;q<5;q++){
    if(!q&&(stair||(f.door&&abs(x)<1.513)))continue
    const Y=q*step+.397,y=stair?Y-.07:Y+grade-.369
    const balconyHere=q>0&&'bgm'.includes(symbol),closed=balconyHere&&(symbol==='g'||symbol==='m'&&(q+i*3+section)%5>1)
    if(!closed){
     const W=min(b*.656,stair?.797:symbol==='n'?.978:1.381)
     const wh=stair?1.224:1.358,t=lit(i,q)?12:stair?16:29+(i+q+section)%4
     if(detail)windowBay(m,x,y,W,wh,t,.019,ivory,true)
     else lightPane(m,x,y,W,wh,t,.051)
    }
    if(!balconyHere)continue
    const W=b*(slab||.903),sill=(q+i*13+section)%7===2?0x86695b:closed?ivory:rail
    if(detail&&!closed){balcony(m,x,Y+.033,W,sill,false,i%4===0);continue}
    const d=.587,u=Y+.051
    panel(m,x,u-.079,.058,W,.195,0x6a6f6b)
    panel(m,x,u-.036,d,W,.837,sill,23)
    panel(m,x,u+.764,d+.017,W,.057,tint(iron,1.416))
    m.flat(x,u-.034,d*.51,W,d,stone)
    m.flat(x,u+.813,d,W,.098,snow)
    for(let s of [-1,1]){
     const X=x+s*W*.5,top=u+(closed?2.294:.789)*bal
     m.quad([X,u-.036,.063],[X,u-.036,d],[X,top,d],[X,top,.063],tint(sill,.868),closed?10:23)
    }
    if(closed){
     panel(m,x,u+.806,d,W,1.491*bal,0xd1dde1,17)
     panel(m,x,u+2.272*bal,d+.022,W,.059,ivory)
     for(let j=-1;j<2;j++)panel(m,x+W*j/4,u+.817,d+.025,.046,1.441,ivory)
    }
   }
  }
  if(service&&!shops){
   door(m,0,0,.118,1.449,foot)
   canopy(m,0,2.557,2.378,metal)
  }
  if(w>12&&detail)downpipe(m,w/2-.133,.272,h-.247,metal)
 }
 function flats({front,paint,rail,foot,axes,stores,details=[],vents=4,step=2.44,texture=11,seam,shade}){
  return ({osm,faces,face,top})=>{
   const h=5*step+.491
   top(h)
   const f0=faces[front]
   face(f0,m=>{
    for(let j=0;j<vents;j++){
     const x=((j+.539)/vents-.5)*f0.L,z=-3.357+j%2*.47
     m.box(x,h+.332,z,1.455,.673,.849,0x989891,11)
     m.flat(x,h+.689,z,1.618,.962,snow,3)
     panel(m,x,h+.236,z+.433,1.154,.191,metal,23)
    }
   })
   for(const f of faces)face(f,m=>{
    const i=f.i,rear=i!==(front),P=shade&&shade[i]||paint
    wall(m,f,h,P,texture,foot,.616)
    const shops=stores&&stores[i],detail=details.includes(i)
    row(m,f,axes[i],{step,h,paint:P,foot,rail,shops,detail,tiles:texture!==7,shade:seam||tint(P,1.168)},osm%23)
    if(shops&&f.door){
     door(m,0,0,.189,1.463,iron,true)
     canopy(m,0,2.527,2.144,metal)
    }
    if(detail&&!rear){
     for(let j=0;j<vents;j++){
      const x=((j+.194)/vents-.5)*f.L
      grille(m,x,h-.439,.078,.297,.173)
     }
    }
   })
  }
 }
 // The two residential slabs visible across the sports school and
 // the older ochre panels around the Proletarskaya junction.
 plans[90441095]=flats({front:3,paint:0xc6a560,rail:0xac8860,foot:0x944f45,
  axes:['oo','nsooomosnooomosooobsono','no','omgnoomgnoomgnoobnoomgno'],vents:6,details:[0,3]})
 plans[90441067]=flats({front:3,paint:0xb86546,rail:0x7d5140,foot:0x81514a,
  axes:['oo','onomsoonosoomosonooosono','on','ombongonmnonmogonmomono'],vents:6,
  stores:{0:[[2,0x87523b,.312,'ПИВНОЙ ДВОР'],[1,iron,.527]]},details:[0]})
 plans[90441074]=flats({front:3,paint:0xb89c73,rail:0x766050,foot:0x76504a,
  axes:['oo','bomonoonbomoongomonmgoon','nn','nomosonoomsnooosonomoson'],vents:6,
  stores:{0:[[1,iron,.373],[1,0x376548,.683]]},details:[0]})
 plans[90441097]=flats({front:1,paint:0xb56955,rail:0xc59580,foot:0x70695e,
  axes:['no','nombogoonogonoomgonomono','oo','onomsoonosonmosonoosono'],vents:6,
  stores:{1:[[3,0x874936,.348],[1,iron,.673],[2,metal,.417],[2,burgundy,.57],[2,0x894435,.304],[2,0x70413b,.463]]}})
 plans[90441102]=flats({front:3,paint:0x8c9576,rail:0x737961,foot:0x565951,
  axes:['no','onsnomsonsnomosonoosnom','oo','ombonomgonomgonomogomoon'],vents:6,
  stores:{0:[[1,ivory,.551]],3:[[1,0x77836f,.512],[2,iron,.264],[2,metal,.635],[2,stone,.375],[1,0x807567,.46],[1,ivory,.54]]}})
 plans[105154965]=flats({front:2,paint:0xaa8674,rail:0x765347,foot:0x685247,
  axes:['nmosonosonmosono','no','omobonomogomobno','oo'],shade:{2:0xb58e7e}})
 plans[105058403]=flats({front:0,paint:0x9ca384,rail:0x437763,foot:0x5f6357,
  axes:['omobnoogmnomomno','no','osnomoosnomooson','no'],shade:{3:0x8e9b86},
  stores:{0:[[1,0x805643,.312],[2,0x656665,.651],[2,iron,.417],[1,0x5e4d44,.514]]}})
 plans[105058460]=flats({front:7,paint:0xc9beab,foot:0x594d46,rail:0x706860,texture:7,vents:5,
  axes:['omgmooomgbooomgoomon','oo','onomsooonsooosoboo','ooosnoomsoosonmoos','oosnoomsono','nn','onombonogonon','onmgooonmgoonmgooonmgo'],
  stores:{0:[[2,0x366657,.304],[2,metal,.731],[3,0x38625c,.382],[1,iron,.643],[2,0x585761,.358],[1,0x585761,null]],7:[[1,0x58565a,.463],[2,0x714832,.358],[1,metal,.494],[3,burgundy,.314],[2,0x7d614f,.532],[2,iron,.738]]}})
 plans[90441059]=({faces,face,top})=>{
  const h=6.639
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xe3b752,6,0x806057,.814)
   cap(m,0,h,.311,w,.129,0x784c38)
   if(f.i%2===0){
    for(let i=0;i<5;i++){
     const x=((i+.5)/5-.5)*w
     panel(m,x,2.617,.074,1.924,1.783,ivory)
     shop(m,x,2.733,.101,1.711,1.568,ivory)
     panel(m,x,2.733,.177,1.716,.066,metal)
    }
   }
   if(f.i===1||f.door){
    door(m,0,0,.084,1.617,0x884331)
    canopy(m,0,2.717,2.821,0x8e4633)
    stoop(m,0,.092,2.417)
    if(f.i===1)for(let s of [-1,1])panel(m,s*1.184,.312,.058,.327,2.412,0xf2c04c)
   }
   downpipe(m,w/2-.138,.073,h-.163)
  })
 }
 plans[89634550]=wings(3,0xe0d5c3,7,0x886354,[2,0,8,1,1,2,0,1,10,2,1,1],[],(m,f,h,step)=>{
  if(f.i!==8)return
  const w=f.L
  for(let i=0;i<10;i++){
   const x=(i-4.5)*w/10
   if(i===1||i===8)foundationShrubs(m,x,0,.442,3,.649,1.933)
   for(let j=0;j<3;j++){
    if(!j&&abs(x)<1.803)continue
    windowBay(m,x,.987+j*step,1.476,1.291,16,.061,ivory,true)
   }
  }
  door(m,0,0,.226,1.462,cedar)
  stoop(m,0,.083,2.904)
  cap(m,0,2.527,.988,2.786,.131,metal)
  downpipe(m,-w/2+.189,.384,h-.241)
  return true
 })
 // Minskaya, 15A. The north side faces the footpath between the blocks.
 plans[957263015]=wings(1,0xe0e2e2,6,0x405579,[0,0,0,0],[],(m,f,h)=>{
  const blue=0x203d6e
  if(f.i===1){
   for(const i of [-1,0,1]){
    const x=i*1.099,w=i?.976:.774
    panel(m,x,.014,.078,w,2.42,blue)
    if(i){
     panel(m,x,.022,.09,.028,2.396,iron)
     for(const side of [-.22,.22]){
      grille(m,x+side,.23,.093,.317,.332,0x2d4870)
      grille(m,x+side,1.797,.093,.317,.332,0x2d4870)
      panel(m,x+side,1.324,.104,.167,.114,ivory)
     }
    }else{
     panel(m,0,1.512,.118,.433,.121,ivory)
     panel(m,.248,1.124,.114,.064,.186,metal)
    }
   }
   m.box(0,h-.248,.134,f.L-.179,.124,.139,iron)
   for(let j=-2;j<=2;j++)m.box(.675*j,h-.325,.151,.083,.162,.085,metal)
  }
  if(f.i===0||f.i===2)grille(m,0,1.878,.052,.809,.706,blue)
  cap(m,0,h,.206,f.L+.103,.146,iron)
  return true
 },.248)
 // The two sides of the small square on Rokossovskogo. Each staircase
 // group has its own landing and the open balconies face the park.
 plans[99248194]=flats({front:1,paint:0x9ea78e,rail:0x657764,foot:0x854d38,
  axes:['no','oboomoombongoomo','oo','onmosonmosonmoson'],details:[1,2],texture:6})
 plans[101820194]=flats({front:0,paint:0xbba783,rail:0x628179,foot:0x875648,
  axes:['ombonobmoongoomongoo','no','nomosnomosonmosnomso','on'],details:[0,2],shade:{1:0xb6aba0}})
 plans[99248189]=({faces,face,top})=>{
  const h=12.867,P=0xa66650
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,front=i===1,k=i===2?0xb7a58f:P
   wall(m,f,h,k,11,0x844430)
   if(i!==3)panel(m,0,.468,.016,w,2.247,0xcdab83,6)
   const axes=['oo','gooogooomooogoom','no','onmosomnoosonmosn'][i]
   row(m,f,axes,{step:2.471,h,foot:0x764d3d,paint:k,rail:0x677156,tiles:true,shade:0x995e48,detail:front},5)
   if(front){
    for(let i=0;i<5;i++){
     const x=-16.766+i*7.288
     m.box(x,h+.214,-2.631,.599,.51,.69,stone,10)
     m.flat(x,h+.478,-2.631,.676,.751,snow)
    }
    for(let [x,k] of [[-13.504,0xce836c],[1.046,0x76473d],[12.723,0x6a483d]]){
     panel(m,x,0,.139,4.117,2.553,k,10)
     shop(m,x-1.026,.523,.155,1.947,1.635,iron)
     door(m,x+.799,f.g(x),.192,1.336,iron,true)
     stoop(m,x+.799,f.g(x)+.127,2.348)
     canopy(m,x,2.608,4.184,iron)
    }
   }
  })
 }
 // Narrow nine-storey tower. The east face reads as two deep stacks
 // of full-width loggias between tall blank shoulders with dark joints.
 plans[105730116]=({faces,face,top})=>{
  const h=21.742,P=0xb4a38d
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,front=f.i===1
   wall(m,f,h,P,11,0x645145)
   if(front)m.box(.057,h+.544,-4.163,3.988,1.112,2.885,0xc1bcb0,11)
   for(let q=0;q<9;q++){
    const y=2.32*q+.548
    panel(m,0,y-.213,.021,w,.085,0x735b4d)
    if(front){
     for(let s of [-1,1]){
      const x=s*4.081
      panel(m,x,y-.21,.025,.071,2.317,0x745a41)
      if(!q)continue
      const glass=s<0?[0,1,1,1,1,0,1,0,1][q]:[0,1,1,1,0,1,0,1,0][q]
      const X=1.621*s
      panel(m,X,y-.189,.042,3.34,2.335,0x6f655e)
      lightPane(m,X,y+.076,2.457,1.786,q===6&&s<0?12:30,.055)
      balcony(m,X,y-.142,3.357,glass?s<0&&q===1?iron:0xc2bdb2:0xbab9ae,glass)
     }
     cap(m,0,y-.132,.676,6.879,.14,stone)
    }else{
     for(let j=-1;j<2;j++){
      const x=j*2.291
      if(!q&&f.door&&!j)continue
      windowBay(m,x,y+.287,j===0?1.579:1.074,1.344,(q+7*j+27)%37?30:12,.031,ivory,true)
     }
    }
   }
   if(front){
    panel(m,0,0,.069,w,2.743,0x594e48,11)
    for(let s of [-1,1]){
     shop(m,2.181*s,.153,.127,2.719,2.211,iron)
     panel(m,2.181*s,.363,.188,2.689,.74,0xa63035)
     for(let i=-1;i<=1;i++)panel(m,2.181*s+i*.876,.311,.221,.044,1.981,iron)
    }
    door(m,0,0,.157,1.593,iron,true)
    cap(m,0,2.618,.837,7.83,.415,0x474549)
    signed(m,0,2.437,.858,3.284,.289,'МИМОЗА','#632423')
    stoop(m,0,.083,2.511)
   }else if(f.door){
    door(m,0,0,.075,1.454,0x676863)
    canopy(m,0,2.514,2.32,metal)
   }
  })
 }
 // Chernyakhovskogo 20–24, white end walls, a row of dark red doors
 // with glazed transoms under the entrance slabs, and a shallow hip.
 plans[99248193]=({faces,face,top})=>{
  const h=10.758
  top(h)
  const long=faces[3]
  face(long,m=>{
   pitched(m,long.L,h,6.502,1.128,0x806c62,2.411)
   for(let x of [-9.761,-3.872,3.682,10.122]){
    m.box(x,h+1.052,-3.167,.584,1.213,.384,0xab9d8b,7)
    m.flat(x,h+1.672,-3.167,.657,.449,snow)
   }
  })
  for(const f of faces)face(f,m=>{
   const w=f.L,end=f.i%2===0,entry=f.i===3
   wall(m,f,h,end?0xd4cdc0:0xc2bbb0,6,0x716860,.624)
   cap(m,0,h-.049,.282,w,.202,ivory)
   panel(m,0,2.682,.047,w,.083,0x96897a)
   if(end){
    for(let s of [-1,1])for(let q=1;q<=3;q++)windowBay(m,s*1.272,.865+q*2.507,1.096,1.342,16,.021,ivory,true)
    if(!f.i)stores(m,f,[[1,iron,.686,'ОПТИКА'],[1,metal,.427]],.068,2.642)
    else for(let s of [-1,1])windowBay(m,s*1.237,.797,1.146,1.332,30,.016,ivory,true)
    return
   }
   for(let j=0;j<3;j++){
    const X=(j-1)*w/3,stair=entry||f.door&&j===1
    if(stair){
     const y=f.g(X)
     door(m,X,y,.071,1.461,0x833e33)
     panel(m,X,y+1.648,.173,1.382,.494,0x9ca8a3,17)
     for(let q of [-1,1])panel(m,X+.447*q,y+1.614,.199,.059,.572,0x783b31)
     cap(m,X,y+2.457,1.048,2.332,.218,0x948f88)
     panel(m,X,y+2.269,.684,.411,.077,0xecc481,-1)
     m.glow(X,y+2.23,.741,.353,0xdeb17a)
     stoop(m,X,y+.086,2.239)
     for(let q=0;q<3;q++)windowBay(m,X,2.855+q*2.503,.876,1.168,16,.057,ivory,true)
    }
    for(let i of [-2,-1,1,2]){
     const x=X+i*1.818
     for(let q=0;q<4;q++){
      const Y=q*2.48+.38
      windowBay(m,x,Y+.451,1.17,1.384,(7*q+j+9*i)%37===1?12:29+(q+4+i)%4,.021,ivory,true)
      if(!q||i!==(entry?-1:1))continue
      const glass=(j+q)%3!==1
      balcony(m,x,Y+.087,2.146,glass?0xc0c1ba:0x826550,glass,!glass&&j===1)
     }
    }
    downpipe(m,X+4.357,.337,h-.177)
   }
  })
 }
 plans[101820216]=flats({front:3,foot:0x734738,paint:0xbd8b70,rail:0x90614a,vents:3,shade:{1:0xbb7d5e},
  axes:['oo','omsooomsoomo','oo','onmboongoomo'],details:[3,2],
  stores:{3:[[1,0x774231,.295],[2,0x8c654d,.499],[1,0x675241,.724],[1,0x745342,.453]]}})
 plans[99248190]=flats({front:0,foot:0x7d695b,paint:0xc6a687,rail:0x796456,
  axes:['onomgoobonobomgo','oo','onsoomsonomsomso','on'],details:[0,3]})
 // The square inside the fence by DKBF is a covered steel frame.
 // The original footprint stays solid. Its old door is a service gate.
 plans[176281198]=({faces,face})=>{
  const h=4.662,post=0x493634,concrete=0x85826b
  for(const f of faces)face(f,m=>{
   const w=f.L,N=9,b=w/N
   panel(m,0,-f.low,0,w,2.073+f.low,0x939183,6,3,.6)
   cap(m,0,2.108,.178,w,.144,concrete)
   for(let j=0;j<N;j++){
    const x=(j-4)*b
    if(f.door&&!x){
     door(m,0,0,.074,1.636,sage)
     continue
    }
    m.box(x-b*.5,1.031,.063,.151,2.071,.177,concrete)
    for(let s of [-1,1])m.beam([x+s*b*.454,.06,.098],[x-s*b*.454,2.012,.094],.143,concrete)
   }
   for(let i=0;i<6;i++)panel(m,0,2.212+.156*i,-.023,w,.018,iron)
   for(let i=0;i<40;i++)panel(m,((i+.5)/40-.5)*w,2.08,-.042,.022,.961,iron)
  })
  const f=faces[3],W=f.L-.638,D=17.601
  for(let j=0;j<4;j++)face(f,m=>{
   const B=D/4,Z=-(j+.5)*B,L=B*.913
   m.flat(0,h,Z,W,L,0x826557,25)
   m.flat(0,h+.016,Z,W,L-.251,snow,3)
   for(let i=0;i<=4;i++){
    const x=(i/4-.5)*(W-.347)
    m.box(x,h-.324,Z,.092,.218,L+.126,post)
    for(let s of [-1,1]){
     const z=Z+s*L*.476
     m.box(x,h*.48,z,.148,h*.952,.114,post)
     m.beam([x,h-.931,z],[x,h-.241,z-1.11*s],.065,iron)
    }
   }
   for(let s of [-1,1])m.box(0,h-.116,Z+s*L*.5,W,.242,.112,post,23)
  })
 }
 // Minskaya. Ochre cladding, projecting concrete canopies and a mixture
 // of late wooden frames and white PVC screens. Reversals follow the
 // addresses, not the winding direction of the footprint.
 plans[101820210]=flats({front:2,foot:0x735245,paint:0xc2a376,rail:0x93624c,
  axes:['nomonoomonoobmno','no','omsnomosnomoosno','no'],stores:{1:[[1,ivory,.321],[1,0x83624a,.646]]}})
 plans[101820218]=flats({front:1,foot:0x755446,paint:0xc1ac84,rail:0x875e4a,
  axes:['on','onbomonoobomogno','no','gomsnogosnongoson']})
 plans[101820223]=flats({front:2,foot:0x644d43,paint:0xbba089,rail:0x778893,
  axes:['nobomonogonomomo','no','omsnoomsnoosomno','on']})
 plans[101820202]=flats({front:1,foot:0x6a483d,paint:0xd19a6c,rail:0x80635a,
  axes:['no','boonongmooonomom','on','osomonsomonsmooo'],
  stores:{1:[[1,iron,.263],[1,0x9a4933,.522],[2,stone,null],[1,metal,.437],[2,0x694139,.573]]}})
 plans[101820219]=flats({front:2,foot:0x714840,paint:0xbf9c84,rail:0x836a5c,
  axes:['noobomogoonongmo','oo','snomoosonmoosnomo','no'],details:[2]})
 plans[101820192]=flats({front:1,foot:0x764239,paint:0xb5ab94,rail:0x756653,
  axes:['no','mbogonmbonogonom','nn','nomosnomosomsono']})
 plans[101820205]=flats({front:1,foot:0x7d574d,paint:0x98a588,rail:0x737255,
  axes:['on','bnogobonomoonomg','on','omsnoosonomosono'],
  stores:{0:[[1,ivory,.512]],1:[[2,metal,.37],[1,0x27405f,.342],[2,0x714231,null],[2,0x466855,.662]]}})
 // A shallow arch formed with a segment of brickwork above the lintel.
 function lintel(m,x,y,z,w,K){
  const pt=(i,d)=>[x+w*(i/10-.5)*(1+d*.016),y+w*.104*(1-((i-5)/5)**2)+d*.154,z]
  for(let i=0;i<10;i++){
   m.tri([x,y,z],pt(i,0),pt(i+1,0),ink)
   m.quad(pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0),i%2?tint(K,1.034):K,7,.13,.201)
  }
 }
 plans[105730117]=({faces,face,top})=>{
  const h=4.315,red=0xb74e31,dk=0x8e3727
  top(h)
  face(faces[3],m=>{
   pitched(m,7.223,h,6.158,1.768,0x873f31,.366)
   m.box(.17,h+.692,-1.553,3.985,1.063,2.411,0x693c32,10)
   cap(m,.17,h+1.369,2.512,4.217,.182,0x813528,-2.712)
   for(let j=0;j<5;j++)windowBay(m,.17+(j-2)*.767,h+.214,.679,.845,16,-.338,ivory,true)
   panel(m,.17,h+.085,-.285,4.142,.128,dk)
   for(let s of [-1,1])m.beam([s*3.549,h,-.022],[s*3.197,h+1.784,-3.117],.12,dk)
  })
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,red,7,0x8c4a32,.557)
   panel(m,0,h-.769,.036,w,.106,dk)
   cap(m,0,h,.228,w+.074,.163,dk)
   for(let i=0;i<floor(w/.326);i++){
    const x=-w/2+.189+i*.326
    m.box(x,h-.272,.071,.104,.328,.137,dk,7)
   }
   for(let i=0;i<4;i++){
    const x=(i-1.5)*w/4
    if(f.door&&abs(x)<1.556)continue
    lintel(m,x,2.612,.108,.98,dk)
    windowBay(m,x,.748,.841,1.742,16,.049,ivory,true)
   }
   if(f.door){
    lintel(m,0,2.367,.079,1.572,dk)
    door(m,0,0,.108,1.515,cedar,true)
    canopy(m,0,2.718,2.073,dk)
   }
   if(f.i===3){
    signed(m,-2.972,1.821,.143,.402,.328,'7','#243e67')
    downpipe(m,.027,.257,h,dk)
   }
  })
 }
 plans[324852839]=({faces,face,top})=>{
  const h=3.651,K=0x76838d
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,K,11,0x43484d,.305)
   cap(m,0,h,.301,w+.038,.404,K)
   if(f.i===3){door(m,0,0,.083,1.166,metal);grille(m,-2.546,2.104,.044,.539,.419);return}
   if(f.i===1){
    const W=w/3
    for(let i of [-1,1]){
     const x=W*i
     shop(m,x,.276,.041,W-.051,2.165,ivory)
     if(i>0)panel(m,x,.337,.126,W-.16,2.024,0x932f31)
     signed(m,x,2.852,.188,W-.127,.367,i<0?'ЗА РОДИНУ':'ГРИЛЬ',i<0?'#802523':'#433731')
    }
    panel(m,0,.266,.085,W-.039,2.236,0x777e81,23)
    for(let j=0;j<15;j++)panel(m,0,.335+j*.141,.121,W-.077,.023,0x616669)
   }else{
    shop(m,0,.138,.047,w-.124,2.247,ivory)
    door(m,-.271,0,.152,1.593,ivory,true)
   }
  })
 }
 // A kiosk set back under the white canopy opposite the market stop.
 plans[149099461]=({faces,face,top})=>{
  const h=3.444
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x696964,11,0x41433c,.227)
   if(!f.i){
    panel(m,0,-.071,.041,w,2.882,ink)
    shop(m,0,.189,.073,7.498,2.178,iron)
    for(let s of [-1,1]){
     const x=s*5.451
     m.box(x,1.412,.412,.17,2.844,.18,0x464748)
     panel(m,x,.179,.037,.459,2.454,0x31343b)
    }
    signed(m,1.451,3.028,.596,2.816,.39,'ДЕНЬГИ','#d8d6ca','#ac3629')
    door(m,0,0,.185,1.208,iron,true)
   }
   if(f.door&&f.i)door(m,0,0,.064,1.416,metal)
   cap(m,0,h,.563,w+.074,.811,ivory)
  })
 }
 // Chernyakhovskogo 52. The cream spandrels, dark brick lozenges and
 // small blind arches change scale between the office and the low wing.
 function lozenge(m,x,y,z,w,h,k){
  m.quad([x,y-h,z],[x+w,y,z],[x,y+h,z],[x-w,y,z],k)
 }
 function lancet(m,x,y,w,h,k,z=.061){
  panel(m,x,y,z,w,h*.46,k)
  m.quad([x-w/2,y+h*.46,z],[x+w/2,y+h*.46,z],[x+w*.298,y+h*.786,z],[x-w*.298,y+h*.786,z],k)
  m.tri([x-w*.299,y+h*.786,z],[x+w*.299,y+h*.786,z],[x,y+h,z],k)
 }
 plans[101820203]=wings(3,0xa44b38,7,0x71443a,[4,3,7,3],[],(m,f,h,step)=>{
  if(f.i!==0)return
  const w=f.L,cream=0xe0d5c6,dark=0x80362c,red=0x9e4735,X=w/2-1.304
  panel(m,-1.318,3.349,.038,w-2.978,4.576,cream,6)
  for(const y of [3.382,5.291,6.182,7.838])cap(m,-1.229,y,.189,w-2.454,.129,dark)
  for(let i=0;i<4;i++){
   const x=-1.375+(i-1.5)*3.266
   lintel(m,x,2.573,.139,2.152,dark)
   windowBay(m,x,.744,1.966,1.784,16,.049,ivory,true)
   for(let j=-4;j<=4;j++)panel(m,x+j*.214,.733,.159,.024,1.818,iron)
   for(let s of [-1,1]){
    const u=x+s*.597
    panel(m,u,3.31,.068,1.054,4.097,dark)
    for(let j=0;j<2;j++){
     const y=3.538+2.199*j
     lintel(m,u,y+1.553,.143,1.023,dark)
     windowBay(m,u,y,.841,1.451,16,.082,cream,true)
    }
    lozenge(m,u,5.483,.149,.182,.194,cream)
   }
   for(let s of [-1,1]){
    const X=x+1.64*s
    lozenge(m,X,3.759,.089,.242,.297,red)
    lozenge(m,X,5.387,.089,.164,.198,red)
   }
  }
  for(let q=0;q<35;q++)lancet(m,-7.725+q*.378,7.591,.287,.316,cream,.21)
  panel(m,X,0,.098,2.514,h,red,7)
  panel(m,X,4.463,.133,1.855,h-4.327,cream)
  for(let s of [-1,1]){
   const x=X+s*1.058
   m.box(x,h*.527,.173,.293,h*1.057,.211,red,7)
   cap(m,x,h+1.388,.238,.361,.153,dark,.061)
  }
  for(let y of [2.91,5.148])windowBay(m,X,y,.794,1.287,16,.133,cream,true)
  lintel(m,X,2.331,.191,1.408,dark)
  door(m,X,f.g(X),.211,1.318,cedar,true)
  oculus(m,X,7.422,.144,.383,dark)
  panel(m,X-.928,1.898,.323,.564,.342,0x264771)
  m.box(-1.307,h+.467,-.736,w-2.62,1.016,1.633,dark,7)
  for(let q=0;q<15;q++)lightPane(m,-1.272+(q-7)*.886,h+.13,.792,.611,17,.122)
  cap(m,-1.307,h+1.069,.259,w-2.61,.092,iron)
  if(f.door){door(m,0,0,.202,1.123,cedar);canopy(m,0,2.601,1.572,dark)}
  return true
 })
 plans[161280066]=({faces,face,top})=>{
  const h=5.781,K=0xa04939,dark=0x723931
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,K,7,0x774338,.626)
   cap(m,0,h,.251,w,.244,dark)
   if(f.i===0){
    for(let j=0;j<26;j++)lancet(m,(j-12.5)*w/26,h-.856,.291,.531,ivory,.082)
    for(let j=0;j<7;j++){
     const x=-.465+(j-3)*1.496
     for(let s of [-1,1])lancet(m,x+s*.301,3.879,.567,.834,ivory)
     if(f.door&&abs(x)<1.17)continue
     windowBay(m,x,1.148,1.121,2.439,16,.049,ivory,true)
     for(let q=-3;q<=3;q++)panel(m,x+q*.164,1.119,.192,.022,2.553,iron)
     lintel(m,x,3.628,.118,1.254,dark)
     if(j%2)m.box(x+.745,2.817,.101,.207,4.623,.218,dark,7)
    }
   }else if(f.i===2){
    for(let j=-2;j<=2;j++){
     const x=w*j/5
     if(!j&&f.door)continue
     windowBay(m,x,2.443,1.482,1.632,16,.057,stone)
    }
   }
   if(f.door){door(m,0,0,.215,1.382,cedar);canopy(m,0,2.514,1.892,dark)}
  })
 }
 // Vertical projecting glass bays alternate with three small windows
 // along the shopfront opposite the main entrance to the central market.
 plans[101820214]=({faces,face,top})=>{
  const h=12.712,paint=0xb9bfc2,grey=0x869297
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,paint,11,0x55595c,.499)
   if(f.i===2){
    row(m,f,'mosnomgonmosnmbgoomgonmosn',{step:2.435,h,foot:cedar,paint:0xafa99f,rail:metal},6)
    return
   }
   if(f.i%2){
    for(let q=1;q<=4;q++){
     for(let s of [-1,1])windowBay(m,s*1.468,q*2.444+.842,.873,1.249,16,.061,ivory,true)
     panel(m,0,q*2.444+.194,.039,w,.048,metal)
    }
    const x=f.i===1?-1.527:1.393
    panel(m,0,-.196,.048,w,2.973,0x545e6b)
    door(m,x,f.g(x),.094,1.437,iron,true)
    canopy(m,x,2.632,2.194,iron)
    return
   }
   const b=w/25
   for(let j=0;j<25;j++){
    const x=(j-12)*b,glass=j%4===0
    if(glass){
     panel(m,x,2.446,.035,b+.216,h-2.484,grey)
     for(let s of [-1,1]){
      const X=x+s*b*.484
      m.quad([X,2.911,.043],[X,2.911,.609],[X,h-.114,.609],[X,h-.114,.043],0xc7d4da,17)
      panel(m,X,2.818,.621,.067,h-2.931,metal)
     }
     m.flat(x,h-.087,.337,b+.119,.671,snow)
    }
    for(let q=0;q<4;q++){
     const y=2.835+q*2.389
     if(glass){
      panel(m,x,y,.611,b*.958,.277,grey)
      panel(m,x,y+.276,.609,b*.966,2.103,0xd5dfe6,17)
      panel(m,x,y+1.79,.642,b,.056,ivory)
      for(let d of [-1,1])panel(m,x+d*b*.171,y+.217,.639,.044,2.168,ivory)
      panel(m,x,y,.638,b,.067,ivory)
     }else{
      if(!(j%4===2||q===0))panel(m,x,y,.032,b,2.376,j%4===1?0xabafb1:0xb1b5b6)
      const narrow=j%4===2
      windowBay(m,x,y+.539,narrow?.911:1.361,1.342,q===1&&j===5?12:30,.057,ivory,true)
      if(narrow)panel(m,x,y+.252,.049,b,.049,grey)
     }
    }
   }
   cap(m,0,h,.447,w,.513,0x8e989e)
   stores(m,f,[[3,0x535763,.591],[3,metal,.28],[2,ivory,.607],[4,0x7d7972,.393],[4,0x41605b,.52],[3,0x47604d,.571],[3,ivory,.36,'ЛОМБАРД'],[3,0x45495a,.373]],.069,2.822)
   const x=w*.357
   for(let s of [-1,1])m.beam([x+s*1.513,2.469,.517],[x,2.961,.517],.124,iron)
   m.tri([x-1.534,2.467,.492],[x+1.534,2.467,.492],[x,2.915,.492],ivory)
  })
 }
 plans[101820208]=flats({front:13,foot:0x5c5752,paint:0x9ca5a5,rail:0x65727a,texture:6,
  axes:['no','non','n','msnomonomsnomo','n','ombono','x','o','onom','obgonomgon','x','omo','x','nombogombgnomomb'],
  stores:{9:[[1,iron,.446],[2,0x325892,.333,'ПОЧТА РОССИИ'],[1,metal,.562]],11:[[1,metal,.683]],
   13:[[2,0x4c494c,.343],[2,iron,.364],[2,0x444546,.432],[2,0x514b43,.617],[1,0x4d4642,.432]]}})
 // Central market. Pale stucco halls and a red brick gable with
 // a glazed diamond over the central opening of 15, litera B.
 function marketWing({front,width,depth,paint,step,tiles=true,roof,accent,side}){
  return ({faces,face,top})=>{
   const h=step||5.185
   top(h)
   const f0=faces[front]
   face(f0,m=>{
    pitched(m,f0.L,h,depth,roof,0xb64c36,0,paint)
    const w=f0.L
    for(let i=0;i<width;i+=2){
     const x=((i+1)/width-.5)*w
     const at=(u,q)=>[x+u,h+q*roof+.061,-depth*q/2]
     m.quad(at(-.381,.311),at(.381,.311),at(.381,.747),at(-.381,.747),iron)
    }
   })
   for(const f of faces)face(f,m=>{
    const w=f.L
    wall(m,f,h,paint,tiles?7:6,0x96412d,.717)
    cap(m,0,h,.308,w+.134,.193,0x8e3724)
    if(f===f0){
     if(side)side(m,f,h)
     else{
      const B=w/width
      for(let j=0;j<width;j++){
       const x=(j+.5-width/2)*B
       if(f.door&&abs(x)<1.893)continue
       if(accent&&j===accent[0]){
        panel(m,x,.698,.039,B,h-.718,0xb74f34,6)
        door(m,x,f.g(x),.169,1.681,iron,true)
        signed(m,x,2.656,.189,2.531,.461,accent[1],'#225851')
        stoop(m,x,.111,2.645)
        continue
       }
       const A=min(1.954,B*.654)
       panel(m,x,.731,.036,B*.882,h-1.159,tint(paint,.871))
       panel(m,x,.792,.064,B*.828,h-1.273,paint)
       if(!tiles&&j%7===5)continue
       windowBay(m,x,1.05,A,h-1.777,17,.087,ivory,true)
       panel(m,x,1.05,.208,.072,h-1.791,trim)
       for(let v of [.338,.696])panel(m,x,1.05+(h-1.791)*v,.193,A,.051,ivory)
      }
     }
    }else if(!tiles&&f.i%2===front%2){
     const n=width>8?8:4
     // The courtyard side is lined with shallower shuttered booths.
     for(let j=0;j<n;j++){
      const B=w/n,x=(j+.5-n/2)*B
      if(f.door&&abs(x)<1.725)continue
      const k=[0x675654,0xd1bb77,0x557483,0x814636,0xbd9074][j%5]
      panel(m,x,.085,.043,B-.015,3.027,0xcfcdc1,23)
      if(j%3===0){
       panel(m,x,.296,.071,B-.267,2.184,0x848786,23)
       for(let i=1;i<12;i++)panel(m,x,.296+i*.174,.099,B-.316,.023,metal)
      }else{
       shop(m,x,.347,.081,B-.193,2.135,ivory)
       if(j%4===2)door(m,x,f.g(x),.192,1.255,ivory,true)
      }
      cap(m,x,3.107,.388,B-.026,.452,k)
      panel(m,x,2.811,.382,B*.659,.041,ivory)
     }
    }else if(w>6){
     const n=f.i%2===front%2?width:Math.floor(w/2.166)
     for(let q=0;q<n;q++){
      const x=w*((q+.5)/n-.5)
      if(!f.door||abs(x)>1.494)windowBay(m,x,1.796,1.315,1.664,16,.061,trim)
     }
    }
    if(f.door){
     door(m,0,0,.189,1.673,iron,true)
     canopy(m,0,2.637,2.611,0x604536)
     stoop(m,0,.092,2.16)
    }
    if(w>9)downpipe(m,w/2-.121,.396,h-.159,0x793f2c)
   })
  }
 }
 plans[149099498]=marketWing({front:2,width:11,depth:4.772,paint:0xd9c499,step:5.036,tiles:false,roof:1.482,accent:[4,'ЦЕНТРАЛЬНЫЙ РЫНОК']})
 plans[149099504]=marketWing({front:0,width:5,depth:4.273,paint:0xe2c999,step:5.036,tiles:false,roof:1.451,accent:[3,'РЫНОК']})
 plans[149099503]=marketWing({front:0,width:12,depth:4.367,paint:0xd9c8ac,step:5.374,tiles:false,roof:1.325,accent:[5,'ОПТИКА']})
 plans[149099490]=marketWing({front:3,width:4,depth:6.144,paint:0xe2bd85,step:4.944,tiles:false,roof:1.474,side(m,f,h){
  const w=f.L
  arch(m,0,.238,.115,3.407,2.986,0x882f25,0x879497)
  m.quad([-1.883,2.863,.196],[1.883,2.863,.196],[1.877,4.747,.192],[-1.877,4.747,.192],ivory,17)
  door(m,0,0,.221,1.566,metal,true)
  cap(m,0,2.573,.604,3.999,.208,0x7f2c27)
  for(let s of [-1,1]){
   windowBay(m,s*3.571,1.218,1.981,2.127,16,.06,trim)
   panel(m,s*2.519,.211,.086,.341,h-.256,0x8b4434)
  }
  for(let i=-1;i<2;i++)panel(m,i*.726,2.562,.236,.065,1.947,iron)
 }})
 plans[149099506]=marketWing({front:0,width:10,depth:11.42,paint:0xb65a3c,step:6.181,roof:1.956,side(m,f,h){
  const w=f.L,metal=0x9a7744
  for(let s of [-1,1]){
   panel(m,s*5.816,2.339,.169,8.207,.843,0x286251)
   cap(m,s*5.816,3.207,.353,8.217,.083,ivory)
   panel(m,s*5.816,2.331,.193,8.201,.083,trim)
   for(let j=0;j<5;j++){
    const x=s*(2.821+j*1.532)
    windowBay(m,x,3.577,1.123,1.516,16,.066,ivory,true)
    if(j===0&&s>0||j===3&&s<0)door(m,x,f.g(x),.121,1.324,ivory,true)
    else windowBay(m,x,.711,1.159,1.453,17,.057,trim)
   }
   m.box(s*1.736,3.174,.183,.343,6.268,.432,0xd7b88c,6)
   signed(m,s*5.871,2.79,.188,s>0?4.278:3.214,.38,s>0?'БЮДЖЕТНАЯ АПТЕКА':'СУВЕНИРЫ','#225851')
  }
  m.tri([-2.03,h-.09,.347],[2.03,h-.09,.347],[0,h+1.658,.347],0xe9ceb0)
  for(let s of [-1,1]){
   m.beam([s*2.012,h-.071,.365],[0,h+1.717,.365],.151,clay)
   m.quad([s*2.004,h,.32],[0,h+1.708,.32],[0,h+1.708,-3.734],[s*2.004,h,-3.732],clay,25)
   const x=s*.775
   shop(m,x,1.831,.228,1.365,3.792,metal)
   m.tri([x-.651,5.697,.297],[x+.651,5.697,.297],[x,6.338,.297],0x758594)
   m.beam([x-.651,5.722,.332],[x,6.383,.332],.068,metal)
   m.beam([x+.651,5.722,.332],[x,6.383,.332],.068,metal)
  }
  lozenge(m,0,h+.472,.41,.623,.611,metal)
  lozenge(m,0,h+.472,.427,.534,.514,0x5d8193)
  door(m,0,0,.403,1.691,cedar,true)
  cap(m,0,2.562,.653,2.725,.207,0x77402c)
 }})
 // Green steel and glass street line, simple corrugated service doors
 // behind it. The shorter perpendicular ends use rolling shutters.
 function kioskLine(front,h,finish,base,tex,units,pitchedRoof=null){
  return ({faces,face,top})=>{
   top(h)
   const f0=faces[front]
   if(pitchedRoof)face(f0,m=>pitched(m,f0.L,h,...pitchedRoof))
   for(const f of faces)face(f,m=>{
    const w=f.L
    wall(m,f,h,finish,tex,base,.245)
    if(f.i===front){
     stores(m,f,units,.092,min(h-.491,3.073))
     if(f.door){
      panel(m,0,0,.298,1.79,2.411,finish)
      door(m,0,0,.321,1.426,base,true)
     }
     let left=-w/2
     for(const [span] of units){
      m.box(left+.044,1.582,.146,.119,3.136,.281,base)
      left+=w*span/units.reduce((s,u)=>s+u[0],0)
     }
    }else if(f.door){
     door(m,0,0,.095,1.597,base)
     canopy(m,0,2.631,2.649,base)
    }
    if(f.i!==front&&w>2.917){
     const n=max(1,floor(w/3.697))
     for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(!f.door||abs(x)>2.166){
       const W=min(w/n-.512,2.814)
       panel(m,x,.283,.097,W,2.088,0x939fa1,23)
       for(let q=1;q<=9;q++)panel(m,x,.289+q*.206,.125,W,.036,0x677577)
       m.box(x,2.461,.091,W+.148,.172,.181,base,10)
      }
     }
    }
    cap(m,0,h,.284,w+.081,.259,base)
    panel(m,0,h-.291,.286,w,.044,trim)
   })
  }
 }
 const pine=0x235851
 plans[149099463]=kioskLine(3,3.739,0xb0492d,pine,7,[[1,0x993d29,.611],[2,0x275b53,null],[1,pine,null,'АПТЕКА'],[1,0x903e2b,.427]])
 plans[149099462]=kioskLine(3,3.423,0x3c6965,0x238467,11,[[1,pine,.551,'ПРЕССА'],[1,0x396955,.398],[1,pine,null],[1,pine,.597,'ЦВЕТЫ'],[1,pine,.481]])
 // The central arch between the stalls belongs to the adjacent block.
 // The two flanking kiosks have different signs and cladding.
 plans[149099499]=({faces,face,top})=>{
  const h=3.652
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x443f3a,10,iron)
   if(f.i===2||f.i===1){
    const N=f.i===1?3:1
    for(let i=0;i<N;i++){
     const x=(i+.5-N/2)*w/N
     shop(m,x,.337,.048,w/N-.106,2.117,iron)
     if(!f.door||i!==1)continue
     door(m,0,0,.142,1.411,metal,true)
    }
    for(let j=0;j<5;j++)panel(m,0,2.634+j*.174,.125,w,.047,0xbc8a58)
    const B=w*.74
    for(let i=0;i<9;i++){
     const x=(i-4)*B/9,k=i%2?snow:pine
     m.quad([x-B/18,2.407,.111],[x+B/18,2.407,.111],[x+B/18,2.131,.778],[x-B/18,2.131,.778],k)
     panel(m,x,2.048,.778,B/9,.089,k)
    }
   }
   cap(m,0,h,.298,w,.323,0x323336)
  })
 }
 plans[149099502]=({faces,face,top})=>{
  const h=3.418,wood=0x9e5931
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,wood,8,0x785234,.284)
   if(f.i===3){
    stores(m,f,[[1,wood,.478],[2,wood,.27,'ЧАСЫ'],[1,wood,.645]],.071,2.658)
    panel(m,0,2.721,.088,w-.123,.544,0x8caa5d)
   }else if(f.i===0||f.i===2){
    shop(m,0,.751,.094,w-.613,1.773,wood)
    for(let s of [-1,1])panel(m,s*(w/2-.117),.286,.151,.234,2.516,0x7d472d)
    panel(m,0,.383,.173,w-.097,.431,wood,8,w/3,.225)
   }
   if(f.door)door(m,0,0,.274,1.426,wood,true)
   cap(m,0,h,.382,w+.084,.637,ivory)
   const n=Math.ceil(w/.412)
   for(let j=0;j<n;j++){
    const x=(j/n-.5)*w
    m.tri([x,2.801,.384],[x+w/n,2.801,.384],[x+w/(2*n),2.659,.384],ivory)
   }
  })
 }
 // Baranova before the renovation. The 2016 panoramas still show
 // both projecting rows, including the succession of metal fascias.
 function baranova(front,h,wallPaint,parts){
  return ({face,faces,top})=>{
   top(h)
   for(const f of faces)face(f,m=>{
    const w=f.L
    wall(m,f,h,wallPaint,7,0x645046,.269)
    cap(m,0,h,.224,w+.047,.141,iron)
    if(f.i!==front){
     if(f.door)door(m,0,0,.114,1.538,iron)
     else if(w>6)downpipe(m,w/2-.157,.133,h-.143)
     return
    }
    let left=-w/2
    for(const [span,k,n,txt,shade,trimHeight=.51] of parts){
     const x=left+span*w*.5,W=span*w
     m.box(x,h-trimHeight/2,.132,W,trimHeight,.345,k)
     for(let q=0;q<floor(W/.247);q++)panel(m,left+.088+.247*q,h-trimHeight,.309,.062,trimHeight,tint(k,.711))
     for(let i=0;i<n;i++){
      const X=left+W*(i+.5)/n,B=W/n,K=i%2?k:shade
      const entry=f.door&&abs(X)<=B/2
      if(entry){
       panel(m,0,.003,.087,1.857,2.573,iron)
       door(m,0,.165,.158,1.549,metal,true)
       stoop(m,0,.202,2.148)
      }else if(i===n-1&&n>=3){
       panel(m,X,.214,.051,1.66,2.388,ink)
       for(let j=0;j<14;j++)panel(m,X,.256+.166*j,.099,1.531,.154,stone)
       stoop(m,X,.243,2.251)
       m.approach(X,.1145,.7785,2.251,metal)
      }else if(txt==='ЯНТАРЬ'){
       arch(m,X,.492,.087,1.387,1.218,0x714431)
      }else{
       panel(m,X,.557,.081,B-.183,1.812,ivory)
       panel(m,X,.602,.107,B-.272,1.721,K,10)
       const color=K===0x966226?ink:trim
       if(txt==='ОБУВЬ'){
        panel(m,X,.936,.139,1.467,.153,color)
        panel(m,X-.388,1.076,.139,.564,.927,color)
        m.quad([X-.192,1.09,.139],[X+.727,1.09,.139],[X+.574,1.319,.139],[X-.192,1.521,.139],color)
        panel(m,X-.406,1.706,.151,.527,.073,K)
       }else{
        panel(m,X,.892,.139,.798,.973,color)
        for(const t of [-1,1]){
         m.quad([X+t*.294,1.861,.139],[X+t*.564,1.708,.139],[X+t*.799,1.066,.139],[X+t*.542,.992,.139],color)
         m.tri([X,1.444,.152],[X+t*.211,1.873,.152],[X,1.873,.152],K)
        }
        panel(m,X,.884,.158,.042,.611,K)
       }
       panel(m,X,.664,.153,B*.467,.055,trim)
      }
     }
     if(txt)signed(m,x,h-trimHeight*.491,.388,min(3.562,W-.562),.424,txt,shade===0x966226?'#8f5825':'#3e2e32')
     left+=W
    }
   })
  }
 }
 plans[275482867]=baranova(3,3.717,0x6a483d,[[.354,0x603e36,3,'ОБУВЬ',0x966226,.962],[.337,0x624139,3,null,0x463437,.962],[.309,0x65443e,3,'КОЖА',0x6a4440,.962]])
 plans[275482865]=baranova(1,3.337,0x406693,[[1,0xbf902c,3,'ОДЕЖДА',0x346699]])
 plans[275482864]=baranova(1,3.425,0x8e4538,[[.329,0x89302f,3,'ОБУВЬ',0x7d3649],[.381,0x7d2c2d,3,'КУРТКИ',0x793537],[.29,0xbc8e26,3,null,0x6b4470]])
 plans[275482869]=({faces,face,top})=>{
  const h=3.473
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0x914f3e,7,0x6a4840,.282)
   cap(m,0,h,.283,w+.032,.186,0x43403f)
   if(f.i!==0){
    if(f.door)door(m,0,0,.114,1.538,iron)
    return
   }
   for(let j=0;j<5;j++){
    const x=(j-2)*w/5
    if(j===2&&f.door)door(m,0,0,.147,1.536,iron,true)
    else shop(m,x,.592,.063,w/5-.173,1.659,0x584c44)
   }
   panel(m,0,2.388,.099,w,.846,0x595856)
   panel(m,0,2.372,.127,w,.074,metal)
   signed(m,0,2.816,.141,3.562,.424,'ЯНТАРЬ','#595856')
  })
 }
 plans[48003305]=({faces,face,top})=>{
  const h=3.526,beige=0xceb68c
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,beige,11,metal)
   if(f.i===5||f.i===4){
    const street=f.i===5
    stores(m,f,street?[[1,0x696159,.42],[1,metal,.425],[2,0x756960,.774],[1,metal,null],[2,0x76513e,.912,'ЗООБУКВА'],[1,0x735941,.674]]:[[1,iron,.351],[1,0x695a4c,.518],[1,metal,null],[1,metal,.62],[1,0x5b4b42,.373]],.057,2.746)
    cap(m,0,h,.514,w,.753,ivory)
    if(street){
     panel(m,w*.422,2.775,.543,w*.159,.681,0xddb42e)
     panel(m,-1.136,0,.299,2.527,2.329,0x989798,23)
     door(m,0,0,.347,1.418,iron,true)
     m.box(4.619,h+.751,-3.993,11.774,1.636,7.777,0x787777,10)
     pitched(m,12.028,h+1.558,7.804,.731,0x595b5e,1.661,0x928571,4.619)
    }
   }else{
    for(let j=0;j<floor(w/2.468);j++){
     const x=((j+.5)/floor(w/2.468)-.5)*w
     panel(m,x,.261,.048,2.032,2.226,0x757977,23)
     grille(m,x,2.714,.053,.843,.296)
    }
   }
  })
 }
 // Beyond the north edge. The yellow arc of Gorkogo has alternating
 // blue landings and small dormers, with a higher wing on Yunosheskaya.
 plans[108735452]=wings(3,0xceaf68,6,0x806950,[3,2,0,7,0,12,8,6,0,10,2,11,0,6,23,3,10],[
  [16,6.434,1.56,0x994135,2.185],[14,6.556,1.847,0xa44939,1.892],
  [11,6.211,1.622,0x984233,1.911],[13,6.208,1.619,0x984233,1.737]
 ],(m,f,h,step,N)=>{
  const w=f.L
  if(f.i===16||!f.i){
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w/N
    for(let q=0;q<4;q++){
     const y=.557+q*1.999
     if(!q&&j===3){door(m,x,f.g(x),.086,1.296,cedar,true);continue}
     windowBay(m,x,y,1.104,1.304,30,.018)
     if(q&&j%5===1)balcony(m,x,y-.512,2.012,metal,q===2)
    }
   }
   cap(m,0,h,.27,w,.161,trim)
   return true
  }
  if(![14,11,13].includes(f.i))return
  panel(m,0,.485,.013,w,h-.706,f.i===11?0xcfc394:0xeac254,6,w/5,1.494)
  for(let j=0;j<N;j++){
   const x=(j+.5-N/2)*w/N,entry=j%6===5||f.door&&abs(x)<.707
   if(entry){
    panel(m,x,.272,.03,w/N*1.417,h-.689,0xc0c9cd)
    door(m,x,f.g(x),.091,1.25,cedar)
    downpipe(m,x+w/N*.762,.393,h-.126,0x965136)
    if(f.i===14){
     m.box(x,h+.891,-1.778,1.099,1.694,1.546,0xa24838,7)
     windowBay(m,x,h+.772,.647,.718,16,-.913)
    }
   }
   for(let q=entry?1:0;q<3;q++)lightPane(m,x,.751+q*step,entry?.852:1.298,1.408,30,.049)
  }
  cap(m,0,h,.289,w,.137,trim)
  return true
 })
 plans[242221643]=({faces,face,top})=>{
  const h=3.112,K=0x9ca9ad
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,K,11,metal,.314)
   for(let i=1;i<5;i++)panel(m,(i/5-.5)*w,.148,.054,.03,h-.172,metal)
   for(let j=1;j<=3;j++)panel(m,0,j*.776,.057,w,.039,0x717e83)
   if(f.i===3||f.i===1){
    m.box(0,h-.044,.096,2.293,1.838,.466,0x97aaa8,11)
    cap(m,0,h+.873,.395,2.35,.143,metal)
    panel(m,0,.022,.083,1.416,2.156,0x7d8d91,10)
    panel(m,0,.946,.132,.034,1.197,metal)
    grille(m,0,1.774,.137,1.222,.251)
   }
  })
 }
 plans[171988119]=({faces,face,top})=>{
  const h=5.875
  top(h)
  face(faces[3],m=>pitched(m,6.871,h,3.774,.858,0x5a4b41,1.892))
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xd8d1b3,6,0x84554b)
   cap(m,0,2.941,.535,w,.587,0x44332e)
   shop(m,0,3.037,.214,w-.124,2.566,ivory)
   cap(m,0,h,.35,w+.094,.238,0x52413c)
   if(f.door){
    door(m,0,0,.062,1.087,cedar,true)
    signed(m,0,2.621,.572,5.691,.436,'СУШИ','#422e28','#e9c69d')
    for(let x of [-2.245,2.245])windowBay(m,x,.491,.742,1.626,16,.059)
   }else if(f.i===2)door(m,0,0,.086,1.183,cedar)
  })
 }
 plans[445901931]=({H,top,face,faces})=>{
  top(H)
  for(const f of faces)face(f,m=>{
   const w=f.L,N=Math.max(2,Math.round(w/1.53))
   wall(m,f,H,0x5c6e7c,11,iron)
   if(f.i>2&&f.i!==5)return
   for(let j=1;j<7;j++){
    const y=.039+j*2.665
    panel(m,0,y,.051,w,2.12,j%3===0?0xc0d4d8:0x9fb8c8,17,w/3.27,1)
    panel(m,0,y+.021,.071,w,.043,iron)
    panel(m,0,y+2.106,.075,w,.053,iron)
    if(j===1||j===3||j===5)panel(m,0,y+2.151,.054,w,.453,j===1?0x718859:0x9ba9ad)
   }
   for(let i=0;i<N;i++)panel(m,w*(i/N-.5),2.537,.084,.056,H-2.612,ink)
   if(f.door){
    door(m,0,0,.134,1.641,iron,true)
    for(let s of [-1,1])shop(m,s*2.219,.251,.075,2.543,2.208,iron)
    signed(m,0,2.843,.137,3.56,.471,'СБЕРБАНК','#314a3e','#96db87')
   }
  })
 }
 // Service buildings on Garazhnaya between the park and the station.
 // The garage doors face the train station forecourt. The taller
 // building across the road has a grey painted band and barred windows.
 plans[1526810241]=({face,faces,top})=>{
  const h=3.539
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xeaeae4,6,stone,.113)
   cap(m,0,h-.527,.166,w+.029,.093,trim)
   if(f.i!==1)return
   for(let j=0;j<4;j++){
    const x=((j+.5)/4-.5)*w,y=f.g(x)
    if(j===0)panel(m,x,y+2.663,.075,1.052,.389,0x694334)
    panel(m,x,y-.033,.062,1.421,2.411,ink)
    for(let s of [-1,1]){
     const u=x+s*.343
     panel(m,u,y,.09,.671,2.34,j?0x56352f:0x9b2b29,8)
     for(let q=0;q<4;q++){
      panel(m,u,y+.14+q*.568,.11,.532,.411,j?0x382a29:0x682620)
      panel(m,u,y+.158+q*.568,.122,.481,.375,j?0x60443c:0xb83731)
     }
     m.box(x+s*.154,y+1.089,.179,.062,.243,.124,iron)
    }
    panel(m,x+.277,y+1.391,.153,.281,.175,ivory)
    if(!j)continue
    m.box(x,y+2.55,.137,.174,.181,.195,brass)
    panel(m,x,y+2.478,.239,.131,.119,0xf6d8a7,-1)
   }
  })
 }
 plans[246981136]=({face,faces,top})=>{
  const h=3.755
  top(h)
  for(const f of faces)face(f,m=>{
   wall(m,f,h,0xdedbd6,6,stone,.265)
   if(f.i===2)grille(m,.522,.49,.063,1.022,.558)
   if(f.i!==1)return
   for(let j=-1;j<2;j++){
    const w=j?1.667:.893,x=j*1.573,y=f.g(x)
    panel(m,x,y,.077,w,2.355,iron)
    for(let s of [-1,1]){
     const u=x+s*w*.25
     panel(m,u,y+.082,.103,w*.464,2.193,metal,23)
     grille(m,u,y+.206,.127,w*.418,.479)
     grille(m,u,y+1.711,.127,w*.418,.41)
    }
    if(j)grille(m,x,2.534,.066,w,.467)
   }
  })
 }
 plans[246981138]=({face,faces,top})=>{
  const h=4.97
  top(h)
  face(faces[3],m=>pitched(m,8.666,h,7.502,.58,0xb7a88e,0,trim))
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xd8d8d1,6,stone,.315)
   if(!f.i){
    panel(m,0,.481,.031,w-.199,2.798,0x687379,11)
    for(let q=0;q<8;q++){
     const x=-3.541+q*.737
     const z=.035+q*.005
     m.tri([x,.516,z],[x+2.324,.517,z],[x+1.313,2.372-(q%4)*.374,z],q%2?stone:0x556063)
    }
    windowBay(m,1.651,1.283,1.403,1.272,17,.053,trim,true)
   }else if(f.i===2){
    for(let x of [-2.235,0,2.235])windowBay(m,x,2.805,1.265,1.256,16,.061,trim)
   }
   if(f.door){door(m,0,0,.072,1.352,metal);canopy(m,0,2.53,1.784)}
  })
 }
 plans[246981135]=({face,faces,top})=>{
  const h=5.982
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,0xe3e0d9,6,0x7d7772,.382)
   if(!f.i||f.i===3){
    const W=f.i?2.54:1.757
    for(let s of [-1,1])windowBay(m,W*s,3.669,1.064,1.482,16,.037,trim)
    if(!f.i){
     panel(m,-1.329,.396,.028,2.573,2.408,0xc0ad98,6)
     m.box(w/2-.184,h*.45,.268,.289,h*.907,.564,ivory,6)
     cap(m,1.08,2.997,.706,3.165,.351,ivory)
     door(m,.067,f.g(.067),.151,1.031,cedar)
     windowBay(m,1.682,1.066,1.466,1.168,16,.076,iron,true)
     for(let j=-3;j<=3;j++)panel(m,1.682+j*.203,1.045,.198,.03,1.208,iron)
    }
   }
   if(f.door){
    door(m,0,0,.174,1.321,cedar)
    for(let s of [-1,1])windowBay(m,2.537*s,1.183,1.396,1.332,30,.08)
   }
   if(f.i===3)downpipe(m,w/2-.151,.33,h-.101)
  })
 }
 // Soborny bookshop. A single barrel vault runs perpendicular to the
 // street. Under the curved reveal, mullions cross both floors of the hall.
 plans[1120770345]=({faces,face,top})=>{
  const h=7.21,cream=0xe9ebea,dark=0x7f6454,grey=0x757373
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i,front=i===3,rear=i===5
   wall(m,f,h,cream,11,metal,.509)
   cap(m,0,h,.226,w+.101,.244,ivory)
   if(w<2.1)return
   if(front||rear){
    for(let s of [-1,1])for(let q=0;q<2;q++){
     const x=s*(4.814+q*2.169)
     for(let j=0;j<2;j++){
      windowBay(m,x,.846+j*3.114,1.758,2.238,17,.071,ivory,true)
      panel(m,x,2.427+j*3.114,.207,1.773,.061,ivory)
     }
    }
    const crown=x=>8.825-.084*x*x
    const pt=(q,z,a=0)=>{const x=(q-8)*.445;return [x,crown(x)+a,z]}
    for(let q=0;q<16;q++){
     const u=(q-8)*.445,v=u+.445
     m.quad([u,7.011,.133],[v,7.011,.133],pt(q+1,.133),pt(q,.133),0x52667c,17)
     m.quad(pt(q,.784),pt(q+1,.784),pt(q+1,.784,.391),pt(q,.784,.391),dark)
     m.quad(pt(q,.784,.371),pt(q+1,.784,.371),pt(q+1,.784,.428),pt(q,.784,.428),snow)
     m.quad(pt(q,.784),pt(q+1,.784),pt(q+1,-.114),pt(q,-.114),trim)
     if(front)m.quad(pt(q,.801,.422),pt(q+1,.801,.422),pt(q+1,-7.535,.422),pt(q,-7.535,.422),grey,23)
    }
    for(let s of [-1,1]){
     const x=s*3.392
     m.box(x,3.966,.323,.361,7.866,.587,dark,23)
     m.box(x,.65,.314,.402,1.347,.651,trim,11)
     if(front)m.box(x,7.471,-3.427,.396,.624,6.99,iron)
    }
    panel(m,0,.159,.124,6.426,6.944,0x9db5c2,17,1.53,1.29)
    for(let q=-3;q<=3;q++)panel(m,q*1.03,.15,.187,.079,crown(q*1.03)-.151,ivory)
    for(let y of [.943,1.764,2.465,3.27,4.362,5.493,6.527,7.47])panel(m,0,y,.213,6.381,.078,ivory)
    if(front){
     for(let s of [-1,1]){
      panel(m,s*3.395,.356,.646,.396,1.081,ivory)
      panel(m,s*3.395,6.965,.632,.372,.113,ivory)
      door(m,s*1.063,.033,.243,1.279,ivory,true)
      m.box(s*2.553,.217,.287,.61,.387,.462,stone,21)
     }
     // Keep the game interaction on the centreline between the leaves.
     panel(m,0,.121,.254,.72,2.184,iron)
     for(let y of [.433,.776,1.119,1.462])panel(m,0,y,.296,.624,.049,ivory)
     m.tri([-.275,1.821,.294],[.275,1.821,.294],[0,2.067,.294],ivory)
     signed(m,0,2.93,.231,5.302,.427,'СОБОРНЫЙ','#2b2626')
     for(let j=0;j<3;j++)stoneStep(m,0,.111-.111*j,.487+.167*j,7.453+.174*j,.497,stone,f.datum)
     m.box(0,9.786,-.562,.073,1.15,.082,iron)
     m.box(0,9.995,-.562,.512,.082,.083,iron)
    }else{
     door(m,0,.008,.214,1.581,ivory,true)
     for(let s of [-1,1])m.box(s*4.77,h+.402,-1.526,1.445,.824,1.983,stone)
    }
   }else{
    for(let q=0;q<3;q++)for(let j=0;j<2;j++)windowBay(m,(q-1)*1.798,.89+3.161*j,1.327,2.02,16,.061,ivory,true)
   }
  })
 }
 // The trees conceal the boundary of this footprint. Read the pale
 // masonry from the next wing and the little blue-trimmed stalls
 // from the footpath panorama, grouping them against the wall.
 plans[161274863]=({faces,face,top})=>{
  const h=3.478,blue=0x4288a4,cream=0xe6d7bd
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L
   wall(m,f,h,cream,37,0x817469,.355)
   cornice(m,w,h,ivory)
   if(f.i===1||f.i===3){
    panel(m,0,.471,.078,w-.184,2.555,0x945b36,8,w/2.5,1.2)
    for(let s of [-1,1])panel(m,s*(w/2-.18),.453,.098,.144,2.591,blue)
    panel(m,0,.786,.118,1.348,1.987,blue)
    panel(m,0,.924,.137,1.126,1.719,cream)
    for(let j=0;j<9;j++)lozenge(m,.51*cos(j*PI*2/9),1.798+.801*sin(j*PI*2/9),.145,.102,.136,0x8e4632)
    lozenge(m,0,1.777,.158,.431,.601,0x567b83)
    return
   }
   if(f.i===2){
    door(m,0,.026,.148,1.432,cedar,true)
    archedHead(m,0,2.284,.133,1.449,.516,0x63544a)
    for(const s of [-1,1]){
     // Wooden stalls with pierced bargeboards.
     const x=2.617*s
     m.box(x,1.067,.117,2.55,2.179,.26,0x85563b,8)
     m.tri([x-1.279,2.131,.249],[x+1.279,2.131,.249],[x,2.952,.249],0x936743,8)
     m.tri([x-.721,2.226,.261],[x+.721,2.226,.261],[x,2.687,.261],0x4f372e)
     for(const side of [-1,1]){
      const end=x+side*1.436
      m.quad([x,3.019,.847],[end,2.102,.847],[end,2.102,-.043],[x,3.019,-.043],0x485354,25)
      m.quad([x,3.064,.882],[end,2.147,.882],[end,2.147,-.058],[x,3.064,-.058],snow,3)
      m.beam([x,2.993,.866],[end,2.076,.866],.137,blue)
      for(let j=0;j<9;j++){
       const t=(j+.5)/9
       lozenge(m,x+t*side*1.43,2.989-t*.921,.958,.041,.046,ivory)
      }
      m.box(x+side*1.142,1.035,.284,.119,2.135,.119,blue)
     }
     if(s<0){
      shutter(m,x,.592,.269,1.933,1.377,0x74513c)
      for(let j of [-1,1]){
       m.beam([x-j*.881,.679,.361],[x+j*.881,1.176,.361],.058,0x523d2e)
       panel(m,x+j*.477,1.592,.374,.615,.416,j===1?0xc2b395:0xa98b6f)
       for(let q=0;q<3;q++)panel(m,x+j*.477,1.517+q*.067,.396,.42-q*.05,.024,0x594a44)
      }
     }else{
      panel(m,x,.574,.266,1.986,1.45,ink)
      for(let q of [-1,1])panel(m,x+q*.486,.629,.308,.923,1.253,0xf9dfaa,33)
      for(let z of [1.124,1.514])panel(m,x,z,.346,1.974,.058,cedar)
      shutter(m,x,1.837,.406,2.034,.163,0x886248)
     }
     cap(m,x,.589,.169,2.194,.126,cedar,.271)
     m.box(x,.182,.291,2.048,.084,.093,0x614531)
     m.box(x,2.414,.351,.117,.244,.092,0xffd68a,-1)
     m.glow(x,2.433,.422,.467,0xf5c38b)
    }
    for(let s of [-1,1])m.beam([s*3.952,3.44,.085],[s*3.952,3.44,.489],.035,ink)
    for(let i=0;i<16;i++){
     const x=(i-7.5)*.527,y=3.126+.0037*(i-7.5)**2
     m.cone(x,y,.467,.056,.049,.107,i%2?0xf9d284:0xf6e2b9,5,-1)
     if(i!==15)m.beam([x,y+.108,.464],[x+.527,3.234+.0037*(i-6.5)**2,.464],.022,iron)
    }
   }else{
    const n=!f.i?4:1
    for(let i=0;i<n;i++){
     const x=w*((i+.5)/n-.5)
     arch(m,x,.586,.083,1.198,1.644,trim,ink)
     windowBay(m,x,.557,1.119,1.565,i===1?12:16,.063,trim,true)
     brickSill(m,x,.581,1.314,stone,.17)
    }
    downpipe(m,-w/2+.198,.202,h-.351)
   }
  })
 }
 // The projecting, rounded dining room at Teatralnaya preserves the
 // polygonal glazing and grey skirt, with the service door on the party wall.
 plans[175378346]=({faces,face,top})=>{
  const h=3.823,grey=0x909fa3
  top(h)
  for(const f of faces)face(f,m=>{
   const w=f.L,i=f.i
   wall(m,f,h,grey,11,0x647688,.589)
   cap(m,0,h,.187,w+.081,.49,grey)
   if(i===11){
    door(m,0,0,.079,1.271,iron)
    for(let x of [-2.197,2.197])grille(m,x,1.298,.062,.859,.664)
    m.box(-1.323,h+.293,-1.39,.891,.61,1.03,trim)
    grille(m,-1.323,h+.086,-.84,.649,.374)
    m.box(.877,h+.182,-3.162,2.125,.387,1.595,stone)
    return
   }
   panel(m,0,.548,.069,w,2.788,i===2||i===6?0xffd1ab:0xc2d0d5,i===2||i===6?12:17)
   for(let x of [0,(w-.069)/2])panel(m,x,.541,.102,.069,2.818,0x808d91)
   for(let y of [.617,1.351,2.428,3.072])panel(m,0,y,.117,w,.065,0x849297)
   if(i===4||i===9){
    door(m,0,.045,.147,1.477,iron,true)
    signed(m,0,3.544,.249,1.992,.329,'БРАНЧ & БОУЛ','#4c5158')
   }else{
    // The summer seating is gone in winter. Leave only planters and
    // small paper decorations above the blinds.
    if(i>2&&i<7){
     m.box(0,.249,.444,w-.142,.53,.463,cedar,8)
     m.flat(0,.521,.448,w-.142,.468,snow,3)
     for(let q=-1;q<=1;q++)m.beam([q*.51,.51,.446],[q*.58,.786+.059*q,.397],.046,0x625746)
    }
    lozenge(m,-.284,2.772,.136,.142,.159,0xe78599)
    lozenge(m,.171,2.695,.136,.108,.127,ivory)
    lozenge(m,.449,2.634,.136,.096,.073,0x89b6ce)
   }
  })
 }
 return function westend(ctx,osm,k,n,p,t){
  if(!plans[osm])return false
  construct(ctx,osm,k,n,p,t,plans[osm])
  return true
 }
})()
