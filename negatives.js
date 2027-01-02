'use strict'
// Contact sheet and optical printer share the same negatives. Only the two
// matching frames have the same crop, clock hands and luggage position.
const negatives=(()=>{
 const shots=[[12,1],[9,0],[12,0],[9,1],[9,0]]
 let pending,plates
 function load(){
   return pending??=graphics.then(a=>Promise.all([a.platformA,a.platformB,a.coatPrint].map(async src=>{
     const image=new Image()
     image.src=src
     await image.decode()
     return image
   }))).then(([a,b,coat])=>{
     const frames=shots.map(([minute,right],i)=>{
       const canvas=document.createElement('canvas'),full=i===1||i===4
       canvas.width=full?1536:600;canvas.height=canvas.width*2/3
       const c=canvas.getContext('2d'),k=canvas.width/1536
       c.scale(k,k)
       const crop=[1.11,1,1.08,1.17,1][i]
       c.drawImage(i>=3?b:a,(1-crop)*720,(1-crop)*810,1536*crop,1024*crop)
       clock(c,720+213*crop,810-604*crop,minute)
       suitcase(c,right?1141:203,906)
       return canvas
     })
     return plates={frames,coat}
   })
 }
 function clock(c,x,y,minute){
   c.save();c.translate(x,y)
   const circle=(r,k)=>{c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()}
   c.shadowColor='#08070899';c.shadowOffsetY=9;c.shadowBlur=15
   circle(98,'#262426');c.shadowColor='transparent'
   const face=c.createLinearGradient(-18,-92,25,90)
   face.addColorStop(0,'#938f89');face.addColorStop(.31,'#ebe9e6');face.addColorStop(1,'#bdbbb9')
   circle(95,face);circle(92,'#373535');circle(86,face)
   c.fillStyle='#242225'
   for(let i=0;i<60;i++){
     c.fillRect(i%5?-1:-3,-82,i%5?2:6,i%5?6:15)
     c.rotate(Math.PI/30)
   }
   for(const [a,w,h] of [[6+minute/60,10,53],[minute/5,6,74]]){
     c.save();c.rotate(a*Math.PI/6);c.fillRect(-w/2,-h,w,h+12);c.restore()
   }
   circle(9,'#29282a');circle(4,'#aaa8a6');c.restore()
 }
 function suitcase(c,x,y){
   c.save();c.translate(x,y)
   const line=(d,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(new Path2D(d))}
   const box=(x,y,w,h,r,k)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
   c.shadowColor='#0b090ada';c.shadowBlur=21;c.shadowOffsetX=18
   box(-140,20,273,57,18,'#222023ca');c.shadowColor='transparent'
   c.transform(1,.052,0,1,0,0)
   line('M-42 -71 Q-43 -102 -31 -102 H31 Q43 -102 42 -71','#1a191a',13)
   line('M-32 -106H32','#858284',3)
   const leather=c.createLinearGradient(-10,-94,4,81)
   for(const [p,col] of [[0,'#878386'],[.11,'#484448'],[.14,'#201e20'],[.19,'#514e4f'],[1,'#191719']])leather.addColorStop(p,col)
   box(-139,-85,278,155,15,leather)
   line('M-133 -61H133','#bcb7b466',3)
   for(const side of [-1,1]){
     c.save();c.scale(side,1)
     box(78,-85,20,154,3,'#151314bb')
     box(79,-81,2,142,1,'#95929666')
     box(74,-55,28,30,4,'#837f7d');box(76,-54,24,25,3,'#302e2e')
     box(86,-56,6,21,2,'#b0aba6')
     box(36,-79,19,10,2,'#aaa5a2')
     for(const y of [-73,46]){box(111,y,27,22,6,'#1d1b1b');box(115,y+3,4,4,2,'#aba8a6')}
     c.restore()
   }
   const rand=rng(156)
   for(let i=0;i<4100;i++)box(-134+rand()*266,-78+rand()*140,1+rand()*4,1.6,0,i%2?'#eeece814':'#01010126')
   c.restore()
 }
 function study(w){
   const frames=shots.map((_,i)=>`<div data-choice="${i}" class="${w.includes(i)?'picked':''}"><canvas width="336" height="224"></canvas><span>0${i+1}</span></div>`).join('')
   const compare=w.length===4?
     `<canvas width="960" height="640" data-print="${w[0]}" data-overlay="${w[1]}" data-x="${w[2]}" data-y="${w[3]}"></canvas>`:
     [0,1].map(n=>`<canvas width="720" height="480" data-print="${w[n]??(w[0]===1?0:n)}"></canvas>`).join('')
   return `<div class="study"><style>
    .film .study .compare{display:flex;justify-content:center;align-items:center}
    .film .study .compare canvas{width:min(48%,42vh);touch-action:none;cursor:zoom-in}
    .film .study .compare canvas:only-child{width:min(100%,42vh);cursor:default}
   </style><div class="compare">${compare}</div>${w.length===4?'':`<div class="contacts">${frames}</div>`}</div>`
 }
 function paint(drawing){
   load().then(({frames})=>{
     if(!drawing.isConnected)return
     const pair=drawing.querySelectorAll('[data-print]')
     for(const c of drawing.querySelectorAll('canvas')){
       const i=+(c.dataset.print??c.parentElement.dataset.choice)
       const g=c.getContext('2d')
       g.drawImage(frames[i],0,0,c.width,c.height)
       if(c.dataset.overlay!==undefined){
         const dx=c.dataset.x*21,dy=c.dataset.y*21
         g.save()
         g.globalAlpha=.5
         g.drawImage(frames[c.dataset.overlay],dx,dy,c.width,c.height)
         g.restore()
         // Keep both pairs visible even at the full five-step displacement.
         g.beginPath()
         for(const x of [128,c.width-128]){
           for(const [u,v] of [[x,c.height/2],[x+dx,c.height/2+dy]]){
             g.moveTo(u-16,v);g.lineTo(u+16,v)
             g.moveTo(u,v-16);g.lineTo(u,v+16)
           }
         }
         g.lineWidth=10;g.strokeStyle='#191510';g.stroke()
         g.lineWidth=5;g.strokeStyle='#fff3ce';g.stroke()
       }
     }
     if(pair.length!==2)return
     // Both lenses track the same point on the source negatives, including
     // near the edge where the glass has to sit further inside the frame.
     function lens(e){
       const box=e.currentTarget.getBoundingClientRect()
       const u=Math.min(1,Math.max(0,(e.clientX-box.left)/box.width))
       const v=Math.min(1,Math.max(0,(e.clientY-box.top)/box.height))
       for(const c of pair){
         const g=c.getContext('2d'),image=frames[c.dataset.print]
         const x=Math.min(576,Math.max(144,u*720)),y=Math.min(336,Math.max(144,v*480))
         g.drawImage(image,0,0,720,480)
         g.save()
         g.beginPath();g.arc(x,y,134,0,2*Math.PI)
         g.lineWidth=19;g.strokeStyle='#251a14';g.stroke()
         g.lineWidth=7;g.strokeStyle='#e3ba80';g.stroke()
         g.clip();g.fillStyle='#160f08';g.fillRect(0,0,720,480)
         g.drawImage(image,x-u*2160,y-v*1440,2160,1440)
         g.restore()
       }
     }
     for(const c of pair){
       c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);lens(e)}
       c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))lens(e)}
     }
   }).catch(()=>{drawing.textContent=i18n.text('Не удалось загрузить фотографии. Откройте конверт ещё раз.');pending=null})
 }
 function paper(m,point){
   if(!plates&&typeof document!=='undefined')return
   const layer=atlas.art('station-child',(c,w)=>c.drawImage(plates.coat,0,0,w,w))
   for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
     m.point(point(u,v),0xffffff,layer,.004+.992*u,.004+.992*v)
 }
 function renderer(gl,program,project){
   const vertex=project+`
   uniform vec4 sheets[2];
   uniform float bend;
   out vec2 local;out vec3 world;flat out int layer;
   void main(){
     layer=gl_InstanceID;
     vec4 s=sheets[layer];
     const vec2 corners[6]=vec2[](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
     int n=gl_VertexID/6;
     vec2 q=(vec2(n%40,n/40)+corners[gl_VertexID%6])/vec2(40,12);
     local=(q-.5)*vec2(.324,.242);
     float c=cos(s.w),b=sin(s.w);
     float freeEdge=layer==0?q.x:1.-q.x;
     float curl=bend*freeEdge*(.011*sin(q.x*3.14159)+.004*(q.y-.5)+.013*freeEdge);
     world=s.xyz+vec3(mat2(c,b,-b,c)*local,curl);
     gl_Position=project(world);
   }`
   const fragment=`
   uniform highp sampler2DArray photos;
   uniform vec4 sheets[2];
   uniform float reveal,reverseOrder;
   in vec2 local;in vec3 world;flat in int layer;
   out vec4 colour;
   vec2 coordinates(vec2 p){return p/vec2(.300,-.200)+.5;}
   float field(vec2 p){return max(abs(p.x)-.150,abs(p.y)*1.5-.150);}
   float silver(vec2 uv,float index){return texture(photos,vec3(uv,index)).r;}
   void main(){
     vec2 uv=coordinates(local);
     vec2 cell=floor(uv*vec2(1536,1024));
     float grit=hash(cell);
     float id=layer==0?reverseOrder:1.-reverseOrder;
     vec2 p=abs(local);
     vec3 light=vec3(1.,.959,.887)*(1.-1.4*dot(world.xy,world.xy));
     float sheen=dot(normalize(cross(dFdx(world),dFdy(world))),normalize(eye-world+vec3(.1,.04,0.)));
     float glint=.078*pow(max(0.,sheen),60.);
     vec3 ink=vec3(.112,.072,.054);
     if(field(local)>0.){
       // Rounded perforations let the second strip and the lamp show through.
       vec2 slot=abs(vec2(mod(local.x+.009,.018)-.009,p.y-.113))-vec2(.0038,.00235);
       if(length(max(slot,0.))<.00115)discard;
       if(abs(p.y-.102)<.0003||abs(p.x-.153)<.00035)ink+=vec3(.28,.164,.065);
       if(p.y>.104&&p.y<.107){
         float stripe=step(.51,hash(vec2(floor(local.x*1200.),id)));
         if(p.x>.111||p.x<.021)ink+=stripe*vec3(.54,.32,.116);
       }
       if(p.y<.008&&p.x>.151&&abs(local.y)<(.16-p.x)*.62)ink+=vec3(.71,.42,.18);
     }else{
       float a=silver(uv,id);
       // Intersect the viewing ray with the rear emulsion. As registration
       // settles, matching densities cancel and the latent print remains.
       if(layer==1){
         vec4 s=sheets[0];
         vec2 hit=eye.xy+(world.xy-eye.xy)*((s.z-eye.z)/(world.z-eye.z))-s.xy;
         float c=cos(s.w),b=sin(s.w);
         vec2 back=mat2(c,-b,b,c)*hit;
         float overlap=1.-smoothstep(-.0012,0.,field(back));
         float rear=silver(coordinates(back),1.-id);
         float portrait=silver(uv,2.);
         float density=abs(a-rear);
         float wash=smoothstep(.04,.77,reveal);
         float latent=smoothstep(.12,.95,reveal+(1.-portrait)*.18-.08*uv.x);
         float doublePrint=.25*(rear+a)+.50*rear*a;
         float residual=mix(doublePrint,.89-.78*density,wash);
         a=mix(a,mix(residual,portrait,latent),overlap);
       }
       ink=light*(.018+1.01*a);
     }
     // Soft contact shadows exactly under the gloved thumbs.
     vec2 grip=vec2(p.x-.145,local.y+(local.x<0.?.033:.017));
     ink*=1.-.38*exp(-dot(grip,grip)*3800.);
     float scratch=step(.997,hash(vec2(cell.x,id)))*.047;
     colour=vec4(ink+glint+scratch+.038*(grit-.5),1.);
   }`
   let shader,tex
   load().catch(e=>console.warn('Контактная печать',e))
   return (frame,use)=>{
     if(!plates)return
     const target=gl.TEXTURE_2D_ARRAY
     if(!shader){
       shader=program(vertex,fragment)
       for(const key of ['photos','sheets','bend','reveal','reverseOrder'])shader.u[key]=gl.getUniformLocation(shader.p,key)
     }
     gl.activeTexture(gl.TEXTURE1)
     if(!tex){
       tex=gl.createTexture();gl.bindTexture(target,tex)
       gl.texStorage3D(target,11,gl.RGBA8,1536,1024,3)
       const images=[plates.frames[1],plates.frames[4],plates.coat]
       images.forEach((image,i)=>gl.texSubImage3D(target,0,0,0,i,1536,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,image))
       gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
       gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
       gl.generateMipmap(target)
     }else gl.bindTexture(target,tex)
     gl.activeTexture(gl.TEXTURE0)
     use(shader)
     const u=shader.u
     gl.uniform1i(u.photos,1);gl.uniform4fv(u.sheets,frame.sheets.flat())
     gl.uniform1f(u.bend,frame.bend);gl.uniform1f(u.reveal,frame.reveal);gl.uniform1f(u.reverseOrder,+frame.reverse)
     gl.drawArraysInstanced(gl.TRIANGLES,0,40*12*6,2)
   }
 }
 return {shots,load,study,paint,renderer,paper}
})()
