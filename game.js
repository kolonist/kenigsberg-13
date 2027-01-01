"use strict";
const qualityScale=[.46,.58,.72,.84,1,1.15,1.33]
// Use real display intervals before the simulation clamps its time step.
// Discard isolated stalls. Demand several clean windows before raising
// the workload, and back off longer after an unsuccessful promotion.
function adaptiveQuality(){
 const scale=qualityScale
 let level=4,elapsed=0,count=0,late=0,clean=0,cooldown=0,promoted=0
 function reset(){elapsed=count=late=clean=0}
 function sample(dt){
   if(!(dt>0))return scale[level]
   const interval=Math.min(dt,.1)
   elapsed+=interval;count++
   cooldown=Math.max(0,cooldown-interval);promoted=Math.max(0,promoted-interval)
   if(dt>.022)late++
   if(elapsed>=1.2){
     const fps=count/elapsed
     // A steady 30 Hz display cannot recover 60 Hz by losing more detail.
     const capped=fps>=29&&fps<=31&&late>=count*.96
     if(fps<50&&late>=count*.18&&(!capped||level>2)){
       level=Math.max(capped?2:0,level-(fps<35?2:1))
       cooldown=promoted?30:8
       clean=promoted=0
     }else if(fps>57&&late<=count*.04){
       if(++clean>=4&&!cooldown&&level<scale.length-1){
         level++;clean=0;promoted=4
       }
     }else clean=0
     elapsed=count=late=0
   }
   return scale[level]
 }
 return {reset,sample,get step(){return level+1}}
}

// Only unobstructed straight aisles have a track. Ease into and out of
// the moving section over 1.5 m. Position depends on distance walked,
// so reversing a step exactly retraces it and turning never pans the shot.
function shotX(c,x){
 // Lateral travel across the front of screen six stops inside the curtains.
 return c.track?.rows?clamp(x+.78,12.05,25.25):c[0]
}
function shotZ(c,z){
 if(!c.track)return c[2]
 const {start,end,rate}=c.track
 const ramp=t=>t<=0?0:t<1.5?t*t/3:t-.75
 return c[2]-rate*(ramp(start-z)-ramp(end+1.5-z))
}

// Fixed plans share the room builder's partitions and floor heights. Split
// long aisles into overlapping views. All coordinates here are floor-local.
function roomFrames(room,id){
 const frames=[]
 // Start with long views down the principal aisles. Smaller overlapping
 // zones below fill blind spots behind pillars and inside side rooms.
 function wide(X,h,Z,x,z,fov=1.32,y=0){
   const zone={x,z,w:14,d:14,y,angles:[]}
   const c=[X,h,Z]
   c.frame=[x,1.04,z];c.fov=fov;c.zone=zone;c.main=true
   zone.angles.push(c);frames.push(zone)
   return c
 }
 // Frame both ends of a short walk. Use the tight framing and
 // occlusion checks, with the other lenses available behind obstacles.
 function compose(X,h,Z,x,z,fov,w,d,y=0){
   const c=wide(X,h,Z,x,z,fov,y)
   Object.assign(c.zone,{w,d})
   c.main=false;c.composed=true
   return c
 }
 if(id.startsWith('home')||['redroom','shiphome','flatsea','plants'].includes(id)){
   // Shoot across the sofa, with the entrance and the table at
   // opposite edges. The photographer's table is upstairs.
   const {x,y,z}=room.spots.find(s=>s.souvenir)
   const mirrored=['homehive','homepaint','homepreserves','homechess','homescope','homeshells','homecases','homepots'].includes(id)
   if(id==='homeclocks'||id==='homeboats'){
     compose(x-1.42,2.64,-3.76,x-.34,(z-2)/2,.76,1.55,1.34,y)
   }else if(id==='shiphome'||id==='plants'){
     // Keep the note between both handles on the way in and out.
     compose(-3.96,2.64,-.45,-1.89,-.25,.85,1.32,1.52,y)
     compose(x-1.4,2.64,id==='plants'?-6.08:-6.24,x-.34,(z-2)/2,.88,1.55,1.34,y)
   }else {
     const sofa=compose(x+(mirrored?1.72:-1.72),2.64,-3.7,x,(z-2)/2,.84,1.85,1.88,y)
     sofa.salon=true
     sofa.narrow=Object.assign(sofa.slice(),sofa,{fov:.61})
   }
   if(['homehive','homechess','homepaint'].includes(id))compose(1.98,2.64,.15,-1.7,-.53,1.1,2.6,1.72)
   else if(id==='homepots'||id==='flatsea'){
     const side=id==='homepots'?-1:1
     const door=room.spots.find(t=>t.leaf?.number&&t.y===y)
     compose(door.x+side*2.96,2.64,.12,door.x+side*.42,-.38,.93,2.6,1.75,y)
   }else if(['homebulbs','homestage'].includes(id))compose(3.18,2.58,1.66,1.16,-1,1.12,3.5,1.2)
 }else if(id==='service'||id==='seam'){
   // See the workbench before the final step to the phone or handwheel.
   compose(-1.22,2.52,6.63,-3.93,3.35,1.2,1.08,1.53)
 }else if(id==='berth'||id==='trains'){
   // Look past the pillars to the notice beside the central doors.
   compose(1.66,2.77,7.24,-.78,2.52,1.05,2.45,3.3)
 }else if(id==='loft'){
   compose(-2.51,3.01,7.23,.12,2.38,1.08,3.1,3.48)
 }else if(id==='sweet'){
   // The striped counter and the notice share a wall.
   compose(-5.64,2.76,6.93,-3.55,3.15,1,1.45,1.9)
 }else if(id==='police'){
   // The notice needs its own view on narrow screens.
   compose(-2.56,2.71,7.19,-3.22,3.5,1.12,1.29,1.85)
   // Select the desk view in the entrance aisle, before reaching the counter.
   compose(3.96,2.73,7.2,2.69,3.41,1.02,2.35,.55).zone.z=4.48
 }
 if(id==='church'){
   wide(3.42,5.25,7.1,0,2.4,1.48)
   wide(-.58,4.35,-.67,1,-7.85,1.43)
   wide(1.68,2.18,-7.87,8.5,-7.87,1.6)
   wide(10.6,2.38,-12.19,9.96,-7.4,1.19)
   wide(10.61,3.54,3.41,10.6,-1.2)
 }else if(id==='plaza'){
   const H=room.deck
   compose(-1.45,2.38,7.23,-3.92,3.8,1.21,1.68,1.56)
   compose(3.94,2.38,-3,-1.7,-8,1.15,5.1,4.5)
   compose(-2.51,2.42,-38.28,0,-41.74,1.23,1.96,2,H)
   compose(2.62,2.19,1.71,0,5.25,1.12,2.38,2.1,2*H)

   compose(-10.93,2.15,-77.61,-7.76,-80.3,1.32,2.39,2.1,-H)
   compose(-2.44,2.12,2.47,1.27,5.93,1.24,2.24,1.74,room.top)
   compose(2.84,2.38,-2.61,0,-6.21,1.17,2.32,2.04,room.top)
   for(const z of [6.82,1,-4.7])wide(1.47,2.48,z,0,z-7.5,1.14,room.top)
   // Show the closed exit from the parking aisle, including the stop line.
   room.exitView=wide(15.51,2.69,-65.35,16.51,-57.7,1.08,-H)
   room.exitView.frame[1]=1.58
   Object.assign(room.exitView.zone,{w:6.5,d:2.65})
   const lobby=wide(1.68,1.63,7.26,0,1.92,1.04)
   lobby.frame[1]=1.57;lobby.zone.w=2.3
   for(const y of [-H,0,H,2*H]){
     if(y>=0)for(const z of [5,-9,-28])wide(2.25,2.74,z,0,z-8,1.17,y)
     // Look down into the garage and up the two stacked escalators.
     if(y<2*H)for(const x of [-.89,.89]){
       const rise=y<0?wide(x,H+2.32,-45.42,x,-51.84,1.16,y):wide(x,1.96,-15.54,x,-22.3,1.21,y)
       rise.frame[1]=y<0?H-.96:3.46
       Object.assign(rise.zone,{w:.79,d:4.39,flight:true})
       // Below the slab, hold the lower flight and the garage landing together.
       if(y<0){
         const lower=wide(x,4.1,-49.3,x,-53.65,1.21,y)
         lower.frame[1]=2.13
         Object.assign(lower.zone,{z:-54.75,w:1,d:3.85,flight:true})
       }
     }
   }
   wide(-11.56,2.83,-88,-10,-76,1.22,-H)
   // A single view down the lobby, then one continuous move over the
   // rows. Turning between aisles never rotates or reverses the lens.
   const lobbyDoor=wide(8.42,3.54,7.3,8.42,1.7,.95,2*H)
   lobbyDoor.track={cinema:true,start:2.1,end:-19,rate:1,width:4}
   Object.assign(lobbyDoor.zone,{x:8.6,z:-4,w:3.28,d:12,leave:x=>x>11.68})
   lobbyDoor.cinema=true
   const rows=wide(18.5,3.54,6.54,18.5,1.52,1.16,2*H)
   rows.track={cinema:true,rows:true,start:3.85,end:-19,rate:.98,width:2}
   Object.assign(rows.zone,{x:18.5,z:-4,w:7.12,d:12,leave:x=>x<11.36})
   rows.cinema=true
   // Acquire the return aisle at the landing, clear of the escalator.
   for(const y of [H,2*H]){
     Object.assign(wide(2.55,2.81,-29.48,3.35,-21.5,1.29,y).zone,{w:1.36,z:-25,d:.47})
   }

   wide(2.18,3.46,-64.56,-1,-73,1.2,2*H)
 }else if(id==='mall'){
   // Look through the whole arcade on entry. The second tripod looks
   // along both stopped escalators and stays put over every riser.
   const entrance=wide(1.09,1.065,7.06,0,-3.2,1.02)
   entrance.frame[1]=1.96
   entrance.zone.w=1.91
   for(const [x,z,y,dir] of room.flights){
     const ascent=wide(x+.06,2.19,z+dir*(x>60?-1.98:1.98),x,z-dir*6.92,1.21,y)
     ascent.frame[1]=x>60?4.34:4.04
     Object.assign(ascent.zone,{w:1.75,d:5.15,flight:true})
   }
   compose(3.64,1.69,-1.27,2.58,3.8,1.18,1.12,1.94)
   // Look through the Moscow threshold and along the shopfronts.
   wide(-60.68,2.77,-54.4,-58.63,-47.48,1.26).zone.w=2.8
   wide(-40.8,2.77,-66.21,-47.5,-61.68,1.29).zone.w=4.8
   wide(54.7,2.81,-90.46,47.87,-87.77,1.29).zone.d=2.16
   wide(43.2,2.77,-85.95,49.29,-88.32,1.29).zone.d=2.18
   // Keep the curved balustrades, signboards and the next wing in view.
   compose(1.12,1.56,-16.46,.38,-10.07,1.17,3.8,4.21).frame[1]=2.14
   compose(-54.49,1.52,-44.12,-58.63,-51.03,1.06,3.52,3.31).frame[1]=1.77
   compose(-56.62,1.6,-49.32,-61.39,-54.21,1.09,3.48,3.55).frame[1]=1.96
   compose(7.21,1.61,-77.13,1.15,-78.18,.964,3.8,4.3).frame[1]=2.16
   compose(3.14,1.62,-71.54,1.46,-79.64,1.01,4.6,4.82).frame[1]=2.78
   compose(60.32,1.68,-99.2,68.34,-101.86,1.04,4.4,4.3).frame[1]=2.33
   compose(73.77,1.54,-90.89,71.43,-96.92,1.055,3.2,3.53).frame[1]=2.1
   // Keep the shutter and stair sign visible together on the last landing.
   room.grilleView=compose(68.97,2.19,-92.96,66.15,-96.56,.98,2.16,1.93,room.deck)
   room.grilleView.frame[1]=1.56
   compose(63.19,1.52,-94.99,69.74,-100.34,.982,3.5,4.29).frame[1]=2.33
   for(const s of [-1,1]){
     wide(s*7.61,2.14,.91,s*7.58,-4.17,1.28,room.deck).zone.w=1.52
     wide(s*7.59,2.32,-13.68,s*7.62,-5.24,1.27,room.deck).zone.w=1.52
     for(const z of [-14.28,-1.62])wide(7.59*s,2.04,z,0,z,1.32,room.deck).zone.d=1.3
   }
 }else if(id==='market'){
   compose(7.85,2.38,-2.68,9.06,-4.01,1.07,.52,.66)
   // Look through the gates on arrival. Each narrow aisle has its own
   // sightline down the gap between the opposing rows of products.
   const enter=wide(-.79,1.125,7.07,0,1.06,1.05)
   enter.frame[1]=1.27
   enter.zone.w=1.14
   for(const s of [-1,1]){
     for(const z of [.675,-1.775]){
       const view=wide(-.13*s,1.69,z+.38,s*3.32,z,1.24)
       Object.assign(view.zone,{w:2.08,d:.77})
     }
     Object.assign(wide(s*2.28,1.73,7.23,s*3.19,3.39,1.31).zone,{w:2.1,d:1.49})
   }
   wide(.17,1.93,3.68,0,-1.57,1.31).zone.w=1.23
 }else if(id==='pantry'){
   for(const s of [-1,1]){
     Object.assign(wide(s*8.01,1.76,7.31,s*5.58,4.76,1.34).zone,{w:2.81,d:1.64})
     Object.assign(wide(s*8.04,1.53,4.01,s*5.56,2.51,1.21).zone,{w:2.81,d:1.18})
   }
 }else if(id==='museum'){
   wide(-1.47,2.38,7.02,0,1.6)
   for(const side of [-1,1]){
     const x=side*6.19
     wide(x,2.46,5.25,x,-1.43,1.33).track={start:1.45,end:-17.7,rate:.86,width:2.7}
   }
 }else if(id==='hall'){
   // Keep the notice and meeting hall on either side of the carpet.
   compose(3.12,2.77,7.17,-1,3.8,1.04,3,3)
   // See the handle from the aisle before stopping at the doors.
   compose(-.98,2.52,4.52,.23,-1.14,1.14,1.8,2.67)
 }else if(id==='hospital'){
   // Follow the footprints from the notice to the reception desk.
   compose(1.18,2.63,7.22,-.08,3.74,1.02,1.52,2.26)
   compose(1.39,3.12,2.77,1.56,3.8,.87,.75,.98)
   wide(2.62,2.17,1.18,2.68,5.4)
 }else if(id==='school'){
   compose(-.36,2.8,2.8,1.99,2.4,1.08,.52,.66)
   wide(7.13,2.67,7.18,9.23,5.08,1.19)
 }else if(id==='cellar'){
   wide(0,2.06,7.04,0,4.42,1.22).track={start:4.25,end:-7.68,rate:.9,width:1.05}
 }else if(id==='loft')wide(-1.48,3.33,7.13,0,2.1,1.43)
 if(id==='postbox'){
   // No. 15: keep the note, handles and loom in view from the threshold.
   const y=room.storey
   compose(-3.99,2.75,.64,-2,.06,.86,1.48,1.34,y)
   compose(-5.43,2.48,6.83,-1.47,3.8,1.19,1.52,1.79,y)
   compose(-.83,2.62,-3.75,-2.26,-3.57,.82,1.51,1.36,y)
 }
 if(id==='redroom'){
   // Frame the note and the inner door together, and keep No. 6 in
   // sight on the way out as well as on arrival.
   compose(-3.98,2.68,1.48,-1.47,-.28,1.03,1.4,1.3,room.storey)
   compose(-5.3,2.43,6.81,-.49,3.65,1.26,1.48,1.62,room.storey)
 }
 if(room.storey){
   compose(-2.78,2.54,7.16,1.35,5.21,1.2,2.5,1.56)
   for(let floor=room.lowest;floor<=2;floor++){
     const y=floor*room.storey
     if(floor<2){
       const landing=y+room.storey/2
       const up=compose(11.1,2.9,7.04,10,2.55,1.13,1.2,2.12,landing)
       up.frame[1]=1.63
       // Keep the ascent shot off the inner rail on the way down from
       // the boards and on the approach to the basement sign.
       if(floor===1||id==='postbox'&&floor===0)Object.assign(up.zone,{x:9,w:.2})
       // Acquire the window view on the descending side of the turn.
       // Keep the opposite side clear for the approach to the boards.
       const down=compose(8.64,2.8,-.52,9,1.3,.83,.08,.14,landing)
       down.frame[1]=1.01
       Object.assign(down.zone,{x:10.05,z:.69})
       if(id==='postbox'&&floor===0){
         // Cut to the basement arrow partway down the last flight.
         down.zone.leave=(x,z)=>x<8.95&&z>2.91
         const sign=compose(7.94,2.1,7.24,9.05,3.83,.96,.6,.36,y)
         sign.frame[1]=2.03
         Object.assign(sign.zone,{x:7.92,z:3.12,flight:true})
       }
     }
     // Sight straight up the next flight, clear of the pendant lamp.
     if(floor<2){
       const left=compose(7.94,2.1,7.24,7.88,3.83,1.17,.86,1.9,y)
       left.frame[1]=2.03
       left.zone.flight=true
       // In portrait, hold the lower flight to the window. In the basement
       // pick it up at the foot of the inner rail, clear of the descent.
       if(floor===room.lowest){
         left.zone.portraitAscent=true
         if(id==='postbox')Object.assign(left.zone,{x:8.5,z:4.72,w:.14,d:.12})
         else Object.assign(left.zone,{x:7.94,z:4.14,w:.36,d:.19})
       }else if(floor===0)Object.assign(left.zone,{z:3.98,d:.13})
     }
     // Look over the driver at the boards on the top floor.
     if(floor===2)compose(11.05,2.91,6.93,8.35,4.75,.84,2.96,1.8,y)
     else if(floor>=0){
       const entry=compose(11.05,2.68,7.36,8.35,4.75,.92,2.96,1.8,y)
       // From the switchboard, frame both the hall and the first step.
       if(floor===room.lowest)Object.assign(entry.zone,{x:7.55,z:6.17,w:.2,d:.1,portraitEntry:true})
     }
     wide(7.92,2.88,-.36,7.92,4.32,1.25,y)
     const landing=wide(-6.31,2.67,7.22,0,4.56,1.43,y)
     if(id==='shiphome'||id==='plants'){
       landing.zone.flatExit=room.spots.find(s=>s.leaf?.key&&s.y===y)
     }
     wide(.15,2.38,7.23,0,2.75,1.38,y)
     const hall=wide(10.92,2.46,6.87,5.1,5.93,1.38,y)
     // Avoid a second hallway cut just before reaching the exit.
     if(floor===room.lowest)hall.zone.w=2.85
   }
 }
 for(const view of room.domesticViews||[])wide(...view).zone.w=view[7]??14
 for(const {l,r,n,s,views=[],y=0,galley} of room.frames){
   if(galley){
     // Look down the galley from over the fridge, keeping the tea table
     // and the handle in the same frame. Reverse only under the lens.
     const x=(l+r)/2,z=(n+s)/2
     for(const side of [-1,1]){
       const c=compose(x+galley*(side<0?-.76:1.04),3.04,side<0?n+.51:s-1.32,
         x,side<0?z:z+.56,side<0?.77:.66,(r-l)/2,(s-n)/2,y)
       c.frame[1]=.55
       if(side>0)c.narrow=Object.assign(c.slice(),c,{galley:true,master:2,fov:.53})
       c.master=side<0?1:2
       c.galley=true
     }
   }
   const bay=!room.deck&&!room.storey&&n<0&&s<2&&r-l<=10&&s-n<=10&&!['church','cellar','museum'].includes(id)&&!room.passages?.length
   const span=bay?10:7.6
   const nx=Math.ceil((r-l)/span),nz=Math.ceil((s-n)/span)
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const w=min(span,r-l),d=min(span,s-n)
     const x=l+w/2+(r-l-w)*i/max(1,nx-1),z=n+d/2+(s-n-d)*j/max(1,nz-1)
     const zone={x,z,w:w/2,d:d/2,y,angles:[]}
     frames.push(zone)
     function offer(X,h,Z){
       const length=hypot(X-x,Z-z)
       if(length<1.38||length>8)return
       const eye=[X,h,Z]
       eye.zone=zone;eye.frame=[x,1.04,z]
       zone.angles.push(eye)
     }
     for(const v of views)offer(...v)
     const start=zone.angles.length
     // Retain the existing lenses along the tracks, the nave, Europa's
     // escalators, bunker corridors, stairs and the hallway of larger flats.
     // A short lens at the souvenir table would cause a cut on approach.
     // The listed entrance halls have multiple bays or foreground props
     // which interrupt a diagonal across the entrance.
     const preserve=id==='bunker'||id==='church'||id==='museum'||id==='cellar'||id==='mall'||
       room.storey&&n>=2||room.domesticViews?.length&&s===2&&r-l>9||
       room.spots.some(p=>p.souvenir&&p.y===y&&p.x>=l&&p.x<=r&&p.z>=n&&p.z<=s)||
       s>7&&['seam','service','trains','berth','sweet','keysdesk','police','hall','tower'].includes(id)
     const inset=preserve?.48:.27
     for(const a of [-1,1])for(const b of [1,-1]){
       offer(x+a*(w/2-inset),preserve?2.58:2.66,z+b*(d/2-inset))
     }
     // Prefer a single diagonal across the usable floor. The opposite
     // corners remain available when furniture hides the driver.
     let best,score=-Infinity
     if(!preserve)for(const c of zone.angles.slice(start)){
       const [X,H,Z]=c
       c.fov=clamp(.62+.058*hypot(w,d),.87,1.18)
       c.frame[1]=.86
       let value=Z>z?.3:0
       for(const spot of room.spots){
         if((spot.y||0)!==y||abs(spot.x-x)>w/2+.1||abs(spot.z-z)>d/2+.1)continue
         const [u,h,v]=spot.focus||spot.pos||[spot.x,1.45,spot.z]
         if(framedPoint(u-X,h-H,v-Z,x-X,.86-H,z-Z,c.fov,1.5)&&
            !room.sight(X,H+y,Z,u,h+y,v))value+=spot.leaf||spot.kind==='exit'?1.5:2
       }
       for(const i of [-.68,0,.68])for(const j of [-.68,0,.68]){
         const u=x+i*w/2,v=z+j*d/2
         if(!room.sight(X,H+y,Z,u,1.41+y,v)&&!room.doors?.blocked(u,v,y,X-u,Z-v))value++
       }
       if(value>score){best=c;score=value}
     }
     if(best)best.overview=true
     // Keep a pair of overlapping masters. One sees the destination
     // and the return door, the second covers the near corner behind
     // the first lens. Only consult the remaining views for occlusion.
     if(!preserve&&!room.deck&&id!=='police'&&!(room.passages?.length&&s>7)&&!(room.storey&&s>=2)&&!(room.domesticViews?.length&&s===2)&&
        !(id==='school'&&n===4)&&!room.passages?.some(p=>p.y===y&&p.x>=l&&p.x<=r&&p.z>=n&&p.z<=s)){
       const corners=zone.angles.slice(start)
       for(const c of corners){
         c.fov=clamp(.55+.042*hypot(w,d),.76,1.06)
         c.frame[1]=.65
       }
       const primary=best||corners[0]
       if(primary){
         primary.master=1
         const reverse=corners.find(c=>(c[0]-x)*(primary[0]-x)<0&&(c[2]-z)*(primary[2]-z)<0)
         if(reverse)reverse.master=2
       }
     }
     if(d>4)for(const b of [1,-1])offer(x,2.38,z+b*(d/2-.4))
     if(w>4)for(const a of [-1,1])offer(x+a*(w/2-.4),2.38,z)
   }
 }
 return frames
}
// The approach point is often on the floor in front of a table. Aim at
// the actual paper, lock or instrument instead, in world coordinates.
// Traversal (door leaves, stairs and exits) has its own reach rules.
function roomAction(s){
 if(s.leaf)return null
 if(s.action)return s.action
 if(!s.pos||['enter','exit','gallery','leaf','locked'].includes(s.kind))return null
 const [x,h,z]=s.focus||s.pos,a=s.yaw||0
 return s.action={x,display:s.display,viewCos:s.viewCos,y:h+(s.y||0),z,nx:sin(a),nz:cos(a),read:s.read,wide:s.kind==='detail'||s.kind==='exhibit'||s.kind==='story'&&posted(s.id)||s.read,
   upright:s.tenant||s.read||s.kind==='story'&&posted(s.id)||['detail','slip','score','exhibit','cloak','locker','monitor','down'].includes(s.kind)}
}
// Both sides work. A point above the handle stays visible even when the
// driver occludes the centre of the panel. Keep its identity while turning.
function doorAction(s,p){
 const {vertical,box,y}=s.leaf,side=Math.sign(vertical?p.x-s.x:p.z-s.z)
 const segment=box.segment
 const offset=segment.length>1.82?.28:segment.length/2-.19
 const x=s.x+segment.dx*offset+(vertical?side*.18:0)
 const z=s.z+segment.dz*offset+(vertical?0:side*.18)
 if(s.action?.side!==side)s.action={x,y:y+1.48,z,nx:vertical?side:0,nz:vertical?0:side,upright:true,side,panel:true}
 return s.action
}
function reachable(room,p,q){
 const dx=p.x-q.x,dz=p.z-q.z,d=hypot(dx,dz)
 if(dx*q.nx+dz*q.nz<(q.upright?.015:-.18)||d>(q.read?4.1:2.14))return false
 // A short reach across the near edge is fine. A chair or another
 // counter between the actor and the object isn't part of that reach.
 if(!q.read){
   for(const [x,z,w,l,h,b=0] of room.nearby?.(p.x,p.z)||room.walls){
     if(b>p.y+1.36||b+h<p.y+.68)continue
     const a=(x-w/2-q.x)/(dx||1e-8),c=(x+w/2-q.x)/(dx||1e-8)
     const u=(z-l/2-q.z)/(dz||1e-8),v=(z+l/2-q.z)/(dz||1e-8)
     if(max(.78/d,min(a,c),min(u,v))<min(1,max(a,c),max(u,v)))return false
   }
 }
 return !room.sight(p.x,p.y+1.59,p.z,q.x,q.y,q.z)&&!room.doors?.blocked(p.x,p.z,p.y,-dx,-dz)
}
function framedPoint(x,y,z,ax,ay,az,fov,aspect){
 const flat=hypot(ax,az),len=hypot(flat,ay),along=(x*ax+z*az)/flat
 const depth=(along*flat+y*ay)/len,zoom=fov*min(1,aspect*1.08)
 return depth>.18&&abs(z*ax-x*az)*zoom<.91*depth*aspect*flat&&
   abs(y*flat-along*ay)*zoom<.83*depth*len
}
function actionVisible(room,p,q,X,H,Z,ax,ay,az,fov,aspect){
 const x=q.x-X,y=q.y-H,z=q.z-Z
 // Avoid an edge-on view of an upright display, including from above.
 if(q.viewCos&&x*q.nx+z*q.nz> -q.viewCos*hypot(x,y,z))return false
 if(q.upright&&x*q.nx+z*q.nz>-.045)return false
 if(!framedPoint(x,y,z,ax,ay,az,fov,aspect))return false
 // The static ray mesh does not contain Ilya or the door panels.
 const t=((p.x-X)*x+(p.z-Z)*z)/(x*x+z*z)
 // The driver can cover the centre of a large poster while both
 // edges remain readable. A wall or closed door still blocks the ray.
 if(t>0&&t<1&&H+y*t<p.y+1.84&&hypot(X+t*x-p.x,Z+t*z-p.z)<(q.wide?.055:.213)){
   // The handle can disappear behind a shoulder while the panel above
   // it is still in plain view. Check that point before cutting closer.
   if(q.display){
     const [u,v,w]=q.display
     return actionVisible(room,p,{...q,display:null,x:u,y:v,z:w},X,H,Z,ax,ay,az,fov,aspect)
   }
   if(!q.panel)return false
   return actionVisible(room,p,{...q,panel:false,y:q.y+.54},X,H,Z,ax,ay,az,fov,aspect)
 }
 return !room.sight(X,H,Z,q.x,q.y,q.z)&&!room.doors?.blocked(X,Z,p.y,x,z)
}

function fixedView(room,{x,y,z},aspect,previous,interest,travelX=0,travelZ=0,id,cut){
 const {occluders,overhead}=room.lensSpace(y,x,z)
 const prop=interest?.action,prior=interest?.prior
 // Keep the current side for short steps across a sill. A new shot
 // must work here as well as a stride ahead, where the tolerance is
 // smaller so that a straight crossing favours the destination.
 const overlap=.43
 function throughDoor(X,Z,step){
   if(!room.passages)return false
   const u=x+travelX*step,v=z+travelZ*step
   for(const p of room.passages){
     if(p.y!==y)continue
     const a=p.across?u-p.x:v-p.z,b=p.across?X-p.x:Z-p.z
     if(abs(a)<(step?.16:overlap)||a*b>=0)continue
     const side=p.across?mix(v,Z,a/(a-b))-p.z:mix(u,X,a/(a-b))-p.x
     if(abs(side)<=p.half)return true
   }
   return false
 }
 const moving=travelX||travelZ
 const nearby=cut&&hypot(x-cut.cutX,z-cut.cutZ)<2*overlap
 let best=null,score=Infinity
 function consider(c,hold){
   if(c.zone.leave?.(x,z))return false
   const X=shotX(c,x),H=c[1],Z=shotZ(c,z)
   const h=H+c.zone.y-y,dx=X-x,dz=Z-z,d=hypot(dx,dz)
   if(c.track&&abs(dx)>c.track.width+(hold?.45:0))return false
   const tight=!!c.fov&&!c.main
   if(d<(tight?(hold?0:.84):hold?1.44:1.9)||d>(c.main?(hold?12.4:11.5):hold?10.3:8.6))return false
   const ax=c.frame[0]-c[0],az=c.frame[2]-c[2],ay=c.frame[1]-H
   const r=hypot(ax,az),len=hypot(r,ay),zoom=(c.fov||1.27)*min(1,aspect*1.08)
   function fits(u,v,w,width,pad){
     const along=(u*ax+w*az)/r,depth=(along*r+v*ay)/len
     return (abs(w*ax-u*az)/r+width)*zoom<depth*aspect*pad&&
       abs(v*r-along*ay)*zoom<depth*len*pad
   }
   function framed(u,v,pad){
     return fits(u,.02-h,v,.48,pad)&&fits(u,1.94-h,v,.38,pad)&&
       fits(u-.48*ax/r,-h,v-.48*az/r,0,pad)&&fits(u+.18*ax/r,1.94-h,v+.18*az/r,0,pad)&&
       fits(u-.18*ax/r,1.94-h,v-.18*az/r,0,pad)
   }
   if(!framed(-dx,-dz,hold?.98:c.master||c.salon?.96:c.track?.89:tight?.88:.81))return false
   if(prop&&!actionVisible(room,{x,y,z},interest.action,X,y+h,Z,ax,ay,az,c.fov||1.27,aspect))return false
   if(hold&&c.recess)return !room.sight(X,y+h,Z,x,y+1.4,z)||!moving
   const ix=1/(dx||1e-8),iz=1/(dz||1e-8)
   function clear(u,v,k){
     const a=1/(u-X||1e-8),b=1/(v-Z||1e-8)
     for(const [l,r,n,s,top] of occluders){
       if(top<1.17)continue
       const p=(l-k-X)*a,q=(r+k-X)*a,f=(n-k-Z)*b,g=(s+k-Z)*b
       const end=min(max(p,q),max(f,g),1)
       if(max(min(p,q),min(f,g),0)<=end){
         if(c.track?.cinema&&top<=1.39)continue
         if(c.master&&top<2.5&&mix(h,1.31,end)>top+.12)continue
         return false
       }
     }
     return !room.doors?.blocked(u,v,y,X-u,Z-v)
   }
   const k=hold||c.master?.07:tight?.13:.24
   if(!clear(x,z,k))return false
   for(const [l,r,n,s,top] of overhead){
     const a=(l-k-x)*ix,b=(r+k-x)*ix,u=(n-k-z)*iz,v=(s+k-z)*iz
     const end=min(max(a,b),max(u,v),1)
     if(end>=max(min(a,b),min(u,v),0)&&mix(1.86,h,end)>top-.11)return false
   }
   if(room.stairView&&!room.stairView(x,z,y,[X,h,Z]))return false
   // Check chest and head against real geometry, including the next
   // short step. Low furniture may cover the boots without forcing a cut.
   function hidden(u,v){
     return room.sight(X,y+h,Z,u,y+1.4,v)&&room.sight(X,y+h,Z,u,y+1.68,v)
   }
   if(hidden(x,z))return false
   if(hold&&!moving)return true
   if(hold&&c.cinema)return true
   const blocked=moving&&hidden(x+travelX*.065,z+travelZ*.065)
   const remote=!c.track&&(throughDoor(X,Z,0)||!hold&&throughDoor(X,Z,.22))
   if(hold&&nearby&&!remote)return true
   const depth=((-dx*ax-dz*az)+(1.05-h)*ay)/len
   const small=max(0,depth/(c.fov||1.27)-(c.main&&!room.storey?7.4:6.25))
   if(hold&&!blocked&&!remote&&(c.track||!small||c.master&&depth<6))return true
   // A good held shot wins ties. Reconsider distant views and shots
   // through a doorway even while Ilya is still inside the old frame.
   let cost=abs(d-4.8)*.26+abs(dx*az-dz*ax)/(r*d)
   if(c.cinema)cost-=48
   else if(c.galley)cost-=c.master===1?15:10
   else if(c.salon)cost-=12
   else if(c.composed)cost-=6
   else if(c.master)cost-=c.master===1?5.4:3.65
   else if(c.main)cost-=c.track?6:3
   else if(c.overview&&!prop)cost-=2.55
   if(!c.track)cost+=small*1.6
   if(remote)cost+=14
   if(blocked)cost+=24
   if(hold)cost-=1.7
   if(previous&&!remote){
     const prevX=shotX(previous,x),prevZ=shotZ(previous,z)
     const turn=(dx*(prevX-x)+dz*(prevZ-z))/(d*max(.1,hypot(prevX-x,prevZ-z)))
     cost+=.83*(1-turn)
   }else cost+=.55*(1-dz/d)
   if(prior&&!fits(prior[0]-X,prior[1]-h,prior[2]-Z,.12,.95))cost+=3
   if(prop)cost+=.64*hypot(X-prop.x,Z-prop.z)/(c.fov||1.27)
   for(const [u,v,w,depth,height,base=0] of room.nearby?.(x,z)||room.walls){
     if(base!==y||height>1.17||height<.14)continue
     const a=(u-w/2-x)*ix,b=(u+w/2-x)*ix,f=(v-depth/2-z)*iz,g=(v+depth/2-z)*iz
     const t=max(0,min(a,b),min(f,g))
     if(t<=min(1,max(a,b),max(f,g))&&mix(.09,h,t)<height){cost+=2;break}
   }
   if(moving){
     // Favour a secondary angle that also covers a step back. If a
     // second cut is necessary nearby, check the actual last cut point
     // for every lens, even after a change of direction.
     if(!hold&&(nearby||!c.main)&&!(room.storey&&y%room.storey)){
       function covers(u,v){
         return framed(u-dx,v-dz,.98)&&clear(x+u,z+v,.07)&&!hidden(x+u,z+v)
       }
       if(nearby&&!covers(cut.cutX-x,cut.cutZ-z))cost+=32
       else if(!covers(-travelX*.28,-travelZ*.28))cost+=12
     }
     if(prop){
       // Keep the object visible when the driver takes the final step.
       const step=clamp((hypot(x-prop.x,z-prop.z)-.32)/max(.01,hypot(travelX,travelZ)))
       const end={x:x+step*travelX,y,z:z+step*travelZ}
       if(step&&!actionVisible(room,end,prop,X,y+h,Z,ax,ay,az,c.fov||1.27,aspect))cost+=16
     }
     for(const t of [.21,.5,1]){
       const u=travelX*t,v=travelZ*t
       if(!framed(u-dx,v-dz,.94)||!clear(x+u,z+v,.12)||t<.4&&hidden(x+u,z+v))cost+=t<.4?10:4
     }
   }
   if(cost<score){score=cost;best=c}
   return false
 }
 if(id==='plaza'&&y===2*room.deck&&x>5.2&&z>=-16){
   if(previous?.cinema&&consider(previous,true))return previous
   // Take the hall view as soon as the masonry no longer hides the
   // driver. Keep the two shots overlapping through the doorway.
   for(const zone of room.plans??=roomFrames(room,id)){
     const c=zone.angles[0]
     if(c?.cinema&&abs(zone.x-x)<=zone.w&&abs(zone.z-z)<=zone.d&&consider(c,true))return c
   }
 }
 if(previous&&consider(previous,true))return previous
 for(const zone of room.plans??=roomFrames(room,id)){
   // Keep the original view of the meter when returning downstairs.
   if(zone.portraitAscent&&(aspect>=1||travelZ>=0))continue
   if(zone.portraitEntry&&(aspect>=1||travelX<=0))continue
   if(zone.y!==y&&!(zone.flight&&room.onStairs(x,z,y)))continue
   if(abs(zone.x-x)>zone.w+.45||abs(zone.z-z)>zone.d+.45)continue
   // After the door fade, start on the side view that covers the whole
   // departure. Keep the usual framing and visibility checks on this shot.
   const door=zone.flatExit
   if(door&&!previous&&aspect<1&&abs(x-door.x)<.35&&z>door.z&&z-door.z<1.1&&
      consider(zone.angles[0],true))return zone.angles[0]
   for(const view of zone.angles){
     const c=view.narrow&&aspect<1.42?view.narrow:view
     if(c!==previous)consider(c,false)
   }
 }
 if(best&&score<3)return best
 // Between authored zones (especially stairs and doorways), compose a
 // stationary shot once. Its height belongs to the building, not the feet.
 for(const d of [5.4,3.6,2.2,1.45,.95]){
   for(let i=0;i<16;i++){
     const a=i*PI/8,c=[x+d*sin(a),2.13,z+d*cos(a)]
     if(room.stairView&&!room.stairView(x,z,y,c,true))continue
     c.zone={y};c.frame=[x,1.03,z];c.fov=d>2?1.19:d>1?1.04:.88
     consider(c,false)
   }
   if(score<2)break
 }
 if(best)return best
 if(prop)return previous
 // A last, steep close-up for a recess narrower than the shortest arm.
 const c=[x,2.46,z+.12]
 c.zone={y};c.frame=[x,1,z];c.fov=.86;c.recess=true
 return c
}

