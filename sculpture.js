'use strict'
// Parametric castings in metres. Lofts and bent tubes carry their smooth
// surface normals in the same nine floats as the character's clothing.
function carving(m,material=313,base=0){
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const unit=a=>{const n=hypot(...a)||1;return [a[0]/n,a[1]/n,a[2]/n]}
 function skin(rings,col,mat=material){
   const last=rings.length-1,n=rings[0].length
   let prev
   for(let j=0;j<=last;j++){
     const row=rings[j].map((p,i)=>{
       const around=sub(rings[j][(i+1)%n],rings[j][(i+n-1)%n])
       const up=sub(rings[min(last,j+1)][i],rings[max(0,j-1)][i])
       return [[p[0],p[1]+base,p[2]],unit(cross(around,up))]
     })
     if(j)for(let i=0;i<n;i++){
       const k=(i+1)%n
       for(const [p,N] of [prev[i],prev[k],row[i],row[i],prev[k],row[k]])m.smooth(p,N,col,mat)
     }
     prev=row
   }
 }
 function spline(path,res){
   const rows=[]
   for(let i=0;i<path.length-1;i++){
     const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(path.length-1,i+2)]
     for(let j=0;j<res;j++){
       const t=j/res
       rows.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))))
     }
   }
   rows.push(path[path.length-1])
   return rows
 }
 // [height, half width, half depth, horizontal offset, forward offset]
 function loft(rows,col,n=20,res=2,warp){
   const rings=spline(rows,res).map(([y,w,d,x,z],j)=>Array.from({length:n},(_,i)=>{
     const a=2*PI*i/n,p=[x+max(.00008,w)*sin(a),y,z+max(.00008,d)*cos(a)]
     return warp?warp(p,a,j):p
   }))
   skin(rings,col)
 }
 function egg(x,y,z,w,h,d,col,n=14,mat=material){
   const rings=[],count=Math.ceil(n*.57)
   for(let j=0;j<=count;j++){
     const a=(j/count-.5)*(PI-.002)
     rings.push(Array.from({length:n},(_,i)=>[x+w*cos(a)*sin(2*PI*i/n),y+h*sin(a),z+d*cos(a)*cos(2*PI*i/n)]))
   }
   skin(rings,col,mat)
 }
 // Sections are transported along the spine to avoid twists on curved locks.
 function cord(nodes,col,n=7,res=2){
   const rows=spline(nodes,res)
   let across
   skin(rows.map((p,j)=>{
     const up=unit(sub(rows[min(j+1,rows.length-1)],rows[max(j-1,0)]))
     if(!across)across=abs(up[0])<.87?[1,0,0]:[0,0,1]
     const front=unit(cross(across,up))
     across=unit(cross(up,front))
     return Array.from({length:n},(_,i)=>{
       const a=2*PI*i/n,w=max(.00013,p[3])
       return [0,1,2].map(k=>p[k]+w*(across[k]*sin(a)+front[k]*cos(a)))
     })
   }),col)
 }
 return {egg,loft,cord,spline,skin}
}

