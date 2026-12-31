'use strict'
// Classic worker. Import the same versioned city generators as the page.
// No GL or DOM here. The page owns the sign atlas and collision indices.
let blocks
self.onmessage=({data})=>{
 if(!blocks){
   importScripts(...data.scripts)
   blocks=buildCity().chunks
   self.postMessage({ready:blocks.length})
   return
 }
 const g=blocks[data.id],m=new Mesh(),tiles=[],records=[]
 if(g.x!==data.x||g.z!==data.z||g.detail!==data.detail||g.tasks.length!==data.count)
   throw Error('Несовпадение геометрии города')
 // Unit UVs are mapped into the actual sign page on receipt. Hand-painted
 // murals need canvas callbacks, so their cells use the local builder.
 const local={}
 atlas={
   label(...args){return [999+tiles.push({args,indices:[]}),0,1,0,1]},
   paper(id){return 999+tiles.push({id,indices:[]})},
   art(){throw local}
 }
 try{
   for(let i=0;i<g.tasks.length;i++){
     m.record={contacts:[],edges:[]}
     g.tasks[i](m)
     const {contacts,edges}=m.record
     if(contacts.length||edges.length)records.push({i,contacts,edges:new Float64Array(edges)})
   }
 }catch(e){
   if(e!==local)throw e
   self.postMessage({id:g.id,local:true})
   return
 }
 const v=new Float32Array(m.v.length),packed=packMesh(m.v,v)
 if(tiles.length)for(let i=8;i<v.length;i+=9)if(v[i]>=1000)tiles[v[i]-1000].indices.push(i)
 self.postMessage({id:g.id,v,packed,records,tiles,cars:m.cars,bounds:meshBounds(m.v,g)},
   [v.buffer,...records.map(r=>r.edges.buffer)])
}
