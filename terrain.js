'use strict'
// Heights relative to the low quays of the Pregolya, in game metres. The same
// triangles support shoes, foundations, pavements, paint, rails and the camera.
const relief=(()=>{
 const step=11,N=136,values=new Float32Array(N*N)
 const sat=t=>{t=clamp(t);return t*t*(3-2*t)}
 function sampled(x,z){
   const u=clamp((x+720)/40,0,24.999),v=clamp((z+920)/40,0,30.999)
   const i=floor(u),j=floor(v)
   const row=n=>mix(elevations[n][i],elevations[n][i+1],u-i)
   return mix(row(j),row(j+1),v-j)*.1
 }
 function node(x,z){
   const y=sampled(x,z)*.56+.11*(sampled(x-32,z)+sampled(x+32,z)+sampled(x,z-32)+sampled(x,z+32))
   // Retain the ridge above Moskovsky and the shoulder of the castle hill.
   // Damp the imprint of roof tops in the coarse surface model.
   let h=clamp((y-2)*.73,0,15.1)*sat((-z-137)/65)
   function terrace(X,Z,w,d,fade,height){
     const dist=max(0,abs(x-X)-w,abs(z-Z)-d)
     if(dist<fade)h=mix(height,h,sat(dist/fade))
   }
   if(z<-138){
    terrace(-180,-195,31,53,75,3*sat((-z-176)/33))
    terrace(-97,-235,12,8,59,8.52)
    terrace(-51,-221,21,17,31,7.98)
    terrace(-186,-277,11,11,14,5.08)
    terrace(-164,-390,25,24,46,11.38)
    terrace(-204,-422,17,14,30,11.3)
    terrace(-269,-450,15,12,33,11.62)
    terrace(-480,-727,48,55,61,11.85)
    terrace(-296,-702,17,16,30,13.43)
    terrace(-430,-805,29,25,42,12.85)
    // Cut terraces into the coarse DEM before tessellating. Include the
    // adjacent grid nodes so triangles spanning a doorway are level too.
    terrace(120,-204,49,22,44,3.15)
    terrace(103,-180,29,14,26,3.15)
    terrace(198,-158,65,22,34,3.15)
    // Keep the banks level around the Lower Pond. Its water lies above the river.
    if(z<-230&&z>-530&&x>-115&&x<100){
      const v=clamp((z+459)/156),cx=mix(-2,-24,v)
      terrace(cx,-381,35,86,52,7.36)
    }
   }else{
    // Low island. Slightly crowned river crossings with level landings.
    h=z>-143&&z< -108?3.15*sat((-z-108)/35)*sat((x-40)/40)*sat((310-x)/44):0
    if(z===11&&x===11)h=.425
    if(z<=-44&&z>=-110&&x>=11&&x<=44)h=1.14*sat(min(-44-z,z+110)/29)*sat(min(x,55-x)/22)
    if(z>=187&&z<=209&&x>33&&x<88)h=1.41*sat(min(x-33,88-x)/23)*sat(min(z-176,220-z)/17)
    if(z>210)h+=.69*sat((z-210)/75)*sat((-x-238)/61)
   }
   return h
 }
 const index=(i,j)=>i+80+N*(j+102)
 for(let j=-102;j<34;j++)for(let i=-80;i<56;i++)values[index(i,j)]=node(i*step,j*step)
 // The original surface governs seeded lot selection. Letting a local
 // earthwork reshuffle those draws would move distant cars and playgrounds.
 const lots=values.slice()
 // Level the crossing and forecourt, then descend past the cinema
 // to the viaduct. Keep the hotel landing and VTB block on terraces.
 for(let j=-31;j<-22;j++)for(let i=-23;i<-10;i++){
   const x=i*step,z=j*step,k=index(i,j)
   const profile=z<=-341?10.6:z<=-330?9.45:z<=-319?8.66:
     min(7.71,3+(-z-242)*.1)
   const weight=z<=-341?sat((x+231)/22)*sat((-154-x)/22):
     sat((x+264)/26)*sat((-121-x)/33)
   values[k]=mix(lots[k],profile,weight)
 }
 function grade(x,z){return height(x,z,values)}
 function height(x,z,grid){
   const u=clamp(x/step,-79,54),v=clamp(z/step,-101,32),i=floor(u),j=floor(v),n=index(i,j)
   const a=u-i,b=v-j,r=grid[n+1],s=grid[n+N]
   return a+b<=1?grid[n]*(1-a-b)+a*r+b*s:grid[n+1+N]*(a+b-1)+(1-b)*r+(1-a)*s
 }
 // Clip by the grid and its diagonals before lifting. Interpolating height only
 // at a street's ends would bury paint or leave a road floating above a hill.
 const coord=(p,k)=>k===0?p[0]:k===1?p[2]:p[0]+p[2]
 // Excavate the covered car park and the lower platform before draping
 // streets. The retained faces keep the original UVs and grade triangles.
 const drive=Math.atan2(33.59,-27.47)
 const cuts=[
   [-472.9+20*sin(drive)-4.87*cos(drive),-710.76+20*cos(drive)+4.87*sin(drive),drive,1.63,9.43],
   [-507.14,-820.69,Math.atan2(15.5,-30.32),2.02,16.98],
   district.castleHill.cut
 ]
 function excavate(poly,emit){
   const x=poly[0][0],z=poly[0][2]
   if(!(x>=-535&&x<=-430&&z>=-853&&z<=-696||x>=-180&&x<=-129&&z>=-274&&z<=-201))return emit(poly)
   for(const [u,v,a,w,d] of cuts){
     if(abs(x-u)>d+14||abs(z-v)>d+14)continue
     const c=cos(a),s=sin(a)
     for(const [dx,dz,b] of [[c,-s,w],[-c,s,w],[s,c,d],[-s,-c,d]]){
       const inside=[],outside=[],side=p=>(p[0]-u)*dx+(p[2]-v)*dz-b
       let q=poly.at(-1),l=side(q)
       for(const p of poly){
         const r=side(p)
         if(r*l<0){
           const f=l/(l-r),t=p.map((n,k)=>mix(q[k],n,f))
           inside.push(t);outside.push(t)
         }
         if(r>=0)outside.push(p)
         if(r<=0)inside.push(p)
         q=p;l=r
       }
       if(outside.length>2)emit(outside)
       if(inside.length<3)return
       poly=inside
     }
     return
   }
   emit(poly)
 }
 function tile(poly,axis,emit){
   if(axis===3){excavate(poly,emit);return}
   let lo=Infinity,hi=-Infinity
   for(const p of poly){let n=coord(p,axis);lo=min(lo,n);hi=max(hi,n)}
   const a=floor((lo+.00001)/step),b=floor((hi-.00001)/step)
   if(b<=a){tile(poly,axis+1,emit);return}
   const edge=Math.ceil((a+b)*.5)*step,left=[],right=[]
   let q=poly[poly.length-1],s=coord(q,axis)-edge
   for(const p of poly){
    const t=coord(p,axis)-edge
    if(t*s<0){
     const v=s/(s-t),r=p.map((n,k)=>mix(q[k],n,v))
     left.push(r);right.push(r)
    }
    if(t<=0)left.push(p)
    if(t>=0)right.push(p)
    q=p;s=t
   }
   if(left.length>2)tile(left,axis,emit)
   if(right.length>2)tile(right,axis,emit)
 }
 function drape(m,first){
  const v=m.v,source=v.slice(first)
  v.length=first
  function vertex(p){
    v.push(p[0],p[1]+grade(p[0],p[2]),p[2],p[3]+2,p[4],p[5],p[6],p[7],p[8])
  }
  function emit(p){for(let j=2;j<p.length;j++){vertex(p[0]);vertex(p[j-1]);vertex(p[j])}}
  for(let i=0;i<source.length;i+=27)tile([source.slice(i,i+9),source.slice(i+9,i+18),source.slice(i+18,i+27)],0,emit)
 }
 function surface(job,land,paving){
  const cells=new Map()
  function emit(poly){
   const x=(poly[0][0]+poly[1][0]+poly[2][0])/3,z=(poly[0][2]+poly[1][2]+poly[2][2])/3
   const i=floor(x/22),j=floor(z/22),id=i+256*j
   if(!cells.has(id))cells.set(id,{x:i*22+11,z:j*22+11,verts:[]})
   const v=cells.get(id).verts
   for(let k=2;k<poly.length;k++)for(const p of [poly[0],poly[k-1],poly[k]])v.push(p[0],grade(p[0],p[2]),p[2])
  }
  for(let i=0;i<land.length;i+=6)tile([[land[i],0,land[i+1]],[land[i+2],0,land[i+3]],[land[i+4],0,land[i+5]]],0,emit)
  for(const {x,z,verts:v} of cells.values())job(x,z,m=>{
    m.at()
    // Reserve a bit in the red channel for the clipping mask. Only landscape
    // and draped street meshes may be cut. Buildings, the actor and props
    // share the shader and must always retain their complete silhouettes.
    for(let i=0;i<v.length;i+=3){
      const x=v[i],y=v[i+1],z=v[i+2]
      // One grid of slabs aligned with the long quay, continuous across cells.
      if(paving)m.point([x,y+.018,z],0xdfd5c9,291,(x+.065*z)/1.12,(z-.065*x)/1.12)
      else m.point([x,y,z],0xd5d4ce,3,x/3.8,z/3.8)
      m.v[m.v.length-6]+=2
    }
  })
 }
 function landscape(job){
  surface(job,district.land,false)
  surface(job,district.quayPaving,true)
 }
 return {grade,lotGrade:(x,z)=>height(x,z,lots),landscape,drape,cuts}
})()
