'use strict'
// The saved first look or a rehearsal starts the same local timeline.
// Inactive figures retain their neutral pose, without looping their gag.
function streetLife(city){
 const acts=[
   [10,11,8.35,5.1,gust],
   [37.25,-1.29,10.4,7.8,tram],
   [38,56.2,12.6,6,gulls],
   [-33,-8.6,9.3,Infinity,clock],
   [120.3,69.72,12,6,keeper],
   [-467,-753,37,8,garland],
   [-367.4,28.28,13,7.7,periscope]
 ].map(([x,z,r,length,draw])=>({x,z,r,length,draw,start:null}))
 const smooth=t=>(t=clamp(t),t*t*(3-2*t))
 const tau=2*PI,ink=0x20232b,ivory=0xffefce,gold=0xdda455
 function reset(){for(const q of acts)q.start=null}
 // Match the existing brief looks at the tram, cathedral and square.
 function focus(id,time,side=1){
   const actor={tram,bell:clock,square:garland,keeper,scope:periscope,gust,gulls}[id]
   const q=acts.find(a=>a.draw===actor)
   if(!q)return
   q.prev=-1;q.side=side
   q.start=time+(id==='tram'?.94:0)
 }
 function draw(m,P,cam,look,lights,time,fx,notice){
   const dx=look[0]-cam[0],dz=look[2]-cam[2],len=hypot(dx,dz)||1
   for(const q of acts){
     const {x,z,r,length}=q
     const d=hypot(x-P.x,z-P.z)
     if(d>r+15){q.start=null;continue}
     const u=x-cam[0],v=z-cam[2],range=(hypot(u,v)||1)*len
     const facing=(u*dx+v*dz)/range,pan=(v*dx-u*dz)/range
     const ready=d<r&&facing>.79
     if(q.start===null&&ready&&facing>.89&&notice){
       const event=q.draw===keeper?'keeper':q.draw===periscope?'scope':q.draw===gust?'gust':q.draw===gulls?'gulls':null
       if(event)notice(event,pan)
     }
     let t=q.start===null?-1:time-q.start
     if(t>length)t=-1
     if(q.draw===clock&&t>7.69)t=7.69
     if((facing>.15||q.draw===clock&&q.start!==null)&&d<r+10){
       const cue=(at,name,power=1)=>{
         if(q.prev<at&&t>=at&&t-at<.16&&facing>.55)
           fx(name,pan,power*clamp(1.3-d/(r*1.6)))
       }
       q.draw(m,t,lights,P,cue,q.side,cam,time)
     }
     q.prev=t
   }
 }
 // Smooth ellipsoid with inverse-scale normals, shared by the small figures.
 function oval(m,x,y,z,w,h,d,color,n=10){
   const count=n/2,ring=[]
   for(let j=0;j<=count;j++){
     const a=PI*(j/count-.5),row=[]
     for(let i=0;i<n;i++){
       const b=tau*i/n,X=cos(a)*cos(b),Y=sin(a),Z=cos(a)*sin(b)
       const l=hypot(X/w,Y/h,Z/d)
       row.push([[x+w*X,y+h*Y,z+d*Z],[X/w/l,Y/h/l,Z/d/l]])
     }
     if(j)for(let i=0;i<n;i++){
       const k=(i+1)%n
       for(const v of [ring[i],ring[k],row[i],row[i],ring[k],row[k]])m.smooth(...v,color,309)
     }
     ring.splice(0,n,...row)
   }
 }
 function disc(m,x,y,z,r,color,material=0,n=24){
   const edge=i=>[x+r*cos(tau*i/n),y+r*sin(tau*i/n),z]
   for(let i=0;i<n;i++)m.tri([x,y,z],edge(i),edge(i+1),color,material)
 }
 // The canopy lifts off the river, inverts, then tumbles over the far rail.
 function gust(m,t,lights,P,cue,side){
   if(t<0)return
   cue(.04,'squall')
   cue(1.18,'snapRib')
   const x=10-side*(t*.93+.17*sin(5*t)),z=4.5+3.46*t
   const y=-.85+3.02*smooth(t/.73)-.62*sin(PI*smooth((t-.76)/1.31))+1.64*smooth((t-1.6)/1.16)-1.4*max(0,t-3)**2
   const flip=smooth((t-1.04)/.27),tilt=-.58+sin(t*5)*.49+max(0,t-1.28)*3.49
   const spin=1.5*t+1.12*flip
   m.at(x,z,.29*side,y)
   const pt=(a,b,c)=>[a,b*cos(tilt)-c*sin(tilt),c*cos(tilt)+b*sin(tilt)]
   const rib=(i,f)=>{
     const a=i*PI/4+spin,r=.86*f*(1-.09*abs(sin(i*PI)))
     return pt(r*cos(a),(.48*flip-.25)*1.69*(.28*f+.72*f*f)+.043*f*sin(i*PI)**2,r*sin(a))
   }
   for(let i=0;i<8;i++){
     for(let j=0;j<4;j++){
       const a=j*.25,b=a+.25
       m.beam(rib(i,a),rib(i,b),.016,ink)
       for(let k=0;k<4;k++){
         const l=i+k*.25,r=l+.25
         m.quad(rib(l,a),rib(r,a),rib(r,b),rib(l,b),i%2?0x8c1f23:0xc5372e)
         if(j===3)m.quad(rib(l,.94),rib(r,.94),rib(r,1),rib(l,1),ivory)
       }
     }
     m.beam(pt(0,-.34,0),rib(i,.48),.013,0x897d6d)
   }
   m.beam(pt(0,.1,0),pt(0,-.93,0),.033,0x493927)
   const hook=a=>pt(.091*(1-cos(a)),-.93-.091*sin(a),0)
   for(let i=0;i<9;i++)m.beam(hook(i*.39),hook((i+1)*.39),.045,0xcb8d47)
   if(z>6.36&&z<15.4){
     m.shadow(0,.126-y,0,1.9,1.76)
     lights.unshift([x+.76*side,y+.98,z,3.98,0xffac79])
   }
   // The gust is visible in the otherwise gently falling snow.
   for(let i=0;i<42;i++){
     const u=sin(i*41)*2.37,b=cos(i*13.4)*1.08,c=3.7*sin(i*87.51)+t*.87
     m.beam([u,b,c],[u-.03,b+.042*cos(i),c+.18],.012,0xc3d1db,-1)
   }
 }
 // The tabby's coat is projected onto a shallow relief. The shoulders,
 // muzzle, legs and tail have different depths, and the feet stay on the mat.
 function tabby(m,t,bend){
   const cols=32,rows=44
   const fur=(i,j)=>{
     const u=i/cols,v=j/rows
     const dome=(x,y,w,h)=>Math.sqrt(max(0,1-((u-x)/w)**2-((v-y)/h)**2))
     const chest=(.115+.011*sin(3.43*t))*dome(.52,.56,.32,.38)
     const head=.127*dome(.48,.204,.242,.16)+.045*dome(.406,.261,.115,.076)
     const paws=max(.093*dome(.406,.783,.09,.241),.092*dome(.55,.778,.092,.244))
     const tail=.103*dome(.698,.863,.172,.051)
     const flick=smooth((u-.61)/.19)*smooth((v-.755)/.065)*.021*sin(5*t)
     const p=[.452+.356*(u-.5),1.656+.534*(.965-v)+flick,8.314+max(chest,head,paws,tail)]
     if(v<.2&&u>.55)p[1]+=.013*smooth((u-.55)/.12)*sin(11*t)*Math.exp(-((t-.72)**2)*13)
     return [bend(p,1-smooth((v-.32)/.21)),u,v]
   }
   let row
   for(let j=0;j<=rows;j++){
     const next=Array.from({length:cols+1},(_,i)=>fur(i,j))
     if(j)for(let i=0;i<cols;i++){
       for(const [p,u,v] of [row[i],next[i],next[i+1],row[i],next[i+1],row[i+1]])
         m.point(p,0xfcebdc,312,u,v)
     }
     row=next
   }
 }
 function tram(m,t,lights,P,cue,side,cam,time){
   cue(.48,'purrCall',.55)
   m.at(35.05,-10,.251,city.grade(35.05,-10))
   m.shadow(.471,1.659,8.351,.421,.543)
   // Turn towards the bell, cock the head, then settle. Rotate the cap
   // around the same neck joint as the head. Paws stay on the seat.
   const phase=t>=0?t:6
   const alert=smooth((phase-.28)/.56)*(1-smooth((phase-1.76)/.72))
   const yaw=.31*alert+.045*sin(2.8*phase),roll=-.159*alert+.036*sin(4*phase)
   const bend=([x,y,z],w=1)=>{
     const u=x-.448,h=y-1.973,d=z-8.381
     const U=u*cos(yaw)+d*sin(yaw)
     return [mix(x,.448+U*cos(roll)-h*sin(roll),w),
       mix(y,1.973+h*cos(roll)+U*sin(roll)+.011*alert,w),
       mix(z,8.381+d*cos(yaw)-u*sin(yaw),w)]
   }
   tabby(m,phase,bend)
   // A miniature uniform cap rests between the ear roots. The curved peak
   // projects past the forehead, still well inside the swept glass.
   const crown=(i,r,h,d)=>{
     const a=i*PI/16
     return bend([.449+r*sin(a),2.105+h-.005*sin(a)-.003*cos(a),8.414+d*cos(a)])
   }
   const bands=[[.049,0,.04],[.051,.004,.046],[.052,.019,.045],[.075,.034,.064],[.073,.04,.063],[.059,.045,.049],[0,.048,0]]
   for(let i=0;i<32;i++)for(let j=0;j<bands.length-1;j++){
     const p=(n,k)=>crown(n,...bands[k])
     m.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),[0x0e1114,0x1c2531,0x1d2b3c,0x917247,0x25394d,0x30445b][j],j===3?10:8)
   }
   for(let i=-7;i<7;i++){
     const edge=(j,f)=>crown(j,.052+.006*f,.003-.009*f,.044+.043*f)
     m.quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),0x111921,10)
     m.beam(edge(i,1),edge(i+1,1),.0014,0x43403d)
     m.beam(crown(i,.052,.011,.047),crown(i+1,.052,.011,.047),.0025,0xab844b)
   }
   oval(m,...bend([.449,2.127,8.472]),.01,.011,.005,0xb99456)
   disc(m,...bend([.449,2.127,8.478]),.0069,0x583e28)
   disc(m,...bend([.449,2.127,8.479]),.004,0xe6bf69)

   // Two opposed wipers pivot on the lower seal, outside the pane.
   const wipe=sin(PI*clamp((t-.05)/1.39))**2
   for(const s of [-1,1]){
     const pt=(x,h,d)=>[x*s,1.589+h,9.006-.19375*h+d]
     const a=-.568+1.068*wipe
     const x=.433+.486*sin(a),h=.486*cos(a)
     m.beam(pt(.433,0,.012),pt(x,h,.021),.016,0x313336)
     m.beam(pt(x,.088,.004),pt(x,.812,.004),.021,0x171b1c)
     m.beam(pt(x-.005,h-.184,.021),pt(x-.005,h+.184,.021),.014,0x495057)
     disc(m,.433*s,1.595,9.033,.036,0x272527)
   }
   lights.unshift([37.28,2.39,-1.69,1.5,0xb9986c])
 }
 // One herring, three hungry gulls. The pursuing birds bank
 // over the quay before clearing the roof of the excursion boat.
 function gulls(m,t,lights,P,cue){
   if(t<0)return
   cue(.41,'gullCry')
   cue(1.71,'gullCry',.64)
   const flight=(s,j)=>{
     const u=-4+3.32*s-j*.5,v=-1.85+1.68*(s-1.57)**2+j*1.14
     const [x,z]=wharf.at(u,v)
     return [x,2.13+.65*(s-1.42)**2+.26*j+.13*sin(3*s),z]
   }
   for(let j=0;j<3;j++){
     const a=t-.48*j,p=flight(a,j),next=flight(a+.035,j)
     const [x,y,z]=p
     if(y>14)continue
     m.at(x,z,Math.atan2(next[0]-x,next[2]-z),y)
     const beat=sin(a*15+j)*(.31+.69*smooth(abs(a-1.25)*1.5))
     const roll=-.48*sin(PI*clamp((a-.34)/2.38))
     const snow=0xfff9e6,feather=0xb3c3cf
     oval(m,0,0,0,.133,.123,.325,snow)
     oval(m,0,.061,.282,.112,.112,.123,snow)
     m.beam([0,.058,.365],[0,.034,.537],.046,0xe89c2a)
     m.beam([0,.036,.527],[0,.007,.529],.035,0xd95124)
     m.quad([-.071,.051,-.2],[.071,.051,-.2],[.165,.038,-.515],[-.165,.038,-.515],snow)
     for(const side of [-1,1]){
       oval(m,.098*side,.091,.318,.017,.017,.017,ink,6)
       const wing=(u,h,v)=>[u*side*cos(roll)-h*sin(roll),.055+h*cos(roll)+u*side*sin(roll),v]
       const root=wing(.061,.01,.129),back=wing(.067,0,-.224)
       const b=.47+.045*beat,elbow=wing(b,.132+beat*.219,.205),mid=wing(b,.091+beat*.22,-.084)
       m.quad(root,elbow,mid,back,feather)
       for(let i=0;i<6;i++){
         const end=(k,dr)=>wing((.992-.047*k-.134*beat*beat)*dr,.038+beat*(.61-k*.042),-.178-k*.029)
         const start=k=>wing(b,.128+beat*.219,.205-k*.048)
         m.quad(start(i),start(i+1),end(i+1,.89),end(i,.89),i<3?feather:0x8795a3)
         m.tri(end(i,.89),end(i+1,.89),end(i,1),i<4?ink:snow)
       }
     }
     if(j)continue
     // A whole silver fish, suspended from the beak, flexes with the turns.
     const swing=.64*sin(4*a)
     const fish=(q,w,h)=>[w+q*swing,-.036-q*.93+h,.468-q*.61+.079*sin(q*6-7*a)*q]
     for(let i=0;i<13;i++)for(let k=0;k<8;k++){
       const scale=(j,n)=>{
         const q=j/13,r=.176*sin(PI*q)**.67
         return fish(.81*q,r*cos(n*PI/4),r*.45*sin(n*PI/4))
       }
       m.quad(scale(i,k),scale(i+1,k),scale(i+1,k+1),scale(i,k+1),k<2||k>5?0xcadbe0:0x48677a,10)
     }
     for(const side of [-1,1]){
       m.tri(fish(.722,0,0),fish(1.042,.174*side,0),fish(.94,0,0),0x637787)
       oval(m,...fish(.124,.077*side,.021),.024,.025,.023,gold,6)
     }
     m.beam([0,.025,.476],fish(.09,0,0),.033,0x728a92)
     lights.unshift([x+.63,y+1.42,z-.86,3.7,0xb7a58f])
   }
 }

 // The clock has gone for its morning walk. Two crank-driven brass legs
 // support a pendulum case. The planted boot stays in world space.
 // Record the neutral legs and the rigid dial once. Keep the original
 // local coordinates and unencoded normals for the live turn toward P.
 function casting(build){
   const model=new Mesh(),vertices=[]
   model.point=(p,k,t,u,v)=>vertices.push({p,k,t,u,v})
   model.smooth=(p,n,k,t)=>vertices.push({p,k,t,n})
   build(model)
   return m=>{
     for(const v of vertices){
       if(v.n)m.smooth(v.p,v.n,v.k,v.t)
       else m.point(v.p,v.k,v.t,v.u,v.v)
     }
   }
 }
 const brass=0xc58a44,blue=0x203446
 function legs(m,steps,y){
   m.shadow(0,.01,0,1.66,.72)
   for(let side of [-1,1]){
     const lift=(steps+(side>0?0:1))%2
     const swing=clamp(lift),rise=.213*sin(PI*swing)
     const dx=.625*(2*smooth(swing)-lift-.5)
     const ankle=[dx,.133+rise,.139*side],knee=[dx*.5+.116+rise*.51,.408+rise*.72,.139*side]
     m.beam([.012,y-.234,.139*side],knee,.071,brass)
     m.beam(knee,ankle,.067,blue)
     oval(m,...knee,.068,.068,.051,gold,8)
     const z=.139*side
     oval(m,dx+.057,.034+rise,z,.195,.034,.099,ink,18)
     oval(m,dx+.057,.082+rise,z,.188,.064,.097,0x4c3126,16)
     oval(m,dx-.023,.123+rise,z,.109,.114,.091,0x3e2a24,14)
     for(let j=0;j<4;j++){
       const x=dx+.046+j*.019,h=rise+.188-.013*j
       m.beam([x,h,z-.061],[x+.013,h,z+.061],.008,0x997149)
     }
   }
 }
 const restingLegs=casting(m=>legs(m,0,.997))
 const dial=casting(m=>{
   carving(m).egg(0,0,0,.476,.476,.137,brass,32)
   disc(m,0,0,.141,.434,blue,0,36)
   disc(m,0,0,.173,.386,0xbb9254,10,64)
   disc(m,0,0,.189,.356,0x203543,0,64)
   for(let j=0;j<60;j++){
     const a=j*PI/30
     if(j%5)m.beam([.329*sin(a),.329*cos(a),.2],[.343*sin(a),.343*cos(a),.2],.006,0xc3aa7a)
   }
   for(let i=0;i<12;i++){
     const tick=r=>[sin(i*PI/6)*r,cos(i*PI/6)*r,.206]
     m.beam(tick(i%3?.284:.24),tick(.334),i%3?.017:.034,ivory,-1)
   }
   const hand=(a,r,w)=>m.beam([0,0,.216],[sin(a)*r,cos(a)*r,.216],w,ivory,-1)
   hand(3.256,.19,.035);hand(1.361,.267,.023);
 })
 function clock(m,t,lights,P,cue){
   const lap=floor(max(0,t)/7.72),at=max(0,t)-7.72*lap
   const walk=clamp((at-.36)/6.64),steps=walk*16
   const x=-38+10*(lap%2?1-walk:walk),z=-8.55,h=city.grade(x,z)+.07
   const bob=.071*abs(sin(steps*PI)),y=.997+bob
   for(let j=0;j<16;j++)cue(lap*7.72+.36+j*.415,'winder',j%2?.54:.39)
   m.at(x,z,PI*(lap+smooth((at-7)/.72)),h)
   if(steps===0)restingLegs(m)
   else legs(m,steps,y)
   // The face turns on its spindle as the walker passes the cathedral door.
   m.at(x,z,Math.atan2(P.x-x,P.z-z),h+y)
   dial(m)
   const hand=(a,r,w)=>m.beam([0,0,.216],[sin(a)*r,cos(a)*r,.216],w,ivory,-1)
   hand(-steps*PI*.5,.31,.012)
   disc(m,0,0,.235,.034,0xe56134,-1)
   m.cone(0,.415,0,.059,.074,.133,brass,10)
   for(let i=0;i<18;i++){
     const p=j=>[.122*cos(j*PI/9)*cos(t*3),.65+.122*sin(j*PI/9),.122*cos(j*PI/9)*sin(t*3)]
     m.beam(p(i),p(i+1),.027,brass)
   }
   m.glow(0,0,.27,.19,0x311a0f)
   lights.unshift([x,h+y+.75,z+.92,3.32,0xc79150])
 }
 // A stitched ball. Truncate each vertex of an icosahedron a third of the
 // way along its five edges, leaving twelve pentagons and twenty hexagons.
 const leather=(()=>{
   const v=[],phi=(1+Math.sqrt(5))*.5
   for(const a of [-1,1])for(const b of [-phi,phi])v.push([0,a,b],[a,b,0],[b,0,a])
   const panels=[],dark=v.map(()=>[])
   const cut=(i,j)=>v[i].map((p,k)=>(2*p+v[j][k])*.028)
   const near=(i,j)=>hypot(...v[i].map((p,k)=>p-v[j][k]))<2.1
   for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(near(i,j))
     for(let k=j+1;k<12;k++)if(near(i,k)&&near(j,k)){
       const hex=[cut(i,j),cut(j,i),cut(j,k),cut(k,j),cut(k,i),cut(i,k)]
       panels.push([hex,0xf5ebd7])
       for(let n=0;n<3;n++)dark[[i,j,k][n]].push([hex[2*n],hex[(2*n+5)%6]])
     }
   dark.forEach((edges,i)=>{
     const center=v[i].map(x=>x*.079)
     for(const [a,b] of edges)panels.push([[a,b,center],ink])
   })
   return panels
 })()
 function keeper(m,t,lights,P,cue){
   const x=120.3,z=69.72,base=city.grade(x,z)+.046,a=-1.24
   const snow=0xb8cdda,blue=0x234f81
   const packed=(u,v,r,h,d)=>{
     const {loft}=carving(m,316)
     loft(Array.from({length:15},(_,i)=>{
       const a=PI*(i/14-.5)
       return [v+h*sin(a),r*cos(a),d*cos(a),u,0]
     }),snow,24,1,([x,y,z],a,j)=>[x+.009*sin(3*a+j),y+.008*cos(6*a+2*j),z+.009*sin(4*a-3*j)])
   }
   m.at(x,z,a,base)
   cue(.41,'kick');cue(1.76,'kick',.84);cue(2.84,'kick',.43)
   const save=smooth((t-1.12)/.65)*(1-smooth((t-1.86)/.79))
   const kick=max(0,t-1.76)
   const leap=max(0,kick*(2.35-4.9*kick)),bend=.123*save
   m.shadow(0,.01,0,1.81,1.57)
   packed(0,.46,.55,.49,.539)
   packed(bend*.5,1.08,.415,.399,.417)
   for(let j=0;j<3;j++)oval(m,bend*.5,.92+j*.174,.395,.046,.045,.045,ink,8)
   m.cone(bend,1.32,0,.384,.35,.159,blue,14)
   m.cone(bend,1.381,0,.391,.37,.036,ivory,14)
   for(let j=0;j<8;j++)m.box(bend-.203,.863+.059*j,.411,.167,.063,.071,j%3?blue:ivory)
   packed(bend,1.638,.329,.312,.329)
   for(const side of [-1,1]){
     oval(m,bend+side*.111,1.693,.302,.038,.045,.031,ink,8)
     const joint=[side*.689,1.202+.137*save,.132]
     const hand=[side*(.942-.077*save),1.46+.298*save,.182+.171*save]
     m.beam([side*.27,1.146,0],joint,.057,0x563820)
     m.beam(joint,hand,.047,0x62442d)
     oval(m,...hand,.152,.19,.095,blue)
     oval(m,hand[0]-side*.137,hand[1],hand[2]+.025,.07,.094,.069,blue,8)
     m.cone(hand[0],hand[1]-.175,hand[2],.109,.117,.051,ivory)
   }
   for(let i=-2;i<=2;i++)oval(m,bend+i*.052,1.501+.011*i*i,.296,.019,.019,.019,ink,6)
   for(let i=0;i<9;i++){
     const p=j=>[bend+.059*cos(tau*j/9),1.608+.052*sin(tau*j/9),.306]
     m.tri(p(i),p(i+1),[bend+.026,1.634,.597],0xf1701f)
   }
   // The woolly cap comes down a little crooked after the save.
   const cap=bend-.22*leap-.037*smooth(kick)*(1-smooth((kick-2)/2))
   carving(m,308).loft([[1.79,.335,.335,cap,0],[1.879,.306,.309,cap,0],[1.991,.226,.219,cap-.033,0],[2.061,.014,.017,cap-.066,0]].map(([y,...r])=>[y+leap,...r]),blue,32,2)
   m.cone(cap,1.761+leap,0,.339,.336,.106,ivory,14)
   m.cone(cap,1.796+leap,0,.345,.345,.038,blue,14)
   oval(m,cap-.066,2.079+leap,0,.094,.094,.094,snow,14)
   lights.unshift([x-1.33,base+2.42,z+.48,2.73,0x46545d])
   const fly=t<.41?0:clamp((t-.41)/1.35)
   const bx=.862+4.9*(1-fly)-kick*3.1+max(0,.41-max(0,t))*3.63,bz=.566+(1-fly)*1.61+kick*1.98
   const h=kick>0?.16+max(0,1.61+3.69*kick-4.9*kick*kick)+max(0,(kick-1.063)*(2-4.9*(kick-1.063))):
     mix(.157,1.77,fly)+3.22*fly*(1-fly)
   if(t<0||kick>1.82)return
   m.shadow(bx,.013,bz,.489,.432)
   const turn=9*(fly+kick),point=([u,v,w])=>[bx+u*cos(turn)-v*sin(turn),h+u*sin(turn)+v*cos(turn),bz+w]
   for(const [face,color] of leather)
     for(let j=2;j<face.length;j++)m.tri(point(face[0]),point(face[j-1]),point(face[j]),color)
   for(let j=0;j<27;j++){
     const h=kick*(2.18+1.54*sin(12*j)-4.9*kick)
     if(h>0)m.box(.864+sin(j*3.72)*kick,1.762+h,.48+cos(j*3.72)*kick,.027,.026,.031,snow)
   }
 }
 // Lamps follow the taper of the fir, with the same pattern on three
 // faces so the display reads from the station and both approaches.
 const digits=['111101111','000101001','011101111','000100001','111101111']
 const heart=['011101110','111111111','011111110','001111100','000111000','000010000']
 function garland(m,t,lights,P,cue,side,cam){
   if(t<0)return
   const k=smooth(t/.5)*(1-smooth((t-7)/.83)),x=-467,z=-753,h=city.grade(x,z)
   const heartOn=t>2.66,rows=heartOn?heart:digits
   const pulse=heartOn?.9+.1*sin(t*8):1
   const color=tint(heartOn?0xff3225:0xff922c,k*pulse*smooth(abs(t-2.66)/.38))
   if(!color)return
   m.at(x,z,0,h)
   const view=Math.atan2(cam[0]-x,cam[2]-z)
   for(let face=0;face<3;face++){
     const a=-.39+face*tau/3
     const power=smooth((cos(view-a)-.14)/.54)
     if(!power)continue
     const lamp=tint(color,power)
     for(let j=0;j<rows.length;j++){
       const y=5.59-j*.526,r=4.734-y*.278
       for(let i=0;i<9;i++)if(rows[j][i]==='1'){
         const across=(i-4)*.454
         const depth=r-.123*across**2
         const u=depth*sin(a)+across*cos(a),v=depth*cos(a)-across*sin(a)
         m.box(u,y,v,.247,.247,.247,lamp,-1)
         m.glow(u+.146*sin(a),y,v+.146*cos(a),.54,lamp)
       }
     }
   }
   lights.unshift([x-1.4,h+4.5,z+3.52,3.2*k,tint(color,.26)])
 }
 // A second, much smaller submarine? The rangefinder follows the pedestrian.
 function periscope(m,t,lights,P,cue){
   if(t<0)return
   cue(.09,'riverFoam',.73);cue(2.12,'shutter',.57);cue(5.41,'riverFoam',.7)
   const x=-367.4,z=28.28
   const height=4.57*smooth(t/1.53)*(1-smooth((t-5.01)/1.52))
   const yaw=Math.atan2(P.x-x,P.z-z)+.93*sin(t*5)*(1-smooth((t-1)/1.1))
   m.at(x,z,yaw,-1.81)
   const top=height-.64
   if(top>-.43){
     m.cone(0,-.7,0,.196,.183,height,0x34434a,16)
     for(let i=0;i<5;i++)m.cone(0,top-.57-i*.411,0,.209,.204,.211,i%2?0xa73121:0xf9eac5,14)
     m.cushion(0,top,0,.635,.688,.74,0x304047,.153)
     disc(m,0,top,.385,.299,gold)
     disc(m,0,top,.391,.255,ink)
     const flash=Math.exp(-abs(t-2.12)*13)
     disc(m,0,top,.401,.183,0xad251a,-1)
     disc(m,0,top,.406,.129,0x2a1721)
     disc(m,-.058,top+.064,.413,.041,ivory,-1)
     m.glow(0,top,.446,.66+flash*3.18,flash>.27?ivory:0xff2811)
     lights.unshift([x,top-1.24,z-.61,2.65+flash*5,flash>.19?0xffedd2:0xff4a31])
   }
   for(let i=0;i<68;i++){
     const a=i*2.39,b=(t*1.6+i*.342)%1,r=.27+.71*b
     const splash=(1-smooth(abs(t-.94)/.83))+(1-smooth(abs(t-5.82)/.67))
     const y=b*(1-b)*2.12*splash
     if(y>.01)m.box(sin(a)*r,y,cos(a)*r,.038,.078,.04,0xaec9d7,-1)
     if(i%3===0&&height>1.11){
       const R=.41+(t*.62+i*.21)%1.17
       const p=q=>[R*sin(q),.016,R*cos(q)]
       m.beam(p(a),p(a+.164),.019,0x90a7a5)
     }
   }
 }
 return {reset,draw,focus,release(id){
   const q=acts.find(a=>a.draw===({keeper,scope:periscope,gust,gulls})[id])
   if(q)q.start=null
 }}
}
