'use strict'
// Oktyabrskaya, from the river station to Yubileyny bridge. The joints
// between adjacent wings, doors and blockers follow the original OSM shell.
// +Z is the outside normal. +X points downstream on the west facades.
const sunnySide={
 148564512:'six',148564515:'eight',148564499:'ten',1469020392:'corner',
 442081057:'gymnasium',98888791:'slab',98888794:'tile',98888790:'court',
 98888799:'twentySeven',98888807:'twentyNine',98888814:'music',
 437266815:'ochre',437266816:'repair'
}
function fish(ctx,osm,k,n,p,t){
 const station=osm===148564523,skipper=osm===148564529,hotel=osm===558380773,bank=osm===90861288,shops=osm===812601275
 const side=sunnySide[osm]
 if(!station&&!skipper&&!hotel&&!bank&&!shops&&!side)return false
 const edges=[],points=ringPoints(p),sand=0xebcb91,brick=0xb06450,cream=0xffebc3,butter=0xffdd97,
  teak=0x5c3a2b,slate=0x484148,ox=0xba6245,black=0x312c2c,iron=0x353639,white=0xf5ebda,
  snow=0xe0e2e3,brass=0xc09760,green=0xb7d989,wine=0x793f34,earthen=0xad5443
 ctx.corners(p,(x,z,u,v,L,a)=>{
   ctx.lineWall(x,z,u,v,.063,n*(n===1?3.62:2.68)+.34)
   edges.push({x:(x+u)/2,z:(z+v)/2,L,a:a+PI})
 },true)
 // Keep the entrance under the street clock even if the longer OSM edge changes.
 const door=station?edges[3]:edges.reduce((a,b)=>a.L>=b.L?a:b),ground=relief.grade(door.x,door.z)
 ctx.spot(door.x+.47*sin(door.a),door.z+.47*cos(door.a),'locked',undefined,door.a)
 // Emit the shared footprint once. Separate groups at the joint let a long
 // frontage leave the visible set before the other end of the hotel.
 function mount(e,draw,near=false){
   ctx.job(e.x,e.z,m=>draw(m,e.L),near,e.a,ground)
 }
 function light(e,x,h,z,r,col){
   ctx.light(e.x+x*cos(e.a)+z*sin(e.a),h,e.z-x*sin(e.a)+z*cos(e.a),r,col)
 }
 function panel(m,x,y,z,w,h,col,tex=0,u=1,v=1){
   m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,tex,u,v)
 }
 function raised(m,x,y,z,w,h,depth,col,tex=0){
   const u=x-w/2,v=x+w/2,f=y+h,s=z+depth
   panel(m,x,y,s,w,h,col,tex,w/2.5,h/2)
   m.flat(x,f,z+depth/2,w,depth,tint(col,1.14))
   m.flat(x,y,z+depth/2,w,depth,tint(col,.51))
   for(let j of [u,v])m.quad([j,y,z],[j,y,s],[j,f,s],[j,f,z],tint(col,.69))
 }
 // A coplanar ribbon, for timberwork and grille bars. The rail itself is
 // solid and catches the light while the thin metalwork needs just two tris.
 function line(m,x,y,u,v,z,w,c){
   const q=w*.5/(hypot(x-u,y-v)||1),dx=(y-v)*q,dy=(u-x)*q
   m.quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],c)
 }
 function cross(m,x,y,z,w,h,b,c){
   for(const s of [-1,1])line(m,x-s*w/2,y,x+s*w/2,y+h,z+(s+1)*.001,b,c)
 }
 function casement(m,x,y,z,w,h,frame=white,mat=31,deep=false){
   panel(m,x,y-.036,z,w+.14,h+.095,0x353231)
   panel(m,x,y,z+.013,w,h,mat===12?0xead8b4:0xd9d8d2,mat)
   for(const s of [-1,1])panel(m,x+s*(w/2-.022),y,z+.037,.047,h,frame)
   panel(m,x,y,z+.038,.044,h,frame)
   panel(m,x,y+h*.68,z+.04,w,.041,frame)
   panel(m,x,y+h-.018,z+.041,w+.025,.046,frame)
   if(y>2.91&&y<9&&w>.74)dressedWindow(m,x,y,z+.032,w,h,frame,deep?1:0)
   if(deep)raised(m,x,y-.094,z-.014,w+.226,.088,.181,frame)
   else panel(m,x,y-.046,z+.047,w+.11,.057,frame)
 }
 function lantern(m,x,y,z){
   m.beam([x,y+.17,z-.12],[x,y+.23,z+.19],.04,iron)
   m.cone(x,y-.144,z+.167,.072,.126,.27,0xffd69a,6,-1)
   m.cone(x,y+.126,z+.167,.167,.022,.125,iron,6)
   m.glow(x,y,z+.249,.54,0xffb662)
 }
 function doorSet(m,x,z,w,h,frame=teak){
   raised(m,x,.014,z-.017,w+.25,h+.128,.12,frame,8)
   for(let s of [-1,1]){
     const u=x+s*w*.245
     panel(m,u,.19,z+.116,w*.45,h-.27,0xb5b5af,17)
     for(const y of [.12,.69,h-.04])panel(m,u,y,z+.13,w*.448,.073,frame)
     for(let j=1;j<=3;j++)panel(m,u,.72+j*(h-.78)/4,z+.129,w*.459,.032,frame)
     const a=x+s*.13
     m.box(a,1.14,z+.233,.032,.45,.041,brass)
     for(let y of [.954,1.348])m.box(a,y,z+.18,.038,.038,.119,brass)
   }
   m.tread(x,-.032,z+.18,w+.41,.231,.544,0x988676,21)
 }
 function curve(m,x,y,z,w,h,thick,c,full=false,count=10){
   const A=i=>(full?2:1)*PI*i/count
   const pt=(i,d)=>[x+(w*.5+d)*cos(A(i)),y+(h+d)*sin(A(i)),z]
   for(let j=0;j<count;j++)m.quad(pt(j,0),pt(j+1,0),pt(j+1,thick),pt(j,thick),c)
 }
 function disc(m,x,y,z,w,h,c,full=false,count=10){
   const pt=i=>[x+w*.5*cos((full?2:1)*PI*i/count),y+h*sin((full?2:1)*PI*i/count),z]
   for(let i=0;i<count;i++)m.tri(pt(i),pt(i+1),[x,y,z],c)
 }
 function fan(m,x,y,z,w,h,frame,glass=0x46525b){
   disc(m,x,y,z,w,h,glass)
   curve(m,x,y,z+.018,w,h,.066,frame)
   for(let i=1;i<=3;i++)line(m,x,y,x+w*.5*cos(i*PI/4),y+h*sin(i*PI/4),z+.025,.03,frame)
   panel(m,x,y-.032,z+.031,w+.14,.061,frame)
 }
 function face(m,L,H,c,b,h,tex=6){
   panel(m,0,-.48,0,L+.012,H+.48,c,tex,L/6.48,H/6.38)
   if(b)panel(m,0,-.2,.009,L,h+.2,b,7,L/2.78,h/2.49)
   panel(m,0,-.27,.016,L,.53,0x585457,21,L/1.94,.37)
   m.shadow(0,.041,.09,L*1.48,2.52)
 }
 function cap(m,L,y,c,depth=.224){
   raised(m,0,y-.173,-.027,L+.085,.19,depth,c)
   raised(m,0,y+.016,.044,L+.16,.047,depth,snow,3)
 }
 function cover(ids,H,rise,hip=0,col=ox){
   const [A,B,C,D]=ids.map(i=>points[i]),mid=(a,b,f=.5)=>a.map((v,j)=>mix(v,b[j],f))
   const X=mid(A,D),Y=mid(B,C),[x,z]=mid(X,Y)
   ctx.job(x,z,m=>{
     m.at()
     const at=([u,v],h)=>[u,h,v]
     const a=at(A,H),b=at(B,H),c=at(C,H),d=at(D,H)
     const p=at(mid(X,Y,hip),H+rise),q=at(mid(Y,X,hip),H+rise)
     for(const [u,v,r,s] of [[a,b,q,p],[c,d,p,q]]){
       m.quad(u,v,r,s,col,25,hypot(u[0]-v[0],u[2]-v[2])*.33,rise*.55)
       m.beam(u,v,.154,teak)
     }
     if(hip){
       m.tri(d,a,p,col,25);m.tri(b,c,q,col,25)
       for(let [i,j] of [[a,p],[d,p],[b,q],[c,q]])m.beam(i,j,.113,earthen)
     }else{
       m.tri(d,a,p,cream,6);m.tri(b,c,q,cream,6)
     }
     m.beam(p,q,.17,earthen)
   },false,0,ground)
 }
 function railing(m,x,y,z,w,h,c,units=2){
   for(const Y of [y+.065,y+h])panel(m,x,Y,z,w,.055,c)
   const L=w/units
   for(let j=0;j<=units;j++){
     let u=x-w*.5+L*j
     panel(m,u,y,z+.01,.046,h,c)
     if(j<units)cross(m,u+.5*L,y+.07,z+.008,L-.026,h-.065,.034,c)
   }
 }
 function dormer(m,x,h,z,w,height){
   const u=w*.5
   panel(m,x,h,z,w,height,cream,6)
   m.tri([x-u,h+height,z],[x+u,h+height,z],[x,h+height+.44,z],cream,6)
   for(let s of [-1,1]){
     m.quad([x+s*u,h,z],[x+s*u,h+height,z],[x+s*u,h+height,z-2.8],[x+s*u,h,z-2.8],wine,25)
     m.quad([x+s*(u+.092),h+height,z+.118],[x,h+height+.51,z+.118],[x,h+height+.51,z-2.84],[x+s*(u+.092),h+height,z-2.84],ox,25,1,1)
     m.beam([x+s*(u+.09),h+height,z+.118],[x,h+height+.51,z+.118],.084,teak)
   }
   casement(m,x,h+.114,z+.026,w*.71,height-.157)
 }

 if(side)return sunny()

 // Across the tram tracks, keep a separate profile for each OSM outline.
 // A tiered parapet and projecting loggias carry the silhouette. Glazing,
 // switches, small grilles and pipework unload before the main facade.
 function sunny(){
   const six=side==='six',eight=side==='eight',tile=side==='tile',slab=side==='slab',
    court=side==='court',twin=side==='twentySeven'||side==='twentyNine',
    tall=side==='twentyNine',school=side==='gymnasium',shop=side==='music',
    corner=side==='corner',row=side==='ochre',kiosk=side==='ten',workshop=side==='repair'
   const step=school?3.017:corner?3.138:shop?3.005:twin?2.45:n>5?2.541:2.706
   const H=workshop?3.792:kiosk?3.396:step*n+(twin?1.037:.686)
   const pale=0xece7df,stone=0xbcbab6,ash=0x9a9d9f,concrete=0xc9cbc5,
    steel=0x57616b,blue=0x405978,navy=0x314d70,rust=0xe06038,grout=0x848382
   const col=six?0xa2bfcd:eight?0xdfd7cf:twin?0xe3e5e6:tile?0xd9d6c6:slab?0xbcbbad:court?0xedece2:
    school?0xe3c7a2:corner?0x984f3e:shop?0xd5d1ce:kiosk?0xebebdf:workshop?0xea9358:0xe9ceae
   const signs={six:'6',eight:'8',corner:'3',twentySeven:'27',twentyNine:'29',ten:'10'}
   const random=j=>rng((osm%93215)+241*j)
   // Original flat roof follows the entire chamfered polygon. Narrow vertical
   // panels are used for joints instead of full boxes on upper storeys.
   mount(door,m=>{
     m.at()
     const roof=t.length?t:p.length===8?[...p.slice(0,6),...p.slice(4,8),p[0],p[1]]:p
     for(let i=0;i<roof.length-5;i+=6)
       m.tri([roof[i],H,roof[i+1]],[roof[i+2],H,roof[i+3]],[roof[i+4],H,roof[i+5]],snow,3)
   })
   function strip(m,x,y,z,w,h,bars,c,mat=17){
     panel(m,x,y-.038,z-.008,w+.104,h+.087,0x383430)
     panel(m,x,y,z,w,h,0xc0c7ca,mat,bars>5?2:1,1)
     for(let k=0;k<=bars;k++)panel(m,x+w*(k/bars-.5),y,z+.015,.037,h,c)
     for(let Y of [y,y+h-.037])panel(m,x,Y,z+.022,w,.046,c)
   }
   function windowBay(m,x,y,z,w,h,r){
     const t=r()<.021?12:r()<.29?16:29+floor(r()*4)
     panel(m,x,y-.04,z-.013,w+.117,h+.124,0x494447)
     panel(m,x,y,z,w,h,t===12?0xffdfad:tint(pale,.86+r()*.217),t)
     if(y<8.5){
       m.flat(x,y,z+.046,w+.069,.191,0xdfdcd1)
       panel(m,x,y-.046,z+.14,w+.069,.054,stone)
     }
   }
   function unit(m,x,y,z){
     raised(m,x,y,z,.613,.451,.299,0xbfb8ac)
     disc(m,x+.085,y+.219,z+.314,.314,.157,iron,true)
     for(let i=0;i<5;i++)panel(m,x+.092,y+.113+i*.055,z+.323,.333,.013,stone)
     m.beam([x-.31,y+.067,z+.11],[x-.398,y+.15,z-.049],.043,pale)
   }
   function entrance(m,w=1.383){
     const metal=twin?steel:slab?0x505d58:school?0x9d8273:kiosk||shop||corner||row?white:blue
     if(shop||school||corner||row||kiosk)doorSet(m,0,.056,w,2.185,metal)
     else{
       raised(m,0,.04,.031,w+.259,2.228,.114,slate,21)
       panel(m,0,.086,.146,w,2.113,metal,10)
       panel(m,w*.243,.089,.161,.038,2.101,black)
       panel(m,-w*.086,1.175,.159,w*.479,.549,twin?0xb7bdca:0x525354,twin?17:10)
       m.box(w*.142,1.083,.195,.054,.308,.085,brass)
       raised(m,-w*.5-.234,1.149,.035,.161,.219,.095,black)
       for(let i=0;i<3;i++)panel(m,-w*.5-.234,1.18+i*.033,.132,.098,.018,stone)
       raised(m,0,.014,.036,w+.39,.113,.366,ash,21)
     }
     if(!corner){
       raised(m,0,2.274,.015,w+.745,.144,.875,school?wine:steel)
       m.flat(0,2.421,.453,w+.822,.898,snow,3)
       for(let s of [-1,1])m.beam([s*(w*.5+.227),2.279,.794],[s*(w*.5+.227),1.959,.022],.055,iron)
       panel(m,0,2.177,.335,.483,.077,0xecc88a,-1)
       m.glow(0,2.192,.386,.524,0xffc475)
     }
     if(signs[side])m.address(0,w*.5+.392,1.822,.04,.535,.331,signs[side],'#ecf2e7','#2c4965',0,'street')
   }
   function balcony(m,x,y,w,c,r,open=false){
     const z=.444,glass=!open&&r()<.86
     // Wedge-shaped reveal, dark soffit, solid spandrel, broken runs of
     // household glazing. The facade behind open loggias remains visible.
     m.flat(x,y+step-.127,z*.5,w+.08,z+.08,0x5e5960)
     for(let s of [-1,1]){
       let b=x+s*w*.5
       m.quad([b,y,.018],[b,y,z],[b,y+step,z],[b,y+step,.018],tint(c,.73))
     }
     panel(m,x,y,z,w,.822,c,6,w*.34,.417)
     panel(m,x,y+.765,z+.035,w+.067,.06,0xddd8ca)
     if(glass){
       const mat=r()<.23?30:17
       panel(m,x,y+.817,z-.026,w,step-.959,r()<.52?pale:0x9fa7ad,mat)
       for(let a of [-1,0,1])panel(m,x+w*a*.243,y+.825,z,.03,step-.938,mat===30?teak:pale)
     }else{
       panel(m,x,y+.818,.084,w,step-.947,0x504343)
       panel(m,x,y+.822,.097,w*.689,step-1.144,0x8e8782,31)
     }
     panel(m,x,y+step-.148,z+.011,w+.061,.162,stone)
   }
   function football(m,L){
     // An original, anonymous player on the 2018 tournament end wall.
     const sky=0x5dc5e6,red=0xe15542,shirt=0xf9e6c6,shade=0x428cb2
     panel(m,0,.353,.032,L,H-.72,sky,11,L/7,2)
     const w=L/4,h=(H-2.48)/8
     for(let i=0;i<4;i++)for(let j=0;j<8;j++){
       if((i+j)%2===0)panel(m,w*(i-1.5),.44+h*j,.041,w,h,i===0||i===3?red:0x629db5)
     }
     m.label(0,H-1.147,.069,L*.858,1.112,'Ч М  2018','#98483f','#69cce3',0,'glass')
     // Quantised strokes keep the painted figure legible through the fog.
     const path=(p,c,d,z)=>{for(let i=2;i<p.length;i+=2)line(m,p[i-2],p[i-1],p[i],p[i+1],z,d,c)}
     path([-.97,11,-.83,6.6,-1.45,4.92,-1.83,5.05],shade,.549,.062)
     path([-.75,11.43,-.65,7.24,-1.37,5.15,-1.829,5.05],shirt,.45,.064)
     path([.123,11.32,1.547,8.39,1.286,4.109,1.968,3.874],shade,.634,.067)
     path([.267,11.72,1.578,8.89,1.544,4.225,2.118,4.142],shirt,.424,.07)
     path([-.689,10.72,-.544,12.737,.333,13.188,1.458,11.015],shirt,1.211,.074)
     path([-2.33,16.425,-1.206,18.066,.695,18.55,2.21,17.549,1.52,15.711],shade,.448,.081)
     path([-2.33,16.776,-1.169,18.483,.618,18.753,2.061,17.719,1.413,16.118],shirt,.307,.083)
     m.quad([-1.094,13.016,.087],[.68,13.11,.087],[1.267,18.859,.087],[-.747,18.826,.087],shirt)
     m.tri([-1.094,13.016,.09],[.375,13.29,.09],[-.747,18.826,.09],shade)
     path([.21,18.49,.62,20.073],shirt,.549,.094)
     disc(m,.719,20.383,.097,1.067,1.343,shirt,true)
     disc(m,.598,20.96,.102,1.113,.746,shade)
     path([-.079,16.672,.626,16.846,.155,14.894],shade,.132,.093)
     disc(m,-1.892,3.071,.114,1.163,1.241,shirt,true,12)
     curve(m,-1.892,3.071,.12,1.147,1.241,.065,navy,true,12)
     disc(m,-1.91,3.169,.126,.461,.421,shade,true,5)
   }
   // The basketball court sees the stair screens, not the mural.
   // Their four square openings form a single full-height concrete grid.
   function screens(m,L,r){
     const n=3,d=L/n
     for(let k=0;k<n;k++){
       const x=(k-1)*d,w=d*.195
       raised(m,x,k===1?2.894:.358,.031,w,k===1?H-2.924:H-.388,.551,pale)
       for(let f=k===1?1:0;f<10;f++){
         const y=.582+step*f,t=f<5?0x89a9c5:0xd9e4ed
         panel(m,x,y,.611,w,2.496,t)
         panel(m,x,y+.318,.639,w*.828,1.821,0x263344)
         for(let q=-1;q<=1;q++)panel(m,x+w*q*.207,y+.315,.655,.105,1.834,t)
         for(let v of [.906,1.548])panel(m,x,y+v,.668,w*.846,.129,t)
       }
       raised(m,x,H-.118,.014,w+.219,.256,.683,steel)
       for(let a of [-1,1]){
         const u=x+a*d*.201
         raised(m,u,.465,.038,d*.192,H-.649,.236,0xc0d0da)
         for(let f=0;f<10;f++){
           const y=.734+f*step
           panel(m,u,y,.307,d*.187,1.58,r()<.166?0x60727d:white,29+floor(r()*4))
           panel(m,u,y-.247,.319,d*.195,.18,white)
           for(let v of [x+a*d*.359,x+a*d*.451]){
             if(!f&&abs(v)<1.718)continue
             panel(m,v,y-.181,.041,d*.098,2.536,(f+k)%3?0xcadbe7:0x9dbbd1)
             windowBay(m,v,y,.079,d*.076,1.364,r)
           }
         }
       }
     }
   }
   function stairs(m,e,axes){
     const {x,z,a,L}=e
     const grade=u=>relief.grade(x+u*cos(a),z-u*sin(a))-ground
     courtElevation(m,{osm,axes,w:L,h:H,n,grade,paint:col,accent:0x8a948e,variant:tile?2:court?0:1,service:e===door})
     for(let [q,[,u]] of axes.entries()){
       if(tile){
         // Centre the concrete ring screens over the mapped door axes.
         const screen=atlas.art?.('oktyabrskaya-screen',paintRings)??6
         const w=2.576
         raised(m,u,step+.153,.011,w,H-step+.207,.562,0xab9a84,6)
         panel(m,u,step+.293,.592,w,H-step-.209,pale,screen,1,8)
         raised(m,u,H+.138,.005,w+.166,.123,.798,snow)
       }
       m.box(u,H+.299,-1.074,court?1.373:2.181,.692,1.373,ash,21)
       m.box(u,H+.632,-1.074,court?1.494:2.357,.14,1.464,steel)
       if(!court)continue
       for(let f=1;f<5;f++){
         const y=f*step+.428,X=u+(q%2?1.823:-1.823)
         const c=(f+q)%3===1?0x80939a:0xaa9f8d
         m.flat(X,y,.316,1.605,.617,stone)
         panel(m,X,y,.621,1.604,.688,c,10)
         for(let t of [-1,1])m.quad([X+t*.802,y,.028],[X+t*.802,y,.619],[X+t*.802,y+.69,.619],[X+t*.802,y+.69,.028],c)
         m.flat(X,y+.71,.619,1.63,.092,snow)
       }
     }
   }
   function soviet(m,L,j,r){
     if(six&&j===2){screens(m,L,r);return}
     if(L<8.5){
       if(six&&j===3)football(m,L)
       if(eight&&j===3)for(let s of [-1,1])panel(m,s*L*.388,.351,.038,L*.179,H-.513,s===1?steel:ash,6,1,H*.15)
       if(tile)for(let y of [6.82,19.995])panel(m,0,y,.034,L,.659,0x57736f)
       if(slab){
         for(let l=0;l<n;l++)balcony(m,j===1?-.61:.61,l*step+.317,L*.561,concrete,r,l===5)
       }
       if(court){
         panel(m,0,.367,.046,L,H-.562,0xd3dadb,6)
         panel(m,0,H-1.267,.067,L,.061,ash)
       }
       return
     }
     const count=six?21:eight?18:tile?Math.round(L/2.06):court?18:12,d=L/count
     const bays=six?[0,1,6,7,13,14,19,20]:eight?[0,1,7,8,9,10,16,17]:tile?[2,3,7,8,13,14,18,19]:court?[1,4,7,10,13,16]:[1,2,5,6,9,10]
     const isFront=six?j===0:eight?j===2:court?j===1:slab?j===2:j===5
     if(!six)for(let l=1;l<n;l++){
       const seam=l*step+.304
       panel(m,0,seam,.024,L,.043,slab&&l<6?steel:grout)
     }
     for(let i=0;i<count;i++){
       const x=d*(i+.5-count/2),glazed=bays.includes(i)
       if((slab||court)&&i%3===0)panel(m,x-d*.5,.373,.027,.039,H-.562,grout)
       if(six){
         panel(m,x,.344,.026,d-.012,H-.474,glazed?navy:i%3===1?0x92acbc:0x96bac7,6,d*.24,H*.18)
         if(glazed)panel(m,x-d*.494,.31,.05,.083,H-.466,0x25364e)
       }
       if(eight&&glazed)panel(m,x,.358,.031,d,H-.561,i%2?0xd4cdc3:0xc2bbb3,6,.426,H*.19)
       if(tile&&i%5===1)panel(m,x,.411,.036,d,H-.626,0xc0c0b9,6,.463,H*.144)
       for(let l=0;l<n;l++){
         const y=.328+l*step
         if(!l&&edges[j]===door&&abs(x)<1.894)continue
         if(l&&glazed){
           if(six){
             panel(m,x,y+.164,.078,d-.051,2.214,r()<.381?0x7d8ba5:0x536d8e,r()<.432?16:17)
             panel(m,x,y+.836,.088,d-.03,.041,navy)
           }else if(eight&&isFront){
             // The white and blush crenellations surround a row of balconies.
             const open=r()<.227
             panel(m,x,y+.257,.075,d-.214,1.825,open?0x584c42:0xc4c7cc,open?10:r()>.5?16:29)
             if(!open)panel(m,x,y+.481,.096,.056,1.594,white)
             const c=r()<.42?pale:0xd7d5d3
             panel(m,x,y,.142,d,.377,c)
             for(let s of [-1,1]){
               const b=x+s*d*.5
               m.tri([b,y+.36,.142],[b-s*.327,y+.36,.142],[b,y+.691,.142],c)
             }
             m.flat(x,y+.382,.129,d,.323,pale)
           }else if(eight&&l>2){
             // The upper return faces the court. Keep the two faces of
             // the slab and glass, using the existing window texture.
             const c=r()<.86?pale:ash
             panel(m,x,y,.438,d-.065,.829,c,6)
             panel(m,x,y+.823,.411,d-.071,step-.936,0xb6c1cb,17)
             panel(m,x,y+.822,.448,.048,step-.937,c)
             m.flat(x,y+step-.112,.218,d-.035,.445,stone)
             for(let sign of [-1,1]){
               const u=x+sign*(d-.065)*.5
               m.quad([u,y,.03],[u,y,.438],[u,y+step,.438],[u,y+step,.03],stone,6)
             }
           }else balcony(m,x,y,d-.065,court?0x99978c:tile?0xd4d4ca:stone,r,court&&r()<.21)
         }else{
           let w=i%4===0?.978:d*.665
           if(eight&&l>3)panel(m,x,y+.316,.073,w,1.324,pale,29+floor(r()*4))
           else windowBay(m,x,y+.316,.073,w,court?1.361:1.324,r)
           if(eight&&isFront&&l>1)panel(m,x,y+.317,.091,.044,1.321,pale)
           if(slab&&i%3===2)panel(m,x,y+.316,.112,.033,1.328,pale)
           if(court&&l>0)panel(m,x,y+.316,.092,.044,1.364,pale)
         }
       }
     }
     if(isFront&&eight){
       for(let k of [-1,0,1]){
         const x=k*L*.324
         m.box(x,H+.352,-1.57,2.193,.721,2.202,stone,11)
         m.flat(x,H+.737,-1.57,2.287,2.282,snow)
       }
       for(let i=0;i<count;i++)panel(m,(i+.5-count/2)*d,H-.582,.037,d-.091,.217,iron)
     }
     if(isFront&&six){
       for(let i of [1,6,14,19]){
         let x=(i+.5-count/2)*d
         m.box(x,H+.432,-1.621,2.365,.891,2.213,steel,10)
       }
     }
     if(tile||court||slab)for(let i=0;i<Math.floor(L/11);i++){
       const x=L*((i+.389)/Math.floor(L/11)-.5)
       m.box(x,H+.299,-1.074,1.786,.692,1.373,ash,21)
       m.box(x,H+.632,-1.074,1.947,.14,1.464,steel)
     }
   }
   function modern(m,L,j,r){
     const river=tall?7:5,core=tall?[5,1]:[3],top=H-.479
     if(j===river||j===0||(j===1&&L>12)){
       const left=0x647489,right=0xe6e6e2
       // The bright orange return separates each pair of glazed volumes.
       if(j===river)for(let side of [-1,1])panel(m,side*L*.447,2.603,.333,L*.091,H-2.807,rust,11,1,7)
       for(let s of [-1,1]){
         let w=L*.328,x=s*L*.324
         const part=s<0?left:right
         raised(m,x,2.821,-.037,w,top-2.792,.357,part)
         for(let l=1;l<n;l++){
           const y=.378+l*step
           if(l===1)panel(m,x,y-.218,.328,w,.199,steel)
           // Two-tone chamfered concrete balconies above the shop band.
           const c=(s>0)===(l>n-5)?right:left
           const profile=[[-w/2,.287],[-w/2+.352,.702],[w/2-.352,.702],[w/2,.287]]
           for(let i=0;i<3;i++){
             const [a,z]=profile[i],[b,t]=profile[i+1]
             const A=[x+a,y,z],B=[x+b,y,t]
             m.quad(A,B,[x+b,y+.843,t],[x+a,y+.843,z],i===1?c:tint(c,.871))
             if(l<3)m.quad([x+a,y+.851,z],[x+b,y+.851,t],[x+b,y+.851,.23],[x+a,y+.851,.23],pale)
             if(i!==1){
               m.quad([x+a,y+.827,z],[x+b,y+.827,t],[x+b,y+step,t],[x+a,y+step,z],0x526576,16)
             }
           }
           if(r()<.149)windowBay(m,x,y+.872,.397,w*.69,1.281,r)
           else panel(m,x,y+.837,.685,w-.63,step-.788,r()<.36?0xb7c7d9:0xe1e7eb,r()<.61?16:31)
           panel(m,x,y-.082,.714,w-.574,.121,steel)
           if(j===river)for(let sign of [-1,1])panel(m,x+sign*w*.14,y+.842,.708,.053,step-.907,white)
         }
         raised(m,x,top-.713,.267,w,.284,.469,part)
       }
       panel(m,0,.331,.033,L*.317,top-.1,j===river?rust:0xd9dfe2)
       panel(m,-L*.068,3.126,.04,L*.105,top-3.171,j===river?0xd0633c:0xa6aeb8)
       for(let l=1;l<n;l++){
         const y=.889+l*step
         for(let s of [-1,1])windowBay(m,s*L*.067,y,.076,s>0?.71:.584,1.279,r)
       }
       strip(m,-L*.296,.461,.089,L*.29,1.89,4,steel)
       strip(m,L*.296,.461,.089,L*.29,1.89,4,steel)
       raised(m,0,H-.487,.011,L+.11,.592,.213,steel)
       return
     }
     const accent=core.includes(j)||j===4
     if(accent)raised(m,0,.334,.026,L*.686,H+.555,.167,rust)
     const count=L>6.8?3:2
     for(let i=0;i<count;i++){
       const x=L*(i+.5-count/2)/(count+.94),w=min(L/(count+1.47),1.079)
       const z=accent?.228:.056
       if(accent)panel(m,x,.358,z-.021,w+.134,H-.97,i%2?0xa9a7a5:0x8f9eae)
       for(let l=0;l<n;l++){
         if(l===0&&edges[j]===door&&abs(x)<1.407)continue
         const y=.777+l*step
         if(l<3)windowBay(m,x,y,z,w,1.355,r)
         else panel(m,x,y,z,w,1.355,pale,29+floor(r()*4))
       }
     }
     if(accent){
       raised(m,0,H+.699,.011,L*.714,.228,.273,steel)
       for(let y=step+.243;y<H-.588;y+=step)panel(m,0,y,.237,L*.683,.083,0xc07e55)
       for(let a of [-1,1])raised(m,L*.363*a,.271,.019,.082,H-.349,.171,steel)
     }
   }
   function paintRings(ctx,S){
     const R=rng(5658),w=S/4
     ctx.fillStyle='#a49783';ctx.fillRect(0,0,S,S)
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=w*(j+.5)/2,y=w*(i+.5)/2,r=w*((i+j)%2?.326:.137)
       const g=ctx.createRadialGradient(x+2,y+2,1,x,y,r)
       for(let [t,c] of [[0,'#1b2428'],[.47,'#18191d'],[.624,'#48403b'],[.764,'#c9b394'],[.829,'#66574a'],[1,'#aa9a81']])g.addColorStop(t,c)
       ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()
     }
     for(let i=0;i<4700;i++){
       ctx.fillStyle=R()<.457?'#bbaa9750':'#21221a42';ctx.fillRect(R()*S,R()*S,1+R()*2,1+R()*2)
     }
   }
   function gym(m,L,j,r){
     const front=j===1,sections=front?16:Math.ceil(L/2.57),d=L/sections
     if(j===2){
       // The north wing faces Solnechny. Both rows of tall hall windows
       // and the rounded stair at the joint read from across the boulevard.
       const x=-L*.086
       panel(m,0,.395,.034,L,3.021,0x803c37)
       panel(m,L*.174,3.389,.035,L*.652,2.991,0xd96e56)
       panel(m,-L*.302,3.382,.039,L*.394,5.91,0xf2e5ca)
       for(let i=0;i<9;i++){
         const a=L*(-.475+i*.0418)
         for(let h of [1.223,5.038]){
           strip(m,a,h,.084,1.142,3.179,2,white,16)
           panel(m,a,h+1.431,.129,1.132,.075,white)
         }
       }
       raised(m,x,.359,.044,2.345,H-.341,.292,0x963c3b)
       disc(m,x,H-.007,.404,2.387,1.131,slate)
       curve(m,x,H-.007,.435,2.478,1.176,.126,pale)
       for(let f=0;f<3;f++)strip(m,x,.989+step*f,.405,1.811,1.833,2,white,16)
       for(let i=0;i<8;i++){
         const a=L*(.041+i*.06)
         for(let f=0;f<3;f++)if(f||i!==5)windowBay(m,a,1.226+f*step,.098,1.476,1.679,r)
       }
       doorSet(m,L*.341,.076,1.587,2.427,wine)
       raised(m,L*.341,2.549,.037,2.238,.131,.774,wine)
       m.label(L*.179,3.116,.123,6.127,.615,'ГИМНАЗИЯ № 22','#e4e6ed','#863e32',0,'glass')
       return
     }
     panel(m,0,.371,.038,L,1.114,wine,7,L/2,.619)
     for(let i=0;i<sections;i++){
       const x=(i+.5-sections/2)*d
       if(front&&(i===1||i===11)){
         raised(m,x,.344,.022,d*1.03,H-.357,.394,0x854430)
         disc(m,x,H-.017,.409,d*1.079,1.102,slate)
         curve(m,x,H-.017,.453,d*1.094,1.108,.109,stone)
         for(let l=0;l<3;l++){
           strip(m,x,l*step+.652,.44,d*.646,2.369,2,white,16)
           panel(m,x,l*step+2.457,.473,d*.633,.048,white)
         }
         fan(m,x,step*2+3.031,.454,d*.647,1.304,white)
         continue
       }
       if(front&&i>3&&i<9)panel(m,x,.288,.049,d,6.65,0xac5d48,6,d*.196,1.113)
       for(let l=0;l<3;l++){
         if(front&&l===0&&(abs(x)<1.618||i===4))continue
         windowBay(m,x,l*step+.953,.07,d*.697,1.689,r)
         panel(m,x,l*step+2.246,.092,d*.715,.058,pale)
       }
     }
     if(front){
       m.label(-4.922,3.246,.153,5.953,.734,'ГИМНАЗИЯ № 22','#e4e6ed','#863e32',0,'glass')
       raised(m,0,H-.143,-.091,L+.29,.182,.519,0x674944)
       panel(m,0,H+.024,.429,L+.296,.064,white)
       for(let s of [-1,1]){
         const u=s*(L/2-.229)
         m.box(u,H*.49,.236,.119,H,.152,steel)
         m.beam([u,.443,.243],[u,.158,.568],.13,steel)
       }
       const x=(4.5-sections/2)*d
       doorSet(m,x,.048,1.892,2.263,white)
       raised(m,x,2.432,.032,2.477,.229,1.189,wine)
     }
     if(j===1||j===2)for(let f of [-.23,0,.23])m.box(f*L,H+1.512,-3.872,1.203,1.752,.81,teak,7)
   }
   function offices(m,L,j){
     if(L<3.12)return
     if(corner){
       for(let s of [-1,1]){
         let x=s*L*.227,w=L*(s===(j===1?1:-1)?.362:.241)
         panel(m,x,3.205,.044,w+.647,H-3.526,0x704739,10)
         for(let t of [-1,1])raised(m,x+t*(w*.5+.333),3.166,.021,.129,H-3.391,.153,cream)
         for(let i=1;i<4;i++){
           strip(m,x,.612+i*step,.084,w,1.95,w>2.91?5:3,iron,16)
           panel(m,x,1.927+i*step,.109,w,.056,iron)
           panel(m,x,.517+i*step,.111,w+.052,.067,pale)
         }
       }
       raised(m,0,3.173,.043,L,.176,.183,white)
       if(j===0||j===1){
         const x=j===0?-L*.288:L*.288
         raised(m,x,.172,.028,L*.414,3.141,.053,pale)
         strip(m,x,.244,.117,L*.358,2.871,6,iron,17)
         panel(m,x,2.409,.163,L*.366,.057,slate)
       }
       if(j===1)strip(m,-L*.31,1.402,.083,1.412,.521,2,ash)
       if(j===2||j===3)for(let s of [-1,1])strip(m,s*L*.233,.621,.043,L*.266,1.862,3,steel)
       return
     }
     if(kiosk){
       if(j===1){
         panel(m,0,.352,.036,L,H-.612,0x9eb8ce,11,3,1)
         raised(m,L*.434,.163,.069,.481,3.239,.261,steel)
         raised(m,0,3.102,.045,L,.287,.179,slate)
         for(let x of [-1.184,1.184])m.box(x,H+.276,-.919,.717,.58,.679,ash,10)
       }
       if(j!==4&&j!==0&&j!==1)return
       const count=Math.floor(L/2.886)
       for(let i=0;i<count;i++){
         let x=(i+.5-count/2)*(L/count)
         if(j===0&&abs(x)<1.558||j===4&&abs(x+3.391)<1.476)continue
         strip(m,x,.475,.073,L/count*.845,1.882,3,white)
       }
       if(j===4){
         doorSet(m,-3.391,.068,1.418,2.196,white)
         raised(m,0,2.406,.056,L*.692,.642,.117,0x8e3056)
         m.label(0,2.748,.187,6.573,.472,'ТОРГОВЫЙ ЦЕНТР','#f5e1e4','#85234b',0,'shop')
         for(let s of [-1,1])raised(m,s*L*.365,.146,.039,.693,4.817,.261,pale)
       }
       return
     }
     const front=j===3||j===2
     if(j===3){
       panel(m,-L*.34,.223,.031,L*.318,H-.416,0xc17a5b,6)
       strip(m,-L*.282,.427,.052,2.271,H-.817,3,pale)
       for(let i=1;i<3;i++)panel(m,-L*.282,i*step+.103,.078,2.286,.216,stone)
       doorSet(m,.341,.052,1.431,2.196,white)
       m.label(.33,6.041,.137,2.262,.541,'ФИТНЕС','#38734a','#c6d8bc',0,'glass')
     }
     const count=Math.max(2,Math.floor(L/2.187)),d=L/count
     for(let i=0;i<count;i++){
       if(j===3&&!i)continue
       const x=d*(i+.5-count/2)
       if(j===3?i>1:edges[j]!==door||abs(x)>1.424)strip(m,x,.351,.117,d*.935,1.928,2,white)
       for(let l=1;l<3;l++)casement(m,x,.527+l*step,.058,d*.536,1.431,wine,16)
       if(front&&i===count-1)unit(m,x-.046,5.196,.128)
     }
     if(j===2){
       m.label(.622,2.733,.185,4.704,.624,'МУЗЫКАЛЬНЫЙ САЛОН','#eeeeee','#363437',0,'shop')
     }
   }
   function repairs(m,L,j){
     if(j===0||j===2){
       const w=L/3
       for(let i=-1;i<=1;i++){
         const x=i*w
         m.tri([x-w*.5,H,.07],[x+w*.5,H,.07],[x,H+1.142,.07],0xe89652)
         for(let s of [-1,1]){
           const a=[x+s*(w*.5+.053),H-.048,.317],b=[x,H+1.218,.317]
           m.beam(a,b,.136,teak)
           m.quad(a,b,[b[0],b[1],-3.947],[a[0],a[1],-3.947],0x835032,25)
         }
         if(!i&&edges[j]===door)continue
         strip(m,x,.49,.055,2.561,1.688,4,wine)
         raised(m,x,2.424,.072,3.051,.586,.172,0xa46e43,8)
       }
     }
     if(j===1){
       m.tri([-L*.5,H,.319],[L*.5,H,.319],[0,H+1.353,.319],0xb5774b)
       for(let s of [-1,1]){
         let a=[s*(L*.5+.086),H,.391],b=[0,H+1.473,.391]
         m.beam(a,b,.137,teak)
         m.quad(a,b,[0,H+1.473,-1.62],[a[0],H,-1.62],0x835032,25)
       }
       raised(m,.933,2.153,.062,1.098,1.892,.119,teak,8)
       raised(m,.966,2.087,.014,1.342,.133,.516,slate)
       for(let k=0;k<11;k++)raised(m,-2.681+k*.268,.047+k*.19,.043,.296,.073,.491,slate)
       for(let h of [0,.781])m.beam([-2.856,.029+h,.538],[.354,2.15+h,.538],.072,iron)
       for(let k=0;k<5;k++)panel(m,-2.686+k*.653,.142+k*.436,.541,.041,.777,teak)
     }
     panel(m,0,2.025,.049,L,.132,cream)
   }
   function block(m,L,j,r){
     const count=L>10?21:4,d=L/count
     for(let i=0;i<count;i++){
       let x=(i+.5-count/2)*d,bay=i%6===0
       const c=i<5?0xc99a69:i>15?0xdc9964:i<8?0xbf876f:0xe9ddd2
       panel(m,x,3.057,.031,d,H-3.143,c,11,d*.168,H*.151)
       if(bay)raised(m,x,3.026,.038,d,H-3.205,.391,0xd7d3bf)
       for(let l=1;l<n;l++){
         const y=l*step+.731
         if(!bay){
           if(l===1)panel(m,x,y-.227,.052,d*.816,2.06,0x966343)
           windowBay(m,x,y,.087,d*.696,1.586,r)
         }else{
           const mat=r()<.194?12:16
           if(l===1)strip(m,x,y-.069,.453,d*.913,1.913,3,white,mat)
           else{
             // Keep the continuous mullions on the distant upper bays.
             panel(m,x,y-.069,.453,d*.913,1.913,white,mat)
             panel(m,x,y-.069,.473,.051,1.913,pale)
           }
           panel(m,x,y+.572,.479,d,.062,pale)
         }
       }
       if(j===1&&i%6===2&&abs(x)>1.906){
         doorSet(m,x,.061,1.412,2.249,slate)
         raised(m,x,2.366,.059,2.13,.14,.759,iron)
         m.flat(x,2.521,.399,2.17,.838,snow)
       }else if(j===1){
         if(edges[j]!==door||abs(x)>1.906)strip(m,x,1.081,.061,d*.609,1.061,2,white)
       }else if(edges[j]!==door||abs(x)>1.906)strip(m,x,.274,.061,d*.904,2.117,3,white)
     }
     raised(m,0,2.478,.038,L,.716,.129,0x895451,6)
     if(j===3)for(let i of [-1,1])doorSet(m,i*8*d,.083,1.321,2.237,slate)
   }
   // The L-shaped school uses two hipped roof spans on a continuous deck.
   // Split the north side at the inner corner instead of crossing the yard.
   if(school){
     const [,,c,d,,f]=points,u=d[0]-c[0],v=d[1]-c[1]
     const q=((f[0]-c[0])*u+(f[1]-c[1])*v)/(u*u+v*v)
     points.push([c[0]+u*q,c[1]+v*q])
     cover([1,2,6,0],H,2.446,.159,0xa74634)
     cover([6,3,4,5],H,2.321,.187,0x954438)
   }
   for(let j=0;j<edges.length;j++){
     const e=edges[j]
     mount(e,(m,L)=>{
       const r=random(j)
       face(m,L,H,col,workshop?0xa05642:row?0x825449:0,workshop?2.16:3.114,corner?7:twin||kiosk||school||shop||six||tile?11:6)
       cap(m,L,H,school?teak:steel)
       const axes=courtAxes(osm,j)
       if(axes.length){stairs(m,e,axes);return}
       if(twin)modern(m,L,j,r)
       else if(school)gym(m,L,j,r)
       else if(row)block(m,L,j,r)
       else if(workshop)repairs(m,L,j)
       else if(corner||shop||kiosk)offices(m,L,j)
       else soviet(m,L,j,r)
       if(e===door)entrance(m,school?1.934:1.393)
     })
     if(e.L>7&&!courtAxes(osm,j).length)mount(e,(m,L)=>{
       const r=random(j+24)
       let x=L*.5-.216
       m.box(x,H*.488,.111,.103,H*.972,.131,ash,10)
       m.beam([x,.406,.115],[x,.236,.396],.099,steel)
       if(e===door){
         const x=1.392
         raised(m,x,1.21,.021,.517,.352,.037,0xb7b5a3)
         for(let k=0;k<3;k++)panel(m,x,1.291+k*.081,.072,.288+r()*.117,.027,black)
       }
       if((slab||court||corner)&&j%2)unit(m,L*.308,step*2.084,.091)
     },true)
   }
   if(eight||school||twin||row||corner)light(door,0,2.271,.863,4.264,0xffcb95)
   return true
 }

 if(station){
   // Red-brick arches, two half-timbered storeys and a tall central bay on
   // Oktyabrskaya. The opposite gable is shared with the taller hotel.
   const h=7.61
   cover([3,0,1,2],h,2.52)
   for(let j of [0,2])mount(edges[j],(m,L)=>{
     face(m,L,h,butter,brick,3.226)
     if(j===0)return
     for(let i of [-1,1]){
       m.beam([i*L/2,h,.076],[0,h+2.52,.076],.148,teak)
       for(let y of [3.71,5.87])casement(m,i*1.35,y,.03,.81,1.29,teak)
     }
     m.box(0,8.85,.042,.152,2.65,.162,teak)
   })
   for(const j of [1,3]){
     const e=edges[j],front=j===1
     mount(e,(m,L)=>{
       face(m,L,h,butter,brick,3.212)
       const stride=L/9
       for(let i=-4;i<=4;i++){
         const x=i*stride
         if(i!==0||front){
           if(i===-3&&front)doorSet(m,x,.022,1.17,2.178)
           else casement(m,x,.592,.034,1.086,1.531,teak,17,true)
           fan(m,x,2.143,.085,1.09,.301,teak)
           for(let b=0;b<8;b++){
             const p=(u,d)=>[x+(.62+d)*cos(PI*u/8),2.13+(.366+d)*sin(PI*u/8),.085]
             m.quad(p(b+.037,0),p(b+.962,0),p(b+.962,.178),p(b+.037,.178),b%2?0xa6604c:0xbf7661)
           }
         }
         if(!front&&!i)continue
         for(let y of [3.723,5.933]){
           casement(m,x-.204,y,.046,.928,1.26,teak,i===-1&&y>5?12:(i+2)%3?16:31)
           if((i%3||i===0)&&i!==4)cross(m,x+.618,y-.025,.056,.572,1.313,.057,teak)
           panel(m,x+.303,y-.106,.073,.064,1.58,teak)
         }
       }
       for(let i=0;i<10;i++)panel(m,(i-4.5)*stride,3.179,.053,.08,4.405,teak)
       for(let y of [3.584,5.049,5.437,5.834,7.287])panel(m,0,y,.041,L,.07,teak)
       raised(m,0,h-.134,-.04,L+.099,.162,.384,teak)
       for(const y of front?[3.16]:[3.16,5.413]){
         m.quad([-L/2,y,.717],[L/2,y,.717],[L/2,y+.282,0],[-L/2,y+.282,0],earthen,25,L*.55,.56)
         m.box(0,y-.045,.721,L+.053,.107,.099,teak)
       }
       if(!front){
         // Projecting Flemish-brick clock bay. Ridge runs into the main roof.
         const r=1.472
         raised(m,0,2.978,.053,r*2,5.261,.65,brick,7)
         for(let s of [-1,1])raised(m,s*1.292,0,.038,.36,3.015,.484,brick,7)
         m.tri([-r,8.239,.704],[r,8.239,.704],[0,10.152,.704],brick,7)
         for(let s of [-1,1]){
           m.quad([s*(r+.138),8.214,.939],[0,10.195,.939],[0,10.195,-3.56],[s*(r+.138),8.214,-3.56],ox,25,1.55,1.997)
           m.beam([s*(r+.15),8.212,.942],[0,10.214,.942],.128,teak)
           casement(m,s*.425,6.51,.715,.49,.905,teak,32)
           disc(m,s*.425,7.406,.749,.51,.241,cream)
           lantern(m,s*1.054,2.376,.842)
         }
         disc(m,0,8.584,.736,.914,.457,white,true,16)
         curve(m,0,8.584,.746,.913,.456,.062,brass,true,16)
         line(m,0,8.58,0,8.874,.755,.044,black)
         line(m,0,8.58,.211,8.432,.756,.043,black)
         m.label(0,5.85,.738,2.551,.592,'РЕЧНОЙ ВОКЗАЛ','#4a2d1f','#e3b478',0,'wood')
         casement(m,0,3.427,.724,1.267,1.473,teak,16,true)
         fan(m,0,4.924,.768,1.241,.301,teak)
         doorSet(m,0,.028,1.714,2.39)
         fan(m,0,2.521,.194,1.81,.462,teak)
         // The upper inscription leaves the frame on the last few steps.
         raised(m,0,2.468,.258,1.94,.377,.292,teak,8)
         m.label(0,2.658,.566,1.851,.322,'РЕЧНОЙ ВОКЗАЛ','#4a2d1f','#e3b478',0,'wood')
       }else{
         for(let s of [-1,1])m.box(s*1.03,5.314,.153,.127,4.676,.321,teak)
         m.box(-3.41,h+1.909,-2.085,.61,1.631,.778,brick,7)
         raised(m,-3.41,10.211,-2.526,.823,.157,.913,wine)
       }
     })
     mount(e,(m,L)=>{
       for(let i=1;i<=26;i++){
         const a=(i/27-.5)*L
         m.beam([a,2.84,.045],[a,3.167,.646],.08,teak)
         m.beam([a,h-.318,.028],[a,h-.062,.344],.072,teak)
       }
       if(front){
         for(let i of [-3.5,-1.5,1.5,3.5])lantern(m,i*L/9,2.295,.197)
         m.label(-4.996,2.769,.153,2.133,.347,'ISOLA','#f6e5bb','#304037',0,'wood')
       }
     },true)
   }
   light(edges[1],-5.884,2.37,.77,5.28,0xffc785)
   light(edges[3],1.213,2.273,1.16,4.87,0xffc680)
   return true
 }
 if(skipper){
   const H=10.72,rise=2.724
   cover([3,0,1,2],H,rise)
   for(let j of [1,3])mount(edges[j],(m,L)=>{
     face(m,L,H,cream)
     if(j===3)return
     // A hand-drawn wall panel, mapped as one sheet up to the apex.
     const art=atlas.art?.('fish-mural',paintHarbour)??6
     const bottom=2.028
     const pts=[[-L/2,bottom],[L/2,bottom],[L/2,H],[0,H+rise],[-L/2,H]]
     for(const i of [0,1,2,0,2,3,0,3,4]){
       const [x,y]=pts[i]
       m.point([x,y,.039],0xfff1de,art,clamp(.5+x/L,.006,.994),clamp(1-(y-bottom)/(H+rise-bottom),.006,.994))
     }
     for(const s of [-1,1]){
       m.beam([s*(L/2+.188),H-.082,.153],[0,H+rise+.042,.153],.141,teak)
       m.box(s*(L/2-.078),H*.5,.135,.119,H,.131,teak)
     }
     // Shallow winter terrace, kept inside the collision tolerance.
     raised(m,0,.017,.024,L-.173,2.684,.181,0x535953,10)
     for(let i=-2;i<=2;i++){
       panel(m,i*1.235,.16,.223,1.204,2.389,0xc0ad91,17.18,i%2?-1:1)
       m.box(i*1.235-.607,1.44,.221,.044,2.51,.056,teak)
     }
     m.box(0,2.728,.158,L,.116,.652,iron)
     for(const s of [-1,1])m.glow(s*1.745,2.545,.406,.951,0xf5b66d)
   })
   light(edges[1],.41,3.779,2.235,8.43,0xffba70)
   for(let j of [0,2]){
     const front=j===2,e=edges[j]
     mount(e,(m,L)=>{
       const stride=L/4
       face(m,L,H,0xefd9b7)
       for(let i=0;i<4;i++){
         const x=(i-1.5)*stride
         for(let s of [-1,1]){
           const a=x+s*stride*.5
           m.beam([a,H,.129],[x,H+rise+.056,.129],.11,black)
           m.quad([a,H,.102],[x,H+rise,.102],[x,H+rise,-3.3],[a,H,-3.3],ox,25,1.48,1.81)
           if(s===1||!i)raised(m,a,.04,-.038,.106,H,.139,teak)
           panel(m,x+s*stride*.291,2.86,.043,.075,H-1.751,teak)
           panel(m,x+s*stride*.092,2.81,.06,.063,H-.596,teak)
           for(const [jj,y] of [3.11,5.513,7.884].entries()){
             casement(m,x+s*stride*.193,y,.077,.572,1.301,teak,i===2&&s>0&&jj===1?12:(i+jj+s)%3?16:32)
             if(!front){
               line(m,x+s*stride*.275,y-.43,x+s*stride*.47,y+.389,.09,.062,teak)
               if(s>0)cross(m,x,y-.458,.043,.528,1.109,.054,teak)
               panel(m,x,y-.508,.079,stride,.07,teak)
               panel(m,x,y+1.334,.08,stride,.072,teak)
             }
           }
         }
         m.tri([x-stride*.5,H,.011],[x+stride*.5,H,.011],[x,H+rise,.011],cream,6)
         for(const y of [9.897,10.89,11.741]){
           const w=y<=H?stride:stride*(1-(y-H)/rise)
           panel(m,x,y,.066,w,.077,teak)
         }
         cross(m,x,9.917,.085,.51,.929,.077,teak)
         panel(m,x,11.726,.066,.075,1.693,teak)
         casement(m,x,10.936,.093,.494,.757,teak,32)
         if(front&&i>0){
           for(let y of [3.07,5.481]){
             raised(m,x,y-.18,0,1.956,.167,.495,teak)
             railing(m,x,y,.481,1.927,.648,teak,3)
             for(let s of [-1,1])m.beam([x+s*.917,y+.637,.503],[x+s*.917,y+.637,.082],.063,teak)
             m.box(x,y+.623,.504,1.951,.118,.123,earthen)
             m.flat(x,y+.694,.504,1.992,.131,snow)
           }
         }
         if(!front&&i<3){
           for(let s of [-1,1])casement(m,x+s*.61,.541,.052,.77,1.312,teak,16,true)
           for(let b of [.295,2.369])panel(m,x,b,.039,stride,.085,teak)
         }
       }
       panel(m,0,2.716,.072,L,.121,teak)
       if(front){
         for(let i=-3;i<=3;i++){
           if(i===0){doorSet(m,0,.044,1.424,2.327);continue}
           panel(m,i*1.619,.158,.062,1.588,2.262,i===1?0xc0a067:0xc9ac8c,17.18,i%2?-1:1)
           for(let s of [-1,1])panel(m,i*1.619+s*.652,.171,.09,.257,2.24,0xab8559,5)
         }
         const w=L/2+.022
         m.quad([-w,2.435,1.129],[w,2.435,1.129],[w,2.793,0],[-w,2.793,0],ox,25,4,.63)
         m.box(0,2.365,1.136,L+.124,.143,.152,cream)
         m.label(0,2.423,1.226,2.885,.324,'РЫБНЫЙ КЛУБ','#e4bc83','#4b2c25',0,'wood')
         for(let i=-3;i<=3;i++)m.beam([i*1.634,2.42,1.08],[i*1.634,2.044,.076],.064,teak)
       }else{
         const x=stride*1.5
         doorSet(m,x,.046,1.639,2.237)
         raised(m,x,2.405,.012,2.937,.305,1.026,teak,8)
         for(let s of [-1,1]){
           m.box(x+s*1.287,1.212,.241,.124,2.418,.374,teak)
           lantern(m,x+s*.975,1.686,.202)
         }
         m.label(x,2.586,1.053,2.735,.499,'ШКИПЕРСКАЯ','#482e20','#cfae88',0,'wood')
         railing(m,x,2.695,.958,2.825,.616,teak,4)
       }
     })
   }
   return true
 }

 // Original sepia harbour illustration. All hatching, rigging, lettering and
 // reflections share one atlas layer with a single set of mip levels.
 function paintHarbour(c,S){
   c.scale(S/256,S/440)
   const R=rng(1307),ink='#69371e',warm='#b77d49',paper='#f2d69f'
   const path=(d,col=ink,w=1,fill='')=>{
     const v=new Path2D(d)
     if(fill){c.fillStyle=fill;c.fill(v)}
     if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(v)}
   }
   const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
   const at=(x,y,r,s,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
   const line=(x,y,u,v,col,w=1)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
   const disk=(x,y,r,col,stroke=false)=>{
     c.beginPath();c.arc(x,y,r,0,PI*2)
     if(stroke){c.lineWidth=1.5;c.strokeStyle=col;c.stroke()}
     else{c.fillStyle=col;c.fill()}
   }
   const text=(s,y,size,w)=>{
     c.font='bold '+size+'px Georgia, serif';c.textAlign='center';c.textBaseline='alphabetic'
     c.fillStyle=paper;c.fillText(s,129,y+1,w)
     c.fillStyle=ink;c.fillText(s,128,y,w)
   }
   const g=c.createLinearGradient(0,0,0,440)
   for(let [t,col] of [[0,'#a66836'],[.47,'#f8deb4'],[.66,'#cc9963'],[1,'#975a31']])g.addColorStop(t,col)
   rect(0,0,256,440,g)
   for(let j=0;j<1250;j++)disk(R()*256,R()*440,2+9*R(),R()<.52?'#ffe9b11c':'#66321b0e')
   for(let [y,col] of [[21,ink],[26,paper],[30,warm]]){
     line(0,106+y,128,y,col,1.52);line(128,y,256,106+y,col,1.52)
   }
   disk(128,78,22,warm);disk(128,78,19,paper);disk(128,78,16,ink,true)
   for(let j=0;j<8;j++)at(128,78,j*PI/4,1,()=>path('M0 0L-3 -5L0 -20L3 -5Z',ink,.8,j%2?warm:ink))
   path('M7 144Q22 132 32 156L24 171L0 159L8 156Z',ink,2,warm)
   path('M249 144Q221 137 220 159L231 174L256 158L248 155Z',ink,2,warm)
   path('M13 111Q127 90 243 111L238 165Q132 146 18 165Z',ink,2,paper)
   text('Шкиперская',130,26,207);text('Г О С Т И Н И Ц А',147,10,153)
   disk(172,226,32,paper);disk(172,226,36,warm,true)
   for(let i=0;i<18;i++)at(172,226,PI*i/9,1,()=>line(0,38,0,49+5*R(),warm,.89))
   for(let i=0;i<7;i++)at(54+R()*76,172+R()*33,.36-.66*R(),.47+R()*.33,()=>path('M-16 -5Q-5 -7 0 0Q5 -8 19 -6',ink,2))
   // Twinned spires, quay houses and a lifting crane.
   rect(0,259,256,181,'#b67a46')
   for(let i=0;i<21;i++){
     let x=11*i,h=21*R()+8
     at(x,258,0,1,()=>{
       rect(0,-h,11,h,i%2?paper:'#c5996a')
       path('M0 0V-'+h+'l5 -9l6 9V0Z',ink,1)
       for(let j=0;j<2;j++)rect(3+j*4,4-h,2,6,ink)
     })
   }
   for(let x of [72,89])at(x,252,0,x===89?.72:1,()=>{
      path('M-7 0V-29L-10 -31L-8 -35L-5 -36L0 -71L5 -36L9 -35L10 -31L7 -29V0Z',ink,1.3,ink)
      for(let j=-1;j<2;j++)rect(j*4-1,-27,2,11,paper)
   })
   path('M1 249Q34 260 63 254L143 267V274H0Z',ink,1.7,warm)
   for(let j=0;j<420;j++){
     let x=256*R(),y=268+172*R()
     rect(x,y,2+R()*22,.43+R(),abs(x-177)<16+R()*30?paper:R()>.51?'#5e341b9d':'#edbc857f')
   }
   function vessel(){
     path('M-55 -6L31 -9L64 -14Q58 -4 39 5L-40 8L-48 4Z',ink,2,ink)
     line(-46,0,43,-5,warm,2)
     for(let [x,h] of [[-21,81],[8,109],[31,69]]){
       line(x,-h,x,-6,ink,2.4)
       line(x,-h,-52,-5,ink,.96);line(x,-h,61,-14,ink,.96)
       path('M'+x+' -'+h+'l-23 4l23 5Z',ink,1.2,ink)
       for(let i=0;i<3;i++){
         const w=12+i*4
         at(x,-h+.215*h+i*h*.227,-.077,h/114,()=>{
           line(-w-5,0,w+5,0,ink,1.56)
           path('M-'+w+' 0H'+w+'q-7 15 0 21q-12 -4 -'+2*w+' 0q-10 -10 0 -21Z',ink,1.3,paper)
           for(let j=0;j<3;j++)path('M'+(-w+j*3)+' 2q-6 10 0 17',warm,1.01)
         })
       }
     }
     path('M43 -45L66 -14L43 -14Q50 -31 43 -45Z',ink,1.46,paper)
   }
   at(169,331,-.054,1.15,vessel);at(38,303,.08,.512,vessel)
   for(let s of [-1,1])at(s<0?256:0,0,0,1,()=>{
     c.scale(s,1)
     path('M0 165C79 200 -28 233 20 326C30 359 87 398 133 390',ink,2.7)
     path('M0 171C71 201 -34 232 14 330C28 369 90 404 133 396',paper,3)
     for(let i=0;i<8;i++)at(22+i*12,337+12*i-i*i*.67,-1+.151*i,.74,()=>path('M0 0C-18 -14 -24 9 -30 -18Q-1 -24 0 0',ink,1.96,warm))
   })
   for(let j=0;j<7200;j++)rect(R()*256,R()*440,.51+1.54*R(),1.77*R(),R()>.48?'#7b542c4a':'#eadab94f')
 }

 if(hotel){
   // The map groups 6 and 6A together. Keep the 193-degree bend in the
   // waterfront and use the thinner bridge between the two surveyed wings.
   const N=10.63,H=14.32,rose=0xde875d,ochre=0xe6b686
   cover([11,12,5,10],N,2.273,.071)
   cover([1,2,15,0],H,3.988,.213)
   cover([4,3,14,13],5.674,1.321)
   // Seal the recessed plan around each roof, including the small returns
   // either side of the covered gallery on the river.
   mount(edges[11],m=>{
     m.at()
     for(let i=0;i<t.length;i+=6){
       const ys=[i,i+2,i+4].map(j=>t[j+1])
       if(max(...ys)<146)m.tri([t[i],N,t[i+1]],[t[i+2],N,t[i+3]],[t[i+4],N,t[i+5]],0x965843,25)
     }
   })
   function scroll(m,x,y,z,w,c,round){
     // Curved Dutch parapets and scrolled cornices, drawn from a half profile.
     const r=w*.5,profile=round?[[1,0],[1,.206],[.923,.282],[.787,.508],[.718,.756],[.636,1.213],[.555,1.441],[.431,1.543],[.337,1.63],[.165,1.71],[.058,1.795],[0,1.841]]:
      [[1,0],[1,.199],[.829,.373],[.684,.661],[.558,1.113],[.48,1.573],[.345,1.507],[.231,1.541],[.148,1.66],[.08,1.796],[0,1.815]]
     const high=round?1.39:1.393
     for(let sign of [-1,1]){
       let prev=null
       for(let [u,h] of profile){
         const q=[x+sign*u*r,y+high*h,z]
         if(prev){
           m.quad([q[0],y,z],[prev[0],y,z],prev,q,c,6)
           m.quad(prev,q,[q[0],q[1],z-.347],[prev[0],prev[1],z-.347],teak)
           line(m,prev[0],prev[1],q[0],q[1],z+.029,.126,white)
         }
         prev=q
       }
       if(round)curve(m,x+sign*r*.739,y+.409,z+.041,.389,.198,.069,cream,true)
     }
     if(round){
       casement(m,x,y+.283,z+.03,.917,1.146,white,16)
       fan(m,x,y+1.412,z+.124,.933,.524,white)
       for(let s of [-1,1])curve(m,x+s*1.099,y+.711,z+.032,.282,.14,.071,white,true)
       m.beam([x,y+2.507,z],[x,y+3.358,z],.05,brass)
       m.cone(x,y+3.191,z,.147,.122,.18,brass,9)
     }else{
       disc(m,x,y+1.364,z+.053,.495,.248,slate,true)
       curve(m,x,y+1.364,z+.07,.482,.244,.056,white,true)
       for(let s of [-1,1])panel(m,x+s*1.287,y+.358,z+.064,.763,.065,white)
     }
   }
   function bays(m,x,y,z,w,c,kind){
     const peak=kind===2,mint=kind===1,middle=peak||mint
     panel(m,x,y,z,w,N-y,c,6,w/5.15,1.394)
     raised(m,x,N-.171,z-.016,w,.171,.128,white)
     for(let j=0;j<3;j++){
       const Y=3.722+j*2.319
       for(let i of [-1,0,1]){
         let u=x+i*w*.236
         casement(m,u,Y,z+.05,.895,1.41,white,(j===1&&i===0&&kind===0)?12:(i+j)%3?31:16,true)
         if(j===2&&middle){
           if(mint){
             disc(m,u,Y+1.41,z+.115,.972,.269,white)
             panel(m,u,Y+1.629,z+.14,.12,.166,cream)
           }else m.tri([u-.535,Y+1.416,z+.115],[u+.535,Y+1.416,z+.115],[u,Y+1.857,z+.115],white)
         }
       }
       if(peak)for(let s of [-1,1])panel(m,x+s*w*.117,Y-.519,z+.041,.113,2.367,0xbd6e4b)
       if(!peak)raised(m,x,Y+1.676,z+.016,w,.101,.085,white)
     }
     if(middle)scroll(m,x,N-.068,z+.042,w,c,peak)
     else{
       disc(m,x,N,z-.232,w*.62,.838,slate)
       curve(m,x,N,z-.223,w*.62,.833,.089,white)
       curve(m,x,N,z-.236,w*.652,.919,.138,earthen)
       for(let s of [-1,0,1])panel(m,x+s*.596,N,z-.187,.044,s?.779:.836,cream)
     }
   }
   function arcade(m,x,w,street,doorway,lanterns){
     const z=street?.093:.269,pitch=w/4
     if(!lanterns){
       raised(m,x,2.937,.014,w,.264,z,cream)
       if(!street)for(let q of [x-w*.5,x+w*.5]){
         m.quad([q,2.078,z+.021],[q,2.962,z+.021],[q,2.962,0],[q,2.078,0],ochre,6)
       }
     }
     for(let j=0;j<4;j++){
       const u=x+pitch*(j-1.5)
       if(doorway&&abs(u)<1)continue
       const v=pitch-.435
       if(!lanterns){
         casement(m,u,.342,.032,v,1.675,cream,17)
         fan(m,u,2.044,.076,v,v*.47,white)
       }
       if(street)continue
       if(lanterns){
          railing(m,u,.154,z+.118,pitch-.232,.728,iron,3)
          if(j%2===0)lantern(m,u-pitch*.5,1.83,z+.141)
          continue
       }
       for(let s of [-1,1])if(s>0||j===0){
         const b=u+s*pitch*.5
         raised(m,b,0,.03,.35,2.084,z,brick,7)
         raised(m,b,2.027,.021,.424,.091,z+.077,white)
       }
       for(let s of [-1,1])panel(m,u+s*(v/2+.10875),2.079,z+.022,.218,.879,ochre)
       const pt=r=>[u+v*.5*cos(PI*r/10),2.079+v*.47*sin(PI*r/10),z+.022]
       for(let i=0;i<10;i++){
         const a=pt(i),b=pt(i+1)
         m.quad(a,b,[b[0],2.958,b[2]],[a[0],2.958,a[2]],ochre)
         m.quad(a,b,[b[0],b[1],.032],[a[0],a[1],.032],0x835939)
       }
       curve(m,u,2.079,z+.055,v,v*.47,.075,white)
       panel(m,u,2.079+v*.47-.038,z+.061,.113,.144,white)
     }
     if(!street&&lanterns)railing(m,x,3.181,z+.035,w,.50,iron,11)
   }
   // Mint, peach and terracotta pediments at No. 6.
   for(let j of [4,5,6,7,8,9,10,11,12]){
     const e=edges[j]
     mount(e,(m,L)=>{
       const end=[4,10,12].includes(j)
       face(m,L,N,end?green:ochre,brick,2.987)
       cap(m,L,N,white,.154)
       if(j===11){
         for(let i=-2;i<=2;i++)bays(m,L*i/5,3.005,.046,L/5,abs(i)===2?green:i===0?rose:ochre,abs(i)===2?1:i===0?2:0)
         for(let i=-1;i<=1;i++)arcade(m,L*i/5,L/5,true,true,false)
         doorSet(m,0,.037,1.877,2.3,slate)
         m.label(0,2.673,.168,2.537,.388,'АМБЕР  СПА','#faf2dc','#514333',0,'wood')
         for(let s of [-1,1])lantern(m,s*1.266,2.26,.196)
         cap(m,L,3.039,white)
       }else if(j===9||j===7||j===5){
         if(j===9)bays(m,0,3.037,.041,L,green,1)
         else for(let s of [-1,1]){
           const mint=j===5&&s===1,mid=j===7&&s===1
           bays(m,s*L*.25,3.006,.052,L*.5,mint?green:mid?rose:ochre,mint?1:mid?2:0)
           if(!mint)arcade(m,s*L*.25,L*.5,false,false,false)
         }
         if(j===9||j===5)cap(m,L,3.027,white,.193)
       }else if(end){
         const count=Math.floor(L/2)
         for(let i=0;i<count;i++){
           const x=L*((i+.5)/count-.5)
           for(let j=0;j<3;j++)casement(m,x,3.786+j*2.34,.04,1.126,1.312)
         }
         for(let y of [2.77,3.043,5.634,7.913])raised(m,0,y,.001,L,.093,.092,white)
       }
       if(j===10||j===4){
         const x=j===10?L*.5-.307:-L*.5+.307
         m.cone(x,3.01,.102,.049,.757,.736,white,10)
         m.cone(x,3.741,.102,.757,.757,6.886,green,10)
         for(let y of [3.749,5.7,8.05,10.631])m.cone(x,y,.102,.78,.807,.132,white,10)
         m.cone(x,10.78,.102,.96,.073,1.858,slate,12)
         m.cone(x,12.641,.102,.051,.041,.461,brass,8)
       }
     })
     if(j===7||j===5)mount(e,(m,L)=>{
       for(let s of [-1,1])if(s<0||j!==5)arcade(m,s*L*.25,L*.5,false,false,true)
     },true)
   }
   for(let j of [3,13])mount(edges[j],(m,L)=>{
     face(m,L,5.69,cream)
     panel(m,0,.08,.019,L-.07,3.094,0x776a51,21)
     raised(m,0,3.089,.01,L,.14,.101,white)
     for(let i of [-1,0,1])casement(m,i*1.664,3.762,.079,1.115,1.262)
     panel(m,0,.05,.077,L-.873,2.751,0xa5a19c,17,3,1)
     cap(m,L,5.715,teak)
   })

   // Kaiserhof. Two oculi break the roofline. Bays with small iron balconies
   // overlook the Pregolya, with triangular windows above the street plinth.
   for(let j of [0,1,2,14,15]){
     const e=edges[j],quay=j===1,street=j===15
     mount(e,(m,L)=>{
       face(m,L,H,0xefdcb8,brick,street?4.496:5.356)
       cap(m,L,H,cream)
       const count=street||quay?10:Math.max(1,Math.floor(L/2.39)),stride=L/count
       for(let i=0;i<count;i++){
         if(j===0&&i<2)continue
         const x=(i+.5-count/2)*stride,w=1.178
         const stair=(quay&&(i===1||i===6))||(street&&(i===2||i===7))
         if(stair){
           const u=stride*.771
           raised(m,x,-.18,.032,2*u,H+2.234,.161,cream,6)
           m.tri([x-u,H+2.04,.186],[x+u,H+2.04,.186],[x,H+2.812,.186],cream)
           for(let s of [-1,1])m.beam([x+s*u,H+2.05,.211],[x,H+2.812,.211],.114,white)
           disc(m,x,H+1.04,.224,1.323,.661,slate,true,14)
           curve(m,x,H+1.04,.256,1.35,.675,.123,white,true,14)
           panel(m,x,H+.391,.268,.062,1.304,cream)
           for(let y of [3.69,6.51,9.33,12.15])casement(m,x,y,.233,1.408,1.33,white,16)
           if((street&&i===7)||(quay&&i===6)){
             doorSet(m,x,.206,1.697,2.276)
             raised(m,x,2.426,.189,2.316,.177,.791,teak,8)
           }else casement(m,x,.372,.226,1.406,2.319,white,17,true)
           continue
         }
         if(quay&&i===9)continue
         if(quay&&i===5){
           doorSet(m,x,.044,1.692,2.34)
           raised(m,x,2.469,.013,2.134,.326,.823,0x442d28)
           m.label(x,2.648,.865,1.888,.347,'Хофбург','#ffb46e','#382024',0,'wood')
           m.label(x-2.147,2.617,.058,1.936,.305,'РЕСТОРАН','#df7756','#41262a',0,'glass')
         }else casement(m,x,.477,.047,w,1.949,white,i===2?12:17,true)
         if(street){
           m.tri([x-w*.68,4.477,.024],[x+w*.68,4.477,.024],[x,5.372,.024],brick,7)
           casement(m,x,3.682,.044,w,.53,white,16)
           m.tri([x-w*.5,4.216,.099],[x+w*.5,4.216,.099],[x,4.93,.099],0x526372)
           for(let s of [-1,1])line(m,x+s*w*.537,4.2,x,4.989,.145,.07,white)
           line(m,x,4.178,x,4.982,.143,.048,white)
         }else casement(m,x,3.404,.05,w,1.671,teak,16)
         for(let l=0;l<3;l++){
           const y=5.918+l*2.821
           casement(m,x,y,.053,w,1.893,white,l===0&&i===4?12:l===2?16:31)
           if(quay){
             raised(m,x,y-.133,.009,1.575,.145,.413,teak)
             railing(m,x,y,.411,1.516,.629,iron,2)
             for(let s of [-1,1])m.beam([x+s*.74,y+.628,.411],[x+s*.74,y+.628,.036],.042,iron)
           }else if(street&&l>0)railing(m,x,y,.158,1.314,.697,teak)
         }
         if(quay||street)dormer(m,x,H+.1,-.507,1.656,1.26)
       }
     })
   }
   // The round corner drum and shallow hemispherical dome sit diagonally
   // behind the original collision corner, clear of the public walkway.
   const cx=80.631,cz=172.082
   ctx.job(cx,cz,m=>{
     const radius=2.856
     m.cone(0,-.309,0,radius,radius,5.69,brick,20,7)
     m.cone(0,5.371,0,radius,radius,H-5.371,cream,20,6)
     for(const y of [5.238,10.994,14.025,14.294,16.913])m.cone(0,y,0,2.934,3.006,.183,white,20)
     m.cone(0,H+.193,0,3.171,3.256,.169,slate,20)
     m.cone(0,H+.352,0,2.481,2.466,2.332,white,20)
     const q=b=>[2.62*cos(b),17.039+2.392*sin(b)]
     for(let i=0;i<7;i++){
       let [u,y]=q(i*PI/14),[v,z]=q((i+1)*PI/14)
       m.cone(0,y,0,u,v,z-y,slate,22,10)
     }
     m.cone(0,19.37,0,.365,.127,.493,brass,12)
     m.cone(0,19.818,0,.053,.026,1.795,brass,8)
     m.cone(0,21.556,0,.088,.068,.142,brass,8)
   },false,0,ground)
   for(let i=-6;i<7;i++){
     const a=-.072+i*PI*.1
     ctx.job(cx+sin(a)*2.852,cz+cos(a)*2.852,m=>{
       for(const y of [.394,2.947,5.764,8.445,11.284])casement(m,0,y,.034,.625,1.899,y<4?white:teak,16)
       raised(m,.425,5.422,-.04,.054,8.562,.111,slate)
       casement(m,0,14.781,-.31,.561,1.894,teak,32)
     },false,a,ground)
   }
   const a=-.892
   ctx.job(cx+sin(a)*2.939,cz+cos(a)*2.939,m=>{
     m.box(0,13.572,0,3.293,.594,.086,0x643728)
     m.label(0,13.579,.052,3.216,.57,'Кайзерхоф','#ffa950','#693a2a',0,'shop')
   },false,a,ground)
   light(edges[1],1.062,2.497,.978,4.275,0xffbb78)
   light(edges[5],-2.966,2.088,.891,3.745,0xf6c086)
   light(edges[11],-1.566,2.265,.761,4.17,0xfdd69a)
   return true
 }
 if(bank){
   const H=13.77
   cover([4,0,1,3],H,3.048,.258,0x624642)
   for(let j=0;j<5;j++)mount(edges[j],(m,L)=>{
     const quay=j===4,street=j===1
     face(m,L,H,street?0xe5bb8f:0xd7ccaf,0x7a3d32,2.991)
     cap(m,L,H,0xcab197,.283)
     if(j===2)return
     panel(m,0,2.893,.018,L,2.636,0xe9b37d,6,L/4,.72)
     for(let y of [5.496,5.722,H-.517])raised(m,0,y,0,L,.102,.127,cream)
     const count=quay?13:street?12:9,stride=L/count
     for(let i=0;i<count;i++){
       const x=(i+.5-count/2)*stride
       const gold=street&&i>3&&i<9||quay&&i<2
       if(gold)panel(m,x,3.055,.019,stride,H-3.508,0xeac189,6)
       const post=quay?wine:gold?sand:cream
       raised(m,x-stride*.49,.052,.04,.235,2.992,.121,post,21)
       raised(m,x-stride*.49,5.957,.046,.128,7.441,.086,gold?0xffdda8:white)
       if(quay&&i===6||street&&i===10||j===0&&i===4)doorSet(m,x,.044,wDoor(stride),2.56,slate)
       else casement(m,x,.346,.054,stride*.739,2.389,slate,17)
       for(let q=0;q<4;q++){
         const Y=3.664+q*2.65
         casement(m,x,Y,.041,stride*.61,1.267,white,(i+q)%11===0?12:(i+q)%3?31:16,true)
         if(!q)fan(m,x,Y+1.279,.104,stride*.632,.174,white)
       }
     }
     if(street)m.label(4.884,2.996,.241,3.145,.441,'Y V E S   R O C H E R','#fffaf1','#5d433f',0,'glass')
     if(quay){
       m.label(0,2.943,.222,2.925,.423,'РЫБНАЯ БИРЖА','#f9df92','#5d3830',0,'wood')
       lantern(m,-.992,2.12,.296);lantern(m,.992,2.12,.296)
     }
     if(street){
       // The raised right-hand bay is taller than the lower curved attic.
       const x=L*.354,w=L*.285
       raised(m,x,H-.16,-.447,w,2.78,.612,0xe5b184,6)
       for(const s of [-1,1]){
         m.tri([x,H+2.6,.183],[x+s*w*.51,H+2.6,.183],[x,H+3.898,.183],0xe9bb91,6)
         m.beam([x+s*w*.539,H+2.579,.244],[x,H+3.948,.244],.186,cream)
         m.quad([x+s*w*.539,H+2.59,.204],[x,H+3.942,.204],[x,H+3.942,-3],[x+s*w*.539,H+2.59,-3],0x65443f,25)
         raised(m,x+s*(w*.5-.164),H,-.015,.212,2.616,.236,white)
       }
       raised(m,x,H+2.447,.146,w+.193,.162,.178,cream)
       for(let j=-1;j<=1;j++)casement(m,x+j*1.325,H+.52,.198,.867,1.377,white,16,true)
       for(let j=1;j<12;j++){
         const X=-L*.5+j*stride
         raised(m,X,3.024,.066,.123,2.402,.099,cream)
         raised(m,X,5.854,.063,.193,.18,.117,white)
       }
     }
     const terms=quay?[-.278,0,.278]:street?[-.334]:[0]
     for(let off of terms){
       const x=L*off,w=quay?4.5:street?5.23:5.94
       raised(m,x,H-.133,-.103,w,.806,.261,cream,6)
       disc(m,x,H+.639,.148,w,1.335,cream)
       curve(m,x,H+.625,.21,w,1.343,.12,0xb19472)
       fan(m,x,H+.147,.241,w*.496,.651,white)
       panel(m,x,H+.007,.275,w*.543,.112,0xa18e76)
     }
     if(street)for(let x of [-1.994,0,1.994]){
       disc(m,x,H-.091,-.073,1.829,.766,0x514139)
       curve(m,x,H-.093,-.061,1.823,.771,.135,cream)
     }
   })
   // Cover the chamfer above the street entrance.
   mount(edges[2],m=>{
     m.at()
     m.tri([p[2],H,p[3]],[p[4],H,p[5]],[p[6],H,p[7]],0x684d46,25)
   })
   light(edges[4],-.887,2.637,.857,4.31,0xffbe71)
   return true
 }
 function wDoor(stride){return min(1.491,stride-.298)}
 if(shops){
   // The roadside shops at 5V are only two storeys plus a pitched attic.
   const H=5.484
   cover([1,2,3,0],H,1.837)
   for(let j=0;j<4;j++)mount(edges[j],(m,L)=>{
     face(m,L,H,0xcd6046,0xb9553b,3.67)
     cap(m,L,H,teak)
     if(j%2===0){
       m.tri([-L*.5,H,.018],[L*.5,H,.018],[0,H+1.828,.018],0xba5039,7)
       for(let s of [-1,1])m.beam([s*L*.5,H,.094],[0,H+1.845,.094],.117,teak)
     }
     const wide=j%2!==0,bays=wide?7:4
     for(let i=0;i<bays;i++){
       let x=L*((i+.5)/bays-.5)
       if(wide&&i===3){
         if(j===3){
           for(let d=0;d<6;d++)m.tread(0,.088+d*.152,1.767-d*.273,1.793,.152,.289,0x884a33,7)
           m.box(0,.428,.21,1.741,.854,.35,brick,7)
           for(let s of [-1,1])m.beam([s*.89,.85,1.824],[s*.89,1.785,.073],.04,iron)
           casement(m,0,1.026,.061,1.501,2.661,white,17,true)
         }else doorSet(m,0,.056,1.339,2.376,white)
         continue
       }
       if(j===3&&(i===1||i===5))doorSet(m,x,.03,.934,2.191,white)
       else if(j===1){
         shopDisplay(m,x,.311,.036,1.053,1.956,'food',i)
         m.box(x,.169,.212,1.211,.288,.421,teak,8)
         if(i===1||i===5)lantern(m,x,2.617,.347)
       }else casement(m,x,.36,.025,.889,1.899,white,17)
       casement(m,x,3.829,.022,.799,1.15,white,i%2?30:16,true)
     }
     if(j===3){
       m.label(-3.137,2.851,.152,3.09,.411,'ЛАВКА БАХУСА','#eeeeea','#773923',0,'glass')
       m.label(3.073,2.943,.133,1.81,.409,'ЦВЕТЫ','#eeede1','#594b48',0,'glass')
     }
     if(j===1){
       for(let s of [-1,1]){
         streetKit(m,'planter',s*1.48,0,.849,j)
         const X=s*L*.296
         m.quad([X-1.756,2.538,.07],[X+1.756,2.538,.07],[X+1.756,2.312,.967],[X-1.756,2.312,.967],wine,5)
         m.box(X,2.272,.962,3.512,.117,.037,wine)
       }
     }
     if(j===1)m.label(0,2.873,.186,2.621,.461,'ПИВНОЙ ДВОР','#f7e3cb','#65382d',0,'shop')
   })
   return true
 }
 return false
}