// The three casts are modelled on a shared bench, with the supporting
// surface at y=0. Only the head frame rotates, including ears and hair.
function castCitizen(m,y,who){
 const karl=who===0,vitya=who===1,leo=who===2
 const scale=vitya?.32:.345,roll=karl?-.206:vitya?.393:.225,turn=vitya?.235:leo?.147:-.06,pitch=karl?-.076:vitya?.27:.158
 const gold=0xc18a46,skin=0x956435,metal=0x74512f,cloth=0x60462e,low=0x422f20,black=0x211810
 const cx=vitya?-.061:leo?-.031:.006,cy=vitya?.432:.442,cz=leo?.091:.056
 function rotate([x,y,z]){
   const b=y*cos(pitch)+z*sin(pitch),d=z*cos(pitch)-y*sin(pitch)
   const a=x*cos(turn)+d*sin(turn)
   return [a*cos(roll)-b*sin(roll),b*cos(roll)+a*sin(roll),d*cos(turn)-x*sin(turn)]
 }
 let head=true
 const cast={smooth(p,n,c,t){
   let [X,Y,Z]=p
   if(head){
     const d=rotate(p)
     X=cx+d[0];Y=cy+d[1];Z=cz+d[2];n=rotate(n)
   }
   m.smooth([scale*X,y+scale*Y,scale*Z],n,c,t)
 }}
 const {egg:E,loft:L,cord:C}=carving(cast,317)
 // Sculpt hollows and cheekbones into the same skin as the brow and jaw.
 const W=vitya?1.13:leo?.91:1
 L([[-.169,.001,.001,0,.056],[-.157,.056,.069,0,.064],[-.127,.106,.114,0,.035],
    [-.083,.143,.144,0,.015],[-.046,.164,.149,0,.002],[.006,.166,.146,0,0],
    [.058,.17,.155,0,-.006],[.111,.149,.143,0,-.01],[.153,.103,.106,0,-.012],
    [.177,.052,.054,0,-.015],[.183,0,0,0,-.015]],skin,64,4,([x,b,z],a)=>{
     const g=(X,Y,w,h)=>Math.exp(-(((abs(x)-X)/w)**2+((b-Y)/h)**2))
     return [x*W,b,z+max(0,cos(a))*(.028*g(.098,-.053,.052,.038)-.019*g(.067,.009,.036,.027)+
       .017*g(.012,.006,.02,.048)+.012*g(.059,.046,.069,.021)+.009*g(.04,-.085,.073,.023))]
   })
 for(const s of [-1,1]){
   const B=.157*W*s,tip=vitya?.222:leo?.264:.259
   // Hollow ears, with a folded helix and a narrow inner ridge.
   C([[B,-.065,.001,.016],[B+s*.017,-.027,.001,.036],[s*(tip-.025),.006,-.013,.019],[tip*s,.035,-.024,0]],metal,14,4)
   C([[B,-.044,.031,.003],[B+s*.019,-.02,.034,.013],[s*(tip-.028),.006,.006,.006],[tip*s,.035,-.024,0]],low)
   C([[B,-.066,.015,.001],[B+s*.031,-.032,.024,.009],[s*(tip-.013),.009,-.008,.006],[tip*s,.035,-.024,.001],[B+s*.025,.011,.014,.009],[B,.01,.024,.002]],skin,8,4)
   C([[B,-.044,.031,0],[B+.015*s,-.022,.038,.006],[B+.012*s,-.006,.035,.002]],gold)
   const x=s*.066*W,b=.006+s*.002,r=vitya?.033:.029,h=karl?.011:vitya?.027:.016
   E(x,b,.128,r+.005,h+.005,.012,black,20)
   E(x,b,.134,r,h,.014,metal,18)
   const iris=vitya?.019:.011
   E(x+(vitya?.009:.002),b+.003,.148,iris,min(iris,h),.004,black,14)
   for(const f of [-1,1]){
     C([[x-r,b-.002,.136,.002],[x-r*.55,b+f*h*.82,.148,.005],[x+.009,b+f*h,.148,.0055],[x+r,b+.002,.131,.001]],f>0?metal:skin,8,4)
   }
   C([[s*.017,.036,.158,.001],[s*.049,.055,.158,karl?.014:.008],[s*.083,.053,.141,karl?.012:.007],[s*.116,.03,.107,.001]],karl?metal:low,10,4)
   if(karl){
     for(let i=0;i<3;i++){
       C([[s*.027,.082+i*.017,.135-.009*i,.001],[s*.062,.078+i*.017,.129-.009*i,.0025],[s*.094,.071+i*.017,.109-.008*i,0]],metal)
       C([[s*.092,.001,.131,.001],[s*.109,-.008*i,.123,.0025],[s*.13,-.011*i,.097,0]],gold)
     }
     C(Array.from({length:37},(_,i)=>{
       const a=i*PI/18
       return [s*(.064+.044*cos(a)),-.021+.041*sin(a),.188-.016*cos(a),.0044]
     }),gold,9,1)
     C([[s*.106,-.018,.172,.004],[s*.15,-.007,.119,.004],[s*.18,.015,.002,.003]],gold)
     for(let j=0;j<7;j++){
       const t=j/6
       C([[s*(.13+.021*t),.103-.067*t,-.038+.11*t,.001],[s*(.154+.022*t),.087-.064*t,-.034+.105*t,.015],
          [s*(.178+.011*t),.082-.065*t,-.058+.101*t,.012],[s*.191,.106-.065*t,-.09+.109*t,0]],j%2?metal:cloth,8,3)
     }
   }
   E(s*.028,-.047,.186,.018,.014,.017,skin)
   E(s*.024,-.054,.202,.009,.004,.004,low,10)
   C([[s*.036,-.052,.169,.001],[s*.055,-.065,.16,.004],[s*.07,-.086,.146,.002],[s*.077,-.09,.139,0]],metal)
 }
 C([[0,.05,.142,.006],[0,.008,.148,.02],[0,-.026,.174,.025],[0,-.034,.188,.018]],skin,18,4)
 E(0,-.034,.193,karl?.042:.036,karl?.035:.028,.033,gold,28)
 C([[-.066,-.078,.143,0],[-.039,-.093,.16,.004],[0,-.1,.162,.005],[.041,-.091,.159,.004],[.065,-.076,.143,0]],black,9,4)
 C([[-.041,-.097,.154,0],[0,-.106,.158,.007],[.041,-.095,.154,0]],skin,10,4)
 if(karl){
   C([[-.02,-.017,.19,.004],[0,-.006,.209,.005],[.02,-.017,.19,.004]],gold)
   E(0,-.142,.1,.098,.064,.055,cloth,24)
   for(const s of [-1,1]){
     for(let i=0;i<10;i++){
       const t=i/9,d=.018*sin(i*1.72)
       C([[s*(.006+.116*t),-.103+.061*t,.132-.023*t,.011],[s*(.004+.114*t),-.133+.039*t,.155-.017*t,.014],
          [s*(.014+.083*t),-.17+.034*t,.157-.026*t+d*.38,.013],[s*(.011+.072*t),-.193+.045*t,.141-.027*t,.008],
          [s*(.029+.057*t),-.21+.042*t+d,.15-.038*t,0]],i%3?metal:cloth,8,3)
     }
     for(let i=0;i<6;i++){
       const h=-.059-.006*i
       C([[s*.002,h-.006,.178,.003],[s*.036,h+.005,.185+i*.001,.009],[s*.087,h-.013+.004*sin(i),.168+.002*sin(1.7*i),.01],[s*.137,-.069-.005*i,.129+.002*cos(i),.006],
          [s*(.151+.003*i),-.045,.111,.004],[s*.136,-.033+.002*i,.106,0]],i%2?skin:metal,8,3)
     }
   }
 }else{
   // Parted locks, combed around the skull down to the temples.
   E(0,.067,-.03,.168,.133,.16,low,24)
   for(let s of [-1,1])for(let i=0;i<12;i++){
     const t=i/11
     C([[-.04,.119+.073*sin(t*PI),.122-.215*t,.007],[s*.074,.114+.058*sin(t*PI)+.028*t,.132-.192*t,.025],
        [s*.138,.084+.061*t,.099-.218*t,.022],[s*.155,.046,.055-.182*t,.017],[s*.141,-.031,.057-.172*t,0]],i%3?cloth:metal,9,3)
   }
 }
 if(vitya){
   const fold=([x,h,z],a)=>[x,h+.019*sin(a)+.008*cos(3*a),z+.003*cos(9*a)]
   L([[.082,.175,.162,0,0],[.09,.191,.176,0,0],[.124,.19,.178,0,0],[.133,.176,.163,0,0]],metal,44,3,fold)
   L([[.115,.162,.161,0,0],[.144,.22,.21,-.013,0],[.175,.235,.215,-.029,0],[.196,.195,.197,-.037,0],[.219,0,0,-.054,0]],cloth,48,4,fold)
 }
 head=false
 if(vitya){
   sailorBoat(cast)
   return
 }
 L([[0,.083,.086,0,0],[.023,.113,.11,0,0],[.092,.108,.094,0,.01],[.18,.098,.081,0,.015],
   [.251,.115,.076,0,.031],[.283,.072,.062,0,.039],[.322,.052,.041,0,.059]],cloth,36,3,
   ([x,h,z],a)=>[x,h,z+.003*sin(5*a+44*h)+.0017*cos(28*a)])
 for(let j=0;j<6;j++)E(.003,.084+j*.028,.107-j*.001,.008,.008,.005,skin,10)
 for(const s of [-1,1]){
   C([[s*.044,.296,.073,.015],[s*.09,.257,.081,.017],[s*.065,.219,.098,.015],[s*.008,.164,.109,.002]],metal,10,3)
   const X=.077*s,Z=leo?.206:.176
   const D=leo&&s<0?.038:0
   C([[.041*s,.044,.014,.061],[X,.054,.096,.051],[X,.06+D,Z-.04,.041],[X,.055+D,Z,.041],[X,.017,Z,.031],[X,-.083,Z-.012,.021]],cloth,20,3)
   for(let j=-2;j<=2;j++){
     const a=j*.49
     C([[X+.049*sin(a),.045+.05*cos(a),.082,.001],[X+.042*sin(a),.06+D+.042*cos(a),Z-.034,.0015],
         [X+.041*sin(a),.063+D+.031*cos(a),Z+.029*cos(a),.0014],[X+.031*sin(a),.007,Z+.03*cos(a),.001]],metal,5)
   }
   for(let i=0;i<5;i++)E(X,-.016-i*.014,Z-i*.002,.033-i*.001,.012,.032-i*.001,metal,14)
   L([[-.146,0,0,X,Z+.031],[-.14,.043,.08,X,Z+.032],[-.131,.044,.081,X,Z+.032],[-.127,.041,.074,X,Z+.032]],low)
   L([[-.131,.04,.073,X,Z+.032],[-.113,.042,.076,X,Z+.034],[-.098,.041,.069,X,Z+.026],[-.083,.035,.044,X,Z],[-.066,.031,.028,X,Z-.008]],metal,24,3)
   for(let i=0;i<4;i++)for(let f of [-1,1])C([[X-.022,-.078-i*.005,Z+.021+i*.011,.002],[X,-.071-i*.005,Z+.025+i*.011+.004*f,.003],[X+.022,-.078-i*.005,Z+.021+i*.011+.009*f,.0025]],skin,6)
   if(karl){
     C([[s*.075,.243,.023,.052],[s*.129,.191,.01,.044],[s*.143,.118,.043,.035],[s*.167,.052,.074,.032]],metal,18,4)
     for(let i=0;i<4;i++)E(s*(.139+.005*i),.137-.021*i,.041+.009*i,.04,.015,.041,cloth,14)
     E(.167*s,.053,.078,.045,.026,.041,skin,18)
     E(.173*s,.023,.105,.032,.02,.038,metal)
     for(let i=-1;i<3;i++){
       const u=(.168+.014*i)*s
       C([[u,.027,.107,.009],[u,.018,.145,.008],[u,-.006,.154,.008],[u,-.012,.147,.002]],skin,8)
     }
   }
 }
 if(leo)leoArms(cast)
}

