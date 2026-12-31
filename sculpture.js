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
 return {egg,loft,cord,spline}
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