function createGame(){
 const gpu=renderer(stage),city=buildCity(),base=gpu.upload(city.base),P={x:19,z:11.05,y:0,a:-PI/2,lamp:false}
 city.base=null;gpu.bake?.(city)
 const keys=new Set(),caption=$('captions'),buttonHint=$('action'),where=$('loc'),guide=$('guide')
 const delta=a=>Math.atan2(sin(a),cos(a)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const dist=(x,z)=>hypot(x-P.x,z-P.z),within=([x,z,w,d],radius=0)=>abs(x-P.x)<w/2+radius&&abs(z-P.z)<d/2+radius
 let leafBuffer=null,leafSet=null
 function freeInterior(){
   if(roomBuffer){gpu.free(roomBuffer);roomBuffer=null}
   if(leafBuffer){gpu.free(leafBuffer);leafBuffer=leafSet=null}
 }
 let room='',inside=null,roomBuffer=null,dynamic=null,outside=null,trail=[],target=null,signal=0
 const frameMesh=new FrameMesh()
 // Build the head, boots and coat patterns for both camera distances
 // under the loading fade, including when the intro is skipped.
 for(const distance of [2,4])drawActor(frameMesh.reset(),0,0,0,0,0,-1,null,null,distance)
 const props=new Map(),footprints=[],events=new Set()
 const courts=courtLife(city),street=streetLife(city),flock=pigeons(city),birds=extras(city),examine=evidence(gpu)
 let lastRing=-100,callbackBell=-100
 let pulling=0,scarfAt=-100,scarfTick=-1,callback=null
 let extending=0
 let knocks=-100,turnLock=null,reaction=null,arrival=null
 let deskTime=-100,photographed=-100,ignition=-100,printTime=-100
 putThings(city,'')
 let charted=new Set(),lastCheck=[1e6,1e6]
 const markID=s=>s.kind+'|'+s.x.toFixed(2)+'|'+s.z.toFixed(2)
 function distanceTo(s){
   if(s.halfDoor){
    const u=clamp((P.x-s.x)*cos(s.a)-(P.z-s.z)*sin(s.a),-s.halfDoor,s.halfDoor)
    return dist(s.x+cos(s.a)*u,s.z-sin(s.a)*u)
   }
   let r=dist(s.x,s.z)
   if(s.faces)for(const p of s.faces)r=min(r,dist(p[0],p[1]))
   return r
 }
 // Mark only the stretches of the break the walker could see, including
 // footways that have no road label. Sample on the near lip, before the
 // invisible collider. Query the wall index along the full sight line.
 function traceRift(){
   if(abs(P.z+436)>26||P.x< -469||P.x> -77)return false
   const z=P.z< -436?-440.31:-431.69
   let added=false
   const known=memory.rift??=[]
   for(let x=Math.ceil((P.x-22)/5)*5;x<=P.x+22;x+=5){
     if(x< -445||x> -100||x> -238&&x< -210||known.includes(x)||dist(x,z)>22)continue
     if(!districtContains(district.edge,x,z))continue
     let hidden=false
     for(let i=1,n=Math.ceil(dist(x,z)/.42);i<=n&&!hidden;i++){
       const u=mix(P.x,x,i/n),v=mix(P.z,z,i/n)
       for(const b of city.nearby(u,v))if(b[4]>1.45&&abs(u-b[0])<b[2]/2+.23&&abs(v-b[1])<b[3]/2+.23&&overlap(b,P.y)){
         hidden=true;break
       }
     }
     if(!hidden){known.push(x);added=true}
   }
   return added
 }
 function discover(){
   if(room||hypot(P.x-lastCheck[0],P.z-lastCheck[1])<.52)return
   lastCheck=[P.x,P.z]
   let updated=traceRift(),near=null
   for(let s of city.spots){
    let limit=({return:10,enter:11,locked:1.75,phone:8,paper:3.34,notice:2.8,relic:2.55,blocked:9,yard:4.7,jack:12})[s.kind]
    if(s.kind==='jack'&&P.z> -436)continue
    if(s.id==='ridge'&&s.kind==='blocked'&&memory.rift?.some(x=>abs(x-s.x)<4))limit=22
    if(!limit||abs(s.x-P.x)>limit+5||abs(s.z-P.z)>limit+5||distanceTo(s)>limit||charted.has(markID(s)))continue
    if(abs((s.y??city.grade(s.x,s.z))-P.y)>2.5)continue
    near??=city.nearby(P.x,P.z)
    let hidden=false
    for(let i=1;i<9&&!hidden;i++){
     let x=mix(P.x,s.x,i*.1),z=mix(P.z,s.z,i*.1)
     hidden=near.some(b=>b[4]>1.45&&overlap(b,P.y)&&abs(x-b[0])<b[2]/2&&abs(z-b[1])<b[3]/2&&hypot(s.x-x,s.z-z)>1.05&&!s.faces?.some(([u,v])=>abs(u-b[0])<b[2]/2+.2&&abs(v-b[1])<b[3]/2+.2))
    }
    if(hidden)continue
    const {x,z,kind,id}=s;memory.marks.push({x,z,kind,id});charted.add(markID(s));updated=true
   }
   if(updated)write(saveKey,memory)
 }
 let gallery=null,shot=null
 let thought=null,lastDeadEnd=-100,quietWalk=0,echoStreet=null
 
 let bellTime=-100,weatherZone='street',snowTime=0,echoT=0,vision=0,encounter='',traces=-100,footTick=-1,fromEast=false,tramLight=-100,pager=-100
 let steam=-100
 const bootPlants=[]
 let pivotPose=null,idle=null
 let strideSpeed=0,climbing=0,boom=1,angleZone=null
 let flight=null,stepMotion=0,pace=null
 let rotorStart=null
 let signalTime=0,time=0,timer=0,phase=0,speed=0,turn=0,crouch=0,door=0,camA=0,pan=0,pitch=0,viewT=0,manualT=0,cam=null,look=null
 let titleT=0,lineT=0,tutorial=0,lastPlace='',stick=null,drag=null,mx=0,my=0,phone=null,dropped=new Set(),phoneOK=false,quality=1
 const adaptive=adaptiveQuality()
 const resolution=()=>pref.quality==='auto'?quality:qualityScale[manualStep(pref.quality)-1]
 let lastGuide='',earlyUse=0
 const touch=$('stick'),run=$('sprint')
 function resetStick(){mx=my=0;stick=null;touch.firstElementChild.style.transform=''}
 function stop(){
  // Menu dismissal can be followed by E before the next animation frame.
  if(target&&removed(target,room)){target=null;buttonHint.hidden=true;signal=0}
  adaptive.reset()
  bootPlants.length=0
  pivotPose=null
  idle=null
  flight=null;stepMotion=0;pace=null
  braking=0;earlyUse=0;keys.clear();resetStick();drag=null;strideSpeed=speed=turn=0;run.classList.remove('active')
 }
 touch.onpointerdown=e=>{const b=touch.getBoundingClientRect();touch.setPointerCapture(e.pointerId);stick={x:b.x+b.width/2,y:b.y+b.height/2};touch.onpointermove(e)}
 touch.onpointermove=e=>{if(stick){let x=e.clientX-stick.x,y=e.clientY-stick.y,L=max(40,hypot(x,y));mx=x/L;my=-y/L;touch.firstElementChild.style.transform='translate('+mx*40+'px,'+(-my*40)+'px)'}}
 touch.onpointerup=touch.onpointercancel=resetStick
 run.onpointerdown=e=>{run.setPointerCapture(e.pointerId);keys.add('ShiftLeft');run.classList.add('active')}
 run.onpointerup=run.onpointercancel=()=>{keys.delete('ShiftLeft');run.classList.remove('active')}
 stage.onpointerdown=e=>{
  if(page!='world'||scene!='play'||pulling||extending)return
  stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 }
 stage.onpointermove=e=>{
  if(!drag)return
  if(gallery){gallery.view.drag(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];return}
  pan-=.008*(e.clientX-drag[0]);pitch=clamp(pitch+.004*(e.clientY-drag[1]),-.58,.54)
  drag=[e.clientX,e.clientY];viewT=2.2;manualT=3
 }
 stage.onpointerup=stage.onpointercancel=()=>drag=null
 function flashPlace(s){
  if(!s||lastPlace==s)return
  where.textContent=lastPlace=s;where.style.opacity=1;titleT=3
 }
 function say(s,d=3.35){lineT=d;caption.textContent=s}
 function setPose(x,z,a,y=0){
  endReading();arrival=null
  Object.assign(P,{x,z,a,y:room?y:city.surface(x,z,city.grade(x,z))+(memory.gangway?rescue.height(x,z):0)});stop();climbing=0;boom=1;angleZone=null;camA=a;phase=pan=pitch=viewT=manualT=0;cam=look=null
 }
 function key(k,down){
  if(!down){keys.delete(k);return}
  if(preview){if(!busy&&['Space','Enter','KeyE'].includes(k))endPreview();return}
  if(take){if(k==='Space'||take.id==='mobile'&&['Enter','KeyE'].includes(k))command('skip');return}
  if(scene!='play'){if(['Space','Enter','KeyE'].includes(k))command('skip');return}
  if(busy||pulling>0||extending>0||page!='world')return
  keys.add(k)
  if(['Enter','Space','KeyE'].includes(k))command('interact')
  if(k=='KeyJ'||k=='KeyB')book()
  if(k=='KeyI')bag()
  if(k=='KeyM')command('map')
  if(k=='KeyF')command('lamp')
  if(k=='KeyX'){P.a+=PI;camA=P.a;pan=pitch=0;arrival=null;if(!inside)cam=null}
  if(k=='KeyC'){manualT=4;pan=pitch=0;if(!inside)cam=null;camA=P.a}
 }
 function begin(fresh,spawn){
  endReading();clearDisplay();checked=-1;heardCount=collection.totals(memory).count
  freshInk=[]
  if(page==='home')preview=null
  street.reset();courts.reset();traceAtArch=null
  thought=null;take=null;effort=breathWait=0;tired=false
  // A pre-existing walk can already own the plan. New walks can leave it behind.
  showChart()
  pockets()
  memory.passages??=[]
  migrateClues(memory)
  // Earlier walks could enter through an open leaf. Keep that route on a
  // return visit without awarding a key the player never picked up.
  if(!memory.slots.includes('church')&&(memory.passages.includes('cellar')||
     memory.items.includes('reel')||memory.found.some(id=>['cellar','cellar+','gilding'].includes(id)))){
    memory.slots.push('church');write(saveKey,memory)
  }
  pulling=extending=0;scarfAt=-100;scarfTick=-1;memory.yards??=[];turnLock=reaction=null
  callback=null;memory.lines??=memory.phone?[memory.phone]:[]
  // Keep old street discoveries when a closed door gains an interior.
  // The artist and puppeteer were marked at adjacent doors in earlier walks.
  const entrances=city.spots.filter(s=>s.kind==='enter'&&visits[s.id])
  for(const mark of memory.marks){
    // Retain the old Plaza discovery and checkpoint on the new forecourt.
    if(mark.kind==='phone'&&mark.id==='Ленинский проспект'){
      const {x,z}=city.spots.find(s=>s.kind==='phone'&&s.id===mark.id)
      Object.assign(mark,{x,z})
    }
    if(mark.kind==='enter'&&mark.id==='plaza'||mark.kind==='locked'&&hypot(mark.x+186.99,mark.z+277.44)<.02){
      const {x,z}=entrances.find(s=>s.id==='plaza')
      Object.assign(mark,{kind:'enter',id:'plaza',x,z})
    }
    if(mark.kind==='locked'&&hypot(mark.x+207.51,mark.z+302.69)<.02){
      const {x,z}=city.spots.find(s=>s.kind==='locked'&&hypot(s.x+213.16,s.z+301.35)<.02)
      Object.assign(mark,{x,z})
    }
    const former=mark.kind==='enter'&&(
      mark.id==='homepaint'&&hypot(mark.x-192.82,mark.z+141)<.02||
      mark.id==='homestage'&&hypot(mark.x+227.32,mark.z+518.58)<.02)
    if(!former&&mark.kind!=='locked')continue
    const to=entrances.find(s=>former?s.id===mark.id:hypot(mark.x-s.x,mark.z-s.z)<.02)
    if(to)Object.assign(mark,{kind:'enter',id:to.id,x:to.x,z:to.z})
  }
  charted=new Set(memory.marks.map(markID));lastCheck=[1e6,1e6]
  gallery=shot=null
  callbackBell=knocks=lastRing=bellTime=traces=tramLight=pager=steam=-100;footTick=-1
  brink=quietWalk=0;lastDeadEnd=-100;echoStreet=null;footprints.length=0;events.clear();deskTime=photographed=ignition=printTime=-100;snowTime=vision=echoT=0
  for(const id of memory.firstLooks||[])events.add(id)
  stop();signalTime=time=timer=0;dropped.clear();trail=[];room='';inside=outside=phone=null;lastPlace='';signal=0;P.lamp=false;door=crouch=0
  guide.textContent=lastGuide='';buttonHint.hidden=true;where.style.opacity=0
  freeInterior()
  let tel=city.phones.find(t=>t[2]==memory.phone)
  if(spawn){
   scene='play';$('cinema').hidden=true;tutorial=0;target=approaching=orbit=null
   setPose(...spawn);P.y=viaduct.topAt(P.x,P.z)??P.y;say('')
  }else if(fresh||!tel){
   scene='intro';$('cinema').hidden=false;tutorial=0
   setPose(...bridgeCrash.at(-.441,.019),-bridgeCrash.a);say('');sound.fx('crash')
  }else{
   scene='play';$('cinema').hidden=true
   setPose(tel[0],tel[1]+2.32,0);dropped.add(tel[2]);tutorial=5
   say('Линия оборвалась.');flashPlace(memory.phone)
  }
  $('torch').textContent='Свет';$('torch').classList.remove('active')
  stream(true)
 }
 function skipIntro(){
  scene='play';$('cinema').hidden=true;$('hud').hidden=false;door=crouch=0
  setPose(...bridgeCrash.exit);tutorial=13;say(memory.chart?'Медовый мост…':'В бардачке осталась карта. Надо заглянуть.',3.1)
  // Skip can run between frames. The first map or E input is already live.
  nearest();discover()
  flashPlace('Медовый мост   ·   06:13')
 }
 function intro(dt){
   // Accelerate the weight transfer and the two steps clear of the car,
   // retaining a pause to listen. Remap every sound cue on the same clock.
   const beat=u=>u+1.47*smooth((u-4.77)/3.15)+.43*smooth((u-7.92)/1.44)
   let old=beat(timer);timer+=dt
   let t=beat(timer)
   if(t>=13.14){skipIntro();return}
   const crossed=at=>old<at&&t>=at
   if(crossed(.55))say('Что случилось?..',2.2)
   if(crossed(3.08))say('Где я?.. Медовый мост?',2.65)
   if(crossed(4.39)||crossed(9.12))sound.fx('door')
   for(const at of [6.118,7.198,8.463,9.208,10.309,10.686])if(crossed(at))sound.step('asphalt',false)
   if(crossed(6.14))say('Где все?',1.03)
   if(crossed(10.79))say('На часах всё ещё шесть тринадцать…',2.23)
   const pose=leaveCar(t)
   door=pose.door;crouch=pose
   ;[P.x,P.z]=bridgeCrash.at(pose.x,pose.z);P.a=-bridgeCrash.a-pose.yaw
   // Local car coordinates, so the lens moves with the seated driver's eyeline.
   P.y=city.grade(bridgeCrash.x,bridgeCrash.z)
   const view=(x,y,z)=>{
     const [u,v]=bridgeCrash.at(x,z)
     return [u,city.grade(u,v)+y+.052,v]
   }
   if(t<2.04){
     cam=view(-2.62-.65*t,1.76+.18*t,-3.49+.15*t);look=view(.26,.757,-1.77+.37*t)
   }else if(t<4.81){
     const k=(t-2.04)/2.77
     cam=view(-1.32-.125*k,1.171+.018*k,-.574+.317*k);look=view(-.488,1.083+.012*k,-.228)
   }else if(t<8.57){
     const k=smooth((t-4.81)/3.76)
     cam=view(-3.235-1.027*k,.86+.419*k,1.16+.42*k)
     look=view(-.683-.592*k,.74+.245*k,-.023)
   }else if(t<10.15){
     const k=smooth((t-8.57)/1.58)
     cam=view(-3.77-.22*k,1.485+.091*k,-2.61+.26*k);look=view(-1.421,1.074,.042)
   }else{
     const k=smooth((t-10.15)/2.99)
     cam=view(-2.974+1.253*k,1.36+.635*k,4.92-1.147*k)
     look=view(-.751-.796*k,1.942-.457*k,-4.21+2.748*k)
   }
 }
 // The municipal letter gives a single public extension. Regular calls
 // still require a saved connection at both ends.
 function mayDial(from,to){
   if(!from||!to||to===from)return false
   if(to[2]==='Остров Канта'&&memory.found.includes('hall'))return true
   return memory.lines.includes(from[2])&&memory.lines.includes(to[2])
 }
 function directory(tel){
   const others=city.phones.filter(t=>mayDial(tel,t))
   const night=nightShift.full()?button('tenant-call','<small>АТС</small>Ночная смена'):''
   if(!others.length&&!night){call(tel);return}
   const destinations=others.map(t=>{
     const n=city.phones.indexOf(t)
     return button('ring-'+n,'<small>39 – 13 – '+String(n+1).padStart(2,'0')+'</small>'+t[2])
   })
   sound.fx('click')
   overlay('directory','<article class="panel directory"><header>Городская АТС　/　01.01</header><h2>'+tel[2]+'</h2><p>Если набрать знакомый номер, я очнусь у другого аппарата. Последнее сохранение не изменится.</p><nav>'+button('redial',rehearsal?'Проверить линию':'Сохранить у этого телефона')+night+destinations.join('')+'</nav>'+back+'</article>')
 }
 function call(tel,to=null){
   callback=to
   phone=tel;stop();setPose(tel[0],tel[1]+.92,0);scene='call';timer=0;phoneOK=false
   $('hud').hidden=true;say('');target=null
 }
 let echoReply=''
 function connect(){
  const lines=[...new Set([...memory.lines,phone[2]])]
  const heard=memory.heard||[],found=id=>memory.found.includes(id)
  // Heard motifs last across reloads. A busy line never cuts in on the
  // first save or the first appearance of the second number.
  const echoes=[
    ['loop',found('console'),'Слышно, как кто-то сматывает плёнку.'],
    ['shutter',found('police'),'Щёлкнул затвор. Кто меня снимает?'],
    ['pulse',found('hospital'),'Как в палате. Ритм всё медленнее.'],
    ['whistle',found('school'),'Звонок на перемену. Первого января…'],
    ['knock',memory.passages.includes('cellar'),'Три удара в трубке. После каждого — гудок.'],
    ['water',found('boat')||found('tower'),'В трубке вода. Даже рукав мокрый.']
  ]
  const next=echoes.find(([key,ready])=>ready&&!heard.includes(key))
  const other=lines.length===2&&memory.lines.length===1
  const [tone,,reply]=other?['relay',true,'На пластине проступил ещё один номер…']:
    !memory.lines.length?['first',true,'Я ведь даже не набрал номер…']:
    next||['wire',true,'']
  echoReply=reply
  const data={...memory,phone:phone[2],lines,heard:[...new Set([...heard,tone])]}
  phoneOK=write(saveKey,data)
  if(phoneOK){memory.phone=data.phone;memory.lines=lines;memory.heard=data.heard;sound.fx('phone',0,1,tone)}
  else say('Сохранить не удалось. Проверьте доступ к хранилищу браузера.',5)
 }
 function telephone(dt){
  let old=timer;timer=min(timer+dt,4.52)
  let t=timer,k=smooth((t-2.55)/1.39)
  if(callback){
   if(old<.77&&t>=.77)sound.fx('dial')
   if(old<1.68&&t>=1.68)$('black').style.opacity=1
   if(old<2.1&&t>=2.1){
     dropped.add(phone[2]);phone=callback;setPose(phone[0],phone[1]+.92,0)
     lastPlace='';stream(true);sound.fx('locked')
   }
   if(old<2.55&&t>=2.55)$('black').style.opacity=0
   if(old<3.12&&t>=3.12)say('На том конце я слышал себя.',2.5)
  }else if(old<.78&&t>=.78)connect()
  const [x,z,id]=phone
  if(old<2.53&&t>=2.53&&phoneOK)sound.fx('locked')
  if(old<3.02&&t>=3.02&&phoneOK&&echoReply)say(echoReply,2.95)
  if(old<2.94&&t>=2.94)sound.step('stone',false)
  if(old<3.52&&t>=3.52)sound.step('stone',false)
  P.z=z+.92+1.4*k;speed=-1.52*sin(k*PI);phase=k*2*PI
  let j=clamp(1-abs(t-2.57)*4)
  cam=[x-1.6-.99*k,1.56+.07*j+.49*k+P.y,z+1+.39*k+.055*sin(t*71)*j]
  look=[x-.1,1.46-.48*k+P.y,z+.57+k*.78]
  if(timer>=4.5){
   dropped.add(id);phone=null;scene='play';$('hud').hidden=false;cam=null
   speed=0;if(phoneOK){lastPlace='';flashPlace((rehearsal?'Без сохранения':'Сохранено')+'   ·   '+id)}
   if(callback){callback=null;flashPlace(id)}
  }
 }
 // A live walk (including a rehearsal) can request a drawing. Replays,
 // notebook browsing and loading a save never start one.
 let freshInk=[]
 function firstMapInk(){
   if(!preview)freshInk=[...mapLeads(memory).values()].filter(p=>!p.done&&p.id!==room).map(p=>p.id)
 }
 function clue(change){
   if(!memory.chart||preview){change();return}
   const before=mapLeads(memory)
   change()
   for(const [id,p] of mapLeads(memory)){
     if(!p.done&&before.get(id)?.done!==false)freshInk.push(id)
   }
 }
 function showInk(){
   if(!freshInk.length||preview||scene!=='play')return false
   const ids=freshInk
   freshInk=[]
   sound.fx('paper')
   cityMap(city,room?outside:P,room,memory,null,ids).catch(problem)
   return true
 }
 function record(id){
  if(!memory.found.includes(id)){
   clue(()=>memory.found.push(id))
   sound.cue('nave',6)
   {
    const line=id==='reelSlip'&&!memory.items.includes('reel')?['Это только расшифровка. А плёнка за первой дверью справа, если идти от входа под арками.']:reflection(id,memory.found)
    if(line)thought={line,until:time+11}
   }
   if(!write(saveKey,memory))return false
  }
  return true
 }
 function readItem(id,from,discovery){
  if(from==='book')return bookEntry(id)
  const [title,place,type,body]=archive[id]
  if(type=='Тайник'&&from=='world'&&memory.pocket&&!memory.pocket.includes(id)){
   memory.pocket.push(id);write(saveKey,memory)
  }
  const fresh=discovery!==undefined||!memory.found.includes(id),saved=discovery??record(id);returnPage=from
  if(fresh&&clueRoutes[id]?.includes('loft'))thought={line:['На штемпеле обратный адрес. Эпроновская, 33. Чердак.'],until:time+10}
  if(mirrorNotes[id]&&from==='world'&&!memory.found.includes('mirror'))say('Зеркальное письмо?.. Как это прочитать?',4)
  if(id==='console')sound.playTape()
  else if(id==='tram'&&from==='world')sound.fx('ticket')
  else sound.fx(id==='cellar'?'reel':id==='lab'?'breath':type=='Тайник'?'key':'paper')
  const status=!saved?'Только до перезагрузки':posted(id)?'Записано в блокнот':bagPaper(id)||type==='Тайник'?'В сумке':''
  const backLabel=from==='bag'?'В сумку':freshInk.length?'На карту':'Закрыть'
  overlay('read',paperView(id,'<div class="foot">'+button('back',backLabel)+(fresh&&status?'<small>'+status+'</small>':'')+'</div>',from==='world'))

 }
 let bookMark=''
 const bookPages=()=>memory.found.filter(id=>archive[id]&&posted(id)).reverse()
 function pinAddress(id){
   const directions=memory.directions??=[]
   if(directions.includes(id))return
   clue(()=>directions.push(id))
   return write(saveKey,memory)
 }
 function readSlip(note,saved){
   const [title,kind,body]=note,bag=saved===undefined
   const status=bag?'':saved?' · В сумке':' · Только до перезагрузки'
   sound.fx('paper')
   overlay(bag?'bagSlip':'doorSlip','<article class="shift letter"><header>'+kind+status+'</header><h2>'+title+'</h2><p>'+body+'</p><nav>'+
     button('back',bag?'В сумку':freshInk.length?'На карту':'Закрыть')+'</nav></article>')
 }
 function book(){
  sound.fx('paper')
  const list=bookPages()
  const trip=!!(memory.tripStarted||memory.europa?.length)
  const count=list.length+Number(!!memory.score)+Number(trip)
  function entry(act,n,title,place){
    return button(act,'<i>'+String(n).padStart(2,'0')+'</i><span>'+title+'<small>'+place+'</small></span>')
  }
  const itinerary=trip?entry('trip-notes',count,'Обратный билет','Европа · '+(memory.europa?.length||0)+' / 4'):''
  const score=memory.score?entry('score',list.length+1,'Проба № 13','Школа искусств · Ноты'):''
  const pages=list.map((id,i)=>entry('read-'+id,list.length-i,archive[id][0],archive[id][1])).join('')
  const tools=scene==='play'?button('bag','Сумка')+(memory.chart?button('map','Карта'):''):''
  // Ink study of the cathedral across the river, drawn on the flyleaf.
  const skyline='<svg viewBox="0 0 360 170" aria-hidden="true">'+
   '<path d="M5 133l51 -2 16 -3 205 1 43 4h34M27 137l286 -1m-253 5 113 1m13 -1 98 -1m-164 7 138 -1m-162 6 76 -1m-23 6h69M27 148h47m194 -2 52 -1"/>'+
   '<path d="M95 129V70l13 -6 15 4 17 -16 114 4 24 32v40m-155 -60v60m-23 -60 8 -41 11 39m-11 -39V12m-5 7h10m-13 51 9 -3 12 3m-10 -4 -3 -38m14 42 13 -7 17 20v45m-16 -65 4 -11m-14 32 10 -16 12 16m-14 44v-14q5 -11 10 0v14M123 89h30l125 -1m-155 -2 28 -1h124m-155 -5 -25 2m4 5v18m6 -18v18m9 -18v18m5 -18v18m-23 5 26 -2m-22 8v10m7 -11v11m7 -11v11m36 -44 117 2 -16 -25 -109 -4"/>'+
   '<circle cx="137" cy="97" r="6"/><path d="M137 93v4l4 2m72 -41v-8l4 -17 4 17v6m-4 -23v-9M68 131v-29m-15 0 15 13 13 -18m-13 12 -5 -18m6 22 17 -5m-23 4 -13 -3m248 22v-33m-16 7 16 11 11 -19m-11 13 -8 -20m8 26 19 -9m-19 14 13 -6"/>'+
   Array.from({length:7},(_,i)=>'<path d="M'+(157+i*17)+' 126V94m3 25v-16l4 -7 4 7v16zm4 -21v21m-5 4h12m-14 4h15"/>').join('')+
   Array.from({length:26},(_,i)=>'<path opacity=".5" d="M'+(147+i*4)+' 59l14 21"/>').join('')+'</svg>'
  overlay('book','<article class="book"><div class="flyleaf"><h2>Блокнот</h2>'+skyline+'<em>Калининград</em><time>1 января　·　06:13</time></div>'+
    '<div class="indexLeaf"><header class="count">Записи · '+count+'</header><div class="booklist">'+itinerary+score+pages+(count?'':'<p>Пока ни одной записи.</p>')+
    '</div><footer>'+tools+button('back','Закрыть')+'</footer></div></article>')
  if(bookMark){
    const i=list.indexOf(bookMark)
    if(i>=0)selectIndex(i+Number(!!memory.score)+Number(trip))
    bookMark=''
  }
 }
 function bookEntry(id){
  const list=bookPages(),i=list.indexOf(id)
  if(i<0)return
  const [title,place,type,body]=archive[id],glass=mirrorNotes[id]
  const transcript=glass&&memory.found.includes(glass[0])?'<p class="translation">'+glass[1]+'</p>':''
  const flip=id==='boat'?'<button class="reversePaper" data-act="reverse-paper">Перевернуть афишу　·　R</button>':''
  const turn=(n,dir,label)=>list[n]?'<button data-turn="'+dir+'" data-act="read-'+list[n]+'" aria-label="'+label+'">'+(n>i?'←':'→')+'</button>':'<span></span>'
  returnPage='book';bookMark=id;sound.fx('paper')
  overlay('read','<article class="book reading"><div class="spread"><div class="facsimile"><canvas width="720" height="1080" data-paper="'+id+'" aria-label="'+type+' — '+title+'"></canvas>'+flip+'</div>'+
    '<div class="transcript"><header>'+type+'　/　'+place+'</header><h3>'+title+'</h3><p>'+body+'</p>'+transcript+'</div></div>'+
    '<footer class="foot">'+button('back','К записям')+turn(i+1,'left','Предыдущая запись')+'<span>'+String(list.length-i).padStart(2,'0')+'</span>'+turn(i-1,'right','Следующая запись')+'</footer></article>')
  const canvas=document.querySelector('.facsimile canvas')
  if(canvas)paperArt(id,canvas)
 }
 function inspectPainting({id,pos:[x,y,z]}){
  const [title,,,body]=archive[id]
  record(id)
  sound.fx(id==='flood'?'ship':'paper',-.62)
  overlay('exhibit','<article class="painting"><small>Биржа　/　Холст, масло</small><h3>'+title+'</h3><p>'+body.split('\n\n')[0]+'</p><div class="foot">'+button('back','Отойти')+'</div></article>')
  const ratio=stage.width/stage.height,D=max(2.84,3.64*min(1.08,1/ratio)),Y=y-D*.213
  // Reuse the artwork in the room VBO. Aim the camera so the caption sits
  // entirely below the gilt frame and restore the player on the next step.
  gpu.draw([roomBuffer],[x,Y,z+D],[x,Y,z],{x,z,a:0,lamp:false},time,true,inside.lightsAt?.(P)||inside.lights,{fov:1.75,post:true,radio:0,snowTime:0,snow:0,fog:27})
 }
 function openCabinet(id){
  const page=cabinets[id].page
  if(memory.passages.includes(id)){readItem(page,'world');return}
  stop()
  turnLock=passageLock(id,()=>{
   memory.passages.push(id)
   const saved=record(page)
   sound.cue('open',9);turnLock=null
   insert(id,{},()=>readItem(page,'world',saved))
  })
 }
 function outsideDoor(door,d){
  return {x:door.x+d*sin(door.a),z:door.z+d*cos(door.a),a:PI-door.a}
 }
 function buildInterior(){
  // Typed storage avoids growing and collecting a multi-million-element
  // JS array just as the player takes the first steps.
  const m=new FrameMesh()
  inside=room==='museum'?museumHall(m):makeRoom(m,room,visits[room]?{}:{note:atlas.paper(room),detail:atlas.paper(room+'+')},memory)
  putThings(inside,room);roomBuffer=gpu.upload(m)
  m.v=new Float32Array(0) // Room callbacks can retain the builder.
 }
 async function crossDoor(s){
  if(busy)return
  const destination=s.destination||inside.doors.landing(s,P)
  busy=true;stop();target=null;buttonHint.hidden=true;signal=0
  $('black').style.opacity=1;sound.fx('door')
  try{
   await new Promise(resolve=>setTimeout(resolve,405))
   setPose(...destination)
   camera(1/60)
   // Crossing a closed leaf already cut to the destination.
   if(cam.plan)cam.cueDelay=.32
   paint(0)
   await new Promise(requestAnimationFrame)
   sound.fx('latch')
  }catch(e){problem(e)}
  finally{busy=false;$('black').style.opacity=0}
 }
 async function transition(id,exit=false,via=''){
  if(busy)return
  const portal=target?.portal
  busy=true;reaction=null;stop();$('black').style.opacity=1;sound.fx('door');say('')
  try{
   const delay=ms=>new Promise(r=>setTimeout(r,ms))
   // Overlap decoding with the fade and room construction. Give slow images
   // at most 300 ms beyond the normal fade, shared by all three textures.
   const ready=id&&Promise.race([gpu.prepareRoom(id).ready,delay(705)])
   await Promise.all([id&&loadScript(id==='museum'?'museum':'rooms'),delay(405)])
   // A through building returns to the chosen threshold, even from the crypt.
   if(exit&&portal&&room){
    outside=outsideDoor(city.spots.find(s=>s.id===room&&s.portal===portal),1.92)
   }else if(!room)outside={x:P.x,z:P.z,a:PI-(target?.a||0)}
   if(via==='through'){
    outside=sill(room,1.66);trail=[]
   }
   if(via==='reverse'){
    const door=city.spots.find(s=>s.kind==='enter'&&s.id===crossings[id].site)
    outside=outsideDoor(door,1.27)
    trail=[{id:'',...outside}]
   }
   const trailReturn=exit?trail.pop():null
   if(!exit&&!via)trail.push({id:room,x:P.x,z:P.z,y:P.y,a:P.a+PI})
   let from=room;room=id
   const radio=from==='school'&&memory.resonance?'road':from==='trains'&&memory.found.includes('trains+')?'station':from==='market'&&memory.items.includes('sprat')?'checkout':''
   if(!id&&radio&&!events.has('radio-'+radio)){memory.broadcast=radio;write(saveKey,memory)}
   freeInterior()
   if(room){
    buildInterior()
    if(exit){
     let p=trailReturn
     setPose(p.x,p.z,p.a,p.y)
    }else if(via==='reverse')setPose(...crossings[id].entry)
    else if(portal)setPose(...inside.spots.find(s=>s.portal===portal).entry)
    else setPose(0,5,0)
    await ready
    gpu.mapRoom(roomBuffer,true)
    flashPlace(names[id])
   }else{
    setPose(outside.x,outside.z,outside.a);inside=null;stream(true);lastPlace=''
    if((from==='tower'||from==='stacks')&&!via){
     // Clear the projecting canopy and look back at the threshold before
     // swinging behind the driver as he walks away.
     const d=city.spots.find(s=>s.kind==='enter'&&s.id===from)
     setPose(d.x+1.48*sin(d.a),d.z+1.48*cos(d.a),PI-d.a)
     arrival={x:P.x,z:P.z,a:P.a,side:-1,t:0,walk:0}
     pan=-2.39;pitch=.246
    }
    if(via==='through'){
     const ruts=!memory.gangway
     if(ruts)camA=P.a=Math.atan2(-240-P.x,P.z+443.6)
     // Keep the doorway in shot on the first arrival. Starting directly
     // behind the actor here would press the lens against the exit wall.
     if(!events.has('arrival-'+from)){
      events.add('arrival-'+from)
      const side=-1
      arrival={x:P.x,z:P.z,a:P.a,side,t:0,walk:0,ruts}
      pan=side*(ruts?.94:2.39);pitch=.246
     }
     flashPlace(crossings[from].place)
     say(ruts?'У края сложен трап. Вон жёлтый рычаг.':'Коридор был длиннее самого здания.',3.8)
     sound.fx('signal',.44)
     lastCheck=[1e6,1e6];discover()
    }
    if(from=='church'&&memory.found.includes('cellar'))haunt('snow','Снег… Он летит вверх.',7)
    if(from=='tower'&&memory.found.includes('tower'))haunt('light','Под водой что-то мигает. Как в книге сигналов.',5)
   }
   target=null;buttonHint.hidden=true;signal=0
   if(room){
    // Build the light field, doors, shadow and first camera shot under black.
    camera(1/60);paint(0)
    await new Promise(requestAnimationFrame)
   }
   busy=false;$('black').style.opacity=0
  }catch(e){problem(e)}
 }
 async function balcony(){
   if(busy)return
   busy=true;stop();say('');$('black').style.opacity=1
   const up=!gallery
   sound.fx('door')
   for(const ms of [180,380,588])setTimeout(()=>sound.step('wood',false),ms)
   await new Promise(resolve=>setTimeout(resolve,815))
   if(up){
     gallery={view:galleryView(P,memory),x:P.x,z:P.z,inside}
     room='';inside=null;P.lamp=false
     gallery.view.update(0,0,0,say)
     cam=null;stream(true);flashPlace('Маяк   ·   Смотровая площадка')
     $('torch').textContent='Ближе'
   }else{
     room='tower';inside=gallery.inside
     const {a,lamp}=gallery.view.savedCamera
     setPose(gallery.x,gallery.z,a+PI);P.lamp=lamp;gallery=null
     $('torch').textContent='Свет';flashPlace(names.tower)
   }
   signal=vision=echoT=0;target=null;busy=false;$('black').style.opacity=0
 }
 function endMonitor(){
   scene='play';stop();timer=signal=0
   $('cinema').classList.remove('surveillance');stage.classList.remove('cctv')
   $('cinema').hidden=true;$('hud').hidden=false
   sound.fx('click');say('Камера в углу. Там ведь даже провода нет.',3.1)
   camera(.016);nearest()
 }
 function finishLift(){
   const back=P.y===inside.sump
   scene='play';timer=signal=0;shot=null
   if(back)setPose(...inside.liftLanding)
   else setPose(0,-1.72,0,inside.sump)
   $('cinema').hidden=true;$('hud').hidden=false
   flashPlace(back?'Европа · Париж':'Парковка   −13')
   camera(.016);nearest()
 }
 function answerBelow(){
   if(memory.deadLine){
     sound.fx('click')
     say('Из трубки капает вода.',2.65)
     return
   }
   direct('lastLine',0,-10.91,'',12.22)
   take.lamp=P.lamp;P.lamp=false
   memory.deadLine=true;write(saveKey,memory)
   setPose(0,-9.99,0,inside.sump)
   $('hud').hidden=true;$('cinema').hidden=false
 }
 function finishLine(){
   setPose(0,-9.38,PI,inside.sump)
   leaveShow()
 }
 function lineFrame(t,cue){
   if(cue(.78))sound.fx('phone')
   if(cue(1.48))say('Алло?..',1.25)
   if(cue(2.34))sound.fx('gulp')
   if(cue(2.97))sound.fx('locked')
   if(cue(3.21))sound.fx('ring',-.86,.83)
   if(cue(3.77))sound.fx('ring',.82,.74)
   if(cue(4.27))sound.fx('pipes',.31)
   if(cue(4.74))sound.fx('relay')
   if(cue(5.11))sound.fx('riverFoam',-.15)
   if(cue(5.52))sound.fx('railpass',0)
   if(cue(6.32))sound.fx('splash')
   if(cue(6.96))sound.fx('gulp')
   if(cue(7.84))sound.fx('ring',0,.52)
   if(cue(10.03))sound.fx('scree',0,.68)
   if(cue(10.61))sound.fx('breath',0,.74)
   if(cue(11.48))sound.fx('dryTap',-.31,.46)
   const cut=(eye,aim,fov,detail=true,dark=false)=>{
     cam=eye;look=aim;cam[1]+=P.y;look[1]+=P.y
     shot={fov,detail,radio:0,blackout:dark?100:-100}
   }
   if(t<2.57){
     cut([-1.31+.46*smooth(t/2.5),1.58,-9.94],[-.11,1.485,-10.34],1.81,false)
   }else if(t<3.19){
     cut([-.88,1.04,-9.71],[-.26,1.49-.98*smooth((t-2.58)/.49),-10.55],1.73)
   }else if(t<4.78){
     cut([4.02,1.19,-10.57],[5.12,1.09,-9.61+1.08*(t-3.19)],1.66)
   }else if(t<10.15){
     const dive=smooth((t-6.09)/1.32),jolt=.093*sin(t*24)*sin(PI*dive)
     cut([.21-.21*dive+jolt,1.61-.46*dive+jolt,-8.91-.58*dive],[0,1.03+.49*dive,-.46],1.47,true,t>6.84)
   }else if(t<10.69){
     // Into the unlit underside of the cradle on impact.
     cut([0,.83,-10.65],[0,.68,-10.96],2.42,true,true)
   }else cut([-.81,.29,-9.82],[-.18,.27,-10.52],2.42)
   if(t>=take.duration)finishLine()
 }
 const scorePairs=['① + ③','② + ⑤','① + ③']
 const scoreMark=scorePairs.join('　 ')
 const pairLabels=scorePairs.map(pair=>'<span>'+pair+'</span>').join('')
 function showScore(from){
   returnPage=from
   sound.fx('paper')
   simple('score','Проба № 13','<p>Для пианино в классе. Брать по две клавиши. После каждой пары слушать телефон.</p>'+
     '<h3 class="scorePairs">'+pairLabels+'</h3>'+(from==='book'?'<div class="foot">'+button('back','В блокнот')+'</div>':'<p>Переписал в блокнот.</p>'+back))
 }
 const transmission='Листок из гардероба. «Пост № 13, приём. Вход в аппаратную под бункером на Университетской, 2А».'
 let heldNote=0
 function upright(){
   if(memory.waitingPair){say('Обе клавиши так и остались внизу. С вахты доносится треск.');return}
   stop();heldNote=0
   const peek=memory.score?'<button data-act="peek-score" aria-controls="pianoScore" aria-expanded="false" aria-keyshortcuts="J"><span>Подсмотреть ноты</span> <kbd>J</kbd></button>':''
   overlay('piano',`<article class="upright"><header>Проба № 13${peek}</header>
    ${memory.score?'<div class="musicStand"><p>На слоновой кости остались следы детских пальцев.</p><div id="pianoScore" class="scorePairs" hidden></div></div>':'<p>На крышке карандашом выведено «Партия для двух пальцев. Лист на сцене в актовом зале».</p>'}
    <div class="ivories">${['До','Ре','Ми','Фа','Соль'].map((name,i)=>'<button data-act="tone-'+(i+1)+'">'+name+'</button>').join('')}</div>
    <output aria-live="polite"></output>${back}</article>`)
 }
 function strike(n){
   const key=panel.querySelector('[data-act="tone-'+n+'"]'),out=panel.querySelector('output')
   const play=(i,g)=>sound.fx('piano',(i-3)*.17,g,[0,261.63,293.66,329.63,349.23,392][i])
   play(n,1)
   if(!heldNote||heldNote===n){
    heldNote=n;key.classList.add('down')
    out.textContent='Клавиша запала.'
    return
   }
   play(heldNote,.66)
   if(!memory.wireFound||memory.resonance){
     heldNote=0;panel.querySelector('.down').classList.remove('down')
     out.textContent=memory.resonance?'Теперь это просто старое пианино.':'На вахте что-то дребезжит.'
     sound.fx('duty',.73,.45);return
   }
   memory.waitingPair=min(n,heldNote)*10+max(n,heldNote)
   heldNote=0;write(saveKey,memory);resume();sound.fx('ring',.79,.32)
   say('Обе запали. А звук идёт из коридора…')
 }
 function listenAtDesk(){
   const chord=memory.waitingPair,beat=memory.measure||0
   const correct=chord===[13,25,13][beat]
   const step=correct?beat+1:0
   const line=!memory.wireFound?'Провод обрезан. Зачем на вахте одна трубка?':
    memory.resonance?'Тишина.':!chord?'Слышу только собственный пульс.':
    !correct?'Глухой гудок… Обе клавиши отскочили.':
    ['','Щелчок. Похоже, замок открылся.','Два щелчка. В трубке мой вдох.','Три… Это из гардероба!'][step]
   direct('wireDesk',3.42,4.52,line,step===3?6.6:4.15)
   take.step=step;take.chord=chord
 }
 function showChart(){
   const icon=document.querySelector('#quick [data-act="map"]')
   if(icon)icon.hidden=!memory.chart
 }
 // The approach goes through walk() so a chair or a rail still stops the actor.
 let traceAtArch=null
 function threshold(side){
   if(events.has('creation')){
     say('Две фигуры держат один камень. А тень всего одна.',3.1)
     return
   }
   direct('creation',creation.x,creation.z,'Под этой аркой загадывают желание. Только идти надо вдвоём…',6.37)
   if(!take)return
   take.side=side
   take.angle=side>0?-creation.a:PI-creation.a
   {
     rememberLook('creation')
     traceAtArch={at:time+1.94,side}
   }
 }
 function archTracks(m,lights){
   if(!traceAtArch)return
   const age=time-traceAtArch.at,dir=traceAtArch.side
   if(age>27){traceAtArch=null;return}
   // Children's prints catch up beside a longer stride, then carry on alone.
   for(const small of [false,true])for(let i=0;i<(small?10:4);i++){
     const life=age-(small?i*.317:-.87)
     if(life<0)continue
     const foot=i%2?1:-1
     const [x,,z]=creation.point(dir*((small?.327:-.192)+foot*(small?.067:.103)),0,dir*(1.843-i*(small?.411:.572)))
     m.at(x,z,creation.a+(dir<0?PI:0)+foot*.095,.068)
     const w=(small?.081:.116)*clamp(life*10)*clamp((27-age)*.4)
     if(w<.002)continue
     for(const [d,b,h] of [[-.48,1,1.29],[.54,.79,.64]]){
       m.shadow(0,.003,d*w,2.41*w,2.836*w)
       m.flat(0,.004,d*w,b*w,w*h,0x64605a,2)
       for(let j=-1;j<2;j++)m.flat(0,.005,(d+.243*j)*w,b*w*.93,.081*w,0x9b9e99)
     }
   }
 }
 let take=null
 function direct(id,x,z,line,duration=4.26){
   if(take||busy||scene!=='play')return
   stop();arrival=null;drag=null;manualT=viewT=pan=pitch=0
   take={id,x,z,line,duration,t:0,start:P.a,angle:Math.atan2(x-P.x,P.z-z)}
   scene='vignette';target=null;buttonHint.hidden=true;signal=0;say('')
 }
 // Cut to the working side of the fixture, with room for the arm and
 // a clear retreat. The normal collision solver owns the step backwards.
 function startWater(s,index,wet,line){
   if(s.id==='tackle'){
     const offset=-.19,stand=.993,lamp=P.lamp
     setPose(s.pos[0]+offset,s.pos[2]+stand,0,s.y)
     direct('tackle',s.pos[0],s.pos[2],'',19.29)
     if(memory.water?.open)take.t=4.37
     Object.assign(take,{s,offset,stand,lamp})
     P.lamp=false
     return
   }
   const basin=s.id==='basin',offset=basin?.063:-.215
   const x=s.pos[0]+(basin?0:(index-2)*.72),z=s.pos[2]
   const lamp=P.lamp
   setPose(x+offset,z+(basin?.714:.54),0,s.y)
   direct(s.id,x+offset,z,line,basin?(wet?5.87:3.37):(wet?4.05:1.32))
   Object.assign(take,{x,index,offset,wet,lamp,angle:0})
   P.lamp=!basin
 }
 function waterFrame(q,dt,cue){
   const {x,z,t,wet}=q,basin=q.id==='basin'
   q.motion=waterworks.motion(q)
   reaction=q.motion.pose
   const pan=basin?.14:(q.index-2)*.31
   if(cue(.38))sound.fx('valve',pan,basin?.54:1)
   if(basin){
     if(cue(1.07))sound.fx(wet?'tap':'dryTap',pan)
     if(t<1.38){
       cam=[x+1.062,1.62,z+.81];look=[x+.093,1.397,z+.223]
       shot={fov:1.86}
     }else{
       const f=smooth((t-1.38)/2.74)
       cam=[x+.31-.19*f,1.895,z+.96-.24*f]
       look=[x,1.256-.124*f,z-.035]
       shot={fov:(1.77+.38*f)*min(1,innerWidth/innerHeight*1.04),macro:true}
     }
     if(wet&&cue(3.04))sound.fx('bubble')
     if(wet&&cue(3.47))sound.fx('key',.12,.52)
     if(wet&&cue(4.04)){memory.water.full=true;write(saveKey,memory)}
     if(cue(wet?4.01:1.92))say(q.line,2.71)
   }else{
     if(wet&&cue(.98))sound.fx('pipes',pan)
     const retreat=wet?clamp((t-1.27)/.92):0
     walk(dt,-1.27*sin(PI*retreat))
     const f=smooth((t-1.06)/1.62)
     cam=[x+.83-.24*f,P.y+1.81+.28*f,z+.88+2.31*f]
     look=[x-.09+(.21*(2-q.index))*f,P.y+1.56-.165*f,z+.14+.26*f]
     shot={fov:1.93-.54*f,lampSlope:.24-.42*f}
     if(wet&&cue(2.18))say(q.line,3.31)
   }
   if(t<q.duration)return
   P.lamp=q.lamp
   shot=take=reaction=null;scene='play';stop();camA=P.a;cam=null;camera(0);nearest()
   if(!preview&&!basin&&!wet)waterworks.valves(q.index)
 }
 // A close-up never teleports Ilya or owns the save. Commit the discovery
 // at the successful input, then use one exit for playback and skip.
 function insert(kind,data={},done){
   const [duration,...cues]=mechanisms.scenes[kind]
   direct('mechanism',P.x,P.z,'',duration)
   const location=kind==='church'||kind==='bunker'||kind==='loft'
   Object.assign(take,{kind,data,cues,done,location})
   resume();$('cinema').hidden=false
 }
 function finishInsert(){
   const {done}=take
   take=shot=reaction=null;scene='play';stop()
   $('cinema').hidden=true;$('hud').hidden=false
   cam=null;camera(0);nearest()
   done?.()
 }
 // Start with Ilya turning. Cut to the object just before the line, using
 // the same world coordinates as its model, then release the lens with take.
 function detailView(q,cue){
   const {x,z,t,id}=q
   const k=smooth((t-.86)/(q.duration-1.05))
   if(id==='lion')return exchange.lionView(q,cue)
   if(q.carousel){
     const {a,h}=q.carousel
     const angle=a+.39-.62*k,r=2.84-.68*k
     return {eye:[x+sin(angle)*r,h+1.57+.32*k,z+cos(angle)*r],aim:[x,h+1.08+.14*k,z],fov:2.08}
   }
   if(id==='school')return {eye:[-.73+.71*k,1.96,-9.61-1.03*k],aim:[-.15+.34*k,2.025,-11.91],fov:2.13}
   if(id==='plazaWreck'){
     const side=P.z< -8?1:-1
     return {eye:[-1.79-.81*k,1.86-.48*k,-8+side*(2.54-.68*k)],aim:[-4.85,1.26-.29*k,-8],fov:1.26}
   }
   if(id==='ward'){
     if(cue(1.76))sound.fx('relay',-.15,.72)
     return {eye:[2.56+.28*k,1.38-.12*k,-6.47-.23*k],aim:[3.052,.948,-7.276],fov:2.64,macro:true}
   }
   if(id==='lab'){
     if(t<2.04)return {eye:[-1.27+.94*k,1.57,-5.61-.85*k],aim:[0,1.77,-8.4],fov:2.21}
     if(cue(2.12))sound.fx('breath',-.14)
     return {eye:[-1.37+.24*k,1.39-.13*k,-6.19-.26*k],aim:[-1.08,1.19,-7.21],fov:2.36,macro:true}
   }
   if(id==='house'){
     const side=P.z<z?-1:1,h=city.grade(x,z)
     if(t<2.78)return {eye:[x+side*(4-7*k),h+5,z+side*(45-5*k)],aim:[x,h+19,z],fov:1.26}
     if(cue(3.38))sound.fx('click',.32,.68)
     // The window that blinks is on the right tower on either facade.
     const u=x+side*(10.367-.991),v=z+side*10.846,y=h+14.84+3*1.844
     return {eye:[u-side*(3.46-2*k),y-2.2+k,v+side*(9.6-4*k)],aim:[u,y,v],fov:2.34}
   }
   if(id==='exposed'){
     const y=city.grade(-332.54,-689.205)+3.36
     const a=clamp(Math.atan2(P.x+334.47,P.z+697.93),-2.53,-.63)+.25*(k-.5)
     const r=2.23-.84*k
     return {eye:[-334.47+r*sin(a),y-.49+.29*k,-697.93+r*cos(a)],aim:[-334.47,y-.097,-697.93],fov:2.12}
   }
   if(id==='motor'){
     const y=city.grade(x,z)
     return {eye:[x+3.68-1.04*k,y+.83,z+5.18],aim:[x+.27,y+.78,z+1.54],fov:1.75+.42*k}
   }
   if(id==='ambulance'){
     const y=city.grade(-194.4,-420.4)
     if(cue(2.31)){pager=time;sound.fx('pager',.04,.67)}
     return {eye:[x-3.85+1.51*k,y+1.81,z-2.72+2.01*k],aim:[x+.08,y+1.53,z-.16],fov:1.78+.48*k}
   }
   if(id==='wire'){
     const y=city.grade(-167,-382)
     return {eye:[x+.74-.37*k,y+.94,-380.62-.69*k],aim:[x,y+.03,-381.81],fov:1.84}
   }
   if(id==='tracks'){
     const d=fromEast?-1:1,u=(fromEast?17.47:5.7)+d*.61*(t/.34-1.45)
     const v=10.72+.052*t/.34,y=city.grade(u,v)
     return {eye:[u-1.33*d,y+1.98,v+1.27*d],aim:[u,y,v],fov:1.89}
   }
   if(id==='coal'){
     const y=city.grade(-269,-447)
     return {eye:[-275.2-1.42*k,y+4.16,-442.13],aim:[-273.79,y+9.65+1.12*k,-452.92],fov:1.75}
   }
   if(id==='retreat'){
     const y=city.grade(rescue.x-1.62,rescue.z-5.156)
     return {eye:[rescue.x-3.13+.84*k,y+1.84+.82*k,-444.03],aim:[rescue.x-1.39+.74*k,y+1.27-.37*k,-440.88],fov:1.93}
   }
   if(id==='cable'){
     const y=city.grade(27.12,-80.6)
     if(q.north)return {eye:[24.01-1.13*k,y+1.69,-85.87],aim:[23.62-1.43*k,y+.92,-82.89],fov:1.8}
     return {eye:[30.38-.39*k,y+1.54,-76.23-.87*k],aim:[29.73,y+1.28,-78.86],fov:2.09}
   }
   if(id==='break'){
     // Stay on the near lip, looking along the line of sight already tested.
     const y=P.y,fall=q.fall
     return {eye:[P.x,y+1.74,P.z],aim:fall?[fall.x,fall.y-1.9*k,fall.z]:[x,y+1.05,z],fov:1.58+.29*k}
   }
 }
 // Live monitor speaker on the mixing desk. The diaphragm and level
 // lamps follow the same recorded breath, including in the replay.
 function labSpeaker(m,t){
   m.at(-1.073,-7.34,0,.931)
   m.cushion(0,.248,0,.532,.496,.241,0x51483c,.024,10)
   m.box(0,.248,.123,.493,.45,.014,0x211e1a,10)
   const level=smooth(t/.32)*(1-smooth((t-1.48)/.87))*(.64+.21*sin(t*16)+.14*sin(t*47))
   const z=.151+.017*level*sin(t*121)
   const point=(i,r,v)=>[r*cos(i*PI/12),.271+r*sin(i*PI/12),v]
   for(let i=0;i<24;i++){
     const a=point(i,.176,.173),b=point(i+1,.176,.173)
     m.beam(a,b,.017,0x94836c,10)
     m.quad(a,b,point(i+1,.062,z),point(i,.062,z),0x494848,10)
     m.quad(point(i,.062,z),point(i+1,.062,z),point(i+1,0,z+.033),point(i,0,z+.033),0x92908a,10)
   }
   for(let i=0;i<9;i++){
     const lit=i<level*9
     m.box(-.16+.04*i,.059,.137,.03,.016,.009,lit?i<6?0xffbc53:0xfd461a:0x564835,lit?-1:10)
   }
   m.at()
 }
 function closeDetails(m,q){
   if(q.id==='lion')exchange.lionWater(m,q)
   if(q.id==='wire'){
     // The cable disappears into the snow on the first bunker tread.
     m.at(-167,-381.81,0,city.grade(-167,-382))
     let last
     for(let i=0;i<=36;i++){
       const u=i/36,arc=sin(PI*u)
       const h=.024+arc*(.06+.042*sin(q.t*32+4*u)*sin(q.t*3.4))
       const p=[-1.09+u*2.15,h,.076*sin(u*7)+.035*arc*sin(31*q.t+9*u)]
       if(last)m.beam(last,p,.035,0x231e19,10)
       last=p
     }
   }
   if(q.id==='ward'){
     const click=smooth((q.t-1.64)/.1)*(1-smooth((q.t-1.76)/.12))
     m.at(3.049,-7.32,0,.84)
     for(const side of [-1,1])m.cushion(.072*side,.193-.029*click,-.068,.022,.038,.058,0x211c1c,.006,306)
   }
   m.at()
 }
 // Deliver the call only after the current interaction and map have closed.
 let checked=-1,heardCount=0
 const specialLines={
  mobile:'Мобильник',
  glass:'А если поднести зеркальце… Вот! Теперь можно прочитать.',
  road:'Машины! Совсем рядом… Нет, это из приёмника.',
  station:'Колёса стучат… Откуда здесь поезд?',
  checkout:'Касса пищит. Там кто-то покупает продукты…',
  gust:'А я-то думал, кто там за перилами…',
  gulls:'На троих у вас, что ли, одна селёдка?',
  keeper:'Он сейчас взял пенальти?! Снеговик?!',
  scope:'Да он же за мной поворачивается…'
 }
 function special(id,script=''){
   if(!specialLines[id])return
   const [x,y,z]=sights[id]||[P.x,P.y,P.z]
   direct(id,x,z,specialLines[id],({mobile:Infinity,glass:5,gust:4.2,gulls:4.3,keeper:4.7,scope:6.7,station:7.5})[id]||5.9)
   if(!take)return
   take.special=true;take.script=script
   $('cinema').hidden=false;$('hud').hidden=true
   if(['keeper','scope','gust','gulls'].includes(id))street.focus(id,time,P.x>10?1:-1)
   else if(id==='mobile')sound.fx('mobile')
   else if(id==='glass'){
     const display=$('handheld')
     display.innerHTML='<div class="glassNote"><b>'+script+'</b></div>'
     display.hidden=false
     sound.fx('click')
   }else sound.fx('interference',0,.54)
 }
 function clearDisplay(){
   $('handheld').hidden=true;$('handheld').replaceChildren()
 }
 function endSpecial(){
   const after=take.after
   street.release(take.id)
   clearDisplay()
   take=reaction=shot=null;scene='play';stop();cam=null;camera(0);nearest()
   $('cinema').hidden=true;$('hud').hidden=false;say('')
   if(after&&!preview)readItem(after,'world',true)
 }
 function specialFrame(q,t,cue){
   const {id}=q
   if(id==='mobile'){
     if(cue(1.95)){
       const display=$('handheld')
       display.innerHTML=collection.screen(memory,true)
       display.hidden=false
     }
     return
   }
   if(id==='keeper'){
     const h=city.grade(q.x,q.z),wide=max(1,1.22*innerHeight/innerWidth),f=smooth((t-.35)/1.48)
     cam=[q.x-(6.85-2.37*f)*wide,h+2.38,q.z+(.65+1.6*f)*wide]
     look=[q.x-.91,h+1.27,q.z+2.32-1.93*f]
     shot={fov:1.55}
   }else if(id==='gust'){
     const side=P.x>10?1:-1,k=smooth((t-.18)/2.98)
     cam=[10+side*5.7,2.52,10.2]
     look=[10-side*min(3,t)*.88,1.31+1.63*k,5.91+9.16*k]
     shot={fov:1.55}
   }else if(id==='gulls'){
     const k=clamp(t/3.6),[x,z]=wharf.at(-3.94+11.7*k,-1.56+min(2,1.35*(t-1.6)**2))
     const [a,b]=wharf.at(-1.22,2.4)
     cam=[a,2.81,b];look=[x,1.99+1.56*(2*k-1)**2,z]
     shot={fov:1.95}
   }else if(id==='scope'){
     const a=Math.atan2(P.x-q.x,P.z-q.z)
     cam=[q.x+5.4*sin(a),2.85,q.z+5.4*cos(a)]
     look=[q.x,.84,q.z];shot={fov:1.63}
   }else if(['road','station','checkout'].includes(id)){
     const a=P.a,y=P.y,k=smooth(t/3.2)
     cam=[P.x+2.28*sin(a)+.98*cos(a),y+1.75,P.z-2.28*cos(a)+.98*sin(a)]
     look=[P.x,y+1.37,P.z];shot={fov:1.75+.48*k,radio:t<.75||t>q.duration-.63?.43:.08}
     reaction={t:clamp(t/2),side:1,alarm:true}
     if(cue(.57))sound.fx(id==='road'?'flyby':id==='station'?'railpass':'scanner',.21)
     if(id==='road'&&cue(2.06))sound.fx('flyby',-.45,.77)
     if(cue(q.duration-.6))sound.fx('interference',-.25,.57)
   }
   if(cue(id==='glass'?.53:2.27))say(q.line,q.duration)
   if(t>=q.duration)endSpecial()
 }
 function delivery(){
   if(busy||take||preview||gallery||page!=='world'||scene!=='play')return
   if(checked!==saveRevision){
     checked=saveRevision
     const {count}=collection.totals(memory)
     if(count>heardCount)sound.found(count)
     heardCount=count
     if(count===13&&!memory.mobileRead){
       memory.mobileRead=true
       write(saveKey,memory)
       special('mobile');return true
     }
   }
   if(!room&&memory.broadcast){
     const id=memory.broadcast
     delete memory.broadcast
     if(!events.has('radio-'+id)){
       rememberLook('radio-'+id);special(id);return true
     }
   }
 }
 // A negative kept in the lining of the raincoat. The lock and the
 // session are independent saves so the player can walk away between them.
 let tripKeys=[]
 function tripPanel(notes=false){
   const marks=memory.europa||[],ready=Object.keys(returnTrip.clues).every(k=>marks.includes(k))
   const log=Object.entries(returnTrip.clues).map(([id,[place,where,line]])=>{
     const seen=marks.includes(id)
     const film=seen&&id==='photos'?'<span class="tripFilm">'+returnTrip.film.map(c=>'<i>'+c+'</i>').join('')+'</span>':''
     return '<div class="'+(seen?'traced':'')+'">'+film+'<b>'+place+'</b>'+(seen?line:where)+'</div>'
   }).join('')
   const keys=Array.from({length:18},(_,i)=>button('trip-'+(i+1),i+1)).join('')
   const use=ready&&!notes
   const text=memory.found.includes('claimCheck')?'Квитанция в сумке. На ней лишний снимок.':
     notes?'«Париж», 1 этаж. Пульт на шкафчиках со стороны эскалатора.':
     ready?'Начни с пустого крючка. На снимках — направление, на часах — длина каждого хода.':'Четыре отметки для выдачи. Перепишу в блокнот, где искать остальные.'
   tripKeys=[]
   overlay(notes?'tripNotes':'errand','<article class="claimBoard"><header>Европа　 ·　 Бюро находок</header>'+
     '<h2>Обратный билет</h2><div class="tripLog">'+log+'</div>'+
     (use?'<div class="tripSlots"></div><nav class="tripPad">'+keys+'</nav>':'')+
     '<output aria-live="polite">'+text+'</output><nav class="tripControls">'+
     (use?button('trip-undo','Стереть')+button('trip-issue','Выдать'):'')+button('back',notes?'В блокнот':'Отойти')+'</nav></article>')
   if(use)stampTrip()
 }
 function stampTrip(){
   panel.querySelector('.tripSlots').innerHTML=Array.from({length:4},(_,i)=>
     '<i>'+(tripKeys[i]?String(tripKeys[i]).padStart(2,'0'):'··')+'</i>').join('')
   panel.querySelectorAll('.tripPad button').forEach((b,i)=>b.classList.toggle('pressed',tripKeys.includes(i+1)))
 }
 function pressTrip(a){
   const out=panel.querySelector('output')
   if(a==='trip-issue'){
     if(tripKeys.length<4){
       out.textContent='Нужны четыре номера. Начальный крючок и три остановки.'
       return
     }
     const miss=returnTrip.route().findIndex((n,i)=>tripKeys[i]!==n)
     if(miss<0){
       memory.exposure32=true
       const saved=record('claimCheck')
       insert('claimCheck',{},()=>readItem('claimCheck','world',saved))
       return
     }
     sound.fx('locked')
     out.textContent=miss===0?'Начни с кружка. Где в «Берлине» остался такой же след?':
       'Сбой на ходу № '+miss+'. Читай снимки от кружка вверх, часы — слева направо. Считай промежутки между кнопками.'
     tripKeys.length=miss
   }else{
     if(a==='trip-undo')tripKeys.pop()
     else if(tripKeys.length<4)tripKeys.push(+a.slice(5))
     out.textContent=tripKeys.length===4?'Маршрут набран. Нажми «Выдать».':'От кружка по снимкам. Каждая красная стрелка отсчитывает свой ход.'
   }
   stampTrip()
 }
 let tumblers
 function chairLabel(){
   if(!memory.found.includes('seatStrip'))return 'Проверить карман плаща'
   return memory.seatOpen?'Сесть · ряд 6, место 13':'Осмотреть замок кресла'
 }
 function chair(){
   if(!memory.found.includes('seatStrip')){
     readItem('seatStrip','world')
     return
   }
   if(!memory.found.includes('plaza+')){
     say('Кресло стянуто тросом. Нужен билет… Проверю кассы у входа в кинотеатр.',5)
     sound.fx('locked');return
   }
   if(!memory.seatOpen){
     tumblers=[0,0,0]
     const rows=hallPhoto.bare.map((bare,j)=>{
       const seats=Array.from({length:13},(_,k)=>'<i class="'+(j===5&&k===12?'coat':bare.includes(k+1)?'dry':'')+'"></i>').join('')
       return '<div class="'+(hallPhoto.rows.includes(j+1)?'marked':'')+'"><b>'+(j+1)+'</b>'+seats+'</div>'
     }).join('')
     const wheels=tumblers.map((_,j)=>'<button data-act="wheelSeat-'+j+'" aria-label="Разряд '+(j+1)+'"><span>0</span></button>').join('')
     overlay('errand','<section class="panel seatCode"><small>КАРО　 /　 ЗАЛ 6　 ·　 МЕСТО 13</small>'+
       '<h2>Замок на тросе</h2><div class="seatPrint"><small>Э К Р А Н</small>'+rows+'</div>'+
       '<div class="rowFilm">Ⅱ　 /　 Ⅳ　 /　 Ⅶ</div><p>«Считай спинки без снега. Начни от экрана».</p>'+
       '<nav class="wheels">'+wheels+'</nav><output>Нажимайте на цифры, чтобы повернуть колёсики.</output>'+
       '<nav class="release">'+button('openSeat','Снять трос')+button('back','Отойти')+'</nav></section>')
     return
   }
   if(memory.screened)return
   direct('lastShow',23.992,-4.67,'',17.75)
   if(!take)return
   take.lamp=P.lamp;P.lamp=false
   thought=null;reaction=null
   memory.screened=true
   if(!preview)write(saveKey,memory)
   $('cinema').hidden=false;$('hud').hidden=true
   showFrame(take,0,()=>false)
 }
 function turnSeat(a){
   if(a!=='openSeat'){
     const i=+a.slice(-1)
     tumblers[i]=(tumblers[i]+1)%10
     const key=panel.querySelector('[data-act="'+a+'"]')
     key.querySelector('span').textContent=tumblers[i]
     key.setAttribute('aria-label','Разряд '+(i+1)+' · '+tumblers[i])
     sound.fx('click',.3*(i-1),.6)
   }else if(!hallPhoto.rows.every((row,i)=>hallPhoto.bare[row-1].length===tumblers[i])){
     sound.fx('locked')
     panel.querySelector('output').textContent='Трос натянут. Каждому кадру нужна одна цифра. Считай тёмные кресла в этом ряду.'
   }else{
     releaseSeat()
   }
 }
 function releaseSeat(){
   memory.seatOpen=true
   if(!preview)write(saveKey,memory)
   resume()
   direct('seatCable',24.37,-4.45,'',1.68)
   take.lamp=P.lamp;P.lamp=false
   thought=null;reaction=null
   sound.fx('key')
   $('cinema').hidden=false;$('hud').hidden=true
   cableFrame(0,()=>false)
 }
 function cableFrame(t,cue){
   const follow=smooth((t-.36)/.54)
   cam=[25.07+.24*follow,9.66-.57*follow,-4.16]
   look=[24.36+.2*follow,9.385-.62*follow,-4.49]
   shot={detail:true,fov:2.38,macro:true}
   if(cue(.31))sound.fx('click',.3)
   if(cue(.79))sound.fx('key',.22,.78)
   if(t>=take.duration){leaveShow();say('Трос упал. На сиденье сухо.',2.6)}
 }
 function cable(m,t){
   // The brass lock slides clear of the armrest, falls, then bounces.
   const slide=smooth((t-.17)/.29),fall=max(0,t-.425)
   const bounce=clamp((fall-.354)/.17)
   const y=max(.11,.724-4.9*fall*fall)+.043*sin(PI*bounce)
   const x=.366+.144*slide+.083*smooth(fall/.59)
   m.at(23.992,-4.67,0,8.64)
   const drop=smooth((t-.35)/.48)
   for(let s of [-1,1]){
     let a=[x,y+.072,.218+s*.068]
     for(let j=1;j<=10;j++){
       const u=j/10
       const b=[mix(x,mix(s*.31,.53,drop),u)+.09*drop*sin(8*u+s),
         mix(y+.072,mix(1.34,.031,drop),u),mix(.218+s*.068,-.29-.55*drop,u)]
       m.beam(a,b,.024,0x92857a,10);a=b
     }
   }
   m.box(x,y,.218,.131,.216,.288,0xa8753c,10)
   for(let i=-1;i<=1;i++){
     m.box(x+.07,y,.218+i*.083,.028,.137,.064,0x272429,10)
     for(let j of [-1,0,1])m.box(x+.086,y+j*.039,.218+i*.083,.009,.009,.054,0x998e6e)
   }
   m.at()
 }
 function plazaScene(id){
   const fob=id==='plazaFob'
   if(fob&&memory.plazaThirteen){
     sound.fx('click');say('Села батарейка. А они всё смотрят.',2.6);return
   }
   direct(fob?id:'plazaRide',0,fob?-6.47:7.24,'',fob?8.66:7.82)
   take.lamp=P.lamp;P.lamp=false
   if(fob){
     memory.plazaThirteen=true
     write(saveKey,memory)
   }else{
     take.up=id==='plazaUp'
     take.dest=take.up?inside.top:inside.deck
     sound.fx('lift')
   }
   $('hud').hidden=true;$('cinema').hidden=false
 }
 function finishPlaza(){
   const dest=take.dest
   if(dest)setPose(0,5.06,0,dest)
   leaveShow()
   if(dest)flashPlace(dest===inside.top?'13-й этаж':'Калининград Плаза · 2-й этаж')
 }
 function plazaFrame(q,t,cue){
   const cab=q.id==='plazaRide'
   const cut=(eye,aim,fov,dark=false)=>{
     cam=eye;look=aim;cam[1]+=P.y;look[1]+=P.y
     shot={fov,detail:true,radio:0,blackout:dark?100:-100}
   }
   if(cab){
     // Cross both thresholds in first person. Swap the identical cabins
     // only with both leaves shut, never move the walking collision gate.
     q.open=smooth((t-.53)/.92)-smooth((t-2.85)/.72)+smooth((t-5.58)/.89)-smooth((t-7.12)/.65)
     const n=Math.floor(11*clamp((t-3.64)/1.82))
     q.number=q.up?2+n:13-n
     if(cue(2.84))sound.fx('servo')
     if(cue(3.57))sound.fx('hum',0,.67)
     if(cue(4.49))setPose(0,5.06,0,q.dest)
     if(cue(5.18))sound.fx('lift')
     if(t<.56)cut([1.59,1.64,6.34],[1.91,1.67,7.05],2.14)
     else if(t<2.8){
       const u=smooth((t-.94)/1.86)
       cut([.38*(1-u),1.61+.022*sin(13*t),4.15+5*u],[0,1.35,10.81],1.38)
     }else if(t<5.6){
       const u=smooth((t-3.04)/.86)
       cut([0,1.61+.016*sin(32*t)*u,10.34],[0,1.59+1.32*u,7.78],1.49+1.18*u)
     }else{
       const u=smooth((t-6.02)/1.75)
       cut([0,1.65+.018*sin(13*t),9.16-u*4.1],[0,1.44,-6.47],1.55)
     }
   }else{
     if(cue(.62))sound.fx('key')
     if(cue(1.06))sound.fx('starter',0,.73)
     if(cue(1.77))say('Я же оставил её на мосту…',2.4)
     if(cue(3.86))sound.fx('relay')
     if(cue(4.4))sound.fx('hooks',.57)
     if(cue(5.36))sound.fx('glass',.68)
     if(cue(6.6))sound.fx('breath',-.42,.62)
     if(t<1.06)cut([.115,1.379,-6.21],[0,1.077,-6.47],2.43)
     else if(t<3.86)cut([.46,.82,-7.02],[0,.88,-9.6],1.61)
     else if(t<4.4)cut([.46,.82,-7.02],[0,.88,-9.6],1.61,true)
     else if(t<6.57){
       const u=smooth((t-5.26)/.41)
       cut([2.46+.76*u,2.09,-4.83],[3.73,2.113,-4.75],2.28)
     }else cut([0,1.73,-6.06],[0,1.86,6.94],1.12)
   }
   if(t>=q.duration)finishPlaza()
 }
 function leaveShow(){
   P.lamp=take.lamp
   shot=take=reaction=null;scene='play';stop();camA=P.a;cam=null
   $('cinema').hidden=true;$('hud').hidden=false
   camera(0);nearest();say('')
 }
 function showFrame(q,t,cue){
   // Cut on contact with the cushion. There is no path through the seat
   // collision box. Only the actor rig moves, leaving the aisle pose intact.
   const film=t-1.92
   if(cue(.38))sound.fx('hooks',.4,.51)
   if(cue(1.92))sound.fx('relay',-.28)
   if(cue(2.23)||cue(4.36)||cue(6.52)||cue(8.61))sound.fx('hum',-.26,.68)
   if(film>0&&t<10.36&&floor(film*9)!==q.tooth){
     q.tooth=floor(film*9);sound.fx('winder',-.2,q.tooth%2?.24:.42)
   }
   if(cue(4.5))say('Это же Медовый мост…',2.4)
   if(cue(7.32))sound.fx('glass',-.12)
   if(cue(9.73))sound.fx('snapRib',.12,.86)
   if(cue(10.02))sound.fx('crash')
   if(cue(11.57))sound.fx('breath',.43,.57)
   if(cue(12.21))sound.fx('shutter',-.4)
   if(cue(13.13))say('Это же я. Сейчас.',2.2)
   if(cue(15.07))sound.fx('relay')
   const cut=(eye,aim,fov,macro=false)=>{
     cam=eye;look=aim;shot={fov,macro,detail:true,radio:0}
   }
   if(t<1.92){
     const u=smooth(t/1.92)
     cut([25.48-.34*u,10.45-.48*u,-3.09],[24,9.76-.24*u,-4.48],1.62)
   }else if(t<3.54){
     cut([19.47-.43*smooth(film/1.62),11.14,-13.02],[18.48,11.59,-15.74],2.65)
   }else if(t<4.2){
     cut([24.34,10.84,-5.85],[23.99,10.005,-4.57],3.08)
   }else if(t<6.18){
     const u=smooth((t-3.54)/2.64)
     cut([24.62-.63*u,10.85-.43*u,-6.68+u*.48],[21.4,10.36,1.52],1.53)
   }else if(t<10.36){
     const u=smooth((t-6.18)/4.18),hit=clamp(1-(t-10.02)*3)*Number(t>10.02)
     cut([18.48+.064*sin(59*t)*hit,10.98-.18*u,1.1+2.25*u],[18.5,10.86+.087*hit*cos(74*t),7.12],1.67)
   }else if(t<12.21){
     const u=smooth((t-10.36)/2.57)
     cut([23.55+.33*u,10.03,-3.54-.37*u],[23.99,10.03,-4.52],2.23,true)
   }else if(t<15.07){
     const u=smooth((t-12.21)/2.86)
     cut([18.48,10.91,1.56+2.17*u],[18.5,10.86,7.12],1.68)
   }else cut([21.8,11.7,-8.07],[23.64,9.87,-4.54],1.67)
   if(t>=q.duration)leaveShow()
 }
 function showHall(m,lights,q){
   if(q||P.y>8&&dist(24,-4.67)<15)cable(m,q?.id==='seatCable'?q.t:memory.seatOpen?2:0)
   if(q?.id==='seatCable')lights.unshift([24.84,9.46,-4.25,1.53,0xdec596])
   if(!q||q.id!=='lastShow')return
   const t=q.t,f=t-1.92,on=f>=0&&t<10.36||t>=12.21&&t<15.07
   if(on){
     const frame=floor(f*18)
     if(frame!==q.frame){
       q.image=atlas.projectFrame(ctx=>printReel(ctx,frame,q.still))
       q.frame=frame
     }
     // The film is part of the world mesh. Seats, curtains and the
     // actor occlude it with exactly the same depth as the blank cloth.
     m.at(0,0,0,8.64)
     m.quad([24.17,.63,7.106],[12.83,.63,7.106],[12.83,3.81,7.106],[24.17,3.81,7.106],0xffffff,400+q.image)
     // Concentric rings on the objective, dust and an amber pilot light.
     for(let i=0;i<24;i++){
       const pt=(j,r,z)=>[18.48+r*cos(j*PI/12),2.95+r*sin(j*PI/12),z]
       for(let [r,d,z,color] of [[.244,.202,-15.64,0x776659],[.202,.146,-15.61,0x161b22],[.146,.115,-15.58,0xb7af97]])
         m.quad(pt(i,r,z),pt(i+1,r,z),pt(i+1,d,z+.03),pt(i,d,z+.03),color,10)
       m.tri(pt(i,.115,-15.55),pt(i+1,.115,-15.55),pt(0,0,-15.51),0xfff1d0,-1)
     }
     m.box(18.98,3.09,-15.742,.073,.043,.039,0xf53712,-1)
     for(let k=0;k<6;k++)m.box(17.97,2.8+k*.053,-15.742,.23,.024,.044,0x100f10)
     m.glow(18.48,2.95,-15.48,1.8,0xffe6b7)
     const dust=rng(613)
     for(let j=0;j<147;j++){
       const u=dust(),x=18.48+(dust()-.5)*8*u
       m.box(x,2.95-u*.73+(dust()-.5)*2.1*u+.092*sin(t+j),-15.31+u*21,.011,.014,.011,0xdac99b,-1)
     }
     lights.unshift([18.48,11.59,-15.4,4.52,0xffe1ad],[18.46,10.84,6.1,10.32,0xc0e5fd])
   }
   const settle=smooth((t-.37)/1.55),rise=smooth((t-16.35)/1.24),sit=settle-rise
   const brace=sin(sit*PI),shock=smooth((t-9.87)/.54)*(1-smooth((t-10.51)/1.65))
   const turn=smooth((t-11.56)/.89)*(1-smooth((t-14.9)/.88))
   const rig={seat:sit,x:-2,active:1,y:.936-.271*sit,lean:-.07-.38*brace+.112*sit-.27*shock,balance:0,
     nod:-.17*brace+.063*sit-.38*shock,glance:-.18*sit+.98*turn,shoulders:.34*turn,
     foot:[-1,1].map(s=>({p:[s*.147,.104,s*.052-.382*sit],yaw:-s*.13})),
     hand:[-1,1].map(s=>({weight:sit,wrist:[s*.215,.806,-.257],pole:[s*.58,.64,.26],
       target:[s*.172,.768,-.389],back:[0,1,0]}))}
   if(t>=3.54&&t<4.2)lights.unshift([24.17,10.42,-5.33,1.87,0xb5c6e8])
   lights.unshift([23.72,10.48,-3.61,on?3.12:1.75,on?0x819fb4:0x5d4741])
   m.at(23.992,-4.18-.382*sit,PI,8.66)
   drawActor(m,0,0,time,0,rig,-1,null,null,hypot(cam[0]-24,cam[2]+4.6))
   m.at()
 }
 // Original 18 fps film. Perspective is from inside the stranded car.
 // Keep the print and cracks fixed to the glass while the rail rushes past.
 function printReel(c,n,still){
   const f=n/18,grain=rng(n+19),fixed=rng(613)
   c.setTransform(.5,0,0,256/144,0,0)
   const fill=(color,x=0,y=0,w=512,h=144)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   function stroke(color,width,...p){
     c.strokeStyle=color;c.lineWidth=width;c.beginPath()
     for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
     c.stroke()
   }
   function ink(str,x,y,size,color){
     c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
     c.font='bold '+size+'px monospace';c.fillText(str,x,y)
   }
   function glow(x,y,r,color){
     const g=c.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,color);g.addColorStop(1,'#eed3a100')
     fill(g,x-r,y-r,r*2,r*2)
   }
   fill('#dcd8bd')
   if(f>10&&still){
     // The last frame of the reel is the back of this very spectator.
     // Project it at the centre of the wider screen, preserving its aspect.
     const push=smooth((f-10.29)/2.83),width=285+122*push
     fill('#0f1414')
     c.save()
     c.filter='grayscale(50%) contrast(123%) brightness(128%)'
     c.drawImage(still,256-width/2,72-width*.32,width,width*.64)
     c.restore()
     ink('06:13:00',256,122,10,'#f3e7d0')
   }else if(f<1.53){
     const u=f/.51
     c.strokeStyle='#31332e';c.lineWidth=2
     for(const r of [47,54]){
       c.beginPath();c.arc(256,72,r,0,PI*2);c.stroke()
     }
     stroke('#353633',1,256,0,256,144);stroke('#353633',1,0,72,512,72)
     stroke('#4f463a',3,256,72,256+78*sin(2*PI*u),72-78*cos(2*PI*u))
     ink(String(3-floor(u)),256,76,68,'#181917')
   }else{
     const drive=clamp((f-1.53)/6.58),turn=smooth((f-5.73)/2.36),centre=256-turn*198
     const sky=c.createLinearGradient(0,0,0,144)
     for(const [a,v] of [[0,'#1d3035'],[.46,'#bac8bd'],[.5,'#8a9187'],[1,'#253339']])sky.addColorStop(a,v)
     fill(sky)
     c.save()
     c.translate(centre,71);c.rotate(-turn*.15)
     for(let j=-13;j<=21;j++){
       const h=fixed()*13+4
       fill('#394345',j*22,-h,22,h)
       for(let k=0;k<4;k++)if(fixed()<.38)fill('#dcc591',j*22+5*k,-h+2,2,2)
     }
     // Pitched roof, spire and clock seen through snow.
     const spire=-68-drive*20
     fill('#293336',spire,-31,17,34)
     stroke('#293336',3,spire+8,-63,spire+8,-29)
     for(let y=0;y<27;y++)fill('#293336',spire+8-y*.33,y-58,1+y*.66,1.3)
     glow(spire+8,-23,10,'#e1cda8');fill('#ece7d4',spire+6,-25,4,4)
     for(let s of [-1,1]){
       stroke('#e2e4da',3,0,0,420*s,86)
       for(let j=54;j>=0;j--){
         const z=(j+1-(drive*16%1)),x=280*s/z,y=61/z
         stroke('#1f2c32',max(1,7/z),x,y,x,y-86/z)
         if(j%6===floor(drive*16)%6){
           stroke('#222929',max(1,9/z),x,y,x,y-234/z,x-26*s/z,y-234/z)
           glow(x-26*s/z,y-234/z,136/z,'#ffb96a')
           fill('#fff2c9',x-33*s/z,y-238/z,14/z,8/z)
         }
       }
       stroke('#22282d',4,0,0,465*s,-41)
       stroke('#e6f4f2',1,0,-1,465*s,-43)
       stroke('#273135',2,0,0,465*s,32)
     }
     c.restore()
     for(let j=0;j<390;j++){
       const d=(fixed()+drive*1.6)%1,x=256+(fixed()-.5)*760*d,y=72+(fixed()-.5)*240*d
       stroke('#f0efdcaf',.3+d*1.4,x,y,x+(x-256)*.026*d,y+(y-72)*.04*d)
     }
     const blade=sin(f*3.1)*.92
     stroke('#1c2429',5,163,148,177+sin(blade)*143,143-124*cos(blade))
     stroke('#121c20',14,0,148,145,131,356,135,512,144)
     fill('#122028',203,0,103,21);fill('#617170',206,2,97,16)
     for(const [x,y,a,start,flip] of [[217,88,-.36,5.52,1],[310,86,.33,6.12,-1]]){
       if(f<start)continue
       const v=smooth((f-start)/.19)
       c.save();c.translate(x,y+6*(f-start));c.rotate(a);c.scale(flip*v,v)
       c.fillStyle='#280f10ed'
       function stain(x,y,w,h,a){
         c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
       }
       stain(0,-2,18,18,-.2);stain(-11,6,9,18,-.6);stain(7,10,9,12,.27)
       for(const [u,j,h] of [[-1.4,-9,21],[-.7,-23,34],[-.2,-26,40],[.38,-23,36],[.9,-17,27]]){
         const x=u*18
         stain(x+u*5,j-h/2,4.1,h*.54,u*.26)
         stain(x+u*10,j-h,4.1,5,u*.26)
         stroke('#43161696',2,x,j,x-u*4,j+53+12*(f-start))
       }
       const grit=rng(413)
       for(let j=0;j<320;j++){
         const x=grit()*36-18,y=grit()*36-17
         if(x*x+y*y<319)fill('#a4b4ac55',x,y,1.2,.7)
       }
       for(let j=0;j<9;j++)stroke('#4b151678',grit()*2.2,-17+grit()*32,3,-15+grit()*32,23+grit()*18)
       c.restore()
     }
     if(f>=7.81){
       const cracks=rng(72)
       for(let j=0;j<24;j++){
         let x=260,y=74,a=j*.262
         for(let k=0;k<10;k++){
           const X=x+cos(a)*22,Y=y+sin(a)*14
           stroke('#e0e9e9d9',.8,x,y,X,Y);x=X;y=Y;a+=(cracks()-.5)*.81
         }
       }
     }
     ink(f<8.1?'06:12:'+String(51+floor(f)):'06:13:00',256,124,10,'#f3e7d0')
   }
   for(let j=0;j<460;j++)fill(grain()<.5?'#15171364':'#ffffff53',512*grain(),144*grain(),grain()*2.2,grain()*1.5)
   for(let j=0;j<5;j++)fill('#ffffff46',512*grain(),0,.55,144)
   for(let d of [4,493])for(let j=0;j<7;j++)fill('#101618',d,22*j+(n%3),15,11)
   if(f<.25)fill('rgba(10,12,15,'+(1-f*4)+')')
   if(f>8.11&&f<10)fill('#130f10')
 }
 function directFrame(dt){
   const q=take,t=q.t+=dt,before=t-dt
   const cue=n=>before<n&&t>=n
   if(q.id==='lastLine'){lineFrame(t,cue);return}
   if(q.id==='plazaRide'||q.id==='plazaFob'){plazaFrame(q,t,cue);return}
   if(q.id==='seatCable'){cableFrame(t,cue);return}
   if(q.id==='lastShow'){showFrame(q,t,cue);return}
   if(q.special){specialFrame(q,t,cue);return}
   if(q.id==='mechanism'){
     for(const [at,...fx] of q.cues)if(cue(at))sound.fx(...fx)
     if(q.location){
       const f=smooth(t/q.duration)
       if(q.kind==='loft'){
         cam=[-1.6+2.56*f,2.87-.46*f,2.47+.12*f]
         look=[-.79+1.54*f,1.18,.34];shot={fov:1.75*min(1,innerWidth/innerHeight*1.21)}
       }else if(q.kind==='bunker'){
         // Relay closes at the airlock. Follow the row of ceiling lamps.
         cam=[.44-.32*f,1.43+.07*f,-11.91+.89*f]
         look=[0,2.4,-5.7+1.6*f]
         const row=inside.powerRow
         const i=Math.floor((t-.24)/.32)
         shot={fov:1.55,blackout:i<0?100:-100,powerFront:i<0?-17:i>=row.length-1?100:(row[i]+row[i+1])*.5}
       }else{
         const [x,y,z]=inside.spots.find(s=>s.kind==='down').pos
         if(t<1.04){
           cam=[x-.29+.06*t,1.17,z+.52]
           look=[x-.033,1.082,z+.056]
           shot={fov:2.24*min(1,innerWidth/innerHeight*1.17),macro:true}
         }else if(t<2.08){
           cam=[x-.82+.21*(t-1),1.46,z+2.01]
           look=[x-.35,1.18,z-.34]
           shot={fov:1.62*min(1,innerWidth/innerHeight*1.43)}
         }else{
           // The lens passes through the left leaf, then follows the 313 mm treads.
           const steps=(t-2.08)/.36,phase=steps*PI
           const u=x-.56+.27*smooth((steps-3)/5)+.026*sin(phase)
           const h=1.53-.164*steps-.023*cos(2*phase),v=z-.4-.313*steps
           cam=[u,h,v];look=[u+.08,h-1.42+.47*smooth((steps-4)/4),v-1.65]
           shot={fov:1.48}
           for(let i=1;i<=8;i++)if(cue(2.08+.36*i))sound.step('stone',false,room)
         }
       }
     }
     if(t>=q.duration)finishInsert()
     return
   }
   if(q.id==='basin'||q.id==='valves'){waterFrame(q,dt,cue);return}
   if(q.id==='tackle'){
     const {x,z}=q
     if(t>=4.37&&!q.reading){
       q.reading=true;q.offset=.012;q.stand=.805
       setPose(x+q.offset,z+q.stand,0)
     }
     q.motion=q.reading?waterworks.letterMotion(q):waterworks.unlock(q)
     reaction=q.motion.pose
     if(t<2.38){
       const f=smooth(t/1.53)
       cam=[x-.294-.024*f,.601+.047*f,z+.692+.038*f]
       look=[x,.555,z+.563-.056*f]
       shot={fov:1.75*min(1,innerWidth/innerHeight*1.14),macro:true}
     }else if(t<4.37){
       const f=smooth((t-2.69)/1.69)
       cam=[x-1.42-.21*f,1.18+.41*f,z+.62+.07*f]
       look=[x-.176,.802+.23*f,z+.392-.081*f]
       shot={fov:1.75*min(1,innerWidth/innerHeight*1.04)}
     }else if(t<7.64){
       const f=smooth((t-4.37)/2.93)
       cam=[x+.07+.044*f,1.213-.05*f,z+.378+.023*f]
       look=[x+.078-.119*sin(f*PI)+.077*f,.634,z+.188]
       shot={fov:1.58*min(1,innerWidth/innerHeight*1.29),macro:true}
     }else if(t<9.21||t>=17.61){
       const f=smooth((t-7.64)/1.57)
       cam=[x-1.06,1.286+.239*f,z-.14+.08*f]
       look=[x,1.03+.272*f,z+.49]
       shot={fov:1.85*min(1,innerWidth/innerHeight*1.07)}
     }else{
       // A view from just in front of Ilya's eyes. Keep the whole sheet
       // in the frame even on a narrow portrait screen.
       const {point,c,b,turn,spread}=q.motion.paper
       const focus=point(.32*(1-spread),.36*(1-turn))
       const D=.342+.037*(1-turn)+.064*sin(PI*turn)+.004*sin(t)
       look=[x+focus[0],focus[1],z+focus[2]]
       cam=[look[0]-.009,look[1]+D*c,look[2]+D*b]
       shot={fov:1.88*min(1,innerWidth/innerHeight*(1.44-.23*sin(PI*turn))),macro:true}
     }
     if(cue(.71))sound.fx('key')
     if(cue(1.55))sound.fx('latch',.15,.59)
     if(cue(2.8))sound.fx('hinge',-.19,.52)
     if(cue(4.21))sound.fx('lidStop',-.24,.79)
     if(cue(5.24))sound.fx('rustle',.24,.47)
     if(cue(6.45))sound.fx('cork',-.38)
     if(cue(7.33))sound.fx('rustle',.26,.91)
     if(cue(8.37))sound.fx('rustle',.04,.43)
     if(cue(9.22))sound.fx('unfold',-.43)
     if(cue(10.68))sound.fx('rustle',-.36,.49)
     if(cue(11.06))sound.fx('unfold',.19,.92)
     if(cue(12.49))sound.fx('rustle',-.29,.68)
     if(cue(15.7))sound.fx('rustle',.31,.24)
     if(cue(17.86))sound.fx('rustle',.09,.57)
     if(t>=q.duration){
       memory.water.open=true;write(saveKey,memory)
       P.lamp=q.lamp
       shot=take=reaction=null;scene='play';stop();camA=P.a;cam=null;camera(0);nearest()
       if(!preview){sound.fx('paper');waterworks.read(false)}
     }
     return
   }
   if(q.id==='tracks')traceStep()
   const wire=q.id==='wireDesk',house=q.id==='house'
   const progress=smooth(t/.54)
   P.a=q.start+delta(q.angle-q.start)*progress
   const margin=wire?.79:q.id==='chart'?.91:1.55
   const startled=q.id==='bell'||q.id==='tram'
   const flinch=startled?clamp((t-3.03)/1.44):0
   // Retreat through the normal movement solver. Never slide through a
   // wall or over a kerb to hit a predetermined camera mark.
   const pace=q.carousel||q.id==='plazaWreck'||q.id==='creation'||q.id==='rupp'?0:flinch>0&&flinch<.34?-1.28*sin(PI*flinch/.34):q.id!=='catfish'&&t>.28&&t<1.17?clamp((dist(q.x,q.z)-margin)*3,0,1.24):0
   walk(dt,pace)
   const f=smooth((t-.75)/1.53)
   reaction=wire?null:{t:clamp((t-.74)/(q.duration-.74)),side:q.side||-1,focus:house?.418:q.id==='chart'?-.56:q.id==='break'?-.41:0,brink:q.id==='break',fall:q.fall}
   if(startled){
     reaction.t=flinch
     reaction.focus=q.id==='bell'?-.228:.081
     reaction.alarm=true
     if(cue(3.12))sound.fx('pant',0,.46)
   }
   if(reaction?.brink)brink=mix(brink,.84,1-Math.exp(-dt*2))
   echoFrame(dt)
   camera(dt)
   const view=t>=.86&&detailView(q,cue)
   if(view){
     cam=view.eye;look=view.aim
     shot={detail:true,fov:view.fov,macro:view.macro,wet:view.wet}
   }else if(startled&&t>=3.94){
     // Reverse shot on Ilya. Check both shoulders before moving the lens
     // in front of him. Keep the chase view if there isn't room.
     if(q.reverse===undefined){
       const old=boom
       let best=0
       for(const side of [-1,1]){
         const a=P.a+.71*side
         const test=[P.x+1.94*sin(a),1.52,P.z-1.94*cos(a)]
         boom=1;traceLens(test,0)
         if(boom>best){best=boom;q.reverse=a}
       }
       boom=old
       q.clear=best>.66
     }
     if(q.clear){
       const a=q.reverse,d=1.94-.27*flinch
       cam=[P.x+d*sin(a),1.52+.08*flinch,P.z-d*cos(a)]
       const old=boom;boom=1;traceLens(cam,0);boom=old
       cam[1]+=P.y
       look=[P.x,P.y+1.403,P.z]
       shot={fov:2.49}
     }else shot={fov:2.04}
   }else if(wire){
     const u=sin(P.a),v=cos(P.a)
     cam=[P.x-1.42*v-.35*u,1.63,P.z-1.42*u+.35*v]
     look=[P.x+.21*u,1.41,P.z-.21*v]
     if(cue(2.07)){
       sound.fx('cutWire',-.17,q.step)
       memory.wireFound=true
       if(q.chord&&q.step!==3){memory.measure=q.step;delete memory.waitingPair}
       write(saveKey,memory)
     }
     if(q.step===3&&t>=3.51){
       cam=[8.12,1.43,-8.17-f*.43];look=[8.75,1.04,-11.43]
       if(cue(3.96)){
        sound.fx('locked');sound.fx('door',-.21,.48)
        memory.measure=3;delete memory.waitingPair;memory.resonance=true;write(saveKey,memory)
       }
     }
   }else if(q.id==='catfish'&&t>=1.13){
     const view=wharf.catfish(t,null,null,q.feed)
     cam=view.cam;look=view.look
     if(cue(1.43))sound.fx('splash',-.38,.65)
     if(cue(4.62))sound.fx('splash',.32,1)
     if(q.feed){
       if(cue(1.21))sound.fx('click')
       if(cue(3.43))sound.fx('gulp')
       if(cue(6.88)){sound.fx('splash',-.21,.72);say('Ещё? Постой… Что это у тебя?',2.6)}
       if(cue(9.84))sound.fx('key')
     }
   }else if(q.id==='rupp'){
     cam=rupp.point(-.532+.734*f,1.59,2.62-.91*f)
     look=rupp.point(-.03,1.176+.13*f,.323)
     shot={fov:1.75+.277*f,macro:true}
   }else if(q.id==='creation'){
     const side=q.side,follow=smooth((t-1.6)/4.21)
     cam=creation.point(.57*side,1.74,side*5.49)
     look=creation.point(0,1.549,0)
     shot={fov:1.61}
     if(t>1.59){
       cam=creation.point(-.41*side,1.49,side*(2.91-2.27*follow))
       look=creation.point(.17*side,.044,side*(1.69-3.46*follow))
       shot.fov=1.664
     }
     for(let i=0;i<10;i++)if(cue(1.94+i*.317))sound.fx('smallstep',.31*side,.63)
     if(cue(3.92))say('Стой… А чьи это следы рядом с моими?',3.5)
   }else if(q.id==='homlin'&&t>=1.13){
     const a=q.yaw+.38-.47*smooth((t-1.13)/4.42)
     const X=q.who===2?-.038:0
     look=[q.x+X*cos(q.yaw),q.height+(q.who===1?.108:.082),q.z-X*sin(q.yaw)]
     cam=[q.x+.68*sin(a),q.height+.216-.084*f,q.z+.68*cos(a)]
     shot={fov:3.51+.49*f,macro:true}
   }else if(q.id==='tram'&&t>=1.12){
     const u=.02+.51*f,v=11.42-1.42*f
     cam=[35.05+u*cos(.251)+v*sin(.251),2.04-.094*f,-10-u*sin(.251)+v*cos(.251)]
     look=[37.347+.238*f,1.985-.076*f,-1.932]
     shot={fov:2.43+1.14*f}
   }else if(q.id==='bell'&&t>=1.12){
     const x=-38+10*clamp((t-.36)/6.64)
     cam=[x+1.06,1.16,-5.51];look=[x,.99,-8.55]
     shot={fov:1.84}
   }else if(q.id==='square'&&t>=1.12){
     const h=city.grade(-467,-753)
     cam=[-472.2+1.4*f,h+2.25,-742.2-1.8*f];look=[-467,h+4.53,-753]
     shot={fov:1.65}
   }else if(house){
     look[0]=mix(look[0],q.x,f);look[2]=mix(look[2],q.z,f)
     shot={fog:mix(85,134,f),fov:mix(1.81,1.39,f)}
     look[1]=mix(look[1],city.grade(q.x,q.z)+19,f)
   }else if(q.id==='chart'){
     cam=[-1.13,2.18,7.19];look=[-2.67,1.19,5.92]
     if(cue(2.25)){memory.chart=true;showChart();write(saveKey,memory);sound.fx('paper')}
   }
   if(startled&&cue(1.71))say(q.id==='bell'?'Так… Стоп.':'А кто там за рулём?..',1.33)
   const speech=startled?3.12:wire?2.45:q.id==='catfish'?3.03:1.12
   if(cue(speech))say(q.line,q.feed?2.94:q.duration-speech+.88)
   if(t>=q.duration){
     shot=null
     take=reaction=null;scene='play';stop();camA=P.a;cam=null;camera(0);nearest()
     if(q.id==='chart'){
       firstMapInk()
       showInk()
     }
     if(q.feed&&!preview){
       // A reload mid-dive leaves the unopened tin available for a retry.
       memory.items[memory.items.indexOf('sprat')]='watch'
       const saved=write(saveKey,memory)
       examine.show('watch','gift')
       say(saved?'Секундная стрелка идёт назад…':'Часы в сумке только до перезагрузки.',4)
     }
   }
 }
 function deskPose(t){
   const lift=smooth((t-1.12)/.97)*(1-smooth((t-3.04)/.87)),p=handsetPose(1.76)
   const dx=3.55-P.x,dz=4.44-P.z,u=sin(P.a),v=cos(P.a)
   return {x:mix(dx*v+dz*u,p.x,lift),z:mix(.92-dx*u+dz*v,p.z,lift),
      y:mix(1.117,p.y,lift)+.117*sin(PI*lift),pitch:mix(PI/2,p.pitch,lift),twist:p.twist*lift}
 }
 function schoolProps(m,lights){
   const t=take?.id==='wireDesk'?take.t:0
   if(t){
    // Use the same actor-local curve for the prop and the articulated fingers.
    m.at(P.x,P.z,-P.a,.026)
    const p=deskPose(t)
    receiver(m,{...p,z:p.z-.92})
   }else{
    m.at(3.55,4.44)
    receiver(m,{x:0,z:0,y:1.143,pitch:PI/2,twist:0})
   }
   const open=t&&take.step===3?smooth((t-3.96)/.58):+!!memory.resonance
   const a=-1.24*open
   m.at(8.492,-11.393,a)
   m.box(.255,.978,0,.512,1.86,.047,0x557973,10)
   for(let y of [.21,.27,1.73,1.79])m.box(.25,y,.026,.349,.029,.012,0x222522)
   m.box(.447,1.14,.061,.033,.183,.09,0xb38a5a)
   m.label(.25,1.469,.031,.18,.091,'13','#322719','#d7c6a9')
   if(open&&!memory.cloakNote){
    m.at(8.748,-11.53)
    m.box(0,1.073,.021,.314,.332,.017,0xeee1be,13)
    m.glint(0,1.08,.035)
    lights.unshift([8.87,1.42,-11.25,1.61,0xfab768])
   }
 }
 function ringBell(feed=false){
   const repeat=bellTime>=0
   bellTime=time;sound.fx('ship')
   if(!repeat){
     say(memory.items.includes('key')?'На ключе выбито название этого катера.':'На верёвке вмятина. Здесь что-то висело.',2.5)
     return
   }
   const line=feed?'Держи, усатый. С Новым годом.':
     memory.items.includes('watch')?'Всё, усатый. Больше нет.':
     memory.items.includes('sprat')?'Чуешь, что у меня в сумке?':
     memory.found.includes('whiskers')?'На обед приплыл… У меня и кильки-то нет.':'Так вот кто водолазов у Высокого моста пугал…'
   direct('catfish',...wharf.at(-13,12.5),line,feed?10.35:6.68)
   take.feed=feed
 }
 // A reading view borrows the renderer for the duration of a subtitle.
 // Keep the walk camera (and its room / sight tests) intact underneath.
 let reading=null
 function endReading(){
   if(!reading)return
   if(caption.textContent===reading.text)say('',0)
   reading=null;caption.classList.remove('reading')
 }
 function study(s,text,seconds){
   // A held walking key must not dismiss a new address on its first frame.
   if(freshInk.length)stop()
   say(text,seconds)
   reading={spot:s,text,x:P.x,z:P.z,a:P.a,room}
   caption.classList.add('reading')
   buttonHint.hidden=true
 }
 function readingView(s){
   // Centre relative to the floor, horizontal setback, rise, azimuth, detail.
   const {x,z,id}=s
   let view=s.study
   if(!inside){
     if(s.kind==='timetable'){
       const a=s.a
       view=[x-.14*sin(a),1.37,z-.14*cos(a),2.02,.09,a-.07]
     }else if(id==='Котельная')view=[x,1.96,-450.75,.95,.1,-.16]
     else if(id==='Шкаф на причале')view=[74.035,1.39,84.036,1.11,.29,-.13]
     else if(id==='Проезд без номера')view=[x,.397,passageZ-3.35,.86,.27,.12]
     else if(id==='Качели'){
       const q=courts.places.find(p=>p.kind==='scarf')
       const t=q.time===null?0:min(time-q.time,q.period)
       const a=.397*smooth(t/.65)*(1-smooth((t-7)/4))*sin(t*2.08)
       view=[x+.064,2.71-2.207*cos(a),165.43+2.207*sin(a),1.12,.28,-.38]
     }else if(s.facade){
       view=s.facade
     }else view=[x,.04,z,1.42,1.84,.63]
   }else if(!view){
     const [u,h,v]=s.focus||s.pos
     if(s.read&&room!=='market')view=[u,h,v,3.54,.06,0,'board']
     else if(s.effect==='ceramic')view=[u,h,v,.55,.63,-.25]
     else if(s.effect==='doorTap')view=[x,1.46,v,1.32,.08,.11]
     else view=[u,h,v,room==='market'?1.06:1.42,.19,(s.yaw||0)+.125]
   }
   const [u,h,v,d,rise,a=0,detail]=view
   const y=h+(inside?s.y||0:city.grade(u,v))
   const ratio=innerWidth/innerHeight
   const fov=detail==='board'?min(2.23,1.27*ratio)/min(1,ratio*1.08):1.99
   return {aim:[u,y-.069*d,v],eye:[u+d*sin(a),y+rise,v+d*cos(a)],fov,detail}
 }
 function instrument(m,detail){
   if(detail!=='meter'&&detail!=='tuner')return
   const [x,y,z]=look
   // Geometric numerals keep the scale registered with the ticks and
   // avoid allocating an atlas slot for each reading.
   function digits(value,u,v,w,size,colour){
     const str=String(value)
     for(let j=0;j<str.length;j++){
       const mask=[63,6,91,79,102,109,125,7,127,111][+str[j]]
       const cx=u+size*1.63*(j-(str.length-1)/2)
       for(let i=0;i<7;i++)if(mask&(1<<i)){
         const h=i===0||i===3||i===6
         const X=h?0:i<3?.5:-.5,Y=[1,.5,-.5,-1,-.5,.5,0][i]
         m.box(cx+X*size,v+Y*size,w,(h?1:.18)*size,(h?.18:1)*size,.001,colour)
       }
     }
   }
   if(detail==='tuner'){
     m.at(x,0,0,1.231)
     for(let i=-30;i<=30;i++)m.box(i*.0099,.026,z,.003,i%5?.022:.046,.003,0x413323)
     m.box(.099,0,z+.003,.007,.109,.004,0x932621)
     for(let j=0;j<=6;j++)digits(84+j*4,(j-3)*.099,-.023,z+.001,.016,0x211c14)
   }else if(detail==='meter'){
     m.at(x,z,0,y+.061)
     m.cushion(0,0,0,.523,.69,.15,0x353934,.047)
     m.cushion(0,.034,.077,.433,.497,.034,0xb6ab8f,.015)
     m.box(0,.178,.096,.337,.108,.009,0x232622)
     digits('00613',0,.178,.103,.034,0xe9e3be)
     for(let i=-6;i<=6;i++)m.box(i*.019,.054,.099,.009,.025,.005,0x443c2e)
     m.box(0,-.063,.1,.369,.111,.011,0x15191a)
     m.cone(0,-.085,.102,.164,.164,.039,0xb2b1aa,48)
     for(let i=0;i<36;i++){
       const a=2*PI*i/36-time*.92
       m.box(.164*sin(a),-.065,.102+.164*cos(a),i%9?.002:.014,.032,.003,i%9?0x3e3b36:0x9e1912)
     }
     m.box(0,-.137,.134,.009,.041,.016,0x89251c)
     for(const a of [-1,1])m.box(.19*a,-.261,.073,.03,.03,.016,0x938063)
   }
   m.at()
 }
 function interact(){
   if(reading){
     const same=target===reading.spot
     endReading()
     if(showInk()||same)return
   }
   if(gallery?.deck||target?.kind==='overlook'){
    stop();sound.fx('click')
    if(gallery){
     Object.assign(P,gallery.view.savedCamera)
     gallery=null;cam=null
    }else{
     gallery={deck:true,watch:target.fleet,view:islandView(P,target)}
     P.lamp=false;flashPlace(target.fleet?'Набережная исторического флота':'Вид на остров Канта')
    }
    $('torch').textContent=gallery?'Ближе':'Свет'
    signal=0;target=null;buttonHint.hidden=true
    return
   }
   if(gallery||target?.kind==='gallery'){balcony();return}
   if(!target){
    // Give an early press on the last walking stride a short grace period.
    // Standing inspections don't arm a future door or interrupt a spoken line.
    if(abs(strideSpeed)>.14)earlyUse=.19
    else if(lineT<=0)say('Здесь ничего нет.',1.25)
    return
   }
   earlyUse=0
   const {kind,id}=target
   if(kind==='paper'&&id==='car'&&!memory.chart){
     memory.chart=true;showChart()
     // Bring over clues found on foot before adding the ticket's address.
     firstMapInk()
     say('Карта города  ·  M     Билет в сумке  ·  I',4)
   }
   if(kind==='mallStair')return crossDoor(target)
   if(kind==='leaf'){
     const d=target.leaf
     if(d.key&&memory.flatDoors?.[d.code]===undefined&&!collected(d.key)){
       sound.fx('locked')
       const seen=memory.triedLocks??=[]
       if(!seen.includes(d.key)){
         clue(()=>seen.push(d.key))
         readSlip(addressSlips().get('lock-'+d.key),write(saveKey,memory))
       }else say(apartmentKeys[d.key].hint,7.4)
       return
     }
     if(d.key&&memory.flatDoors?.[d.code]===undefined){
       sound.fx('key');say('Ключ подошёл. В замке щёлкнуло.',2.6)
       ;(memory.flatDoors??={})[d.code]=true
       if(!write(saveKey,memory))say('Замок останется открытым только до выхода.',3)
     }
     return crossDoor(target)
   }
   if(id==='plumber'||id==='valves'||id==='basin'||id==='tackle'){
     waterworks.use(target,startWater,say,examine);return
   }
   if(target.tenant){nightShift.read(target.tenant);return}
   if(keepsakes[target.souvenir]){nightShift.station(target.souvenir);return}
   if(room==='mall'&&(kind==='locked'||id==='europaUp')){
     if(!memory.liftSeen){memory.liftSeen=true;write(saveKey,memory)}
     scene='lift';timer=signal=0;stop();say('');target=null;reaction=null
     $('hud').hidden=true;$('cinema').hidden=false;buttonHint.hidden=true
     sound.fx('lift');return
   }
   if(id==='lastLine'){answerBelow();return}
   if(id==='plazaUp'||id==='plazaDown'||id==='plazaFob'){plazaScene(id);return}
   if(id==='claimPanel'){
     if(memory.found.includes('claimCheck')){
       const read=()=>readItem('claimCheck','world')
       if(memory.exposure32){read();return}
       // Older walks already own the receipt. Start with it in hand,
       // without printing a duplicate or playing the collection cue.
       memory.exposure32=true;write(saveKey,memory)
       insert('claimCheck',{},read)
       take.t=3.54
       return
     }
     if(!memory.tripStarted){memory.tripStarted=true;write(saveKey,memory)}
     tripPanel();return
   }
   if(id==='cinemaSeat'){chair();return}
   if(kind==='inspect'&&id==='rupp'){
     direct('rupp',rupp.x,rupp.z,'Юлиус Рупп… На камне иней, а бронза тёплая.',4.39)
     return
   }
   if(kind==='inspect'&&id==='creation'){
     threshold(creation.local(P.x,P.z)[1]<0?-1:1)
     return
   }
   if(target.homlin){
     const {x,z,y,yaw,who}=target.homlin
     direct('homlin',x,z,target.line,5.67)
     take.height=city.grade(x,z)+y;take.yaw=yaw;take.who=who
     return
   }
   if(target.souvenir&&singleFlats[room]&&!memory.flatsSeen?.includes(room)){
     clue(()=>(memory.flatsSeen??=[]).push(room))
     write(saveKey,memory)
   }
   if(kind==='inspect'){
     if(room==='mall'&&target.mark&&!memory.europa?.includes(target.mark)){
       const marks=memory.europa??=[]
       marks.push(target.mark)
       write(saveKey,memory)
       flashPlace('Обратный билет · '+marks.length+' / 4 · '+(marks.length===4?'К шкафчикам в «Париже»':'В блокноте'))
     }
     if(target.forward){
       const saved=pinAddress(target.forward)
       if(saved!==undefined)readSlip(addressSlips().get('forward-'+target.forward),saved)
       return
     }
     study(target,target.line,4.4);sound.fx(target.effect||'paper',.14,.53)
     return
   }
   if(kind==='story'){
     if(id==='loft'&&!memory.modelLit&&Object.keys(errands).every(k=>memory.found.includes(k+'+'))){
       memory.modelLit=true
       const fresh=!memory.found.includes(id)
       const saved=fresh?record(id):write(saveKey,memory)
       insert('loft',{},()=>readItem(id,'world',fresh?saved:undefined));return
     }
     const quest=id===room+'+'&&errands[room]
     if(!quest||memory.found.includes(id)){readItem(id,'world');return}
     if(!memory.found.includes(quest[0])){
       sound.fx('locked')
       say(memory.found.includes(room)?'Нужна зацепка. Перечитаю «'+archive[room][0]+'».':'Без подсказки не разобраться. Поищу поблизости.',4)
       return
     }
     simple('errand',quest[1],'<p>'+quest[2]+'</p><nav>'+navigation(quest[3].map((answer,i)=>['attempt-'+i,answer]))+'</nav>'+back)
     return
   }
   if(kind==='monitor'){
     scene='monitor';timer=signal=0;stop();say('');target=null;reaction=null
     $('hud').hidden=true;$('cinema').hidden=false;buttonHint.hidden=true
     $('cinema').classList.add('surveillance');stage.classList.add('cctv')
     sound.fx('click');return
   }
   if(kind==='lineTest'){listenAtDesk();return}
   if(kind==='cloak'){
     if(!memory.resonance){sound.fx('locked');say('За дверцей шуршит бумага.');return}
     clue(()=>memory.cloakNote=true);write(saveKey,memory);sound.fx('paper')
     simple('cloakNote','Шкафчик № 13','<p>'+transmission+'</p>'+back);return
   }
   if(kind==='piano'){upright();return}
   if(kind==='score'){
    stop();memory.score=true;write(saveKey,memory)
    showScore('world')
    return
   }
   if(kind==='handset'||kind==='intercom'){
     if(time-deskTime<1.6)return
     deskTime=time
     const call=kind==='intercom',answered=events.has(call?'handset':'intercom')
     sound.fx('duty',call?.76:-.77)
     reaction={t:0,side:call?1:-1}
     say(answered?'Они соединены друг с другом. Трубка на месте, а я слышу себя.':
       call?'Я нажал кнопку… Справа зазвонил телефон.':'В динамике слева слышно моё дыхание.',3.8)
     events.add(kind)
     return
   }
   if(kind==='yard'&&!memory.yards.includes(id)){
     memory.yards.push(id);write(saveKey,memory)
   }
   if(kind==='timetable')study(target,stopMessage(id),5.2)
   else if(kind==='jack'){
    if(memory.gangway||extending)return
    stop();extending=.001;reaction=arrival=null;sound.fx('winch',-.24)
    target=null;buttonHint.hidden=true
    say('Выдвигается… Только бы хватило.',2.36)
   }
   else if(kind==='battery'){
    memory.winchBattery=id
    write(saveKey,memory);sound.fx('latch')
    say(id==='south'?'Аккумулятор снял. Подключу к жёлтому пульту на автобусе.':'Снял аккумулятор. Лебёдка у перил, слева от автобуса.',4)
    target=null;buttonHint.hidden=true
   }
   else if(kind=='enter')transition(id)
   else if(kind==='winch'){
    if(memory.winch||pulling>0)return
    if(!memory.winchBattery){say('Питания нет. У машины рядом открыт капот. Сниму аккумулятор.',4);return}
    stop();pulling=.001;reaction=arrival=null;sound.fx('winch')
    target=null;buttonHint.hidden=true
    say('Клеммы на месте. Трос натянулся…',2.4)
   }
   else if(kind==='exhibit')inspectPainting(target)
   else if(kind==='cabinet')openCabinet(id)
   else if(kind==='passage'||kind==='return'){
    if(!memory.clinicWalk){memory.clinicWalk=true;write(saveKey,memory)}
    if(kind==='passage')transition('',true,'through')
    else transition(id,false,'reverse')
   }
   else if(kind=='exit')transition(trail[trail.length-1]?.id||'',true)
   else if((kind==='final'||kind==='down'&&(room==='church'||memory.items.includes(sockets[room][2])))&&!memory.slots.includes(room))tryLock(room)
   else if(kind=='down')transition(room=='church'?'cellar':'lab')
   else if(kind=='pickup'||kind=='relic'){sound.fx('paper');examine.show(id)}
   else if(kind=='phone')directory(city.phones.find(p=>p[2]==id))
   else if(kind=='final')readItem('console','world')
   else if(kind==='yard'&&id==='Причал № 2'){
     if(time-bellTime<5)return
     if(bellTime>=0&&memory.items.includes('sprat')){
       simple('supper','Причал № 2','<p>В сумке звякнула банка. Под катером расходятся круги.</p><nav>'+
         navigation([['feed','Ударить в рынду и покормить сома'],['bell','Только ударить в рынду']])+back+'</nav>')
     }else ringBell()
   }
   else if(kind==='yard'&&id==='Качели'){
     pinAddress('school')
     if(time-scarfAt>12){
       scarfAt=time;scarfTick=-1;sound.fx('hinge')
       study(target,'На бирке штамп школы искусств. Эпроновская, 31.',3.1)
     }else study(target,'На бирке ещё видно «Эпроновская, 31».',3.3)
   }
   else if(kind=='yard')study(target,({'Шкаф на причале':'Мокрая полка. Пахнет речной тиной.','Котельная':'Стрелка зашкалила. А труба холодная.','Проезд без номера':'На бирке номер станции. Последние цифры потёрты.'})[id],4)
   else if(kind==='blocked'&&id==='river'&&target.x<0){
     sound.fx('smallstep',cos(P.a)*.73)
     say('Детские следы между автобусом и перилами. Я пролезу.',3.5)
   }
   else if(kind=='locked'||kind=='blocked'){
     sound.fx('locked')
     const line=id==='river'?(P.z< -80.6?'Трос обмотан вокруг оси. У перил стоит лебёдка.':'На днище висит жёлтый пульт лебёдки.'):
       id==='ridge'?(memory.gangway?'У поликлиники есть трап через разлом.':P.z< -436?'Рычаг трапа у задней двери поликлиники.':'Может, через поликлинику можно пройти? Окна по обе стороны провала.'):
       id==='bus'?'Стёкла целы. Как выбрались пассажиры?':'Край осыпается. Я даже дна не вижу.'
     say(kind==='locked'?'Заперто с обратной стороны.':line,4.4)
   }else readItem(id||room+(kind=='detail'?'+':''),'world')
 }
 // Start each jump with the normal scene reset, keeping the in-memory case.
 // Test the same elevation, rail segments and facade edges used by walk().
 function jump(x,z,onFoot){
  if(!rehearsal||page!=='map'||busy)return false
  function clear(x,z){
   if(!onFoot(x,z))return false
   const y=viaduct.topAt(x,z)??(city.surface(x,z,city.grade(x,z))+(memory.gangway?rescue.height(x,z):0))
   for(const b of city.nearby(x,z)){
    if(abs(x-b[0])>=b[2]/2+.33||abs(z-b[1])>=b[3]/2+.33||!overlap(b,y,true))continue
    const s=b.segment
    if(!s)return false
    const t=clamp((x-s.x)*s.dx+(z-s.z)*s.dz,0,s.length)
    if(hypot(x-s.x-t*s.dx,z-s.z-t*s.dz)<s.r+.01)return false
   }
   for(const e of city.facesAt(x,z)){
    if(e.lo>=y+1.84||e.hi<=y+.148)continue
    const t=clamp(((x-e.x)*e.dx+(z-e.z)*e.dz)*e.inv)
    if(hypot(x-e.x-t*e.dx,z-e.z-t*e.dz)<.35)return false
   }
   return true
  }
  // Snap a click on a wall or a tree to a nearby free spot.
  for(let r=0;r<=12;r+=.5){
   const count=max(1,Math.ceil(r*6))
   for(let i=0;i<count;i++){
    const a=2*PI*i/count,u=x+r*sin(a),v=z+r*cos(a)
    if(!clear(u,v))continue
    begin(false,[u,v,r?Math.atan2(x-u,v-z):P.a])
    resume();nearest()
    if(r)say('Ближайшее свободное место · '+r+' м',2)
    return true
   }
  }
  return false
 }
 function trialDoors(){
  const doors=city.spots.filter(s=>s.kind==='enter')
  return doors.filter((d,i)=>d.portal||doors.findIndex(s=>s.id===d.id)===i)
   .sort((a,b)=>names[a.id].localeCompare(names[b.id],'ru'))
 }
 function tools(){
  const select=(label,id,options)=>'<label class="row">'+label+'<select id="'+id+'">'+options.map(([value,text])=>'<option value="'+value+'">'+text+'</option>').join('')+'</select></label>'
  const place=room?names[room]:'X '+P.x.toFixed(1)+' · Z '+P.z.toFixed(1)
  simple('tools','Режим разработчика',
   '<style>.panel:has(#trial-door) .row select{width:75%}.panel:has(#trial-door) nav{margin-top:12px}'+
   '@media(max-height:680px){.panel:has(#trial-door) h2,.panel:has(#trial-door) h2:before{margin-bottom:8px}'+
   '.panel:has(#trial-door) .row{padding:5px 0}.panel:has(#trial-door) p{margin:8px 0}'+
   '.panel:has(#trial-door) nav{gap:2px}.panel:has(#trial-door) nav button{min-height:34px;font-size:16px}}</style>'+
   '<p>Без сохранений · '+place+'</p>'+
   select('Вход','trial-door',trialDoors().map((d,i)=>[i,names[d.id]+(d.portal==='west'?' · запад':d.portal==='south'?' · юг':d.portal==='paris'?' · Ленинский':d.portal==='moscow'?' · сквер':'')]))+
   '<nav>'+navigation([['map','Перейти по карте · M'],['trial-door','Войти в здание'],['clips','Катсцены'],['resume','Вернуться в игру'],['home','В главное меню'],['disconnect','Скрыть режим и выйти']])+'</nav>')
 }
 let catalogue,group=0,selection=0,preview=null,waitingForShot=''
 async function clips(){
  busy=true
  try{
   if(!catalogue){
    await loadScript('replays')
    catalogue=replayCatalogue(city)
   }
   replayMenu(catalogue,group,selection)
   busy=false
  }catch(e){problem(e)}
 }
 // Keep room lights, materials and moving props on the production path.
 // The menu hides loading, so no door sound or transition is needed.
 async function stageClip(id,pose){
  if(id){
   const ready=Promise.race([gpu.prepareRoom(id).ready,new Promise(resolve=>setTimeout(resolve,300))])
   await Promise.all([loadScript(id==='museum'?'museum':'rooms'),ready])
   room=id;buildInterior();gpu.mapRoom(roomBuffer,true)
   setPose(...pose)
  }
  camera(.016)
 }
 function endPreview(){
  if(!preview)return
  clearDisplay()
  waitingForShot=''
  $('cinema').classList.remove('surveillance','finale')
  stage.classList.remove('cctv')
  $('hud').classList.remove('sequence')
  $('cinema').hidden=true;$('black').style.opacity=0
  scene='play';take=shot=null;pulling=extending=0
  say('');stop()
  replayMenu(catalogue,group,selection)
 }
 async function leaveClips(){
  if(!preview){tools();return}
  busy=true
  try{
   const saved=preview,{x,y,z,a,lamp}=saved.pose
   preview=null;memory=saved.memory
   const street=saved.outside||saved.pose
   begin(false,[street.x,street.z,street.a])
   outside=saved.outside;trail=saved.trail
   await stageClip(saved.room,[x,z,a,y])
   P.y=y;P.lamp=lamp;$('torch').classList.toggle('active',lamp)
   nearest();tools();busy=false
  }catch(e){problem(e)}
 }
 async function playClip(i){
  const clip=catalogue[group].clips[i]
  if(!clip)return
  selection=i
  preview??={memory,pose:{...P},room,outside,trail}
  busy=true
  try{
   memory={found:[],phone:null,sawBreak:true,...structuredClone(clip.state||{})}
   const street=clip.room||!clip.pose?[19,11.12,-1.47]:clip.pose
   begin(!!clip.intro,clip.intro?null:street)
   // Street encounters such as the Exchange and the car start below the viaduct.
   if(clip.event&&!clip.room&&clip.pose)setPose(...street)
   if(!clip.intro)await stageClip(clip.room,clip.pose||[0,5,0])
   busy=false
   if(clip.special){camera(0);special(clip.special,clip.script)}
   else if(clip.kind)insert(clip.kind,clip.data)
   else if(clip.event==='seatCable')releaseSeat()
   else if(clip.valve!=null)waterworks.turn(clip.valve,inside.spots.find(s=>s.id==='valves'),startWater)
   else if(clip.fixture)waterworks.use(inside.spots.find(s=>s.id===clip.fixture),startWater,say,examine)
   else if(clip.call)call(clip.call,clip.to)
   else if(clip.feed!=null){bellTime=0;ringBell(clip.feed)}
   else if(clip.carousel!=null)showBeacon(courts.places.filter(q=>q.kind==='beacon')[clip.carousel],clip.event)
   else if(clip.event){
    // Use the real first-look triggers, including the two delayed reactions.
    lineT=0
    hauntings(0)
    if(!take&&['exposed','motor'].includes(clip.event))waitingForShot=clip.event
    else if(take?.id!==clip.event)throw Error('Не удалось запустить сцену «'+clip.name+'»')
   }else if(!clip.intro){
    target=clip.citizen||(inside||city).spots.find(s=>clip.object?s.id===clip.object:s.kind===clip.use)
    interact()
   }
   resume();$('cinema').hidden=false;$('hud').hidden=true
  }catch(e){console.error(e);busy=false;endPreview();$('replayList').before('Не удалось открыть сцену. Попробуйте ещё раз.')}
 }
 function command(a){
  if(a==='draw-addresses')return !reading&&showInk()
  if(a==='map'&&reading&&freshInk.length){
    endReading()
    if(showInk())return
  }
  if(rehearsal){
   if(page==='tools'&&a==='clips'){clips();return}
   if(page==='replays'){
    if(a==='tools')leaveClips()
    else if(a.startsWith('clips-')){group=+a.slice(6);selection=0;clips()}
    else if(a.startsWith('play-clip-'))playClip(+a.slice(10))
    return
   }
   if(preview){
    if(a==='skip'||a==='tools')endPreview()
    return
   }
   if(a==='tools'){
    tools();return
   }
   if(page==='tools'&&a==='trial-door'){
    const d=trialDoors()[$('trial-door').selectedIndex],p=outsideDoor(d,1.66)
    begin(false,[p.x,p.z,-d.a]);target=d;resume();transition(d.id);return
   }
   if(a==='map'&&scene==='play'){
    sound.fx('paper')
    cityMap(city,room?outside:P,room,memory,jump).catch(problem)
    return
   }
  }
  if(take?.special){
    if(a==='skip'&&take.t>.15)endSpecial()
    return
  }
  if(page==='bag'){
    if(a==='things'||a==='files'||a==='slips'){
      panel.querySelector('.flap button:focus')?.blur()
      selectIndex(a==='things'?0:1+remaining().length+(a==='slips'?panel.querySelectorAll('canvas[data-copy]').length:0))
      return
    }
    bagFocus=a
    if(a==='inspect-mobile'){collection.open(memory);return}
    if(a==='water-note'||a==='water-slip'){
      if(waterworks.hasEntry()){sound.fx('paper');waterworks.read(true,a==='water-slip')}
      return
    }
    const note=a==='cloak-slip'&&memory.cloakNote?['Шкафчик № 13','Школа искусств',transmission]:addressSlips().get(a)
    if(note){readSlip(note);return}
    if(a.startsWith('inspect-')){
      const id=a.slice(8)
      if(memory.found.includes(id)&&bagPaper(id)&&!memory.pocket.includes(id)){readItem(id,'bag');return}
    }
  }
  if(a.startsWith('mirror-')&&page==='read'&&returnPage==='world'&&scene==='play'){
    const id=a.slice(7),note=mirrorNotes[id]
    if(!note||!memory.found.includes(id)||!memory.found.includes('mirror'))return
    const [clueId,line]=note
    const first=!memory.glassRead
    memory.glassRead=true
    record(clueId)
    if(first){
      write(saveKey,memory);resume();special('glass',line)
      take.after=clueId
    }else readItem(clueId,'world')
    return
  }
  if(take?.id==='lastLine'){
    if(a==='skip')finishLine()
    return
  }
  if(take?.id==='plazaRide'||take?.id==='plazaFob'){
    if(a==='skip')finishPlaza()
    return
  }
  if(take?.id==='lastShow'||take?.id==='seatCable'){
    if(a==='skip')leaveShow()
    return
  }
  if(page==='book'&&a==='trip-notes'){tripPanel(true);return}
  if(page==='errand'&&a.startsWith('trip-')&&panel.querySelector('.tripPad')){pressTrip(a);return}
  if(page==='errand'&&(a==='openSeat'||/^wheelSeat-[0-2]$/.test(a))){turnSeat(a);return}
  if(take?.id==='mechanism'){
    if(a==='skip'&&take.t>.15)finishInsert()
    return
  }
  if(page==='valves'&&a.startsWith('wheel-')){waterworks.turn(+a.slice(6),inside.spots.find(s=>s.id==='valves'),startWater);return}
  if(a.startsWith('tenant-')){nightShift.command(a,insert);return}
  if(page==='errand'&&a.startsWith('attempt-')){
    const quest=errands[room]
    resume()
    if(+a.slice(8)!==quest[4]){
      sound.fx('locked')
      say('Не вышло. Что там было в записи «'+archive[quest[0]][0]+'»?',3.1)
    }else{
      const id=room+'+',saved=record(id)
      insert(room,{},()=>readItem(id,'world',saved))
    }
    return
  }
  if(page==='piano'&&a==='peek-score'&&memory.score){
    const sheet=$('pianoScore'),toggle=panel.querySelector('[data-act="peek-score"]')
    if(!sheet.hasChildNodes())sheet.innerHTML=pairLabels
    sheet.hidden=!sheet.hidden
    toggle.setAttribute('aria-expanded',String(!sheet.hidden))
    toggle.querySelector('span').textContent=sheet.hidden?'Подсмотреть ноты':'Убрать ноты'
    sound.fx('paper')
    return
  }
  if(page==='piano'&&/^tone-[1-5]$/.test(a)){strike(+a.slice(-1));return}
  if(pulling>0||extending>0||take)return
  if(a==='score'&&page==='book'&&memory.score){showScore('book');return}
  if(page==='directory'&&(a==='redial'||a.startsWith('ring-'))){
   const from=city.phones.find(t=>target?.kind==='phone'&&t[2]===target.id)
   const to=a==='redial'?null:city.phones[Number(a.slice(5))]
   if(!from||a!=='redial'&&!mayDial(from,to))return
   resume();call(from,to);return
  }
  if(page==='read'&&(a==='recorder'||a==='reverse-paper')){
    if(document.querySelector('[data-paper="console"]')){
      sound.playTape()
      return
    }
    const film=panel.querySelector('.recorder video')
    if(film){
      if(film.paused)film.play().catch(()=>{})
      else film.pause()
      return
    }
    const canvas=panel.querySelector('canvas[data-paper="boat"]')
    if(!canvas)return
    const reverse=canvas.dataset.back!=='yes'
    canvas.dataset.back=reverse?'yes':'no'
    canvas.setAttribute('aria-label',reverse?'План двора дежурного, шкаф № 13 справа от баков, слева от спасательного круга':'Афиша «Ласточка»')
    paperArt(reverse?'boat-back':'boat',canvas)
    panel.querySelector('.reversePaper').textContent=reverse?'Лицевая сторона　·　R':'Перевернуть афишу　·　R'
    if(reverse&&returnPage!=='book'&&!memory.sawPlan){memory.sawPlan=true;write(saveKey,memory)}
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      canvas.animate([{transform:'perspective(680px) rotateY('+(reverse?-84:84)+'deg)'},{transform:'perspective(680px) rotateY(0deg)'}],{duration:270,easing:'ease-out'})
    sound.fx('paper')
    return
  }
  if(page==='passage'&&a.startsWith('dial-')){turnLock?.(a);return}
  if(page==='supper'&&(a==='feed'||a==='bell')){
    resume();ringBell(a==='feed');return
  }
  if(a==='bag'||a==='satchel'){bag();return}
  if(page==='inspect'&&a==='compare'){examine.compare();return}
  if(page==='pair'&&a.startsWith('pair-')){examine.pair(a.slice(5));return}
  if(page==='inspect'&&a==='connect'){examine.connect();return}
  if(a=='flip'){examine.flip();return}
  if(a=='zoom'){examine.zoom();return}
  if(a.startsWith('inspect-')){examine.show(a.slice(8),'bag');return}
  if(a.startsWith('take-')&&page=='inspect'){
    const id=a.slice(5)
    if(instruments[id]){
      if(!memory.items.includes(id))clue(()=>memory.items.push(id))
      sound.fx('key');const ok=write(saveKey,memory)
      resume();say(objectName(id)+(ok?'  ·  В сумке':'  ·  До перезагрузки'));showInk()
    }else{
      if(!memory.pocket.includes(id))memory.pocket.push(id)
      write(saveKey,memory);readItem(id,'world')
    }
    return
  }
  if(a==='descend'&&page==='fit'&&room==='bunker'){
    resume();transition('lab');return
  }
  if(a.startsWith('use-')&&page=='fit'){
    const id=a.slice(4),socket=sockets[room]
    if(!socket||id!==socket[2]||!remaining().includes(id)){
      $('rejection').textContent='Не подходит. Здесь другой след.';sound.fx('locked');return
    }
    if(!memory.slots.includes(room))memory.slots.push(room)
    write(saveKey,memory);sound.cue('open',9)
    insert(room,{},room==='church'?()=>transition('cellar'):()=>say(socket[3]));return
  }
  if(a=='skip'&&scene=='intro')skipIntro()
  if(a==='skip'&&scene==='monitor'&&timer>.32){endMonitor();return}
  if(a=='skip'&&scene==='lift'&&timer>.32){finishLift();return}
  if(a.startsWith('read-'))readItem(a.substring(5),page==='inspect'?'bag':'book')
  if(scene!='play'||busy)return
  if(a=='map'){
    if(!memory.chart){if(page==='world')say('У меня нет плана города.');return}
    sound.fx('paper');stop()
    cityMap(city,room?outside:P,room,memory).catch(problem)
  }
  if(a=='lamp'&&gallery){gallery.view.toggle();sound.fx('click');return}
  if(a=='lamp'){P.lamp=!P.lamp;sound.fx('lamp');$('torch').classList.toggle('active',P.lamp)}
  if(a=='interact')interact()
 }
 // Street props use world heights. Several vehicles have more than one
 // reachable face, and the posters are printed on both sides.
 const streetObjects=new Set(['phone','paper','notice','timetable','yard','relic','pickup','winch','jack','glass','battery'])
 const nearbyObjects=city.spots.filter(s=>streetObjects.has(s.kind))
 const posterBoards={lightbox:[15.19,.56,1.48],hands:[-740,.56,1.48],recital:[132,.56,1.48],letter:[-140,.56,1.48],
   kant:[19,.32,1.17],boat:[96,.32,1.17],castle:[-202,.32,1.17],star:[-740,.32,1.17]}
 function streetPoint(s){
   let {x,z,kind,id}=s,h=1.44
   if(s.faces)for(const [u,v] of s.faces)if(dist(u,v)<dist(x,z)){x=u;z=v}
   // The map mark can be on the far side of the glass. Aim at the
   // printed face on this side and sample the area around the driver.
   const board=posterBoards[id]
   if(board){
     const [centre,half,height]=board
     z=centre+(P.z<centre?-1:1)*.134
     return {x,y:city.surface(x,z)+height,z,half}
   }
   if(kind==='pickup'){
     [x,h,z]=s.pos
     h+=.07
     // The key sits inside the right half of the quay cupboard.
     if(id==='key'&&(P.z<84.4||abs(P.x-74.03)>.57*(P.z-84)))return
     if(id==='fuse'&&abs(P.x-x)>.95)return
   }else if(kind==='relic')h=.44
   else if(id==='Качели'){h=.72;z=165.43}
   else if(id==='Шкаф на причале'){x=74.05;z=84.27;h=1.89;if(abs(P.x-x)>1.16)return}
   else if(id==='Котельная'){h=1.71;z=-450.71}
   else if(id==='Причал № 2'){[x,z]=wharf.at(-4,7.15);h=1.51}
   else if(id==='car'){
     if((P.x-bridgeCrash.x)*cos(bridgeCrash.a)-(P.z-bridgeCrash.z)*sin(bridgeCrash.a)>-.89)return
     h=1.03
   }
   else if(kind==='glass')h=1.18
   else if(kind==='battery')h=1.09
   else if(id==='plate')h=.92
   else if(id==='whiskers')h=1.06
   else if(kind==='winch'||kind==='jack')h=1.05
   if((kind==='phone'||kind==='pickup'||id==='Шкаф на причале'||id==='Котельная')&&P.z<z+.1)return
   if(kind==='timetable'&&(P.x-x)*sin(s.a)+(P.z-z)*cos(s.a)<-.05)return
   const y=(s.y??(kind==='pickup'||kind==='relic'?city.grade(x,z):city.surface(x,z)))+h
   return {x,y,z}
 }
 function streetClear(s,q){
   if(!q)return false
   const {x,y,z}=q,dx=x-cam[0],dy=y-cam[1],dz=z-cam[2]
   if(!framedPoint(dx,dy,dz,look[0]-cam[0],look[1]-cam[1],look[2]-cam[2],1.81,innerWidth/innerHeight))return false
   // The collision index already covers the full length of the camera
   // arm. Test the eye and the actor independently, excluding the contact
   // surface of the object itself and the reserved moving swing arc.
   const trim=s.id==='Качели'?1.42:s.kind==='pickup'||s.kind==='battery'||s.kind==='glass'?.61:s.faces?.71:s.kind==='paper'||s.kind==='notice'?.64:.34
   const walls=city.nearby(P.x,P.z)
   function blocked(X,Y,Z){
     const u=X-x,v=Y-y,w=Z-z,t=trim/hypot(u,v,w)
     for(const b of walls){
       if(b.winch&&memory.winch||b.latePass||b.rescue&&memory.gangway||b.openRail&&!memory.gangway)continue
       const base=b[5]??b.ground??0
       if(base+b[4]<min(Y,y)||base>max(Y,y))continue
       let dx=u,dz=w,ox=b[0]-x,oz=b[1]-z,r=b[2]/2,l=b[3]/2
       // An open leaf at the quay occupies only a diagonal of its box.
       const edge=b.segment
       if(edge){
         dx=u*edge.dx+w*edge.dz;dz=w*edge.dx-u*edge.dz
         ox=(edge.x-x)*edge.dx+(edge.z-z)*edge.dz+edge.length*.5
         oz=(edge.z-z)*edge.dx-(edge.x-x)*edge.dz
         l=edge.r-.32;r=edge.length*.5+l
       }
       const a=(ox-r)/(dx||1e-8),c=(ox+r)/(dx||1e-8)
       const f=(oz-l)/(dz||1e-8),g=(oz+l)/(dz||1e-8)
       const i=(base-y)/(v||1e-8),j=(base+b[4]-y)/(v||1e-8)
       if(max(t,min(a,c),min(f,g),min(i,j))<min(1,max(a,c),max(f,g),max(i,j)))return true
     }
     return false
   }
   if(blocked(P.x,P.y+1.6,P.z)||blocked(...cam))return false
   if(q.half){
     const samples=[]
     for(const u of [-q.half,0,q.half])for(const v of [-.36,0,.4])samples.push(x+u,y+v,z,.035)
     return gpu.inSight(s,samples,cam,look,time,true)
   }
   const small=s.kind==='pickup'||s.kind==='relic',radius=small?.09:s.faces?.43:.19
   const samples=[x,y,z,radius]
   if(!small){
     samples.push(x,y+.21,z,radius,x,y-.22,z,radius)
     const a=s.a||0,w=s.kind==='notice'?.16:.23
     for(const u of [-w,w])samples.push(x+u*cos(a),y+.1,z-u*sin(a),radius)
   }
   return gpu.inSight(s,samples,cam,look,time,true)
 }
 let approaching=null
 function inCamera(q){
   return actionVisible(inside,P,q,...cam,look[0]-cam[0],look[1]-cam[1],look[2]-cam[2],cam.fov,innerWidth/innerHeight)
 }
 function nearest(){
   let near=2.06,door=null,range=6,noteRank=Infinity,sideDoor=null
   const previousTarget=target
   target=null;signal=0
   for(let s of (inside||city).spots){
    let r=distanceTo(s)
    if(r>10||removed(s,room))continue
    if(r<5.3&&inside?.visible&&!inside.visible(P,s))continue
    if(s.kind==='leaf'){
      const facing=((s.x-P.x)*sin(P.a)-(s.z-P.z)*cos(P.a))/max(.05,r)
      // These short halls end the approach shoulder-on to the sitting room.
      // Consider only its doorway, from the hall, in the existing shot.
      if(r<=1.05&&facing>=-.16&&cam&&!cam.cueDelay&&!s.leaf.vertical&&
         P.z>s.z&&s.z<0&&abs(P.x-s.x)<.45&&
         (room==='homehive'||room==='homechess'||room==='homestage')&&
         inside.spots.some(t=>t.souvenir&&abs(t.x-s.x)<.001&&t.z<s.z)){
        const q=doorAction(s,P)
        if(q.nx*sin(P.a)-q.nz*cos(P.a)<=.12&&reachable(inside,P,q)&&inCamera(q))
          sideDoor=s
      }
      if(r>1.8||facing<.22)continue
      // Face the handle to select it in a hall with several nearby doors.
      const rank=r+.32-.69*facing+1.14*abs(sin(P.a+s.leaf.start))
      if(rank<near&&reachable(inside,P,doorAction(s,P))){target=s;near=rank}
      continue
    }
    if(s.kind==='winch'&&memory.winch)continue
    if(s.id==='shaving'&&r>1.16&&(s.x-P.x)*sin(P.a)-(s.z-P.z)*cos(P.a)<0)continue
    if(s.kind==='jack'&&memory.gangway||memory.gangway&&s.id==='ridge'&&abs(s.x-rescue.x)<10)continue
    // Keep the passage beside the logbook clear of the spiral landings.
    if(s.kind==='gallery'&&(r>1.3||r>.82&&
       (s.x-P.x)*sin(P.a)-(s.z-P.z)*cos(P.a)<-.12))continue
    if(s.kind==='blocked'&&s.id==='river'&&s.x>0&&memory.winch)continue
    if(s.kind==='blocked'&&s.id==='river'&&s.x<0&&P.x> -195)continue
    if(s.kind==='glass'&&(P.z<85.18||r>1.63))continue
    if(s.id==='sprat'&&r>1.5)continue // leave the scale across the aisle accessible
    // Both instruments are on the visitor side of the duty desk.
    if((s.kind==='intercom'||s.kind==='handset')&&(P.z<2.33||r>1.46))continue
    if(s.kind==='locker'&&(P.z<4.279||r>1.52))continue
    if(s.kind==='monitor'&&(r>1.81||P.x> -2.29))continue
    if(!inside&&abs((s.y??city.grade(s.x,s.z))-P.y)>2.3)continue
    let id=s.kind=='final'?'console':s.id||room+(s.kind=='detail'?'+':'')
    let active=!memory.found.includes(id)
    if(room==='school'&&abs(P.x)<1.32&&P.z>3.64&&-cos(P.a)>.63){
      // On the return walk the notice by the cloakroom is behind the
      // left shoulder. Turning to face it still makes it readable.
      if(s.kind==='detail'&&!active)continue
      if(s.kind==='exit'&&r<2.88)r=max(0,r-.87)
    }
    if(s.kind==='enter'){
      if(r<range){door=id;range=r}
      active=hasFinds(id)
    }else if(s.kind==='inspect'){
      active=!!(s.id==='claimPanel'&&!memory.exposure32||room==='mall'&&s.mark&&!memory.europa?.includes(s.mark)||
        s.id==='cinemaSeat'||s.id==='lastLine'&&!memory.deadLine||s.id==='plazaFob'&&!memory.plazaThirteen||s.loose||keepsakes[s.souvenir]||s.id==='valves'&&!memory.water?.full&&!collected('floatKey')||
        s.id==='basin'||s.id==='tackle')
    }else if(s.kind==='story'&&id==='loft')active=!memory.modelLit
    else if(s.kind==='lineTest'||s.kind==='piano')active=!memory.resonance
    else if(s.kind==='cloak')active=memory.resonance
    else if(s.kind==='score')active=!memory.score&&!memory.resonance
    else if(s.kind==='down')active=!memory.slots.includes(room)
    else if(s.kind==='final')active=!memory.slots.includes(room)
    else if(s.kind==='paper'||s.kind==='notice')active=active&&(posted(id)||bagPaper(id))
    else if(s.kind==='pickup'||s.kind==='relic'||s.kind==='glass')active=true
    else active=active&&['note','slip','locker','story','detail','cabinet','jack','battery','winch'].includes(s.kind)
    if(s.kind==='lineTest'&&(P.z>4.49||r>1.65))continue
    if(active&&id!=='car')
     signal=max(signal,clamp(1-r/(room?5.3:s.kind==='notice'?4.2:9.5)))
    if((s.kind=='exit'||s.kind=='down'||s.kind=='enter')&&r>(s.halfDoor?1.68:1.3)&&
       (s.x-P.x)*sin(P.a)-(s.z-P.z)*cos(P.a)<-.1)continue
    let rank=s.kind=='pickup'&&r<1.78?r-.85:r
    if(s.kind==='locker'&&active&&cos(P.a)>-.33)rank-=1.46
    if(s.kind==='monitor'&&sin(P.a)<.39)rank-=.88
    if(inside&&r<=2.05&&roomAction(s)){
      // Prefer the subject being faced if two arms' reaches overlap.
      // Keep a small margin for hand tremor when changing direction.
      const facing=((s.x-P.x)*sin(P.a)-(s.z-P.z)*cos(P.a))/max(.05,r)
      rank-=.42*max(0,facing)+(facing>.15&&s===previousTarget?.085:0)
      if(s===previousTarget&&s.tenant&&rank<2.06)noteRank=rank
    }
    if(rank>=near)continue
    if(inside){
      const q=roomAction(s)
      if(q&&!reachable(inside,P,q))continue
    }else if(streetObjects.has(s.kind)){
      if(!cam)camera(0)
      if(!streetClear(s,streetPoint(s)))continue
    }
    target=s;near=rank
   }
   // Crossing the edge of a handle's reach on the way past a wall note
   // must not flash a door command. A deliberate turn wins immediately.
   if(target?.leaf&&noteRank<near+.2&&cam){
     const across=abs((target.x-P.x)*cos(P.a)+(target.z-P.z)*sin(P.a))
     const q=previousTarget.action
     if(across>.32&&reachable(inside,P,q)&&inCamera(q))
       target=previousTarget
   }
   // Establish the view on approach, including the last stride and
   // braking steps. Never force a cut while the player aims the camera.
   if(inside&&target?.action){
     if(!cam)camera(0)
     const q=target.action
     if(!inCamera(q)){
       const retry=cam.failed!==q||dist(cam.tryX,cam.tryZ)>.21
       // Passing a side table should not introduce a cut. Use the same
       // approach point as reach selection, including off-centre handles.
       const dx=target.x-P.x,dz=target.z-P.z,d=hypot(dx,dz)
       const approachingProp=d<(target.leaf?1.12:1.7)&&dx*sin(P.a)-dz*cos(P.a)>d*.78&&
         abs(dx*cos(P.a)+dz*sin(P.a))<.55
       const settled=abs(strideSpeed)<.15&&abs(turn)<.15
       if(cam.plan&&!cam.cueDelay&&manualT<=0&&retry&&(settled||approachingProp)){
         fixedCamera(target)
         if(!inCamera(q)){cam.failed=q;cam.tryX=P.x;cam.tryZ=P.z;target=null}
       }else target=null
     }
   }
   // Never displace a normal action or trigger a camera retry for a side door.
   if(!target&&sideDoor)target=sideDoor
   if(door!==approaching){
     approaching=door
     if(door){
       gpu.prepareRoom(door)
       loadScript(door==='museum'?'museum':'rooms').catch(()=>{}) // Retry on entry.
     }
   }
   if(!target&&!room&&abs(strideSpeed)<2.4)target=viaduct.overlook(P)
   if(target){
    if(caption.textContent==='Здесь ничего нет.')say('',0)
    let label={glass:'Достать зеркальце',chart:'Взять план города',lineTest:'Поднять трубку',cloak:memory.resonance?'Прочитать записку':'Открыть шкафчик',piano:'Играть на пианино',score:'Прочитать партию',inspect:'Осмотреть',gallery:'Подняться на смотровую',enter:'Войти · '+names[target.id],phone:rehearsal?'Снять трубку':'Снять трубку · Сохранить',down:'Спуститься',exit:'Выйти',detail:'Рассмотреть плакат',note:'Прочитать',paper:target.id=='car'?'Открыть бардачок':'Рассмотреть',blocked:'Осмотреть',yard:'Осмотреть',locked:'Открыть дверь',final:'Прослушать запись'}[target.kind]
    if(target.kind==='battery')label='Снять аккумулятор'
    if(target.kind==='winch')label=memory.winchBattery?'Подключить аккумулятор · Лебёдка':target.id==='pendant'?'Нажать кнопку пульта':'Потянуть рычаг лебёдки'
    if(room==='mall'&&target.kind==='locked')label='Лифт · спуститься на −13-й этаж'
    if(target.kind==='locker')label='Вынуть талон'
    if(target.kind==='monitor')label='Проверить монитор'
    if(target.kind==='handset')label='Послушать трубку'
    if(target.kind==='jack')label='Потянуть рычаг'
    if(target.kind==='intercom')label='Нажать кнопку вызова'
    if(target.kind==='notice')label=({twice:'Взять записку',coastTrip:'Взять календарик',lostMitten:'Прочесть объявление',flats:'Рассмотреть фотографию',register:'Рассмотреть классный снимок',recital:'Прочесть афишу',hands:'Рассмотреть плакат'})[target.id]||'Изучить расписание'
    if(target.kind==='timetable')label='Посмотреть схему'
    if(target.id==='creation')label='Осмотреть арку'
    if(target.id==='rupp')label='Рассмотреть барельеф'
    if(target.id==='Качели')label='Осмотреть шарф'
    if(target.kind==='phone'&&((memory.lines.length>1&&memory.lines.includes(target.id))||(target.id!=='Остров Канта'&&memory.found.includes('hall'))))label=rehearsal?'Набрать номер':'Сохранить · Набрать номер'
    if(target.kind==='exhibit')label='Рассмотреть картину'
    if(target.kind==='passage')label='Выйти во двор · За разлом'
    if(target.kind==='cabinet')label=memory.passages.includes(target.id)?'Прочитать записку':'Осмотреть замок тайника'
    if(target.kind==='return')label=crossings[target.id].back
    if(target.kind==='overlook')label=target.fleet?'Посмотреть на корабли':'Посмотреть на остров'
    if(target.kind==='notice'&&flyers.includes(target.id))label=target.id==='shaving'?'Посмотреть меню':'Прочесть листок'
    if(target.id==='Причал № 2')label=bellTime<0?'Ударить в рынду':time-bellTime<5?'Прислушаться…':'Ударить ещё раз'
    if(target.kind==='detail')label=({bunker:'Открыть папку',cellar:'Снять оттиск',hospital:'Рассмотреть перфокарту'})[room]||label
    if(target.kind=='relic')label='Открыть тайник'
    if(target.kind=='pickup')label=target.id==='sprat'?'Рассмотреть банку':'Рассмотреть предмет'
    if(target.kind==='down')label=room!=='church'?'Спуститься в лабораторию':memory.slots.includes('church')?'Спуститься в крипту':'Осмотреть замок решётки'
    if(target.kind==='final'&&!memory.slots.includes(room))label='Осмотреть · '+sockets[room][0]
    if(target.kind=='paper')label=({tram:'Осмотреть кабину',lightbox:'Рассмотреть афишу',boat:'Рассмотреть афишу «Ласточки»',medic:'Проверить дверь',plate:'Сверить номер',letter:'Достать открытку'})[target.id]||label
    if(target.kind==='leaf'){
      const d=target.leaf
      const first=d.key&&memory.flatDoors?.[d.code]===undefined
      const action=first&&collected(d.key)?'Отпереть':'Открыть'
      label=action+(d.number?' · кв. '+d.number:' дверь')
    }
    if(target.label)label=target.label
    if(target.id==='lastLine'&&memory.deadLine)label='Проверить трубку'
    if(target.id==='plazaFob'&&memory.plazaThirteen)label='Проверить брелок'
    if(target.id==='claimPanel'&&memory.found.includes('claimCheck'))label=memory.exposure32?'Перечитать квитанцию':'Рассмотреть снимок № 32'
    if(target.id==='cinemaSeat')label=chairLabel()
    if(target.id==='basin'||target.id==='tackle')label=waterworks.label(target.id)
    if(keepsakes[target.souvenir]&&collected(target.souvenir))label='Вспомнить историю'
    if(target.id==='loft'&&target.kind==='story'){
      const cards=Object.keys(errands)
      label='Рассмотреть макет · '+cards.filter(k=>memory.found.includes(k+'+')).length+' из '+cards.length
    }
    if(target.kind==='story'&&target.id!=='loft'&&memory.found.includes(target.id))label='Перечитать · '+archive[target.id][0]
    if(target.kind==='exit'&&visits[room]?.[1]===null)label='Вернуться · '+names[visits[room][2]]
    if(buttonHint.dataset.label!=label){buttonHint.dataset.label=label;buttonHint.innerHTML='<kbd>E</kbd>'+label}
   }
   buttonHint.hidden=!target
 }
 function tuneRadio(){
   if(!room&&!memory.chart)signal*=smooth((dist(bridgeCrash.x,bridgeCrash.z)-1.5)/2)
   if(!memory.radioKnown){
    if(signal>.09&&lineT<=0&&!reaction&&!thought){
     memory.radioKnown=true;write(saveKey,memory)
     say('Карманное радио ловит помехи. Источник где-то рядом. Чем ближе, тем громче треск.',6.2)
    }else signal=0
   }
   $('radio').style.opacity=signal>.08?min(1,signal+.29):0
   if(signal>.08)for(let child of $('radio').children)child.style.height=(3+signal*Math.random()*28)+'px'
 }
 // These discoveries belong to a playthrough, independent of clue slots.
 function rememberLook(id){
   events.add(id)
   ;(memory.firstLooks??=[]).push(id)
   write(saveKey,memory)
 }
 const remarks={
   scarf:'Ветра нет. Кто тогда качается?',
   arches:'В подъезде зажёгся свет. Сразу на всех этажах.',
   flash:'Опять три коротких. Там же за рулём никого…',
   model:'Ух ты, на карусели макет маяка. Даже фонарь горит!',
   beacon:'Такой же маяк я уже видел в другом дворе… Они что, перемигиваются?',
   amber:'Сам открылся?.. Нет уж, забирай своё добро.',
 }
 function noticeOddity(id,pan,q){
   if(!(remarks[id]||specialLines[id])||events.has('odd-'+id)||scene!=='play'||busy||take||page!=='world'||
      reaction||thought||arrival||lineT>.01||gallery)return
   let mark='odd-'+id
   if(id==='beacon'){
     // Use the court coordinates, since the order of generated play areas
     // may change. The old odd-beacon mark already covers both lines.
     const here='odd-beacon@'+q.x.toFixed(2)+','+q.z.toFixed(2)
     const first=memory.firstLooks?.find(k=>k.startsWith('odd-beacon@'))
     if(first===here)return
     if(!first){mark=here;id='model'}
   }
   if(q){
     const {x,z,a,h,kind}=q
     const at=(u,y,v,r)=>[x+u*cos(a)+v*sin(a),h+y,z-u*sin(a)+v*cos(a),r]
     let points
     if(kind==='beacon')points=[...at(-1,1.63,0,.24),...at(-1,1.12,0,.22)]
     if(kind==='scarf')points=[...at(-.82,1,-1.57,.38),...at(-.82,1.79,-1.57,.19)]
     if(kind==='amber')points=at(0,.84,-.17,.23)
     if(kind==='arches')points=at(.72,3.13,-3.96,.29)
     if(kind==='flash')points=[...at(0,.85,1.87,.69),...at(0,.85,-1.87,.69)]
     if(points&&!inSight(q,points))return
   }else if(sights[id]&&!inSight(id))return
   rememberLook(mark)
   if(['keeper','scope','gust','gulls'].includes(id))return special(id)
   if(q?.kind==='beacon')return showBeacon(q,id)
   reaction={t:0,side:pan<0?-1:1,alarm:false}
   say(remarks[id],3.45)
 }
 function showBeacon(q,id){
   direct(id,q.x-cos(q.a),q.z+sin(q.a),remarks[id],id==='model'?3.74:4.59)
   take.carousel=q
   q.time=time-.94
 }
 // Sample the feature the player should notice, not the interaction marker
 // or the point Ilya walks towards. Heights are relative to local street grade.
 const sample=(x,z,h,r=.08)=>[x,city.grade(x,z)+h,z,r]
 const sights={
   plazaWreck:[-3.69,1.03,-7.13,.24,-4.6,1.2,-6.14,.42,-4.46,1.22,-9.6,.41],
   keeper:sample(120.3,69.72,1.45,.64),scope:[-367.4,1.98,28.28,.43],
   gust:sample(10,11,1.76,.42),gulls:[38,2.4,56.2,.35],
   bell:[...sample(-38,-8.55,1.13,.34),...sample(-36.5,-8.55,1.04)],
   tram:[...sample(37.56,-1.48,2.1,.72),...sample(36.76,-1.49,1.38,.8)],
   tracks:[...sample(7,10.76,.11),...sample(11,11,.11),...sample(15,11.44,.11)],
   wire:[...sample(-167,-382.51,.13),...sample(-167,-384.5,-.66),...sample(-167,-386,-1.16)],
   square:[...sample(-467,-753,4.7,3.8),...sample(-467,-753,6.54,3.25)],
   house:[-1,1].flatMap(i=>[-1,1].flatMap(j=>[
     ...sample(-51+i*10.36,-221+j*11.4,8,.35),...sample(-51+i*15.1,-221+j*6.66,11,.35)])),
   exposed:[-334.47,city.grade(-332.54,-689.205)+3.36,-697.93,.44],
   motor:[...sample(-187,-165,1.46,.24),...sample(-187.36,-162.72,.76,.14),...sample(-186.62,-167.27,.78,.14)],
   cable:[...sample(29.75,-78.86,1.29,.29),...sample(21.65,-83.04,.81,.65),...sample(27.4,-80.6,1.26,1.67)],
   retreat:sample(rescue.x-1.62,rescue.z-5.156,1.622,.15),
   coal:[-274.51,city.grade(-269,-447)+10,-453.59,.78,-273.06,city.grade(-269,-447)+7.3,-452.17,.78],
   ambulance:[...sample(-197.24,-420.4,1.59,.18),...sample(-195.4,-419.4,1.94,.18),...sample(-195.4,-421.4,1.94,.18)]
 }
 const lions=exchange.lions.map(([x,z],i)=>({x,z,id:'lion'+i,points:[
   ...sample(x-.17,z,3.25,.49),...sample(x,z,3.04,.45)]}))
 function inSight(id,points=sights[id]){
   return !!preview||!!(cam&&look&&!gallery&&gpu.inSight(id,points,cam,look,time))
 }
 function haunt(kind,line,duration){
  if(take||events.has(kind)||sights[kind]&&!inSight(kind))return false
  street.focus(kind,time)
  rememberLook(kind);encounter=kind;echoT=duration
  const focus={bell:[-33,-15],wire:[-167,-386],square:[-480,-744],tram:[37.45,.19],tracks:[11,11],plazaWreck:[-4.45,-8],ward:[-2,-4],school:[-4,-10],lab:[0,-6]}[kind]
  if(focus)direct(kind,...focus,line,duration)
  else say(line,3.8)
  sound.fx(kind=='bell'?'bell':'signal')
  return true
 }
 function humanReaction(id,line,side,focus){
  if(take||events.has(id)||lineT>.14||reaction)return
  if(id==='lion'){
    const lion=lions.find(l=>dist(l.x,l.z)<11&&inSight(l.id,l.points))
    if(!lion)return
    focus=[lion.x,lion.z]
  }else if(!focus&&sights[id]&&!inSight(id))return
  events.add(id)
  focus??={retreat:[rescue.x-1.62,rescue.z-5.156],cable:[27,-81],coal:[-269,-447],ambulance:[-197.32,-420.4]}[id]
  if(focus){
    direct(id,...focus,line,id==='lion'?5.38:4.35)
    if(take&&id==='cable')take.north=P.z< -81
    if(take)take.side=side
  }else{reaction={t:0,side};say(line,3.8)}
 }
 // One encounter across the perimeter, the two overpasses and the
 // hospital fault. Only look at a broken edge that is actually in sight.
 let brink=0
 function lookOverEdge(deck,dt){
   let best=9,side=1,cliff=false,fall=null,edge
   const inspect=(x,z,drop)=>{
     const u=x-P.x,v=z-P.z,d=hypot(u,v)
     if(d>=best||u*sin(P.a)-v*cos(P.a)<.39*d)return
     if(!memory.sawBreak){
       for(const b of city.nearby(P.x,P.z)){
         if(b[4]<1.64||!overlap(b,P.y))continue
         for(let j=1;j<5;j++){
          const f=j/5
          if((1-f)*d<1.38)break
          if(abs(P.x+u*f-b[0])<b[2]*.5&&abs(P.z+v*f-b[1])<b[3]*.5)return
         }
       }
     }
     if(drop&&!memory.sawBreak&&d>1.3){
       const X=x+u*6.18/d,Z=z+v*6.18/d
       fall={x:X,z:Z,a:Math.atan2(u,v),y:city.grade(X,Z)}
     }
     best=d;cliff=drop;edge=[x,z];side=u*cos(P.a)+v*sin(P.a)<0?-1:1
   }
   for(const p of district.debris){
    for(let i=2;i<p.length;i+=2){
     const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1]
     if(P.x<min(x,u)-best||P.x>max(x,u)+best||P.z<min(z,v)-best||P.z>max(z,v)+best)continue
     const f=clamp(((P.x-x)*(u-x)+(P.z-z)*(v-z))/((u-x)**2+(v-z)**2||1))
     inspect(mix(x,u,f),mix(z,v,f),true)
    }
   }
   if((P.x> -447&&P.x< -238||P.x> -210&&P.x< -99)&&abs(P.z+436)>3.4&&(!memory.gangway||abs(P.x-rescue.x)>3))
     inspect(P.x,P.z< -436?-439.41:-432.59,true)
   if(!memory.sawBreak){
     if(!memory.winch&&abs(P.x-27)<9)inspect(P.x,-80.6,false)
     for(const s of city.spots)if(s.kind==='blocked'&&s.id==='bus')inspect(s.x,s.z,false)
     if(best<8.95&&!reaction&&lineT<=.1&&!thought){
       const [x,z]=edge,y=deck??city.grade(x,z)
       const a=Math.atan2(x-P.x,P.z-z),u=cos(a)*1.58,v=sin(a)*1.58
       const h=y+(cliff?.43:1.28)
       const r=cliff?.23:1.75
       if(!inSight('break',[x,h,z,r,x+u,h,z+v,r,x-u,h,z-v,r]))return
       memory.sawBreak=true;write(saveKey,memory)
       events.add('crash');events.add('fault')
       direct('break',...edge,abs(z+436)<4&&P.z> -436?'Разлом до самой поликлиники… Может, через неё можно пройти?':'Что за чёрт… Что здесь случилось?',4.73)
       if(take){take.side=side;take.fall=cliff?fall:null}
       sound.cue('vault',8);sound.fx(cliff?'scree':'snapRib',side*.64,.6)
     }
   }
   brink=mix(brink,cliff?smooth((8-best)/6):0,1-Math.exp(-dt*3.1))
 }
 // The lab plays back fragments of the morning on long empty stretches.
 // Count actual travel, so waiting by a door never summons an encounter.
 function northStreet(dt){
   const busyStreet=room||lineT>0||reaction||thought||target||signal>.05||vision>.03
   if(echoStreet){
     const t=time-echoStreet.at
     if(room||t>8)echoStreet=null
     else if(t>2.87&&!echoStreet.spoken){
       echoStreet.spoken=true
       if(!busyStreet)say(echoStreet.line,3.8)
     }
     return
   }
   if(busyStreet||P.z> -340||!memory.found.includes('lab')){quietWalk=0;return}
   const part=memory.streetEchoes||0
   if(part>=3)return
   quietWalk+=abs(strideSpeed)*dt
   if(quietWalk<[52,96,118][part]||climbing>.02||brink>.01||abs(strideSpeed)<1)return
   const fx=['flyby','behind','relay13'][part]
   const line=['Свет фар на снегу. Даже мотор слышно. А машины нет.','Следы появляются один за другим. Кто там идёт?','Один щелчок. Потом три. Опять тринадцать.'][part]
   const sinA=sin(P.a),cosA=cos(P.a),prints=[]
   if(part===1){
    for(let i=0;i<4;i++){
     const ahead=abs(strideSpeed)*1.95+3.1+(i%2?.09:-.09),side=1.19-.79*i
     const x=P.x+sinA*ahead+cosA*side,z=P.z-cosA*ahead+sinA*side
     if(abs(city.grade(x,z)-P.y)>.42||city.nearby(x,z).some(b=>abs(x-b[0])<b[2]*.5+.12&&abs(z-b[1])<b[3]*.5+.12))return
     prints.push([x,z,city.grade(x,z),[.66,1.21,1.828,2.65][i]])
    }
   }
   echoStreet={part,line,at:time,x:P.x,z:P.z,a:P.a,sinA,cosA,prints}
   sound.fx(fx,.75)
   quietWalk=0;memory.streetEchoes=part+1;write(saveKey,memory)
 }
 function replayStreet(m,lights){
   const {part,at,x,z,a,sinA,cosA,prints}=echoStreet,t=time-at
   if(part===0&&t<3.18){
    const along=(t-1.57)*12.4+5,k=smooth(t*2)*smooth((3.18-t)*2)
    for(const lane of [1.32,2.81]){
     const X=x+along*sinA+lane*cosA,Z=z-along*cosA+lane*sinA
     lights.unshift([X,city.grade(X,Z)+.76,Z,6.6*k,0xffdb9e])
    }
   }
   if(part===1)for(const [X,Z,h,when] of prints){
    const fade=smooth((t-when)*14)*smooth((7.9-t)*.58)
    if(!fade)continue
    m.at(X,Z,-a+PI/2,h)
    for(let j=0;j<4;j++)m.shadow(0,.084,.093-j*.068,.195*fade,j===0?.156:.141)
   }
   if(part===2){
    const pulse=max(...[.15,1.33,1.7,2.07].map(d=>smooth(1-abs(t-d)*6)))
    if(pulse>0)lights.unshift([P.x+sinA*.31,P.y+1.23,P.z-cosA*.31,2.62*pulse,0x68d5e0])
   }
 }
 let ringBelow=0
 function hauntings(dt){
  if(room==='mall'&&P.y===inside.sump&&!memory.deadLine&&time>=ringBelow){
    sound.fx('ring',0,.37+.45*clamp((-P.z-2)/7))
    ringBelow=time+4.24
  }
  if(thought){
   if(time>thought.until)thought=null
   else if(lineT<=0&&!reaction){
    const [text,fx]=thought.line;thought=null
    say(text,4.35)
    if(fx)sound.fx(fx,.76)
   }
  }
  if(reaction){reaction.t+=dt/2.5;if(reaction.t>=1)reaction=null}
  if(!room){
   const deck=viaduct.height(P.x,P.z,P.y),pier=wharf.level(P.x,P.z)
   if(!memory.houseSeen&&dist(-51,-221)<49&&inSight('house')){
     memory.houseSeen=true;write(saveKey,memory);sound.fx('scree',-.3,.5)
     direct('house',-51,-221,'Что за чёрт… Дом Советов? Его же снесли!',5.65)
     return
   }
   lookOverEdge(deck,dt)
   if(take)return
   if(deck===null&&time-lastDeadEnd>75&&!reaction&&!thought&&!target&&lineT<=0&&signal<.05){
     const remarks=['Странно. Дорожка упирается в стену. Разве здесь не было двери?','Следы доходят до стены. А назад никто не шёл.','Тут проложили дорожку. Куда же она ведёт?']
     for(const p of city.clues){
       const key=p.x+','+p.z
       if(dist(p.x,p.z)>3.85||sin(P.a)*p.dx-cos(P.a)*p.dz<.42||memory.deadEnds?.includes(key))continue
       const visited=memory.deadEnds??=[]
       if(visited.length>=remarks.length)break
       say(remarks[visited.length],4.15)
       visited.push(key);write(saveKey,memory);lastDeadEnd=time
       break
     }
   }
   if(memory.items.includes('key')&&!memory.slots.includes('church')&&!events.has('beacon')&&dist(42,35)<16&&lineT<=0){
    events.add('beacon');sound.fx('bell',-.78,.84)
    say('Колокол… С острова. У ключа на бородке такие же башни, как у собора.',4.6)
    callbackBell=time
   }
   if(time-callbackBell>=1.69&&time-callbackBell-dt<1.69)sound.fx('bell',-.56,.6)
   if(memory.found.includes('hall')&&P.z< -400&&lineT<=0&&!reaction&&!thought&&!events.has('islandLine')){
    for(const [x,z,id] of city.phones)if(dist(x,z)<19){
      events.add('islandLine')
      sound.fx('ring',sin(Math.atan2(x-P.x,P.z-z)-P.a)*.94,.76)
      say('Таксофон. По номеру из письма можно сразу вернуться на остров Канта.',4.3)
      if(!memory.marks.some(m=>m.kind==='phone'&&m.id===id)){
       const phoneMark={x,z,id,kind:'phone'}
       memory.marks.push(phoneMark);charted.add(markID(phoneMark));write(saveKey,memory)
      }
      break
    }
   }
   weatherZone=pier!==null?'quayside':deck!==null?'exposed':viaduct.ceiling(P.x,P.z)>P.y+1.6&&viaduct.contains(P.x,P.z)?'arch':'street'
   if(time-bellTime>=2.83&&time-bellTime-dt<2.83)say('Ответили… Из-под моста.',3.1)
   if(time-scarfAt<14){
    const n=floor((time-scarfAt-.74)/.276)
    if(n>=0&&n<schoolSteps.length&&n!==scarfTick){
      scarfTick=n
      const [x,z]=schoolSteps[n]
      const a=Math.atan2(x-P.x,P.z-z)-Math.atan2(look[0]-cam[0],cam[2]-look[2])
      if(dist(x,z)<13)sound.fx('smallstep',sin(a)*.91,clamp(1-dist(x,z)/14))
      if(n===10&&lineT<.3)say('А эти следы… Они же идут обратно.',3)
    }
   }
   if(deck!==null&&!events.has('kerb')&&dist(-199.37,-115.7)<22&&lineT<.1){
     events.add('kerb');sound.fx('smallstep',cos(P.a)*.81)
     say('Следы… Они огибают автобус со стороны собора.',4.31)
   }
   // Recheck throughout the delay. Turning away doesn't spend the reaction
   // or leave a one-frame timer to fire in an unrelated part of the city.
   if(!events.has('exposed')&&P.x< -334&&P.z> -701&&dist(-334,-698)<17&&inSight('exposed')){
     if(!events.has('camera')&&lineT<.1){
       photographed=time;events.add('camera')
       sound.fx('servo',cos(P.a)*.742)
     }
     if(events.has('camera')&&time-photographed>.85)
       humanReaction('exposed',memory.found.includes('police')?'Ещё один кадр. Теперь я знаю, откуда они.':'Она повернулась за мной. А провод оборван.',1,[-334,-698])
   }
   if(deck===null&&!events.has('motor')&&!memory.found.includes('plate')&&
      dist(-187,-165)<42&&abs(P.z+165)<27&&inSight('motor')){
     if(!events.has('starter')&&lineT<.13){
       ignition=time;events.add('starter')
       const a=Math.atan2(-187-P.x,P.z+165)-Math.atan2(look[0]-cam[0],cam[2]-look[2])
       sound.fx('starter',sin(a)*.67)
     }
     if(events.has('starter')&&time-ignition>1.3)
       humanReaction('motor','Под мостом завелась машина. Я знаю этот звук.',1,[-187,-165])
   }
   if(!events.has('glass')&&dist(-89,73)<11&&P.x> -89){
     events.add('glass');printTime=time
     sound.fx('glass',-cos(P.a)*.65)
   }
   if(time-printTime>=1.26&&time-printTime-dt<1.26&&lineT<.2)
     say('Стекло запотевает… изнутри.',3.43)
   if(!events.has('knocks')&&dist(-304,-566)<21){
    events.add('knocks');knocks=time
    const side=cos(P.a)
    sound.fx('knock',side*.83)
   }
   if(time-knocks>=3.51&&time-knocks-dt<3.51)say('Три удара. И тишина. Опять на той же частоте.',3.4)
   if(lineT<=0&&dist(-33,-8.6)<9.3)haunt('bell','Часы идут… Ногами?! Чё за хрень здесь происходит?!',4.78)
   if(dist(-167,-386)<9)haunt('wire','Провод под снегом дрожит.',4)
   if(dist(-480,-744)<11)haunt('square','На площади даже эха нет.',4)
   if(dist(37.45,.19)<10&&!events.has('tram')){
     if(haunt('tram','Что?! Кот-водитель?! Ещё и в фуражке…',4.78)){
       tramLight=time;sound.fx('tram')
     }
   }
   if(memory.found.length>1&&!events.has('tracks')&&abs(P.z-11)<4.4&&(abs(P.x-2)<2||abs(P.x-21)<2)&&sin(P.a)*(11-P.x)>3){
     if(haunt('tracks','Слышно две пары шагов…',5.8)){fromEast=P.x>11;traces=time}
   }
   if(dist(bridgeCrash.x,bridgeCrash.z)>7&&dist(bridgeCrash.x,bridgeCrash.z)<17&&time>4)humanReaction('empty','Ни одной машины на ходу. Куда все делись?',-1)
   if(!memory.winch&&dist(27.12,-80.6)<18)
    humanReaction('cable',P.z< -81?'Под колёсами трос. Конец тянется к жёлтой лебёдке.':'Под автобусом жёлтый пульт. Рядом два провода с клеммами.',-1)

   if(deck===null&&abs(P.x+221)<12&&lions.some(l=>dist(l.x,l.z)<11))humanReaction('lion','Один из львов мокрый. С него капает вода.',-1)
   if(!memory.gangway&&P.z< -440&&P.z> -460&&abs(P.x-rescue.x)<19&&cos(P.a)<-.4)
    humanReaction('retreat','На краю мигает огонёк. Там что-то сложено гармошкой.',-1)

   if(dist(-269,-447)<41&&!memory.items.includes('fuse')){
     if(P.z> -436&&dist(-269,-447)<24){
       humanReaction('coal','За провалом две трубы. Двор поликлиники должен выходить к ним.',1)
     }
     if(time-steam>17.4){
       steam=time
       const a=Math.atan2(-269-P.x,P.z+447)-Math.atan2(look[0]-cam[0],cam[2]-look[2])
       sound.fx('steam',sin(a)*.94,.37+.63*clamp(1-dist(-269,-447)/36))
     }
   }
   // The clinic has two exits. Keep the pager on the ambulance side of the fault.
   const van=dist(-197.32,-420.4)
   if(P.z> -436&&van<18&&!memory.found.includes('medic')){
     const a=Math.atan2(-197.32-P.x,P.z+420.4)-Math.atan2(look[0]-cam[0],cam[2]-look[2])
     if(time-pager>6.8){
       pager=time
       sound.fx('pager',sin(a)*.84,.22+.78*smooth((18-van)/14))
     }
     if(van<11.2)humanReaction('ambulance','Пищит… В машине скорой помощи.',sin(a)<0?-1:1)
   }
   traceStep()
  }else if(room==='plaza'&&P.y===0&&P.z< -3&&P.z> -14&&dist(-4.45,-8)<9&&!thought&&lineT<=0){
    haunt('plazaWreck','Что здесь случилось?',4.38)
  }else if(room=='hospital'&&P.z<0)haunt('ward','В пустой палате щёлкнул рычаг телефона.',5)
  else if(room=='school'&&P.z< -5.8&&P.x<2.1&&!thought&&lineT<=0)haunt('school','На доске ещё вчерашняя дата.',4)
  else if(room=='lab'&&P.z<1)haunt('lab','Вдох в динамике совпадает с моим.',5)
  echoFrame(dt)
  tuneRadio()
  northStreet(dt)
 }
 function traceStep(){
   const i=floor((time-traces)/.34)
   if(i>=0&&i<17&&footTick!==i){footTick=i;sound.step('wood',false)}
 }
 function echoFrame(dt){
  echoT=max(0,echoT-dt)
  vision=mix(vision,echoT>1?1:0,1-Math.exp(-dt*3))
  signal=max(signal,vision*.81)
 }
 function overlap(box,h,street=false){
   if(!street&&inside&&!inside.surface)return true
   if(box.winch&&memory.winch)return false
   if(box.rescue&&memory.gangway||box.openRail&&!memory.gangway)return false
   const bottom=box[5]??box.ground??0
   return bottom<h+1.78&&bottom+box[4]>h+.12
 }
 const runLimit=69,catchBreath=13
 let braking=0,brakeStart=0,effort=0,breathWait=0,tired=false
 function walk(dt,scripted=null){
  let held=(a,b)=>Number(keys.has(a)||keys.has(b))
  let forward=clamp(held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+my,-1,1)
  let rotate=clamp(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+(abs(mx)<.13?0:mx),-1,1)
  let sprint=held('ShiftLeft','ShiftRight'),v=forward*(forward<0?1.38:sprint?(inside?3.48:4.65):1.81)
  if(scripted!==null){v=scripted;rotate=0}
  // Match horizontal speed to tread depth so the boots can land on
  // each step, even on a narrow flight.
  if(flight&&v&&scripted===null){
    const cadence=forward<0?1.98:sprint?3.77:2.48
    const cap=max(.22,flight.width)*cadence*abs(forward)
    v=mix(v,clamp(v,-cap,cap),flight.blend)
  }
  // Respond to input on this frame, including a restart halfway
  // through a stop. Stairs and scripted walks own their own contacts.
  const free=scripted===null&&!flight&&!crouch
  if(!free||v)braking=0
  if(!free)pace=null
  else if(v){
   if(pace&&pace.kind!=='start')pace=changePace('start',phase,strideSpeed,bootPlants,pace)
  }else if(!pace||pace.kind==='start'){
   if(speed>2.91&&strideSpeed>2.7){
    braking=brakeDuration;brakeStart=speed
    pace=changePace('brake',phase,strideSpeed,bootPlants,pace)
   }else if(speed&&strideSpeed){
    pace=changePace('stop',phase,strideSpeed,bootPlants,pace)
   }else pace=null
  }
  if(reaction?.brink&&forward>0)v*=1-.56*sin(PI*reaction.t)**2
  turn=mix(turn,rotate,1-Math.exp(-14*dt))
  const previousHeading=P.a
  P.a+=turn*dt*(abs(speed)>3?1.89:2.26)
  let power=abs(v)>abs(speed)?8.4:12.5
  const brakingNow=braking>0
  if(brakingNow){
    const left=brakeDistance(brakeStart,braking)
    braking=max(0,braking-dt)
    speed=dt?(left-brakeDistance(brakeStart,braking))/dt:0
  }else speed+=clamp(v-speed,-dt*power,dt*power)
  let vx=sin(P.a)*speed,vz=-cos(P.a)*speed
  if(!inside&&abs(P.x-38)<14&&abs(P.z-59)<14){
   ;[vx,vz]=wharf.guide(P.x,P.z,vx,vz)
  }
  let x=P.x,z=P.z,parts=Math.ceil(abs(speed)*dt/.1)
  const walls=inside?inside.nearby?.(P.x,P.z)||inside.walls:city.nearby(P.x,P.z)
  const edges=inside?null:city.facesAt(P.x,P.z)
  function solve(x0,z0){
    // Project the whole step onto a contacting edge. Resolving X and Z
    // separately traps a diagonal step in the corners of the broad phase.
    // Recheck all constraints after sliding, including the end of the rail.
    for(let pass=0;pass<3;pass++){
      let slid=false
      for(const b of walls){
       if(!within(b,.32)||!overlap(b,P.y))continue
       const s=b.segment
       if(!s)return false
       const x=P.x-s.x,z=P.z-s.z
       const d=clamp(x*s.dx+z*s.dz,0,s.length)
       const u=x-s.dx*d,v=z-s.dz*d,r2=u*u+v*v
       if(r2>=s.r*s.r-1e-10)continue
       if(pass===2||r2<.000001)return false
       const r=Math.sqrt(r2)
       if(r<s.r-.108){
        // A legacy save inside a prop can only move away from that prop.
        if(u*(P.x-x0)+v*(P.z-z0)>0)continue
        return false
       }
       const extra=(s.r-r+.000001)/r
       P.x+=u*extra;P.z+=v*extra;slid=true
      }
      if(edges){
        const feet=city.surface(P.x,P.z,P.y)+(memory.gangway?rescue.height(P.x,P.z):0)
        for(const e of edges){
          if(e.lo>=feet+1.84||e.hi<=feet+.148)continue
          const a=P.x-e.x,b=P.z-e.z,f=clamp((a*e.dx+b*e.dz)*e.inv)
          const u=a-f*e.dx,v=b-f*e.dz,r2=u*u+v*v
          if(r2>=.341*.341)continue
          // A riser may have been built from ordinary wall primitives. Check
          // the tread on both sides of the contact, including its nosing.
          if([1,1.08,.95,1.23].some(t=>(city.treadAt(P.x-u*t,P.z-v*t,P.y)??-Infinity)>=e.hi-.055))continue
          if(r2<.24*.24){
            if(u*(P.x-x0)+v*(P.z-z0)>0)continue
            return false
          }
          if(pass===2)return false
          const k=.341001/Math.sqrt(r2)-1
          P.x+=u*k;P.z+=v*k;slid=true
        }
      }
      if(!slid)break
    }
    if(!inside||inside.surface){
     const y=inside?inside.surface(P.x,P.z,P.y):city.surface(P.x,P.z,P.y)+(memory.gangway?rescue.height(P.x,P.z):0)
     if(y===null||abs(y-P.y)>.26)return false
     P.y=y
    }
    return true
  }
  for(let i=0;i<parts;i++){
   let x0=P.x,z0=P.z,dx=vx*dt/parts,dz=vz*dt/parts
   P.x+=dx;P.z+=dz
   if(!solve(x0,z0)){
    P.x=x0+dx;P.z=z0
    if(!solve(x0,z0)){P.x=x0;P.z=z0+dz
     if(!solve(x0,z0)){P.x=x0;P.z=z0}
    }
   }
  }
  let moved=dist(x,z),last=phase
  // Input continues to press into a wall, but the skeleton and camera obey
  // actual displacement. Settle both feet on the ground over a few frames.
  const real=dt>0&&moved>dt*.085?Math.sign(speed)*moved/dt:0
  if(real&&!strideSpeed){
    // Start from a passing pose with one foot beneath the pelvis.
    // Alternate the leading leg according to the last completed step.
    let beat=floor(phase/PI)
    // Keep the loaded leg down when a turn flows into a stride.
    if(pivotPose?.step&&beat%2!==Number(pivotPose.step.f.side>0))beat++
    if(free&&!pivotPose?.step&&v){
      // Push off the loaded leg when an idle weight shift is interrupted.
      const load=idle?mix(idle.from,idle.to,smooth(idle.shift/1.26))*smooth(idle.blend):0
      if(abs(load)>.24&&beat%2!==Number(load<0))beat++
      phase=last=PI*(beat+.32)
      pace=changePace('start',phase,0,bootPlants,pace)
      if(load&&!pace.resume)pace.from[Number(load<0)].pitch=-.096*abs(load)
    }else phase=last=PI*(beat+.46)
  }
  strideSpeed=mix(strideSpeed,real,1-Math.exp(-dt*(real?19:31)))
  if(!real&&abs(strideSpeed)<.035)strideSpeed=0
  let ground=inside?null:city.locate(P.x,P.z,P.y)
  const path=scripted===null&&(!inside||inside.onStairs)?stairPath(inside||city,P):null
  const upstairs=!!path||(inside?inside.onStairs?.(P.x,P.z,P.y):city.stairsAt(P.x,P.z)!==null)
  climbing=mix(climbing,upstairs?1:0,1-Math.exp(-dt*13))
  if(real>2.7){effort=min(runLimit,effort+dt);if(effort>=runLimit)tired=true}
  else {effort=max(0,effort-dt*runLimit/catchBreath);if(effort<=.00001)tired=false}
  if(tired&&(breathWait-=dt)<=0){sound.fx('pant',0,.19+.81*effort/runLimit);breathWait=1.86-.78*effort/runLimit+.08*sin(time*4)}
  if(!tired)breathWait=0
  if(path){pace=null;braking=0}
  if(brakingNow&&braking>.09&&(!real||abs(real)<speed*.55)){
    // A wall has taken the momentum. Do not play a phantom second step.
    pace=changePace('stop',phase,strideSpeed,bootPlants,pace)
    pace.blocked=true
    speed=braking=0
  }
  if(brakingNow&&pace?.kind==='brake'){
    phase=pace.phase+2*PI*clamp((brakeDuration-braking)/.53)
    if(!braking)speed=0
  }else phase+=moved*PI/stepLength(strideSpeed,climbing)
  stepMotion=clamp(stepMotion+(real?1:-1)*dt*5.5)
  flight=path?stairPose(path,phase,smooth(stepMotion)):null
  if(flight&&real)phase=mix(phase,flight.phase,flight.blend)
  if(strideSpeed)plantBoots(bootPlants,P,phase,strideSpeed,climbing)
  else bootPlants.length=0
  if(pace){
    if(!real&&(pace.kind==='start'||abs(turn)>.02))pace=null
    else pace=advancePace(pace,dt,real*dt,phase,strideSpeed,bootPlants,brakeDistance(brakeStart,braking))
  }
  if(scripted!==null||abs(strideSpeed)>=1.29)pivotPose=null
  else if(!pivotPose&&!real&&abs(turn)>.02){
    const feet=[-1,1].map(side=>({side,a:previousHeading,lift:0,pitch:0}))
    pivotPose={feet,shift:0,bend:0,lead:0,step:null,blend:1}
  }
  if(pivotPose&&real){
    pivotPose.blend=max(0,pivotPose.blend-dt*6)
    if(!pivotPose.blend)pivotPose=null
  }
  if(pivotPose&&!real)pivotPose.blend=min(1,pivotPose.blend+dt*6)
  const landing=pivotPose&&turnInPlace(pivotPose,P.a,turn,dt)
  const settling=pace&&pace.kind!=='start'
  const walkingStep=settling?(!pace.blocked&&pace.hit):real&&floor(phase/PI)!=floor(last/PI)
  if(walkingStep||landing&&!real){
   const floorType=inside?inside.tread?.(P.x,P.z,P.y)||'stone':
     flight?.blend>.5?'stone':ground[1]===1?'asphalt':ground[1]===3?'wood':ground[1]?'stone':'snow'
   const hard=pace?.kind==='brake'&&pace.hit===-pace.support
   sound.step(floorType,hard||abs(strideSpeed)>2.7,room,settling?(hard?1:.63):walkingStep?1:.53)
   if(!inside&&!ground[1]&&floorType==='snow'){
    const boot=bootPlants[1-floor(phase/PI)%2]
    if(!walkingStep){
      const {x,z,a}=landing,c=cos(P.a),s=sin(P.a)
      footprints.push([P.x+c*x-s*z,P.z+s*x+c*z,-a,P.y])
    }else if(settling){
      const {x,z,yaw}=pace.feet[Number(pace.hit>0)],c=cos(P.a),s=sin(P.a)
      footprints.push([P.x+c*x-s*z,P.z+s*x+c*z,yaw-P.a,P.y])
    }else if(boot?.down)footprints.push([boot.x,boot.z,-P.a,P.y])
    if(footprints.length>35)footprints.shift()
   }
  }
  if(!room&&!take){
   let place=ground[0]
   if(time>4&&place&&titleT<.3)flashPlace(place)
  }
  if(arrival&&(manualT>0||drag))arrival=null
  if(arrival){
   const q=arrival
   q.t+=dt
   const moving=clamp(dist(q.x,q.z)/3.6+abs(delta(P.a-q.a))*.6)
   q.walk=max(q.walk,min(moving,q.walk+dt*1.03))
   const weight=1-smooth(max(q.walk,q.ruts?clamp(q.t/2.9):0))
   pan=q.side*weight*(q.ruts?.94:mix(2.39,1.43,smooth(q.t/3.6)))
   pitch=weight*mix(.246,.066,smooth(q.t/3.3))
   if(weight<.001)arrival=null
  }else if(viewT>0)viewT-=dt
  else if(!drag){pan*=Math.exp(-dt*3.9);pitch*=Math.exp(-dt*3.9)}
  // Let a deliberate shoulder view last through the walk. Switching back
  // mid-stride in a tight row of seats can reverse the apparent direction.
  if(inside&&manualT>0&&(drag||abs(strideSpeed)>.16||abs(turn)>.08))manualT=max(.84,manualT-dt)
  else manualT-=dt
 }
 const shots=[[73,89,4.5,73.6,3.2,92.9],[16,166,4.62,13.3,4.17,169.9],[-269,-447,5.2,-267.21,2.38,-443.06],[passageX,passageZ,5.8],[-63,-9.6,3.72,-67.61,3.33,-7.41]]
 // Continuous swept lens against wall segments. Permit the camera to
 // retract immediately, but restore shoulder distance gradually after a corner.
 function traceLens(dest,dt){
   const vx=dest[0]-P.x,vz=dest[2]-P.z,dy=dest[1]-1.56
   let limit=1,last=null
   const blockers=inside?inside.nearby?.(P.x,P.z)||inside.walls:city.nearby(P.x,P.z)
   for(let b of blockers){
    if(b.winch&&memory.winch||b.rescue&&memory.gangway||b.openRail&&!memory.gangway)continue
    const h=b[4]??4
    if(h<1.17)continue
    let dx=vx,dz=vz,x=b[0]-P.x,z=b[1]-P.z,w=b[2]*.5+.16,d=b[3]*.5+.16
    if(abs(x)>abs(vx)+w+1.4||abs(z)>abs(vz)+d+1.4)continue
    // The boxes only index diagonal walls. At a 45 degree facade some
    // of their corners already reach the actor's chest. Test the actual
    // rectangle once in its own axes, or the camera falls into a window.
    const s=b.segment
    if(s){
     if(s===last)continue
     last=s
     const X=s.x-P.x,Z=s.z-P.z
     dx=vx*s.dx+vz*s.dz;dz=vz*s.dx-vx*s.dz
     x=X*s.dx+Z*s.dz+s.length*.5;z=Z*s.dx-X*s.dz
     d=s.r-.049;w=s.length*.5+d
    }
    // Distance from the swept segment to the rectangle in the max norm.
    // At a grazing corner ease in before the wall crosses the sightline.
    // Scale the soft margin down when walking parallel to a nearby facade.
    const gap=max(0,abs(x-dx*.5)-abs(dx)*.5-w,abs(z-dz*.5)-abs(dz)*.5-d,
       (abs(x*dz-z*dx)-w*abs(dz)-d*abs(dx))/(abs(dx)+abs(dz)+1e-10))
    const margin=min(1.4,.85*max(abs(x)-w,abs(z)-d))
    if(gap>0&&gap>=margin)continue
    w+=gap+1e-7;d+=gap+1e-7
    const sx=1/(dx||1e-8),sz=1/(dz||1e-8)
    let a=(x-w)*sx,c=(x+w)*sx,e=(z-d)*sz,f=(z+d)*sz
    let lo=max(min(a,c),min(e,f),0),hi=min(max(a,c),max(e,f),limit)
    const bottom=(b[5]??b.ground??0)-P.y
    if(lo>hi||1.56+min(lo*dy,hi*dy)>bottom+h+.14||1.56+max(lo*dy,hi*dy)<bottom-.14)continue
    limit=min(limit,gap>0?mix(lo,1,smooth(gap/margin)):lo)
   }
   boom=min(limit,mix(boom,limit,1-Math.exp(-dt*5.7)))
   if(boom>.9999)return
   const k=max(.016,boom)
   dest[0]=P.x+k*vx;dest[2]=P.z+k*vz
   dest[1]=1.56+dy*k+(inside?.51:.78)*(1-smooth(k/.47))
 }
 // Cut between shots. Only a predefined track can translate within a shot.
 let orbit=null
 function fixedCamera(interest){
   const {x,y,z}=P,previous=cam?.plan
   const movingIn=interest&&abs(strideSpeed)>.15
   const dx=movingIn?strideSpeed*sin(P.a):previous?x-cam.lastX:0,dz=movingIn?-strideSpeed*cos(P.a):previous?z-cam.lastZ:0
   // The approach stops at the cabinet or stand. Projecting another
   // full stride through the wall can cause two cuts at the same spot.
   const reach=movingIn?clamp(dist(interest.x,interest.z)-.26,.15,1.65):2.8
   const ahead=reach/max(.001,hypot(dx,dz))
   // Suppress a second discretionary cut within one stride. Framing and
   // actual obstruction still take precedence, even on the first step.
   if(!interest&&target?.pos&&abs((target.y||0)-y)<.2&&dist(target.x,target.z)<2.2)interest={prior:target.pos}
   const plan=fixedView(inside,P,innerWidth/innerHeight,previous,interest,dx*ahead,dz*ahead,room,previous&&cam)
   const X=shotX(plan,x),Z=shotZ(plan,z),moving=previous===plan&&(cam[2]!==Z||cam[0]!==X)
   if(previous!==plan||moving){
     const base=plan.zone.y
     const cutX=moving?cam.cutX:x,cutZ=moving?cam.cutZ:z
     cam=[X,base+plan[1],Z]
     cam.cutX=cutX;cam.cutZ=cutZ
     cam.cueDelay=previous&&!moving?.32:0
     cam.plan=plan;cam.fov=plan.fov||1.27
     look=[plan.frame[0]+(X-plan[0]),base+plan.frame[1],plan.frame[2]+(Z-plan[2])]
     cam.lightOrigin={x:look[0],y:base,z:look[2]}
   }
   cam.backdrop=!moving
   cam.lastX=x;cam.lastZ=z
 }
 function wallDistance(space,X,Z,u,v){
     let d=7.8
     const ix=1/(u||1e-8),iz=1/(v||1e-8)
     for(const [l,r,n,s,h] of space.occluders){
       if(h<1.17||X<l-d-.13||X>r+d+.13||Z<n-d-.13||Z>s+d+.13)continue
       const a=(l-.13-X)*ix,b=(r+.13-X)*ix,c=(n-.13-Z)*iz,e=(s+.13-Z)*iz
       const lo=max(min(a,b),min(c,e),0)
       if(lo<=min(max(a,b),max(c,e),d))d=lo
     }
     return d
 }
 // Keep a close inspection beside the shoulder, without leaving follow mode.
 // Aim at the object, not its standing mark. Try either shoulder if
 // a pillar or the driver hides the centre of the object.
 function shoppingFocus(dest,focus,space){
   let best=null,near=2.55
   for(const s of inside.spots){
     if(abs(s.x-P.x)>2.6||abs(s.z-P.z)>2.6||abs((s.y||0)-P.y)>.25||removed(s,room))continue
     const q=roomAction(s),d=dist(s.x,s.z)
     if(!q||d>near||inside.visible&&!inside.visible(P,s)||!reachable(inside,P,q))continue
     const facing=(q.x-P.x)*sin(P.a)-(q.z-P.z)*cos(P.a)
     if(facing<-.12)continue
     best=q;near=d
   }
   if(!best)return
   const q=best,dx=q.x-P.x,dz=q.z-P.z,h=q.y-P.y,aspect=innerWidth/innerHeight
   const a=Math.atan2(dx,-dz),base=orbit?.room===inside&&cam?orbit.a:camA
   const aim=[P.x+dx*.6,clamp((1.45+h)*.5,1.02,1.58),P.z+dz*.6]
   let score=Infinity
   for(const offset of [-.54,.54,-.9,.9,-1.24,1.24,-1.56,1.56]){
     const angle=a+offset,u=-sin(angle),v=cos(angle)
     const turn=abs(delta(angle-base))
     if(turn>=score)continue
     const gap=wallDistance(space,P.x,P.z,u,v)
     for(const d of [3.7,2.4,1.75,1.35]){
       if(d>gap)continue
       const x=P.x+u*d,z=P.z+v*d,y=P.y+min(2.62,1.66+.35*d)
       if(!actionVisible(inside,P,q,x,y,z,aim[0]-x,P.y+aim[1]-y,aim[2]-z,1.43,aspect))continue
       if(inside.sight(x,y,z,P.x,P.y+1.5,P.z))continue
       const cost=turn+(3.7-d)*.58
       if(cost<score){
         score=cost
         dest[0]=x;dest[1]=y-P.y;dest[2]=z
         focus[0]=aim[0];focus[1]=aim[1];focus[2]=aim[2]
       }
       break
     }
   }
 }
 function indoorCamera(dest,focus,dt){
   const {x,z,y}=P,space=inside.lensSpace(y,x,z)
   if(inside.pavilion&&manualT<=0)shoppingFocus(dest,focus,space)
   const bearing=Math.atan2(x-dest[0],dest[2]-z),reach=dist(dest[0],dest[2])
   const fresh=!cam||!orbit||orbit.room!==inside
   if(fresh)orbit={room:inside,x,z,a:bearing,d:reach,h:dest[1],floor:y,rate:0,pull:0,rise:0,
     lead:focus[0]-x,lift:focus[1],ahead:focus[2]-z}
   const o=orbit,k=1-Math.exp(-dt*8),vx=dt?(x-o.x)/dt:0,vz=dt?(z-o.z)/dt:0
   // When turning away from a shutter keep the boom on the gallery side.
   // Widen the available arc as the driver steps away. Retain the same
   // shoulder across a half-turn, even if the stick wobbles around 180°.
   let error=delta(bearing-o.a),turnRadius=0
   if(inside.shutters&&y===inside.deck&&manualT<=0){
     for(const [l,n,r,s] of inside.shutters){
       const X=x-(l+r)*.5,Z=z-(n+s)*.5
       if(abs(X)>5||abs(Z)>5)continue
       const w=hypot(r-l,s-n),u=(r-l)/w,v=(s-n)/w
       const gap=Z*u-X*v,along=abs(X*u+Z*v)
       if(gap<0||gap>=4||along>=4)continue
       const side=delta(o.a-Math.atan2(v,u))
       const limit=Math.acos(clamp((1.15-gap)/2.85,-1,1))
       const aim=delta(side+error)
       const shoulder=abs(side)>.4&&abs(aim)>2.6?side:aim
       const target=abs(aim)>limit?Math.sign(shoulder)*limit:aim
       const weight=1-smooth((along-2.6)/1.4)
       error=mix(error,target-side,weight)
       turnRadius=2.85*weight
       if(fresh){o.a+=error;error=0}
     }
   }
   if(abs(error)>2.94&&o.rate*error<0)error-=Math.sign(error)*2*PI
   const speedLimit=min(2.52,9/max(1,o.d))
   const rate=clamp(error*8,-speedLimit,speedLimit)
   o.rate=mix(o.rate,rate,1-Math.exp(-dt*12))
   const start=o.a
   o.a+=o.rate*dt
   o.x=x;o.z=z
   o.floor=mix(o.floor,y,1-Math.exp(-dt*12))
   o.lead=mix(o.lead,focus[0]-x,k);o.ahead=mix(o.ahead,focus[2]-z,k)
   o.lift=mix(o.lift,focus[1],k)
   let dx=-sin(o.a),dz=cos(o.a)
   // Test the whole arm, including intermediate angles between two shots.
   // Look ahead along the actual walk and turn so a grazing column starts
   // drawing the camera in before it can hide the actor.
   function distance(X,Z,u,v){
     let d=wallDistance(space,X,Z,u,v)
     if(inside.stairView||inside.doors){
       const blocked=t=>inside.doors?.blocked(X,Z,y,u*t,v*t)||
         inside.stairView&&!inside.stairView(X,Z,y,[X+u*t,o.h,Z+v*t],true)
       if(blocked(d)){
         let lo=0
         for(let j=0;j<10;j++){
           const t=(lo+d)/2
           if(blocked(t))d=t
           else lo=t
         }
         d=lo
       }
     }
     return d
   }
   let goal=reach,advance=1
   if(abs(o.rate)+abs(vx)+abs(vz)>.02){
     for(let i=1;i<=14;i++){
       const t=i*.055
       const allowance=max(0,t-.11)*5.5
       if(allowance>=goal)break
       const a=o.a+o.rate*t
       const clearance=distance(x+vx*t,z+vz*t,-sin(a),cos(a))
       goal=min(goal,clearance+allowance)
       // Brake the sideways sweep before the boom reaches a corner.
       // Retraction continues even when the turn itself has to wait.
       if(t<.24&&clearance<o.d-6*t)advance=min(advance,t/.24)
     }
   }
   if(advance<1){
     o.a=mix(start,o.a,advance)
     dx=-sin(o.a);dz=cos(o.a)
   }
   let limit=distance(x,z,dx,dz)
   // A predicted stride can run through the shutter. Only actual geometry
   // may shorten the arm below the turning distance at the storefront.
   goal=min(max(goal,turnRadius),limit)
   // If a corner still catches the arm, slide along its near face while
   // retracting. Slow this turn instead of snapping to the shorter radius.
   if(!fresh&&limit<o.d-6*dt){
     const needed=o.d-6*dt
     // Walking across a jamb can obstruct even the previous bearing.
     // In that case the nearest clear angle may be on the other side.
     let safe=start
     if(distance(x,z,-sin(start),cos(start))<needed){
       for(const side of [-1,1]){
         const a=start+side*speedLimit*dt
         if(distance(x,z,-sin(a),cos(a))>=needed){safe=a;break}
       }
     }
     let lo=0,hi=1
     for(let j=0;j<9;j++){
       const t=(lo+hi)/2,a=mix(safe,o.a,t)
       if(distance(x,z,-sin(a),cos(a))>=needed)lo=t
       else hi=t
     }
     o.a=mix(safe,o.a,lo)
     dx=-sin(o.a);dz=cos(o.a)
     limit=distance(x,z,dx,dz)
   }
   const change=goal-o.d
   // Ramp the radial speed up from rest. Keep the hard visibility limit
   // independent so the lens can never drift through the corner.
   const pull=clamp(change*(change<0?14:8),-7,4)
   o.pull=mix(o.pull,pull,1-Math.exp(-dt*15))
   o.d=max(.06,min(limit,o.d+o.pull*dt))
   if(fresh)o.d=max(.06,min(reach,limit))
   let d=o.d,close=1-smooth((d-.4)/1.8)
   // Duck under lintels instead of pulling the camera back through the
   // opening. Ease down before the lens reaches the edge of the soffit.
   let height=mix(dest[1],2.34,close),top=Infinity
   for(const [l,r,n,s,h] of space.overhead){
     const u=x+dx*d,v=z+dz*d
     const gap=max(l-u,u-r,n-v,v-s,0)
     // Start ducking earlier on fast sideways sweeps, including the
     // braking distance of the vertical spring.
     height=min(height,h-.18+max(0,gap-1.42)*.34)
     const a=(l-.12-x)/(dx||1e-8),b=(r+.12-x)/(dx||1e-8)
     const c=(n-.12-z)/(dz||1e-8),e=(s+.12-z)/(dz||1e-8)
     const end=min(d,max(a,b),max(c,e))
     if(end>max(0,min(a,b),min(c,e)))top=min(top,1.12+(h-1.25)*d/end)
   }
   // Carry the lens over the same flight until it too clears the landing.
   // Follow consecutive treads only (the next floor may have a stacked run).
   if(inside.pavilion){
     let floor=y
     for(let i=1;i<=16;i++){
       const u=x+dx*d*i/16,v=z+dz*d*i/16
       if(!inside.onStairs(u,v,floor))break
       const h=inside.surface(u,v,floor)
       if(h==null||abs(h-floor)>.55)break
       floor=h
     }
     height+=floor-y
   }
   if(inside.stairView){
     const c=[x+dx*d,height+o.floor-y,z+dz*d]
     inside.stairView(x,z,y,c,true)
     height=c[1]+y-o.floor
   }
   o.rise=mix(o.rise,clamp((height-o.h)*8,-3,3),1-Math.exp(-dt*16))
   o.h=min(top,fresh?height:o.h+o.rise*dt)
   // Check the actual slab and rail as the boom leaves a moving stair
   // surface. A landing can be on a different level from the lens.
   if(inside.pavilion){
     const blocked=t=>inside.sight(x+dx*t,o.floor+o.h,z+dz*t,x,y+1.42,z)&&
       inside.sight(x+dx*t,o.floor+o.h,z+dz*t,x,y+1.68,z)
     if(blocked(d)){
       let lo=0,hi=d
       for(let j=0;j<8;j++){
         const t=(lo+hi)*.5
         if(blocked(t))hi=t
         else lo=t
       }
       o.d=d=max(.08,lo-.24)
       o.pull=min(0,o.pull)
       close=1-smooth((d-.4)/1.8)
     }
   }
   const previous=cam,aim=look
   cam=[x+dx*d,o.floor+o.h,z+dz*d]
   cam.fov=1.43
   const centring=1-smooth((hypot(o.lead,o.ahead)/d-.43)/.48)
   look=[x+mix(o.lead*centring,-dx*.72,close),o.floor+mix(o.lift,1.31,close),z+mix(o.ahead*centring,-dz*.72,close)]
   // Smooth the direction separately. A sudden change of focus must
   // not start at full pan speed or reverse the pan in a single frame.
   if(!fresh&&dt){
     const a=aim.map((v,i)=>v-previous[i]),b=look.map((v,i)=>v-cam[i])
     const old=max(.001,hypot(...a)),len=max(.001,hypot(...b))
     const dir=a.map(v=>v/old),error=b.map((v,i)=>v/len-dir[i])
     const speed=min((1-Math.exp(-dt*13))/dt,3.8/max(.001,hypot(...error)))
     const dv=error.map((v,i)=>v*speed-o.pan[i])
     const ease=min(1,dt*26/max(.001,hypot(...dv)))
     const next=dir.map((v,i)=>v+dt*(o.pan[i]+dv[i]*ease))
     const length=max(.001,hypot(...next))
     o.pan=next.map((v,i)=>(v/length-dir[i])/dt)
     look=next.map((v,i)=>cam[i]+v*len/length)
   }else o.pan=[0,0,0]
   if(inside.pavilion&&d<1.6){
     const t=smooth((1.6-d)/1.15)
     look=[mix(look[0],x,t),mix(look[1],y+1.53,t),mix(look[2],z,t)]
   }
 }
 function camera(dt){
   if(cam?.cueDelay)cam.cueDelay=max(0,cam.cueDelay-dt)
   let dest,focus=[P.x,1.02,P.z],fixed=inside&&manualT<=0
   if(fixed&&inside.pavilion){
     // Use the same threshold in both directions, with a hand's breadth of
     // overlap so braking or turning on the sill cannot toggle the camera.
     fixed=inside.pavilion(P.x,P.z,P.y,cam?.plan?.zone ? .14 : 0)
     if(!fixed&&cam?.plan)camA=P.a
   }
   if(fixed){
     camA=P.a;orbit=null
     return fixedCamera()
   }
   else{
    camA+=delta(P.a-camA)*(1-Math.exp(-dt*(abs(strideSpeed)>3?5:7)))
    const listen=reaction&&manualT<=0?sin(PI*reaction.t)**2:0
    let a=camA+pan+(reaction?.side||0)*listen*.37,dist=3.76+.18*abs(strideSpeed)-listen*.52
    let side=.43+.017*sin(phase),vert=max(.45,1.96+pitch*3.65),reach=0
    // Give small objects a clear strip beside the right shoulder.
    if(!inside&&manualT<=0){
      for(const s of nearbyObjects){
        const x=s.x-P.x,z=s.z-P.z
        if(abs(x)>3.7||abs(z)>3.7||removed(s,room))continue
        const d=hypot(x,z)
        reach=max(reach,smooth((3.7-d)/2.31)*smooth((x*sin(a)-z*cos(a)+.11)/max(.4,d*.82)))
      }
      side+=reach*1.12;vert+=reach*.68
    }
    dest=[P.x-sin(a)*dist+cos(a)*side,vert+.024*sin(phase*2)*min(1,abs(strideSpeed)),P.z+cos(a)*dist+sin(a)*side]
    focus=[P.x+sin(a)*1.47,1.65-pitch*.83-reach*.39,P.z-cos(a)*1.47]
    if(!room&&manualT<=0){
     if(brink>.005){
       dest[1]+=1.68*brink
       focus[1]-=1.79*brink
     }
     if(angleZone&&hypot(P.x-angleZone[0],P.z-angleZone[1])>angleZone[2]+.66)angleZone=null
     if(!angleZone)angleZone=shots.find(q=>hypot(P.x-q[0],P.z-q[1])<q[2])
     if(angleZone){
      dest=angleZone.slice(3);focus=[P.x,1.1,P.z];fixed=true
      if(angleZone===shots[0]){
        const k=smooth((88.34-P.z)/2.69)*smooth((2.46-abs(P.x-73.95))/1.2)
        dest=[mix(72.04,75.59,k),mix(2.52,2.05,k),mix(max(91.4,P.z+2.25),max(86.32,P.z+1.52),k)]
        focus=[mix(P.x,74.18,.61),mix(1.497,1.18,k),mix(P.z-2.29,84.34,k)]
      }
      if(angleZone===shots[2]){
        const k=smooth((3.23-hypot(P.x+269.74,P.z+450.356))/2.07)
        dest=[mix(-267.21,-267.38,k),2.38,mix(-443.06,-447.84,k)]
        focus=[mix(P.x,-269.74,k),1.1,mix(P.z,-450.1,k)]
      }
      if(angleZone===shots[3]){
        dest=[passageX+1.12,2.96,max(passageZ+3.58,P.z+2.38)]
        focus=[mix(P.x,passageX+.68,.42),1.88,P.z-2.47]
      }
      // The A-frame hides the full silhouette from the courtyard camera.
      // Track along the overhead cable until the far side is clear.
      if(angleZone===shots[1]){
       const k=smooth((167.21-P.z)/2.39)
       dest=[mix(13.45,P.x-.51,k),mix(4.12,4.93,k),mix(172.86,P.z+1.24,k)]
       focus[2]-=.64*k
      }
     }
    }
    if(!fixed&&!inside){
      const back=city.surface(dest[0],dest[2],P.y)
      const dip=back-P.y
      dest[1]+=clamp(dip,-.46,.65)
      if(viaduct.contains(P.x,P.z,6)&&P.y>city.grade(P.x,P.z)+.21){
        const lift=viaduct.height(dest[0],dest[2],P.y+1.97)
        if(lift!=null)dest[1]=max(dest[1],lift-P.y+1.33)
      }
      if(viaduct.lens)viaduct.lens(P,dest,focus)
      // Keep the high manual angle under the beams at Ivannikova 1A–1B.
      if(abs(P.x+321.765)<11&&abs(P.z+563.08)<6){
        const along=abs((P.x+321.765)*.991-(P.z+563.08)*.1334)
        const across=abs((P.x+321.765)*.1334+(P.z+563.08)*.991)
        const limit=smooth((10-along)/1.65)*smooth((4.1-across)/2.36)
        dest[1]=mix(dest[1],min(3.21,dest[1]),limit)
      }
      traceLens(dest,dt)
    }
   }
   if(inside)return indoorCamera(dest,focus,dt)
   if(!room){
    dest[1]+=P.y;focus[1]+=P.y
    if(!fixed&&cam&&look&&climbing>.02&&abs(look[1]-focus[1])<.56){
      const blend=1-Math.exp(-dt*12)
      focus[1]=mix(look[1],focus[1],blend)
      if(abs(dest[1]-cam[1])<.49)dest[1]=mix(cam[1],dest[1],blend)
      // Keep a descending camera out of the steps behind the player.
      for(let j=1;j<=6;j++){
       const f=j/6,h=city.stairsAt(mix(P.x,dest[0],f),mix(P.z,dest[2],f))
       if(h!==null)dest[1]=max(dest[1],focus[1]+(h+.34-focus[1])/f)
      }
    }
    viaduct.boundLens(P,dest)
   }
   if(!room&&abs(P.x+167)<1.4&&P.z< -381.97&&P.z> -387.5){
     dest=[-167.88,1.72+city.grade(-167,-383),-381.04]
     focus=[P.x,1.087+P.y,P.z-.58]
   }
   cam=dest;look=focus
 }
 // Four-by-four blocks of terrain cells. The streaming budget should be
 // spent building the approaching street, independent of total city size.
 function districts(list,xOf,zOf,size){
   const grid=new Map()
   for(const item of list){
     const key=floor(xOf(item)/size)+256*floor(zOf(item)/size)
     if(!grid.has(key))grid.set(key,[])
     grid.get(key).push(item)
   }
   return (range,visit)=>{
    const r=floor((P.x+range)/size),b=floor((P.z+range)/size)
    for(let i=floor((P.x-range)/size);i<=r;i++){
     for(let j=floor((P.z-range)/size);j<=b;j++){
      const local=grid.get(i+j*256)
      if(local)for(const item of local)visit(item)
     }
    }
   }
 }
 const blocksNear=districts(city.chunks,g=>g.x,g=>g.z,88)
 const bulbsNear=districts(city.lights,g=>g[0],g=>g[2],44)
 const lightDistance=([x,y,z])=>(x-P.x)**2+(z-P.z)**2+(y-P.y-1.6)**2
 const active=new Set()
 let partial=null,streamX=Infinity,streamZ=Infinity,streamRange=0,unfinished=true
 // Keep only a handful of transferable buffers in flight. Local launches,
 // jumps and slow or unavailable workers use the same synchronous generators.
 let builder=null,ready=false
 const pending=new Map(),builderStart=performance.now()
 function stopBuilder(){
   builder?.terminate();builder=null;ready=false;pending.clear()
 }
 if(typeof Worker!=='undefined'&&location.protocol!=='file:'){
   try{
     builder=new Worker('stream.js'+assetQuery)
     builder.onerror=e=>{console.warn('Геометрия города',e.message);stopBuilder()}
     builder.onmessage=({data})=>{
       if(data.ready){
         ready=data.ready===city.chunks.length
         if(!ready)stopBuilder()
         return
       }
       const g=city.chunks[data.id],job=pending.get(g)
       if(!job)return
       if(data.local){g.local=true;pending.delete(g)}
       else job.mesh=data
     }
     builder.postMessage({scripts:assets.slice(0,assets.indexOf('papers')).map(name=>name+'.js'+assetQuery)})
   }catch{stopBuilder()}
 }
 function applyTile(v,tile){
   if(tile.args){
     const [layer,y,Y,x,X]=atlas.label(...tile.args,tile.pixels)
     for(const i of tile.indices){
       v[i]=layer;v[i-2]=mix(x,X,v[i-2]);v[i-1]=mix(y,Y,v[i-1])
     }
   }else{
     const layer=tile.art?atlas.art(tile.art,ctx=>ctx.putImageData(tile.pixels,0,0)):atlas.paper(tile.id)
     for(const i of tile.indices)v[i]=layer
   }
 }
 function stream(immediate=false){
  const range=fog()
  if(!immediate&&!unfinished&&abs(P.x-streamX)+abs(P.z-streamZ)<1&&abs(range-streamRange)<1)return
  streamX=P.x;streamZ=P.z;streamRange=range
  let queue=[]
  for(let group of active){
   const limit=group.detail?67:range+50
   if((group.x-P.x)**2+(group.z-P.z)**2>limit*limit){
    active.delete(group);gpu.free(group.gpu);group.gpu=null
   }
  }
  blocksNear(max(range+31,48),group=>{
   if(group.gpu)return
   let d=(group.x-P.x)**2+(group.z-P.z)**2,r=group.detail?48:range+31
   if(d<r*r){group.priority=Math.sqrt(d)+(group.detail?16:0);queue.push(group)}
  })
  queue.sort((a,b)=>a.priority-b.priority)
  const now=performance.now(),deadline=now+1.25
  let left=queue.length
  for(const g of pending.keys())if(!queue.includes(g))pending.delete(g)
  if(ready&&!immediate)for(const g of queue){
    if(pending.size>=4)break
    if(pending.has(g)||g.local||g===partial?.g||g.priority<36)continue
    pending.set(g,{start:now,tile:0})
    builder.postMessage({id:g.id,x:g.x,z:g.z,detail:g.detail,count:g.tasks.length})
  }
  if(partial&&!queue.includes(partial.g))partial=null
  if(partial&&!immediate&&queue[0]!==partial.g){
    const i=queue.indexOf(partial.g)
    ;[queue[i],queue[0]]=[queue[0],queue[i]]
  }
  for(let g of queue){
   if(immediate&&g.priority>72)break
   const job=pending.get(g)
   if(job?.mesh){
     const m=job.mesh
     while(job.tile<m.tiles.length){
       applyTile(m.v,m.tiles[job.tile++])
       if(!immediate&&performance.now()>deadline){unfinished=true;return}
     }
     for(const record of m.records)g.tasks[record.i].commit(record)
     g.bounds=m.bounds
     g.gpu=gpu.upload(m);active.add(g);left--;pending.delete(g)
     if(!immediate&&performance.now()>deadline)break
     continue
   }
   // A full worker queue is backpressure, not a reason to run the fifth
   // (often very large) building on the animation thread. Only take over
   // for urgent cells, unsupported murals or an unresponsive worker.
   if(!immediate&&builder&&!g.local&&g!==partial?.g&&g.priority>=36){
     if(job?now-job.start<1200:ready||now-builderStart<2500)continue
   }
   pending.delete(g)
   if(!partial||partial.g!==g)partial={g,m:new Mesh(),index:0}
   const m=partial.m
   while(partial.index<g.tasks.length){
     g.tasks[partial.index++](m)
     if(!immediate&&performance.now()>deadline){unfinished=true;return}
   }
   // Jobs anchored in one cell can span several other cells. Keep the
   // extent with the job, including overhangs, even after freeing its VBO.
   if(!g.bounds)g.bounds=meshBounds(m.v,g)
   g.gpu=gpu.upload(m);active.add(g);left--;partial=null
   if(!immediate&&performance.now()>deadline)break
  }
  unfinished=left>0
 }
 function fog(){
  const factor=resolution()
  if(gallery&&!gallery.deck)return factor<.78?124:178
  const view=room?0:clamp((P.y-city.grade(P.x,P.z)-1.5)/6)
  return shot?.fog||((factor<.6?53+24*view:factor<.78?63+26*view:80+58*view)-(room?0:vision*32))
 }
 // The fitted socket, not possession of the spare, restores mains power.
 function blackoutHeight(){
   if(room==='bunker'&&!memory.slots.includes('bunker'))return 100
   return inside?.lowest<0?-.12:-100
 }
 // One soft silhouette in the existing transparent batch. Blend the
 // direction of nearby sources instead of snapping at lamp boundaries.
 function castFootprint(m,y,lights){
   if(P.y<blackoutHeight()||inside.onStairs?.(P.x,P.z,P.y))return
   let dx=0,dz=0,sum=0
   for(const [x,h,z,r] of lights){
     const u=P.x-x,v=P.z-z,height=h-P.y
     if(height<1.17||inside.storey&&height>inside.storey)continue
     const f=1-hypot(u,v,height-1)/r
     if(f<=0)continue
     const w=f*f*f/(height-.8)
     dx+=u*w;dz+=v*w;sum+=w
   }
   const d=hypot(dx,dz),reach=min(2.28,1.27*d/(sum+.03))
   if(reach<.1)return
   const spread=.49+.124*reach
   // Clip the far end at nearby partitions and furniture.
   let extent=reach+.31
   dx/=d;dz/=d
   for(const [x,z,w,b,h,base=0] of inside.walls){
     if(base>P.y+.12||base+h<P.y+.3)continue
     const u=(x-P.x)/(dx||1e-6),v=(z-P.z)/(dz||1e-6)
     const a=w*.5/abs(dx||1e-6),c=b*.5/abs(dz||1e-6)
     const hit=max(u-a,v-c)
     if(hit>0&&hit<min(extent,u+a,v+c))extent=hit
   }
   m.at(P.x,P.z,Math.atan2(dx,dz),y+.008)
   const ink=Math.round(255*min(.52,d*1.41))
   for(const k of [0,1,2,0,2,3]){
     const z=k>1?extent:-.21
     m.point([k===0||k===3?-spread:spread,0,z],ink<<16,-3,k===0||k===3?2:3,(z+.21)/(reach+.52))
   }
 }
 function paint(dt){
   if(!reading||scene!=='play')return renderWalk(dt)
   const saved=[cam,look,shot],v=readingView(reading.spot)
   cam=v.eye;look=v.aim;shot={fov:v.fov,reading:v}
   try{renderWalk(dt)}finally{[cam,look,shot]=saved}
 }
 function renderWalk(dt){
   if(!cam&&scene!=='lift'&&take?.id!=='mechanism')return
   const factor=resolution(),post=factor>.78
   // Scale the pixel-density ceiling too. A fixed 1.5x made several steps
   // identical on phones. Never exceed native density or the step's pixel budget.
   const scale=min(devicePixelRatio,factor*min(1.5,1000/Math.sqrt(innerWidth*innerHeight)))
   let w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
   if(stage.width!=w||stage.height!=h){stage.width=w;stage.height=h}
   if(pref.fps){
     if(scene==='play'&&!busy&&!document.hidden)fpsMeter.update(adaptive,factor)
     else fpsMeter.reset()
   }
   let buffers=[],casters=[],m=frameMesh.reset(),lights,horizon
   if(take?.id==='mobile'){
     // Isolated close-up so that a wall, shelf or stair cannot hide his hand.
     const t=min(2,take.t),reach=smooth(t/.52),lift=smooth((t-.52)/1.16)
     const x=.31-.209*lift,y=.953+.493*lift,z=-.17-.245*lift-.063*sin(PI*lift)
     const a=1.38-.36*lift,b=cos(a),c=sin(a)
     const wrist=[x+.064,y-.043*b-.037*c,z-.043*c+.037*b]
     const contact={weight:reach,wrist,target:[wrist[0]-.1,wrist[1],wrist[2]],back:[0,-b,-c],pole:[.55,-1,.27],curl:.92}
     drawActor(m.at(),0,0,t,0,0,-1,null,{t:0,contact,nod:-.29*reach,glance:-.13*reach},1)
     if(t>=.51)placeModel(m,'mobile',x,y,z,.139,t,0,a)
     dynamic=gpu.upload(m,dynamic)
     const aim=[.075,1.31+.164*lift,-.119]
     gpu.draw([dynamic],[.79,1.51,-1.022],aim,{x:0,z:0,a:0,lamp:false},time,true,
       [[.46,2,-.92,1.82,0xeccba8],[-.37,1.66,.35,1.36,0x7197bb],[x,y+.042,z+.066,.37*lift+.01,0xaabf74]],
       {fov:(1.89+.65*lift)*min(1,w/h*1.65),post,radio:0,snow:0,snowTime:0,interiorRange:29})
     return
   }
   if(take?.id==='mechanism'&&!take.location){
     if(take.kind==='redroom'){gpu.develop(take.t);return}
     const view=mechanisms.draw(m,take)
     dynamic=gpu.upload(m,dynamic)
     const aspect=w/h,fov=view.fov*min(1,aspect/1.49)/min(1,aspect*1.08)
     gpu.draw([dynamic],view.eye,view.aim,{x:0,z:.6,a:0,lamp:false},time,true,view.lights,
       {fov,exposure:view.exposure,contact:view.contact,macro:!view.distant,post,radio:0,snow:0,snowTime:0,interiorRange:view.distant?110:29})
     return
   }
   function cached(key,build){
     if(!props.has(key)){
       const mesh=new Mesh();build(mesh);props.set(key,gpu.upload(mesh))
     }
     buffers.push(props.get(key))
   }
   if(scene==='monitor'){
    // A disconnected camera replays the evidence room thirteen years ago.
    const age=timer-1.08,z=-4.15-age*1.35
    const lens=[-4.61,3.04,-9.73],centre=[-1.92,1.28,-6.22]
    m.at(P.x,P.z,-P.a,.026)
    m.shadow(0,.01,0,1.14,.91)
    drawActor(m,phase,0,time,0,0,-1,null,null,3)
    if(age>=0&&age<3.19){
      m.at(-.34,z,0,.033)
      m.shadow(0,.01,0,1.11,.86)
      winterWalker(m,age*2*PI*1.35/1.39,1,0x354052,0x222432,0x22252e,0x141519,.93,2)
    }
    const intensity=.46*smooth((timer-4.16)*13)*smooth((4.68-timer)*8)
    dynamic=gpu.upload(m,dynamic)
    gpu.draw([roomBuffer,dynamic],lens,centre,P,time,true,inside.lightsAt(P),{fov:1.41,post:true,snow:0,radio:intensity,fog:19})
    return
   }
   if(scene==='lift'){
    cached('level-13',parkingDeck)
    const back=P.y===inside.sump,bulbs=[],shot=liftShot(m,timer,bulbs,back)
    if(back?timer<1.69:timer>2.42)drownedLine(m,0,-1,memory.deadLine,time,bulbs)
    dynamic=gpu.upload(m,dynamic);buffers.push(dynamic)
    gpu.draw(buffers,shot.camera,shot.at,{x:0,y:0,z:1,a:0,lamp:false},time,true,bulbs,{fov:shot.fov,post,snow:0,radio:signal,fog:19})
    return
   }
   if(room){
    buffers.push(roomBuffer)
    if(inside.doors){
      if(leafSet!==inside.doors){
        const leaves=new Mesh()
        inside.doors.draw(leaves)
        leafBuffer=gpu.upload(leaves,leafBuffer)
        leafSet=inside.doors
      }
      buffers.push(leafBuffer)
    }
    // Hold the lamp selection across the shot so walking past a bulb
    // doesn't reshuffle all eight lights and invalidate the background.
    lights=inside.lightsAt?.(cam?.lightOrigin||P)||inside.lights
    if(room==='mall'&&P.y===inside.sump){
      lights=lights.slice(0,4)
      drownedLine(m,P.y,take?.id==='lastLine'?take.t:-1,memory.deadLine,time,lights)
    }
    if(room==='bunker'){
      const powered=memory.slots.includes('bunker'),colour=powered?0x5bdd8b:0xff3718
      const [x,y,z]=inside.spots.find(s=>s.kind==='down').pos
      m.box(x,y+.357,z+.064,.103,.08,.037,colour,-1)
      m.glow(x,y+.357,z+.107,.34,colour)
      if(!powered)lights=[[x,y+.357,z+.21,1.61,colour]]
      else{
        const t=take?.kind==='bunker'?take.t:Infinity
        const lit=z=>t>=.24+.32*inside.powerRow.indexOf(z)&&!(z===-3.46&&t>.96&&t<1.06)
        if(t<1.6)lights=inside.sources.filter(([,,z])=>inside.powerRow.includes(z)&&lit(z))
        for(const z of inside.powerRow)if(lit(z)){
          const c=z===-6.89?0xf66b45:0xffe6bc
          m.cone(0,2.625,z,.058,.052,.11,c,16,-1)
          m.glow(0,2.58,z,.43,c)
        }
      }
    }
    if(room==='church'){
      const gate=inside.spots.find(s=>s.kind==='down'),[x,y,z]=gate.pos
      const t=take?.kind==='church'?take.t:memory.slots.includes('church')?Infinity:0
      gate.openLeaf(m,smooth((t-1.1)/.9))
      const pull=smooth((t-.48)/.47)
      if(t>0&&memory.items.includes('key')){
        placeModel(m,'key',x,y,z+.021+.07*(1-smooth(t/.19)),.186,time,0,PI/2-1.57*smooth((t-.19)/.39),PI/2)
        m.at()
      }
      m.box(x+.505+.89*pull,1.137,z+.007,1.51,.062,.061,0x726958,23)
      for(let j=0;j<3;j++)m.box(x+.231+j*.206,1.137,z+.026,.059,.127,.097,0x473d30,10)
      if(t>.98){
        const f=smooth((t-.98)/.39)
        m.glow(x-.141,1.12,z-3.686,.67*f,0xff8d48)
        lights=[[x-.141,.814,z-1.6,.1+4.14*f,0xff9348],[x-.58,-.32,z-2.67,.1+2.56*f,0xffb668],...lights.slice(0,6)]
      }
    }
    if(room==='loft'){
      const cards=Object.keys(errands),tour=take?.kind==='loft',elapsed=tour?take.t:Infinity
      let total=0
      for(const [j,key] of cards.entries())if(memory.found.includes(key+'+')){
        total++
        if(elapsed<.27+j*.239)continue
        for(let a of [-1,1]){
          const x=(j*2-5)*.4,z=a*1.119+.155
          for(let u of [-.09,0,.09])m.box(x+u,1.11,z,.039,.079,.005,0xffda73,-1)
          m.glow(x,1.11,z+.011,.31,0xff9842)
        }
      }
      if(total===cards.length){
        m.glow(1.43,1.589,.126,.52,0xffec94)
        const x=tour?-2.41+4.57*smooth((elapsed-.24)/3.76):2.5*sin(time*.45)
        for(const z of [.728,.829])m.box(0,1.018,z,5.91,.013,.012,0x483e30,10)
        m.box(x,1.14,.786,.348,.022,.118,0xf2d193,8)
        m.box(x,1.06,.841,.335,.014,.006,0xf1c263)
        for(const s of [-1,1]){
          m.box(x+s*.115,1.034,.786,.05,.034,.099,0x1e1a16)
          m.box(x+s*.17,1.086,.786,.008,.044,.086,0xffd48a,-1)
        }
        m.glow(x+.172,1.079,.8,.14,0xffca71)
        m.box(x,1.071,.786,.339,.126,.106,0xb72c1b)
        for(let j=-2;j<=2;j++)m.box(x+j*.061,1.09,.842,.053,.041,.009,0xffd27a,-1)
      }
    }
    if(visits[room]){
      for(const s of inside.spots){
        if(s.id==='plumber'&&!memory.water?.plumber){
          const [x,y,z]=s.pos
          m.at().box(x+.124,y,z,.017,.19,.014,0xa4a8a6,10)
          m.box(x+.124,y,z+.009,.092,.057,.006,0x345884)
        }
        if((s.id==='basin'||s.id==='tackle')&&dist(s.x,s.z)<10&&abs(P.y-(s.y||0))<.32)
          waterworks.draw(m,s,time,take,cam)
        if(keepsakes[s.souvenir]&&collected(s.souvenir)&&abs(P.y-s.y)<.1&&dist(s.x,s.z)<8)
          nightShift.trace(m,s,time)
      }
    }
    if(room==='school'){lights=lights.slice();schoolProps(m,lights)}
    if(vision>.01)lights=lights.map(([x,y,z,r,c],i)=>[x,y,z,r*(1-.62*vision*(.65+.35*sin(time*4+i))),c])
   }
   else{
    stream();buffers.push(base);if(post)casters.push(base)
    let fx=look[0]-cam[0],fz=look[2]-cam[2],d=hypot(fx,fz)
    // Let the cathedral emerge above the river mist without drawing the
    // whole east bank. One extra opaque mesh, cached on the first ascent.
    if(P.y>5.4&&P.x< -170&&viaduct.height(P.x,P.z,P.y)!==null){
      const west=fx<-.18*d,key=west?'fleet':'horizon'
      if(!props.has(key)){
        const skyline=new Mesh()
        if(west)historicFleet(skyline)
        else cathedral(skyline.at(-46,-20.4))
        props.set(key,gpu.upload(skyline))
      }
      const sight=gallery?.deck?(west?314:335):(west?225:278)
      horizon={mesh:props.get(key),sight:mix(fog(),sight,smooth((P.y-5.4)/2.13))}
    }
    // From the castle dig the western elevation is outside the normal
    // stream radius. Fade in just its distant silhouette, as on the viaduct.
    if(!horizon&&fx>0&&cam[0]<-119&&abs(cam[2]+235)<67){
      const blend=smooth((-119-cam[0])/27)*smooth((67-abs(cam[2]+235))/28)
      if(!props.has('castle-skyline'))props.set('castle-skyline',gpu.upload(sovietSkyline()))
      horizon={mesh:props.get('castle-skyline'),sight:mix(fog(),162,blend)}
    }
    const fov=(shot?.fov||(gallery?gallery.view.fov():scene=='call'?1.79:1.81))*min(1,w/h*1.08)
    const dy=look[1]-cam[1],L=hypot(d,dy)||1
    const f=[fx/L,dy/L,fz/L],r=[-fz/(d||1),0,fx/(d||1)],up=[-f[1]*r[2],d/L,f[1]*r[0]]
    const planes=[]
    for(const sign of [-1,1])for(const axis of [r,up]){
      const scale=(axis===r?w/h:1)/fov
      planes.push(f.map((v,i)=>v*scale+axis[i]*sign))
    }
    lights=[]
    const visible=[],range=fog()+3,detailRange=factor<.6?25:post?49:34
    cells:for(const g of active){
      const [X,Y,Z,a,b,c]=g.bounds,x=X-cam[0],y=Y-cam[1],z=Z-cam[2]
      const near=max(0,abs(x)-a)**2+max(0,abs(z)-c)**2
      if(post&&near<45*45)casters.push(g.gpu)
      if(near>(g.detail?detailRange*detailRange:range*range))continue
      // Stream the LED faces with their housings. A light behind the
      // camera can still colour the wet road ahead.
      if(g.signals)drawSignals(m,g.signals,signalTime,cam,P,lights)
      for(const [u,v,t] of planes)if(x*u+y*v+z*t+abs(u)*a+abs(v)*b+abs(t)*c<0)continue cells
      g.near=near;visible.push(g)
    }
    visible.sort((a,b)=>a.near-b.near)
    for(const g of visible)buffers.push(g.gpu)
    bulbsNear(23,bulb=>{if(lightDistance(bulb)<529)lights.push(bulb)})
    lights.sort((a,b)=>lightDistance(a)-lightDistance(b))
    if(lights.length>8)lights.length=8
    if(dist(creation.x,creation.z)<33)archTracks(m,lights)
    if(gallery)gallery.view.lights(m,lights)
    const ring=time-bellTime
    if(take?.id==='catfish'&&take.t>=1.13)wharf.catfish(take.t,m,lights,take.feed)
    else if(ring>2.42&&ring<6.57&&dist(38,59)<36){
     const glow=sin(PI*(ring-2.42)/4.15)**2
     lights.unshift([16,-.4,32,12*glow,0x86dadd])
     m.at(16,32).glow(0,-1.69,0,7*glow+.2,0x7daacb)
    }
    if(vision>.03&&encounter=='light')lights.unshift([24,-.1,29,22*vision,0x68eeff])
    if(dist(rescue.x,rescue.z)<fog()+8){
     if(extending)rescue.draw(m,clamp((extending-.25)/2.77))
     else cached(memory.gangway?'deployed':'folded',mesh=>rescue.draw(mesh,memory.gangway?1:0))
     const y=city.grade(rescue.x-1.62,rescue.z-5.156)+1.622
     const c=memory.gangway?0x89e698:0xff9f21,v=memory.gangway?.22:.18+.82*max(0,sin(time*4.32))
     m.at(rescue.x-1.62,rescue.z-5.156,0,y).box(0,0,0,.139,.201,.137,c,-1)
     m.glow(0,.044,0,1.227*v,c)
     if(dist(rescue.x-1,-441)<19)lights.unshift([rescue.x-1.6,y,-441.724,1.8+3.1*v,c])
    }
    if(dist(27.12,-80.6)<fog()+10){
     bridgePower(m,time,memory.winchBattery,memory.winch)
     if(pulling>0)woodenRig(m,smooth((pulling-.32)/2.51))
     else cached(memory.winch?'rigOpen':'rig',mesh=>woodenRig(mesh,memory.winch?1:0))
    }
    if(dist(bridgeCrash.x,bridgeCrash.z)<fog()){
     const car=mesh=>bridgeCrash.draw(mesh,door)
     if(door>0)car(m);else cached('car',car)
    }
    for(let [x,z,a,y] of footprints)if(dist(x,z)<25)m.at(x,z,a,y).shadow(0,.008,0,.19,.38)
    {
     if(dist(-51,-221)<76)
       houseWindows(m,take?.id==='house'?take.t:time%13)
     flock(m,P,time,(x,y,z)=>{
       x-=cam[0];y-=cam[1];z-=cam[2]
       for(const [u,v,t] of planes)if(x*u+y*v+z*t<-.5*(abs(u)+abs(v)+abs(t)))return false
       return true
     })
     courts.draw(m,P,cam,look,lights,time,sound.fx,scene==='play'&&!gallery&&!extending&&!pulling,noticeOddity)
     if((scene==='play'||take)&&!gallery&&!extending&&!pulling)
       street.draw(m,P,cam,look,lights,time,sound.fx,noticeOddity)
     if(reaction?.fall)fallingStone(m,reaction.fall,reaction.t*2.5)
     if(dist(-334,-698)<43)streetRecorder(m,P,photographed<0?0:time-photographed,lights)
     if(time-ignition<7)emptySedan(m,time-ignition,lights)
     if(time-printTime<30&&dist(-89,73)<26)frostWindow(m,time-printTime,lights)
     if(dist(-199.37,-115.7)<fog()+16){
       cached('east-kerb',bridgeShoulder)
     }
     if(time-knocks<9)courtyardLights(m,city.courtWindows,time-knocks,lights)
     drawStreetPapers(m,P,city)
     drawRelics(m,P,time,memory.pocket||memory.found)
     if(!memory.found.includes('mirror')&&dist(71.45,85.16)<95){
       m.at(71.45,85.16,0,city.grade(73,88))
       m.cone(0,1.135,0,.118,.118,.031,0xbd8343,16)
       m.cone(0,1.167,0,.104,.104,.008,0xbce8ef,16)
       m.glint(0,1.184,0)
       for(let i=0;i<9;i++)m.box(.09+.016*sin(i),1.147-i*.036,.066,.021,.045,.02,0xc79552)
     }
     if(echoStreet)replayStreet(m,lights)
     if(time-traces<12)crossingTraces(m,time-traces,fromEast)
     if(time-scarfAt<38&&dist(18,158)<48)schoolTraces(m,time-scarfAt)
     if(time-tramLight<5.2)nightService(m,time-tramLight,lights)
     if(time-steam<8&&dist(-269,-447)<52&&!memory.items.includes('fuse')){
       m.at(-269,-447,0,city.grade(-269,-447))
       for(let j=0;j<24;j++){
         const a=(time-steam-.79-j*.114)/4.21
         if(a<=0||a>=1)continue
         const f=sin(PI*a)
         m.glow(-4.06+a*(5.2+.63*cos(j)),13.95+a*6.4,-5.17+sin(j*3)*a,1.86+6*a,tint(0xd3dae5,.073*f))
       }
     }
     if(time-pager<1.6&&!memory.found.includes('medic')&&dist(-197,-420)<23){
       const t=time-pager,flash=t<.44?t% .22:t-.44,pulse=Math.exp(-6*flash)
       const h=city.grade(-194.4,-420.4)+1.55
       m.at(-197.242,-420.4).box(.001,h,-.248,.026,.057,.168,0xff3d1a,-1)
       m.glow(-.041,h,-.248,.09+.48*pulse,0xff4324)
       lights.unshift([-197.53,h,-420.648,1.3+2.3*pulse,0xff412a])
     }
    }
    const [mallX,mallZ]=europaSquareDoor(),mallRange=dist(mallX,mallZ)
    if(mallRange>7)rotorStart=null
    if(mallRange<45){
      if(mallRange<4.8&&rotorStart===null)rotorStart=time
      const turn=rotorStart===null?0:smooth((time-rotorStart)/3.2)
      europaRotor(m,turn*2*PI/3)
    }
    for(let tel of city.phones){
     let [x,z,id]=tel
     if(dist(x,z)<55){
      if(tel===phone)streetPhone(m.at(x,z,0,city.surface(x,z)),timer)
      else cached(id+dropped.has(id),mesh=>streetPhone(mesh.at(x,z,0,city.surface(x,z)),dropped.has(id)?4.5:-1))
     }
    }
   }
   animateThings(m,P,time,room,inside,take?.location)
   if(take?.id==='tackle'){
     const {x,z}=take
     lights=[[x-.49,1.43,z+.96,2.24,0xffdbac],[x+.37,1.87,z-.18,1.86,0xaac7e6],...lights.slice(0,6)]
   }
   if(room==='lab')labSpeaker(m,take?.id==='lab'?take.t-2.12:0)
   if(room==='plaza'){
     const inHall=take?.id==='lastShow'||take?.id==='seatCable'
     // lightsAt caches the nearest lamps across frames. Keep the projector local.
     if(inHall||take?.id==='plazaRide'||take?.id==='plazaFob')lights=lights.slice(0,4)
     plazaLanding(m,lights,inside,P,take,memory.plazaThirteen)
     showHall(m,lights,inHall?take:null)
   }
   if(shot?.detail&&take?.id!=='lastShow'&&take?.id!=='seatCable')closeDetails(m,take)
   if(shot?.reading){
     instrument(m,shot.reading.detail)
     const [x,y,z]=cam
     const distance=hypot(x-look[0],y-look[1],z-look[2])
     if(inside&&P.y<blackoutHeight()){
       // A single bounce off the object. Keep the rest of the room dark.
       shot.blackout=100
       lights=[[x-.09,y+.09,z,distance*2.9,0xcac1ae]]
     }else if(!inside){
       // The shelter's own strip is just over the map, and would bleach
       // the paper at this distance. Keep the baked street pools.
       lights=[[x-.19,y+.14,z,distance*1.72,0x8c867e]]
     }else lights=[[x-.13,y+.22,z,1.39*distance,0xc4b49f],...lights.slice(0,7)]
   }else if(shot?.detail||take?.location||take?.id==='basin'&&take.t>=1.38||take?.id==='creation'&&take.t>1.59){
     // Leave the foreground clear for inserts and first-person shots.
   }else if(take?.id==='rupp'||take?.id==='homlin'&&take.t>=1.13){
     lights.unshift([cam[0],cam[1]+.51,cam[2],1.46,0xf6d8b8])
   }else if(!gallery){
   let y=room?P.y+.026:scene==="intro"?P.y+.052:max(P.y+.023,city.locate(P.x,P.z,P.y)[2])
   if(phone)y=mix(city.surface(phone[0],phone[1])+.026,y,smooth((timer-2.55)/1.39))
   if(room)castFootprint(m,y,lights)
   const actorStart=m.v.length
   m.at(P.x,P.z,-P.a,y)
   m.shadow(0,.013,.08,1.21,.97)
   if(!room)m.shadow(0,.009,.38,.86,1.98)
   // The collision point stays on its usual surface. Move the visual
   // root through the weight transfer instead of snapping at each riser.
   if(flight)m.at(P.x,P.z,-P.a,mix(y,flight.base+.008,flight.blend))
   const support=(!room||inside?.surface)&&scene==='play'?(x,z)=>{
     const u=P.x+x*m.c+z*m.s,v=P.z-x*m.s+z*m.c
     const h=inside?inside.surface(u,v,P.y):city.stairsAt(u,v)
     return h===null?0:clamp(h-P.y,-.072,.207)
   }:null
   const listening=take?.id==='lastLine'?take.t:take?.id==='wireDesk'?1.76*smooth((take.t-.586)/1.33)*(1-smooth((take.t-3.18)/1.186)):-1
   const head=drawActor(m,phase,scene==="play"||take?strideSpeed:speed,time,turn,crouch,phone?timer:listening,null,scene==='play'||take?reaction:null,hypot(cam[0]-P.x,cam[2]-P.z),support,support?climbing:0,scene==='play'&&!take?pace:null,take?.id==='wireDesk'?deskPose(take.t):undefined,scene==="play"||take?bootPlants:null,scene==="play"&&!take?pivotPose:null,scene==='play'&&!take?idle:null,flight)
   if(scene==='intro')bridgeCrash.drape(m,actorStart)
   if(!room&&scene=='play')frostBreath(m,P,time,head)
   }
   dynamic=gpu.upload(m,dynamic);buffers.push(dynamic)
   snowTime+=dt*(encounter=='snow'?1-vision*2.7:1)
   if(post)casters.push(dynamic)
   const lid=room==='loft'?waterworks.lidPose(inside.spots.find(s=>s.id==='tackle'),take):null
   const valves=room==='postbox'?waterworks.valvePose(inside.spots.find(s=>s.id==='valves'),time,take):null
   gpu.draw(buffers,cam,look,P,time,!!room,lights,{casters,horizon,valves,lid,room:inside,vision,blackout:blackoutHeight(),interiorRange:room==='mall'||room==='plaza'?65:room==='museum'?51:29,post,snowTime,snow:Math.round((1-(shot?.day||0))*(factor<.6?1050:post?3700:1750)),radio:signal,fov:gallery?gallery.view.fov():scene=='call'?1.79:room?(cam.fov??1.43):1.81,fog:fog(),...shot})
 }
 function frame(dt){
   advanceFrame(dt)
   if(preview&&!waitingForShot&&(scene==='play'&&!pulling&&!extending))endPreview()
 }
 function advanceFrame(dt){
   if(pref.quality==='auto'&&!document.hidden&&!busy&&(scene==='play'||scene==='intro'))
     quality=adaptive.sample(dt)
   else adaptive.reset()
   // Count real seconds while the world is running, even below 17 fps.
   signalTime+=dt
   dt=min(dt,.06)
   time+=dt
   if((lineT-=dt)<0&&caption.textContent)caption.textContent=''
   if((titleT-=dt)<0)where.style.opacity=0
   if(take){
     directFrame(dt);sound.update(dt,inside?.acoustics||room||weatherZone,0,room);paint(dt)
     if(take?.id==='lastShow'&&!take.still&&take.t>=3.88&&take.t<4.2){
       // Read only our own rendered canvas, before WebGL discards the frame.
       const still=take.still=document.createElement('canvas')
       still.width=400;still.height=256
       const w=min(stage.width,stage.height*1.5625),h=w/1.5625
       still.getContext('2d').drawImage(stage,(stage.width-w)/2,(stage.height-h)/2,w,h,0,0,400,256)
     }
     return
   }
   else if(scene=='intro')intro(dt)
   else if(scene=='call')telephone(dt)
   else if(scene==='monitor'){
     const last=timer;timer+=dt
     for(let t=1.08;t<4.26;t+=.517)if(last<t&&timer>=t)sound.step('stone',false)
     if(last<4.26&&timer>=4.26)sound.fx('signal',.19,.47)
     if(timer>=5.45)endMonitor()
   }
   else if(scene==='lift'){
     const last=timer;timer+=dt
     const cue=t=>last<t&&timer>=t
     const back=P.y===inside.sump
     if(cue(back?.52:2.42))sound.fx('door')
     if(cue(back?1.67:2.19))sound.fx('locked')
     if(cue(back?1.83:.36))sound.fx('hum',0,.56)
     if(timer>=(back?4.03:5.07))finishLift()
   }
   if(scene==='play'&&extending>0){
    extending+=dt
    const t=smooth(extending/3.37),Y=relief.grade(rescue.x,rescue.z)
    cam=[rescue.x-6.43-1.383*t,Y+2.99+1.328*sin(PI*t),-443.02+6.384*t]
    look=[rescue.x,Y+.32,-440.13+7.78*t]
    if(extending>=3.37){
     extending=0;memory.gangway=true;stop();cam=null
     const jack=city.spots.find(s=>s.kind==='jack')
     if(!charted.has(markID(jack))){
       memory.marks.push({...jack});charted.add(markID(jack))
     }
     say(write(saveKey,memory)?'Теперь можно пройти в обе стороны.':'Трап открыт до перезагрузки.',3.1)
     camera(0)
    }
   }else if(scene==='play'&&pulling>0){
    pulling+=dt
    const t=smooth(pulling/3.3),Y=relief.grade(27,-81)
    cam=[23.2+6.37*t,3.1+Y+1.23*sin(PI*t),-87.7-1.74*sin(PI*t)]
    look=[24.74+5.33*t,.92+Y,-81.4]
    if(pulling>=3.3){
     pulling=0;memory.winch=true;stop();cam=null
     const abutment=city.spots.find(s=>s.id==='river'&&s.x>0&&s.z< -81)
     if(abutment&&!charted.has(markID(abutment))){
       const {kind,id,x,z}=abutment
       memory.marks.push({kind,id,x,z});charted.add(markID(abutment))
     }
     const ok=write(saveKey,memory)
     say(ok?'Теперь можно пройти вдоль перил.':'Проход открыт до перезагрузки.',3.1)
     camera(0)
    }
   }else if(scene=='play'&&!busy&&gallery){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b))
    const dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+mx
    const dy=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+my
    const v=gallery.view.update(dt,dx,dy,say)
    cam=v.pos;look=v.aim
    if(gallery.watch&&!events.has('beacon')&&gallery.view.fov()>4.5){
     const phase=time%8
     if(phase<.33)gallery.armed=true
     if(gallery.armed&&phase>4.45){
       sound.fx('ship',-.2);events.add('beacon')
       say('Одна длинная. Три коротких. И опять сначала.',4.2)
     }
    }
    if(buttonHint.dataset.label!=='descend'){
     buttonHint.dataset.label='descend';buttonHint.innerHTML='<kbd>E</kbd>'+(gallery.deck?'Отойти от перил':'Спуститься')
     buttonHint.hidden=false
     guide.textContent=lastGuide='Потяните за экран или используйте стрелки    ·    F — приблизить'
     $('radio').style.opacity=0
    }
   }else if(scene=='play'&&!busy){
    // Let the camera servo or starter sound play before Ilya reacts.
    // Keep free movement and unrelated triggers out of the replay.
    if(waitingForShot){
      hauntings(dt)
      if(take||time>2)waitingForShot=''
      sound.update(dt,'street',0,'');paint(dt);return
    }
    if(preview)return
    if(reading){
      if(lineT<=0||caption.textContent!==reading.text||room!==reading.room||
        hypot(P.x-reading.x,P.z-reading.z)>.22||abs(P.a-reading.a)>.1||drag||
        abs(mx)+abs(my)>.12||['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>keys.has(k))){
          endReading()
          if(showInk())return
        }
      else{
        buttonHint.hidden=true
        sound.update(dt,inside?.acoustics||room||weatherZone,signal,room)
        paint(dt);return
      }
    }
    if(delivery()){if(!cam)camera(0);paint(dt);return}
    const oldX=P.x,oldZ=P.z
    walk(dt);camera(dt);nearest()
    if(inside&&P.y<blackoutHeight()&&!events.has('blackout')){
      events.add('blackout')
      if(!P.lamp)say('Темно. Где мой фонарь?  ·  '+($('torch').offsetWidth?'Свет':'F'),4.1)
    }
    if(!room&&!events.has('creation')&&dist(creation.x,creation.z)<1){
      const [u,v]=creation.local(P.x,P.z),[,prev]=creation.local(oldX,oldZ)
      if(abs(u)<.781&&prev*v<=0&&prev!==v){
        threshold(prev>0?1:-1)
        if(take){paint(dt);return}
      }
    }
    if(room&&target?.kind==='exit'&&wallMemory[room]&&memory.found.includes(room)&&!memory.found.includes(room+'+')&&lineT<.15&&!events.has('leaving-'+room)){
      events.add('leaving-'+room);say(wallMemory[room],4.3)
    }
    if(earlyUse>0){
      earlyUse=max(0,earlyUse-dt)
      if(target){
        earlyUse=0
        if(!['blocked','locked','yard','overlook'].includes(target.kind)){
          interact()
          if(busy||page!=='world'||scene!=='play')return
        }
      }
    }
    hauntings(dt);tutorial-=dt
    const waiting=!pace&&!speed&&!strideSpeed&&abs(turn)<.015&&!pivotPose?.step&&!reaction&&!take&&!crouch
    idle=idleMotion(idle,dt,waiting,!room)
    discover()
    let help=tutorial>0?(tutorial>7?'W S  —  шаг     ·     A D  —  поворот     ·     Shift  —  бег':'E  —  действие     ·     F  —  свет     ·     J  —  блокнот'):''
    if(help!=lastGuide)guide.textContent=lastGuide=help
   }
   $('hud').classList.toggle('sequence',!!(pulling||extending))
   sound.story(memory.passages.length*.5)
   sound.update(dt,scene=='intro'?'intro':gallery?.deck?'exposed':gallery?'gallery':inside?.acoustics||room||weatherZone,scene=='play'?signal:0,room)
   paint(dt)
 }
 return {begin,frame,command,book,stop,key,examine}
}