function leoArms(cast){
 const {egg:E,loft:L,cord:C}=carving(cast,317)
 const coat=0x5c4026,skin=0x986837,band=0x794f2a
 C([[-.073,.238,.041,.052],[-.133,.203,.074,.044],[-.121,.144,.158,.041],[-.089,.168,.192,.037],[-.102,.276,.201,.031]],coat,18,4)
 E(-.103,.27,.198,.042,.032,.04,band,18)
 E(-.091,.267,.235,.011,.011,.006,skin)
 C([[-.102,.27,.199,.019],[-.105,.312,.207,.03],[-.109,.334,.212,.032],[-.114,.356,.226,.007]],skin,14,3)
 for(let i=0;i<4;i++){
   const x=-.09-i*.014
   C([[x,.326,.219,.009],[x,.346,.239-i*.006,.009],[x-.01,.38+i*.005,.242-i*.008,.008],[x-.004,.396+i*.004,.226-i*.009,.002]],skin,8,3)
 }
 C([[.078,.237,.03,.046],[.13,.185,.054,.044],[.133,.097,.097,.04],[.114,.105,.155,.037],[.09,.12,.19,.031]],coat,18,4)
 E(.098,.119,.182,.043,.039,.037,band,18)
 E(.127,.12,.203,.01,.011,.007,skin)
 E(.066,.113,.211,.041,.021,.028,skin)
 for(let i=0;i<4;i++){
   const x=.039+.013*i
   C([[x,.117,.216,.009],[x-.01,.102,.244,.009],[x-.02,.071+.004*i,.253,.007],[x-.021,.056+.005*i,.24,.001]],skin)
 }
 // Crumpled hat on the granite coping, with an upturned double brim.
 const crease=([x,h,z],a)=>[x+.012*sin(5*a)*h*6,h+.012*cos(2*a)+.007*sin(a*5),z+.009*sin(3*a+17*h)]
 L([[.014,.09,.087,-.326,0],[.025,.171,.152,-.326,0],[.036,.176,.153,-.326,0],[.034,.112,.1,-.326,0],
   [.126,.116,.107,-.344,0],[.175,.128,.116,-.343,0],[.187,.101,.092,-.34,0],[.157,0,0,-.335,0]],coat,42,3,crease)
 L([[.038,.117,.11,-.326,0],[.049,.119,.111,-.328,0],[.078,.115,.106,-.333,0],[.082,.112,.1,-.333,0]],band,36,2,crease)
}

