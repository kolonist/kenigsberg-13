'use strict'
// Classic worker. Import the same versioned city generators as the page.
// No GL or DOM here. The page owns the sign atlas and collision indices.
let blocks,ink
// Keep custom font work on the page. Common plates and hand-painted
// facades use only system fonts and can travel with their geometry.
function raster(tile){
 const [text,fg,bg,style,aspect]=tile.args,type=style||signStyle(text)
 if(!['way','plate','plateNo','enamel','office','shop','glass','gothic','wood','stone'].includes(type)||
    /^(LÜFTUNG|FERNSPRECHER|АПТЕКА|БЮДЖЕТНАЯ АПТЕКА)$/.test(text))return
 paintSign(ink,text,fg,bg,type,aspect)
 tile.pixels=ink.getImageData(0,0,256,84)
}
self.onmessage=({data})=>{
 if(!blocks){
   importScripts(...data.scripts)
   blocks=buildCity().chunks
   if(typeof OffscreenCanvas!=='undefined'){
     try{ink=new OffscreenCanvas(256,256).getContext('2d',{alpha:false,willReadFrequently:true})}catch{}
   }
   self.postMessage({ready:blocks.length})
   return
 }
 const g=blocks[data.id],m=new Mesh(),tiles=[],records=[]
 if(g.x!==data.x||g.z!==data.z||g.detail!==data.detail||g.tasks.length!==data.count)
   throw Error('Несовпадение геометрии города')
 // Unit UVs are mapped into the actual sign page on receipt. Without a 2D
 // context, hand-painted murals still use the local builder.
 const local={}
 atlas={
   label(...args){return [999+tiles.push({args,indices:[]}),0,1,0,1]},
   paper(id){return 999+tiles.push({id,indices:[]})},
   art(id,paint){
     if(!ink)throw local
     const i=tiles.findIndex(tile=>tile.art===id)
     if(i!==-1)return 1000+i
     ink.save()
     try{
       paint(ink,256)
       return 999+tiles.push({art:id,pixels:ink.getImageData(0,0,256,256),indices:[]})
     }catch{throw local}finally{ink.restore()}
   }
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
 if(ink)for(const tile of tiles)if(tile.args){
   try{raster(tile)}catch{ink=null;break}
 }
 const v=new Float32Array(m.v.length),packed=packMesh(m.v,v)
 if(tiles.length)for(let i=8;i<v.length;i+=9)if(v[i]>=1000)tiles[v[i]-1000].indices.push(i)
 self.postMessage({id:g.id,v,packed,records,tiles,cars:m.cars,bounds:meshBounds(m.v,g)},
   [v.buffer,...records.map(r=>r.edges.buffer),...tiles.filter(t=>t.pixels).map(t=>t.pixels.data.buffer)])
}