function sailorBoat(cast){
 const {egg:E,cord:C}=carving(cast,317)
 const bronze=0x805831,edge=0xb17e42,fold=0x50371f
 E(0,.202,0,.142,.135,.108,fold,26)
 for(const s of [-1,1]){
   C([[s*.095,.248,0,.061],[s*.164,.186,.06,.053],[s*.161,.174,.098,.048]],bronze,18,4)
   const sleeve=t=>[s*.161*(1-t)+(.054+s*.05)*t,.174+.066*t,.098+.05*t,.049-.017*t]
   for(let i=0;i<8;i++)C([sleeve(i/8),sleeve((i+1)/8)],i%2?fold:bronze,20,1)
   for(let i=0;i<4;i++){
     const h=.214+i*.012
     C([[.057+s*.055,h,.134,.012],[.064+s*.04,h,.161,.009],[.055+s*.018,h+.005,.174,.008],[.057+s*.009,h+.003,.16,.001]],edge,8)
   }
 }
 // The graph-paper ruling follows each triangular fold, including the back.
 function panel(a,b,c,k){
   const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i])
   const N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
   const len=hypot(...N)
   for(const sign of [-1,1]){
     const n=N.map(x=>sign*x/len)
     for(const p of sign===1?[a,b,c]:[a,c,b])cast.smooth(p.map((x,i)=>x+.003*n[i]),n,k,317)
   }
   for(const pair of [[a,b],[b,c],[c,a]])C(pair.map(p=>[...p,.004]),edge,7,1)
   for(let axis=0;axis<2;axis++){
     for(let i=-16;i<=16;i++){
       const t=i*.025,pts=[]
       for(const [p,q] of [[a,b],[b,c],[c,a]]){
         const f=(t-p[axis])/(q[axis]-p[axis])
         if(f>=0&&f<1)pts.push([...p.map((x,j)=>x+(q[j]-x)*f),.0023])
       }
       if(pts.length===2)C(pts.map(p=>[p[0],p[1],p[2]+.003*Math.sign(a[2]),.00091]),fold,6,1)
     }
   }
 }
 for(const s of [-1,1]){
   const peak=[.413*s,.249,.007],keel=[.223*s,.005,0]
   for(const f of [-1,1]){
     const v=[0,.091,.171*f],k=[.227*s,.014,.112*f]
     panel(v,peak,k,bronze)
     panel(k,peak,keel,fold)
     panel(v,k,[0,.005,0],fold)
   }
   panel([0,.085,.133],[s*.171,.104,.084],[.054,.29,.145],s>0?bronze:fold)
 }
}

// Albrecht, seen from the north side of the cathedral. Dimensions are
// relative to the bronze footplate. The forward shoe overhangs its edge.
const dukeAlloy=[0x494237,0x292a28,0x655b49,0x373a35]
function duke(m){
 const [cast,shade,rub,coat]=dukeAlloy
 const {egg,loft,cord,skin,spline}=carving(m,313,1.88)
 m.shadow(0,.044,0,3.55,3.31)
 for(const [y,h,w,col] of [[.078,.156,2.01,0x716963],[.217,.129,1.69,0x867367],
    [.34,.128,1.46,0x8a6c5e],[.442,.09,1.31,0x735445],[.996,1.039,1.22,0x875b4e],
    [1.547,.095,1.32,0x704b41],[1.656,.135,1.48,0xb18a74],[1.8,.16,1.146,shade]])
    m.cushion(0,y,0,w,h,w*.861,col,.016,y>1.7?313:314)
 m.label(0,1.12,.528,.925,.211,'ALBRECHT','#e1b987','#674439')
 m.label(0,.88,.528,.613,.13,'1490 – 1568','#d6af7c','#674439')
 // Folios on the integral support, spines visible beside the rear leg.
 for(let j=0;j<3;j++){
   const y=1.88+.113*j
   for(const k of [.013,.104])m.cushion(.327,y+k,-.182,.355,.025,.423,cast,.011,313)
   m.cushion(.327,y+.058,-.182,.335,.078,.387,rub,.014,313)
   cord([[.486,.055+.113*j,-.386,.052],[.486,.055+.113*j,.019,.052]],coat,12)
 }
 m.cushion(.321,2.463,-.21,.287,.508,.317,coat,.037,313)
 for(const s of [-1,1]){
   const X=.169*s,z=s>0?.241:-.198
   loft([[0,.09,.16,X,z+.066],[.033,.101,.202,X,z+.065],[.076,.097,.192,X,z+.063],
    [.122,.082,.113,X,z],[.178,.074,.08,X,z],[.34,.067,.067,X,z*.78],
    [.573,.093,.092,X,z*.71-.036],[.697,.079,.081,X,z*.74],
    [.763,.089,.105,X,z*.79],[.91,.121,.133,X,z*.62],[1.15,.135,.158,X,.021]],coat,24,3,
    ([x,y,v])=>[x+s*.21*(v-z)*clamp(1-4*y),y,v])
   for(const h of [.145,.17,.723,.772]){
     const v=h<.3?z:z*.765
     egg(X,h,v,h<.3?.089:.102,.023,h<.3?.089:.113,cast,16)
   }
   for(let j=0;j<11;j++){
     const a=2*PI*j/11
     egg(X+.093*sin(a),.914+.019*sin(5*a),.112*cos(a)+z*.59,.062,.131,.066,cast,10)
   }
 }
 // Fluted doublet, pleats opening out from the belt.
 const pleat=([x,y,z],a)=>{
   const w=1+(.059*cos(18*a+1.7*y)+.03*sin(31*a-3*y))*clamp(3.21-1.6*y)
   return [x*w,y+.027*cos(4*a)*clamp(4.4-3.5*y),z*w]
 }
 loft([[.927,.298,.221,0,0],[.935,.396,.324,0,0],[.973,.407,.311,0,0],
   [1.267,.332,.265,0,0],[1.553,.249,.201,0,0],[1.637,.241,.205,0,0],
   [1.918,.319,.228,0,0],[2.033,.302,.211,0,0],[2.126,.133,.119,0,0]],cast,104,2,pleat)
 // Open, lined mantle. Inner and outer arcs share a rolled selvedge.
 const rows=spline([[.818,.576,.422,.49],[.879,.567,.414,.48],[1.517,.422,.326,.56],
  [1.851,.445,.296,.594],[2.028,.432,.269,.48],[2.103,.173,.133,.96]],3)
 skin(rows.map(([y,w,d,b])=>Array.from({length:146},(_,i)=>{
   const u=i<73?i:145-i,a=b+(2*PI-2*b)*u/72
   const r=(i<73?1:.88)+.048*sin(17*a+2*y)+.019*cos(31*a-y)
   return [w*r*sin(a),y+.031*sin(5*a)*clamp(2-y),d*r*cos(a)-.093*clamp(1.9-y)]
 })),coat)
 loft([[1.876,.323,.215,0,-.013],[1.91,.512,.284,0,-.027],[1.97,.485,.268,0,-.036],
  [2.068,.339,.244,0,-.027],[2.144,.178,.174,0,0],[2.161,.107,.116,0,0]],coat,52,2,
   ([x,y,z],a)=>[x,y-.068*abs(sin(a)),z+.009*sin(25*a)])
 for(const s of [-1,1]){
   const high=s>0,y=high?1.527:1.088,v=high?.341:.146
   cord([[s*.283,1.94,0,.129],[s*.386,1.812,.003,.151],
     [s*.468,1.574,.065,.114],[s*.465,high?1.502:1.355,high?.192:.099,.109],
     [s*.445,y+.071,v-.089,.097],[s*.429,y,v,.062]],coat,19,3)
   for(let j=0;j<3;j++){
     const f=j/2
     egg(s*(.446-.017*f),y+.091*(1-f),v-.112*(1-f),.103-.027*f,.075,.08,cast,14)
   }
   egg(s*.43,y,v+.041,.074,.087,.085,cast,18)
   cord(rows.map(([h,w,d,b])=>[s*w*sin(b),h,d*cos(b)-.093*clamp(1.9-h),.039+.017*(h-1)-.027*clamp((h-2)*9)]),cast,14,1)
 }
 // Point down on the plinth, not suspended from the fist.
 loft([[0,.011,.014,.457,.249],[.057,.029,.018,.455,.254],[1.224,.062,.028,.433,.369],
   [1.325,.062,.029,.43,.377],[1.337,.026,.026,.43,.38],[1.646,.023,.023,.43,.38]],cast,8,1)
 cord([[.294,1.296,.381,.017],[.379,1.327,.381,.019],[.483,1.327,.381,.019],[.565,1.296,.381,.017]],rub,10,3)
 egg(.43,1.677,.38,.046,.048,.045,rub,16)
 // Rolled charter, right hand.
 cord([[-.436,1.103,.204,.049],[-.481,.914,.192,.053],[-.561,.712,.191,.047]],coat,16,3)
 egg(0,2.217,.011,.142,.194,.151,cast,28)
 egg(0,2.069,.148,.118,.176,.09,coat,19)
}
function dukeDetail(m){
 const {cord,egg,loft}=carving(m,313,1.88)
 const [cast,shade,rub,coat]=dukeAlloy
 // High forehead, narrow bridge, arched sockets, swept moustache.
 loft([[2.081,.059,.046,0,.117],[2.128,.093,.083,0,.089],[2.191,.113,.082,0,.094],
   [2.229,.115,.084,0,.083],[2.267,.117,.086,0,.079],[2.324,.114,.095,0,.046],
   [2.372,.076,.064,0,.044]],cast,28,3)
 loft([[2.159,.008,.01,0,.177],[2.171,.028,.027,0,.192],[2.192,.022,.03,0,.191],
   [2.231,.015,.022,0,.173],[2.258,.023,.021,0,.157]],rub,14,2)
 for(let s of [-1,1]){
  egg(s*.126,2.201,.036,.023,.044,.032,cast)
  egg(s*.047,2.216,.164,.033,.016,.01,shade)
  egg(s*.047,2.214,.172,.013,.009,.006,cast)
  cord([[s*.009,2.232,.177,.009],[s*.049,2.249,.167,.016],[s*.094,2.228,.137,.004]],rub,10,3)
  cord([[s*.02,2.199,.166,.003],[s*.052,2.199,.163,.009],[s*.094,2.213,.133,.008]],cast)
  for(let i=0;i<5;i++){
    const y=2.15-.005*i
    cord([[s*.004,y,.192,.005],[s*.043,y-.004,.198,.008],[s*.102,y-.041,.166,.005],[s*.124,y-.052,.129,.001]],rub)
  }
  for(let i=0;i<4;i++)cord([[-.097,2.275+.014*i,.109,.002],[0,2.293+.012*i,.159-.005*i,.003],[.094,2.283+.012*i,.116,.001]],cast)
  for(let j=0;j<4;j++){
    const y=(s>0?1.571:1.142)-.031*j,z=s>0?.403:.216
    cord([[s*.48,y,z-.037,.019],[s*.473,y,z+.03,.02],[s*.405,y-.01,z+.054,.017],[s*.388,y-.023,z+.026,.011]],rub,9,3)
  }
  cord([[s*.374,s>0?1.578:1.139,s>0?.347:.165,.026],[s*.381,s>0?1.562:1.12,s>0?.424:.241,.024],
    [s*.428,s>0?1.54:1.098,s>0?.451:.258,.012]],cast,10,3)
  for(let j=0;j<6;j++){
   const h=1.838-.043*j
   cord([[s*.324,h,.084,.013],[s*.397,h-.024,.151,.02],[s*.547,h-.055,.053,.017],[s*.473,h-.041,-.086,.008]],cast)
  }
 }
 for(let j=0;j<19;j++){
   const a=j*2*PI/19,x=.122*sin(a)
   if(cos(a)<.52)cord([[x*.69,2.355,.05+.08*cos(a),.011],[x,2.303,.032+.119*cos(a),.022],
     [x*1.117,2.248,.004+.124*cos(a),.016],[x,2.144,.137*cos(a),.006]],coat,8,2)
   const f=(j-9)/9,d=abs(f),y=1.882+.129*d+.022*cos(j*2.7)
   cord([[.112*f,2.153,.184-.077*d,.012],[.107*f,2.091,.23-.088*d,.021],
    [.131*f,2.018,.241-.071*d,.017],[.11*f+.011*sin(j),y+.036,.265-.078*d,.013],
    [.13*f-.027,y,.281-.053*d,.002]],j%3?coat:rub,8,3)
 }
 // Orders, chain links, belt studs and the midrib of the sword.
 for(let j=0;j<3;j++){
   const pts=[]
   for(let i=-16;i<=16;i++){
    const t=i/16,y=1.859-.083*j+(.081+j*.044)*t*t,z=.246-.018*j-.054*t*t
    pts.push([t*.19,y,z,.009])
    if(!(i%2))egg(t*.19,y,z,.011,.014,.011,rub,7)
   }
   cord(pts,shade,6,1)
 }
 egg(0,1.661,.231,.031,.042,.016,rub)
 for(let j=0;j<19;j++){
   const a=(j-9)*.117
   egg(.258*sin(a),1.566,.209*cos(a),.015,.018,.012,rub,8)
 }
 for(const s of [-1,1])cord([[.457,.028,.266,.003],[.43+s*.034,1.274,.396,.007],[.43,1.321,.408,.003]],rub,7,1)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)egg(.488,.055+.113*i,-.323+.092*j,.059,.061,.012,cast,9)
}
