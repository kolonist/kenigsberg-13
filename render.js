"use strict";
const PI=Math.PI, {sin,cos,hypot,abs,min,max,floor}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function tint(c,v){return min(255,((c>>16)&255)*v)<<16|min(255,(c>>8&255)*v)<<8|min(255,(c&255)*v)}
function textures(gl){
 const S=256,canvas=document.createElement('canvas'),ct=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),r=rng(1313)
 canvas.width=canvas.height=S;
 let layer=0,labels=new Map(),tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex)
 gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,S,S,256)
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 function rect(color,x=0,y=0,w=S,h=S){ct.fillStyle=color;ct.fillRect(x,y,w,h)}
 function line(color,width,...a){ct.beginPath();ct.strokeStyle=color;ct.lineWidth=width;for(let i=0;i<a.length;i+=2)ct.lineTo(a[i],a[i+1]);ct.stroke()}
 function title(s,y,h,color){ct.font='bold '+h+'px Arial';ct.textAlign='center';ct.textBaseline='middle';ct.fillStyle=color;ct.fillText(s,128,y,239)}
 function noise(detail,grain){
  let map=ct.getImageData(0,0,S,S),d=map.data
  let field=new Float32Array(S*S)
  for(let n=4;n<=128;n*=2){
    let g=Array.from({length:n*n},()=>r()-.5),f=(x,y)=>g[(x%n)+(y%n)*n]
    for(let i=0;i<field.length;i++){
     let u=(i%256)*n/256,v=(i>>8)*n/256,x=floor(u),y=floor(v)
     field[i]+=mix(mix(f(x,y),f(x+1,y),u-x),mix(f(x,y+1),f(x+1,y+1),u-x),v-y)*detail
    }
  }
  for(let i=0;i<field.length;i++){
   let k=field[i]+(r()-.5)*grain
   for(let j=0;j<3;j++)d[i*4+j]+=k
  }
  ct.putImageData(map,0,0)
 }
 // One road sign must not regenerate mipmaps for all 256 texture layers.
 // Downsample only the new slice. Each temporary canvas is reused.
 const chain=Array.from({length:8},(_,i)=>{
   const c=document.createElement('canvas');c.width=c.height=S>>(i+1)
   return c.getContext('2d',{alpha:false,willReadFrequently:true})
 })
 function uploadSlice(index){
   let src=canvas
   for(let level=0;level<=8;level++){
    if(level){
      const ctx=chain[level-1]
      ctx.drawImage(src,0,0,S>>level,S>>level);src=ctx.canvas
    }
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,level,0,0,index,S>>level,S>>level,1,gl.RGBA,gl.UNSIGNED_BYTE,src)
   }
 }
 function push(){if(layer>=256)throw Error('Атлас переполнен');uploadSlice(layer);return layer++}
 for(let i=0;i<=19;i++){
  rect('#dedede')
  if(i==1||i==3||i==4){
   rect(i==3?'#c3c4c6':'#939699')
   for(let j=0;j<3400;j++)rect(r()<.3?'#fff4':'#0002',r()*S,r()*S,r()*(i==4?38:4),r()*2)
  }
  if(i==2||i==7||i==8||i==9||i==11||i==15){
    let w=[0,0,32,0,0,0,0,32,128,64,0,32,0,0,0,16][i],h=i==7?16:i==2?32:i==8?32:i==15?16:w
    rect('#686765')
    for(let y=0;y<S;y+=h)for(let x=-(i!=9&&i!=11&&(y/h)%2?w/2:0);x<S;x+=w){
      let k=i==9&&((x+y)/w)%2?75:165+r()*86;rect('rgb('+k+','+k+','+k+')',x+.6,y+.8,w-1,h-1.6)
      rect('#fff4',x+1,y+1,w-2,1.3);rect('#0002',x+1,y+h-2,w-1,1)
      if(i==8)for(let j=0;j<25;j++)rect('#4322',x+r()*w,y+r()*h,r()*70,1)
    }
  }
  if(i==5)for(let j=0;j<256;j+=3){rect('#25252b55',0,j,256,1);rect('#0002',j,0,1,256)}
  if(i==6||i==10||i==12||i==16||i==17){
   for(let j=0;j<220;j++)rect('#231f2312',r()*256,r()*200,r()*8,r()*156)
   if(i==10){for(let x of [3,249])for(let y=0;y<256;y+=32)rect('#393837',x,y+3,4,4);rect('#333',0,0,1,256)}
   if(i==12||i==16||i==17){
     const warm=i==12,shop=i==17,glass=ct.createLinearGradient(20,0,88,243)
     const frame=shop?'#797e7b':'#dddcd5'
     glass.addColorStop(0,warm?'#b68b65':'#445360')
     glass.addColorStop(.38,warm?'#ffeac9':'#8694a0')
     glass.addColorStop(.42,warm?'#f7d8ac':'#61717c')
     glass.addColorStop(1,warm?'#c29878':'#222831')
     rect('#282421');rect(glass,7,5,242,242)
     // Curtains in the reveal, with a second layer of reflected roofs and trees.
     ct.save();ct.beginPath();ct.rect(10,9,236,230);ct.clip()
     if(!shop)for(let k=0;k<256;k++){
       if(k>59+6*sin(k*.12)&&k<194)continue
       const c=.16+.18*(1+sin(k*.59))+.09*sin(k*.193)
       rect('rgba(223,212,190,'+c+')',k,5,1,242)
     }
     for(let j=0;j<11;j++){
       const y=95+r()*55
       rect('#17212b42',j*29,y,30,179)
       for(let v=y+9;v<244;v+=26)for(let u=0;u<2;u++)rect(r()<.08?'#ffd49668':'#0a142243',j*29+5+u*13,v,6,13)
     }
     for(let j=0;j<46;j++){
       let x=178+r()*18,y=166+r()*44
       for(let b=0;b<5;b++){
         let u=x+r()*41-19,v=y-r()*27
         line('#12172154',1.8-b*.28,x,y,u,v);x=u;y=v
       }
     }
     if(shop)for(let j=0;j<4;j++){
       let y=135+j*28
       rect('#25211fad',0,y,256,5)
       for(let x=0;x<256;x+=9)rect(r()<.4?'#94675280':'#868b8370',x,y-r()*7-12,7,14)
     }
     for(let i=0;i<95;i++)rect('#fcf7e71c',r()*256,r()*220,.86,r()*27)
     for(let x of [-35,86,117])line('#e8f6ff18',11,x+106,0,x,196)
     ct.restore()
     function stile(x,y,w,h){
       rect('#111821c9',x-3,y-2,w+8,h+9);rect(frame,x,y,w,h)
       rect('#f1ece2',x,y,w,1.6);rect('#646869',x+w-2,y,2,h);rect('#585956',x,y+h-2,w,2)
     }
     for(const x of shop?[4,66,182,242]:[4,97,242])stile(x,5,9,241)
     for(const y of [4,236])stile(4,y,248,10)
     if(shop)stile(4,58,248,9)
     else{stile(5,76,97,9);rect('#373936',94,135,4,19)}
     rect('#282a2d70',0,0,256,9);rect('#bdb9ac',2,246,252,5)
   }
  }
  if(i===13||i===14){
    rect('#e6d9ba');ct.save()
    ct.strokeStyle='#7d503b';ct.lineWidth=2;ct.strokeRect(8,8,240,240)
    if(i===13){
      title('ГОРОДСКОЙ АРХИВ',32,20,'#341d1a')
      line('#86271e',6,128,54,191,157,65,157,128,54)
      title('13',122,43,'#63211c')
      title('ДЕЛО ОСОБОЙ ВАЖНОСТИ',184,14,'#482928')
      title('Открыть после полуночи',209,15,'#482928')
      title('КАЛИНИНГРАД   •   1986',230,11,'#732e25')
    }else{
      title('АФИША   /   № 1301',25,14,'#522e25')
      rect('#133842',16,41,224,111)
      ct.fillStyle='#ffcb73';ct.beginPath();ct.arc(162,86,33,0,PI*2);ct.fill()
      for(let x=23;x<228;x+=15){
        const y=114+12*sin(x*.17)
        rect('#315458',x,y,15,144-y)
        rect('#ffd57e',x+5,y+5,3,5)
      }
      ct.fillStyle='#111f28';ct.beginPath()
      for(const [x,y] of [[52,133],[52,94],[62,99],[73,45],[82,94],[115,94],[131,115],[131,133]])ct.lineTo(x,y)
      ct.fill();rect('#112631',16,132,224,20)
      for(let j=0;j<12;j++)rect('#d7aa69',128+27*sin(j*77),135+j*1.3,12+16*sin(j*5),1)
      title('НОЧЬ НА ОСТРОВЕ',173,21,'#862a20')
      title('Зимний концерт у Преголи',197,15,'#312925')
      title('31 ДЕКАБРЯ    /    23:45',225,15,'#762d26')
    }
    ct.restore()
  }
  if(i==18){rect('#b5ada4');rect('#393633',6,6,244,244);for(let j=0;j<60;j++){ct.translate(128,128);ct.rotate(PI/30);ct.translate(-128,-128);rect('#efe3ba',126,12,4,j%5?7:22)}
    line('#eee1b9',7,130,208,128,128,222,107)}
  if(i==19){rect('#272d38');for(let y=0;y<16;y++)for(let x=0;x<8;x++)rect(r()<.09?'#c3a470':'#ffffff21',x*32+1,y*16+1,30,14)}
  noise(i==0?4:i==1?47:i==3?36:20,i==0?25:i==1?110:52);push()
 }
 // Additional surfaces are prepared once. Each source square is inset so
 // filtering at low resolutions can't leak neighbouring materials.
 for(let i=20;i<=27;i++){
  rect('#c8c0b9')
  if(i==20){rect('#739184',0,128,256,128);rect('#584f42',0,125,256,4)}
  if(i==22){
   rect('#4c352d')
   ct.save();ct.translate(128,128);ct.rotate(.7854)
   for(let j=-12;j<=12;j++)for(let u=-14;u<14;u++){
    let x=j*80+u*16,y=-j*80+u*16
    for(let k=0;k<2;k++){
     let w=k?16:80,h=k?80:16,b=112+floor(r()*102)
     rect('rgb('+b+','+floor(.8*b)+','+floor(.61*b)+')',x,y,w-1,h-1)
     for(let q=0;q<7;q++)rect('#33120024',x+r()*w*.65,y+r()*h*.65,k?1:27,k?27:1)
     x+=80
    }
   }ct.restore()
  }
  if(i==24){
   rect('#10141b')
   for(let y=-1;y<22;y++)for(let x=0;x<11;x++){
    let a=26*x+13*(y%2),b=y*13
    ct.beginPath();ct.moveTo(a-12,b);ct.lineTo(a,b+12);ct.lineTo(a+12,b);ct.lineTo(a,b-12);ct.closePath()
    ct.fillStyle=['#a17d51','#394559','#55778d','#74252a','#e4ba87'][floor(r()*5)];ct.fill()
   }
   for(let R of [93,86,67,61,23]){ct.strokeStyle='#251d1f';ct.lineWidth=5;ct.beginPath();ct.arc(128,117,R,0,PI*2);ct.stroke()}
   for(let n=0;n<8;n++){ct.save();ct.translate(128,117);ct.rotate(n*PI/4);ct.lineWidth=5;ct.strokeStyle='#352629';ct.beginPath();ct.ellipse(0,44,12,39,0,0,PI*2);ct.stroke();ct.restore()}
  }
  if(i==26){
   rect('#54382b');for(let x=2;x<255;x+=3)rect(r()<.5?'#0002':'#fea1',x,r()*25,2,225+r()*30)
   for(let x of [18,135])for(let [y,h] of [[11,144],[165,81]]){
    for(let [j,col] of [[0,'#2d1f1b'],[3,'#b78353'],[6,'#392622'],[8,'#281d1b'],[14,'#754833'],[17,'#5d4031']])rect(col,x+j,y+j,103-j*2,h-j*2)
   }
  }
  if(i==27){
   rect('#373e47')
   for(let x=0;x<255;x+=64)for(let y=0;y<256;y+=85.33){
    const g=ct.createLinearGradient(x,y,x+12,y+84)
    g.addColorStop(0,'#272e37');g.addColorStop(.61,r()<.16?'#c29773':'#60707b');g.addColorStop(1,'#20242c')
    rect(g,x+3,y+3,58,79);rect('#b1b8bf',x,y,1,86);rect('#211d1e',x+31,y,2,85)
   }
  }
  noise(14,32);push()
 }
 // Painted concrete at the museum. Wrap the spots at the tile boundaries.
 rect('#989161')
 for(let j=0;j<144;j++){
   let u=r()*256,v=r()*256,h=r()*16+4
   ct.fillStyle=['#595e34','#52402d','#736f3f','#313325','#93936a'][j%5]
   for(let k=0;k<8;k++){
     let x=u+r()*h*1.3,y=v+r()*h*1.8,b=h*(r()*.57+.22)
     for(let i of [0,-256,256])for(let a of [0,-256,256]){
      ct.beginPath();ct.arc(x+i,y+a,b,0,PI*2);ct.fill()
     }
   }
 }
 noise(9,43);push()
 // Additional casements for the residential bays. Keep their geometry
 // identical so the same jambs can be shared by all the variants.
 for(let i=0;i<4;i++){
   const wash=ct.createLinearGradient(0,0,45,249)
   wash.addColorStop(0,['#616866','#8e938f','#768493','#2f3942'][i])
   wash.addColorStop(.52,['#464246','#aca594','#8894a3','#262b34'][i])
   wash.addColorStop(1,['#211f24','#656367','#28343c','#161919'][i])
   rect(wash)
   if(i===1){
    for(let j=0;j<82;j++)rect(j%2?'#171a1f26':'#e7dabc45',6,8+j*2.7,241,1.58)
    for(let j of [47,173,212])rect('#3d384049',j,10,1.5,222)
   }else if(i===3){
    for(let x=0;x<255;x+=3)if(x<86||x>210)rect('rgba(179,154,127,'+(.34+.23*sin(x*.311))+')',x,0,3,242)
    rect('#aaa898',112,221,24,16)
    for(let j=0;j<22;j++)line('#27362d',r()*5+2,124,224,124+r()*56-28,159+r()*48)
   }else{
    for(let j=0;j<15;j++){
      const y=110+r()*69
      rect('#12182167',j*19,y,19,240-y)
      for(let h=y+11;h<236;h+=17)rect(r()<.11?'#c2976499':'#626d7746',3+j*19,h,6,9)
    }
    if(i===2)for(let j=0;j<21;j++)rect('#aeb6b958',5,j*4,245,2.7)
   }
   for(let j=0;j<75;j++)rect('#cedde621',r()*256,r()*200,r()*2,r()*60)
   for(let x of [3,97,242]){
    rect('#151a20a1',x-3,0,17,256);rect('#dedbd1',x,6,10,242);rect('#8d8a85',x+8,6,2,242)
   }
   for(let y of [5,76,237]){
    let w=y===76?97:245
    rect('#12182095',4,y-2,w,16);rect('#dcdcd7',4,y,w,8)
   }
   rect('#292b2d',0,247,256,9);rect('#bdb9ac',2,246,252,4)
   rect('#27282966',0,0,256,12);noise(7,22);push()
 }
 // Four recessed display windows. Reflected roof lines in the upper half,
 // the contents of the shop in the lower half. Stable across all visits.
 for(let i=0;i<4;i++){
   const glass=ct.createLinearGradient(36,0,85,256)
   glass.addColorStop(0,'#67757f')
   glass.addColorStop(.358,'#8e98a3')
   glass.addColorStop(.432,'#3f494f')
   glass.addColorStop(1,'#181e22')
   rect(glass)
   for(let j=0;j<7;j++){
    const y=70+r()*42
    rect('#141c2b54',42*j,y,43,92)
    for(let k=0;k<2;k++)for(let f=0;f<3;f++)rect('#a3988938',j*42+6+17*k,y+7+19*f,9,13)
   }
   if(i<2){
     for(let y of [106,151,192,226]){
      for(let x=3;x<251;){
       const w=4+floor(13*r()),h=12+floor(19*r())
       rect(['#ac69406b','#bfa67653','#57332289','#2b1f1d64','#c4b8a344'][floor(r()*5)],x,y-h,w,h)
       rect('#dbd9a763',x+2,y-h+5,w-3,3)
       x+=w+2
      }
      rect('#1a181b9c',0,y,256,7)
      rect('#d1b27892',0,y,256,1)
     }
   }else{
     for(let x of [51,182]){
       line('#11192291',3,x,0,x,108)
       const halo=ct.createRadialGradient(x,114,4,x,114,41)
       halo.addColorStop(0,'#f3bb6ed0');halo.addColorStop(1,'#9b795200')
       rect(halo,x-41,73,82,82)
       rect('#ecbf7f',x-11,106,22,6);rect('#2f3133',x-14,101,28,5)
     }
     for(let x of [-18,103,179]){
       rect('#33231db9',x+7,155,8,90);rect('#33231db9',x+55,155,8,90)
       rect('#513629a6',x+6,150,57,38)
     }
     rect('#281915ad',0,189,256,25);rect('#c4b29991',0,188,256,3)
   }
   for(let k=0;k<21;k++)rect('#aabfc211',r()*256,0,1+r()*3,256)
   rect('#18232d70',0,0,256,13);rect('#262224b5',0,236,256,20)
   noise(9,24);push()
 }
 // Limewashed brick for utility walls and the pale silicate houses.
 // Red masonry retains its hue, even under a white tint.
 rect('#b9b4ab')
 for(let y=0;y<16;y++){
   for(let j=0;j<8;j++){
    const x=32*j+16*(y%2),shade=207+floor(r()*45)
    for(let X of [x,x-256]){
     rect('rgb('+shade+','+shade+','+(shade-5)+')',X+.6,y*16+.68,30.85,14.74)
     rect('#413a3b45',X,y*16+.4,31,1.22)
     rect('#fcfdff7c',X+2,y*16+14,29,.91)
    }
   }
 }
 noise(10,31);push()
 const source=new Image()
 source.onload=()=>{
   let w=source.width/3,h=source.height/3
   gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex)
   ;[7,2,6,3,23,8,20,21,25].forEach((target,i)=>{
     ct.drawImage(source,(i%3)*w+3,floor(i/3)*h+3,w-6,h-6,0,0,256,256)
     let pix=ct.getImageData(0,0,S,S),d=pix.data
     const power=[1.57,1.58,1.21,1.14,1.58,1.9,1.22,1.46,1.64][i]
     for(let y=0;y<256;y++)for(let x=0;x<256;x++){
       let j=4*(y*256+x),v=(d[j]+d[j+1]+d[j+2])/3
       for(let c=0;c<3;c++)d[j+c]=(i===0||i===5||i===8?mix(v,d[j+c],.38):d[j+c])*power
     }
     ct.putImageData(pix,0,0)
     uploadSlice(target)
   })
 }
 graphics.then(({masonry})=>{if(masonry)source.src=masonry})
 // Separately mipmap the current page; a new address never overwrites an
 // earlier one when the museum textures or an inventory card load in between.
 const pages={}
 function sign(text,fg,bg,style,aspect,pixels){
   const type=style||signStyle(text),key=[text,fg,bg,type].join('/')
   if(labels.has(key))return labels.get(key)
   if(pixels)ct.putImageData(pixels,0,0)
   else paintSign(ct,text,fg,bg,type,aspect)
   // Number plates use two columns. Keep the full width for street names
   // and the full height of the licence plates and small clue graphics.
   const size=signCapacity(text,type)
   if(!pages[size]){
     const sheet=document.createElement('canvas')
     sheet.width=sheet.height=S
     pages[size]={ctx:sheet.getContext('2d',{alpha:false,willReadFrequently:true}),slot:size}
   }
   const page=pages[size]
   if(page.slot===size){
     if(layer>=256)throw Error('Атлас переполнен')
     page.slot=0;page.layer=layer++
   }
   // Twelve rows for both mall sheets. Short labels fit three across.
   const cols=size===36?3:size>=6?2:1,W=floor(S/cols),H=floor(S*cols/size)
   const left=page.slot%cols*W,top=floor(page.slot++/cols)*H
   page.ctx.drawImage(canvas,0,0,256,84,left,top,W,H)
   // The mall submits hundreds of labels in one mesh. Upload a full
   // page once and flush its last partial page before returning the room.
   if((type!=='mall'&&type!=='plaza')||page.slot===size){
     ct.drawImage(page.ctx.canvas,0,0);uploadSlice(page.layer)
   }
   const id=[page.layer,(top+1.5)/S,(top+H-1.5)/S,(left+1.25)/S,(left+W-1.25)/S]
   labels.set(key,id);return id
 }
 const docs=new Map()

 return {flushMall(){
    for(const size of [24,36]){
      const page=pages[size]
      if(page&&page.slot<size){ct.drawImage(page.ctx.canvas,0,0);uploadSlice(page.layer)}
    }
 },paper(id){
    if(docs.has(id))return docs.get(id)
    if(typeof paperArt!='function'||!archive[id])return 13
    ct.save();paperArt(id,canvas);ct.restore()
    const n=push();docs.set(id,n);return n
 },art(id,paint){
    if(docs.has(id))return docs.get(id)
    ct.save();paint(ct,S);ct.restore()
    const n=push();docs.set(id,n);return n
 },projectFrame(paint){
    // Reuse a single layer for the physical screen at the film's frame rate.
    const key='plaza-film'
    if(!docs.has(key))return this.art(key,paint)
    ct.save();paint(ct,S);ct.restore()
    uploadSlice(docs.get(key))
    return docs.get(key)
 },label:sign}
}
// Same strokes and text metrics on the page and in the city worker.
function paintSign(ct,text,fg,bg,type,aspect){
   function rect(color,x=0,y=0,w=256,h=84){ct.fillStyle=color;ct.fillRect(x,y,w,h)}
   function line(color,width,...a){ct.beginPath();ct.lineWidth=width;ct.strokeStyle=color;for(let i=0;i<a.length;i+=2)ct.lineTo(a[i],a[i+1]);ct.stroke()}
   const w=256,h=84,r=rng([...text].reduce((a,c)=>a*19+c.charCodeAt(0)|0,132))
   ct.save()
   const box=(x,y,W,H,ink,b=1)=>{ct.lineWidth=b;ct.strokeStyle=ink;ct.strokeRect(x,y,W,H)}
   const word=(s,x,y,sz,width,ink=fg,font='bold',face='Arial')=>{
    ct.save();ct.translate(x,y);ct.scale(min(1,3.05/aspect),1)
    ct.font=font+' '+sz+'px '+face;ct.textAlign='center';ct.textBaseline='middle'
    ct.fillStyle=ink;ct.fillText(s,0,0,width/max(.01,min(1,3.05/aspect)));ct.restore()
   }
   const studs=(color)=>{for(const x of [6,250])for(const y of [8,76]){
     rect('#0c0c0b9e',x-1.6,y-1.1,3.3,4);rect(color,x-1,y-1,2.1,2.2)
   }}
   // Fit the ink, including ascenders, to the usable part of each plate.
   // Narrow strips share the same 256 × 84 work surface as square numbers.
   const print=(s,x,y,W,H,font,ink=fg)=>{
     ct.save()
     ct.font=font;ct.textAlign='left';ct.textBaseline='alphabetic'
     const t=ct.measureText(s),a=t.actualBoundingBoxAscent,d=t.actualBoundingBoxDescent
     const sy=H/(a+d),sx=min(W/t.width,sy*3.05/(aspect||3.05))
     ct.translate(x,y);ct.scale(sx,sy);ct.fillStyle=ink
     ct.fillText(s,-t.width/2,(a-d)/2);ct.restore()
   }
   const narrow='600 64px Oswald, Arial, sans-serif',serif='bold 64px Georgia, serif'
   const firstCap=s=>s[0]+s.slice(1).toLowerCase()
   const polygon=(color,...points)=>{
     ct.fillStyle=color;ct.beginPath()
     for(let i=0;i<points.length;i+=2)ct.lineTo(points[i],points[i+1])
     ct.fill()
   }
   const screws=()=>{
     for(const x of [9,247]){
       rect('#160e0a99',x-3,38,6,12);rect('#c9b998',x-2,37,4,10)
       line('#49382b',1.8,x-2,44,x+2,40)
     }
   }
   rect(bg)
   if(type==='houseDigit'){
     ct.save();ct.translate(128,42);ct.scale(4.86,1)
     ct.font='bold 73px Arial';ct.textAlign='center';ct.textBaseline='middle'
     ct.fillStyle=fg;ct.fillText(text,0,3,48);ct.restore()
   }else if(type==='electric'){
     rect('#eab72b',0,0,50,84)
     polygon('#201e19',25,5,47,75,3,75)
     polygon('#f6cb45',25,14,43,70,7,70)
     polygon('#171511',25,23,19,49,26,46,24,66,33,38,25,42,30,23)
     rect('#282520',50,0,3,84)
     print(text,153,42,187,45,narrow)
     for(let i=0;i<90;i++)rect('#7c422855',r()*256,r()<.5?r()*6:78+r()*6,1+r()*4,3)
   }else if(type==='landing'){
     const arrow=text.match(/[←→↓↑]/)[0],left=arrow==='←'
     const X=left?25:231
     rect(fg,X-25,0,50,84)
     ct.save();ct.translate(X,42);ct.scale(3.05/aspect,1)
     ct.rotate(arrow==='↓'?PI/2:arrow==='↑'?-PI/2:left?PI:0)
     line(bg,10,-29,0,26,0);line(bg,10,3,-23,27,0,3,23);ct.restore()
     print(text.replace(arrow,'').trim(),left?153:103,42,181,48,narrow)
   }else if(type==='directions'){
     const [down,up]=text.split(/↓|↑/)
     for(const [label,x,dir] of [[down,5,1],[up,132,-1]]){
       print(label.trim(),x+47,42,90,42,'bold 64px Courier New, monospace')
       const X=x+105
       line('#812319',5,X,42-25*dir,X,42+21*dir)
       line('#812319',5,X-9,42+3*dir,X,42+24*dir,X+9,42+3*dir)
     }
   }else if(type==='flat'){
     const g=ct.createLinearGradient(0,0,20,84)
     g.addColorStop(0,'#705638');g.addColorStop(.24,'#f3d996');g.addColorStop(.79,'#c89d60');g.addColorStop(1,'#816344')
     rect(g);screws()
     print('кв.',61,50,68,24,'bold italic 64px Georgia, serif','#372821')
     print(text.slice(4),159,42,124,58,serif,'#281e16')
   }else if(type==='flap'){
     const time=/^[\d —]+$/.test(text),n=max(text.length,time?5:14),step=252/n
     for(let i=0;i<n;i++){
       const x=2+i*step
       rect('#313636',x,3,step-1,39);rect('#242929',x,42,step-1,38)
       const ch=text[i]
       if(ch==='—')rect(fg,x+step*.15,38,step*.7,8)
       else if(ch&&ch!==' ')print(ch,x+step/2,42,step*.86,51,narrow)
     }
     rect('#070e11b0',0,41,256,2)
   }else if(type==='clinic'){
     rect('#e4e6d9');rect('#28675f',0,69,256,15)
     // The suspended reception sign already has a separate raised cross.
     const raised=text==='РЕГИСТРАТУРА'
     if(!raised){rect('#a6342b',19,14,9,42);rect('#a6342b',10,28,27,14)}
     print(firstCap(text),raised?128:145,35,raised?232:196,45,'bold 64px Arial, sans-serif','#1d4845')
   }else if(type==='academic'){
     rect('#f0dcb4')
     for(const y of [5,77])line('#674835',2,5,y,251,y)
     print(firstCap(text),128,41,222,46,'bold 64px Georgia, serif','#442e25')
     screws()
   }else if(type==='park'||type==='island'){
     // Bronze fingerposts use little reliefs. The blue island panel
     // carries the asymmetric cathedral silhouette by the river.
     const island=type==='island'
     if(island){
       polygon(fg,7,58,7,35,12,35,15,7,19,35,23,35,23,26,26,17,29,26,29,36,39,36,46,45,46,58)
       rect(bg,14,42,3,16);rect(bg,26,44,2,14)
       for(let j=0;j<2;j++)line(fg,2,5,64+j*6,20,62+j*6,33,65+j*6,47,63+j*6)
       print('Остров Канта',150,42,194,50,'500 64px Oswald, Arial, sans-serif')
     }else{
       const tomb=text.startsWith('МОГИЛА')
       if(tomb){
         rect(fg,6,21,34,6);rect(fg,9,29,28,4)
         for(const x of [10,21,32])rect(fg,x,33,3,25)
       }else{
         polygon(fg,13,51,14,38,22,32,19,24,21,14,28,12,31,21,28,29,28,34,35,47,32,52)
         rect(fg,17,54,14,5)
       }
       rect(fg,7,60,32,5);rect('#c19b67',46,15,1,54)
       print(tomb?'Могила Канта':firstCap(text),149,41,194,42,serif)
     }
   }else if(['glass','shop','office'].includes(type)&&/^(ОПТИКА|АПТЕКА|БЮДЖЕТНАЯ АПТЕКА)$/.test(text)){
     if(text==='ОПТИКА'){
       ct.strokeStyle=fg;ct.lineWidth=3
       for(const x of [18,43]){
         ct.beginPath();ct.ellipse(x,44,11,19,0,0,2*PI);ct.stroke()
       }
       line(fg,4,27,37,30,34,35,37)
       print('Оптика',152,42,187,52,'64px Georgia, serif')
     }else{
       rect(fg,19,12,12,60);rect(fg,7,32,36,20)
       print(text,149,42,193,45,narrow)
     }
   }else if(type==='boutique'||['glass','shop','office'].includes(type)&&/^(ЦВЕТЫ|ЦВЕТОЧНАЯ ЛАВКА|БУЛОЧНАЯ|ПЕКАРНЯ|КРУАССАН|САЛОН|МОДА|КАФЕ|КОФЕ)$/.test(text)){
     const title=firstCap(text)
     print(title,129,45,231,54,'bold italic 64px Georgia, serif','#130e10')
     print(title,128,42,231,54,'bold italic 64px Georgia, serif')
     line(fg,1,44,74,134,72,213,74)
   }else if(type==='rupp'){
     word(text,128,26,38,235,fg,'bold','Georgia')
     word('1809 – 1884',128,64,26,178,fg,'normal','Georgia')
   }else if(type==='plate'){
     const n=text.replace(/\s/g,''),ink='#161a20'
     rect('#dcdcd7');box(2,3,252,78,ink,3);rect(191,3,2,76,ink)
     word(n[0],22,51,46,26,ink);word(n.slice(1,4),80,43,73,88,ink)
     word(n.slice(4,6),157,51,46,51,ink);word(n.slice(6),222,31,44,49,ink)
     word('RUS',209,63,14,24,ink)
     ;['#fff','#204394','#ae362f'].forEach((col,i)=>rect(col,225,55+i*5,21,5))
     rect('#383630',7,40,4,5);rect('#383630',246,40,4,5)
   }else if(type==='way'){
     const small=/ПР-Т|ПРОСПЕКТ/i.test(text)?'проспект':/УЛ\.|УЛИЦА/i.test(text)?'улица':/БУЛЬВАР/i.test(text)?'бульвар':/ПЛОЩАДЬ|ПЛ\./i.test(text)?'площадь':''
     const t=text.replace(/ПР-Т|ПРОСПЕКТ|УЛ\.|УЛИЦА|БУЛЬВАР|ПЛОЩАДЬ|ПЛ\./ig,'').trim()
     box(3,5,250,74,fg,1.8)
     if(small)word(small,128,20,20,165,fg,'500')
     word(t,128,small?51:44,small?42:47,226,fg,'600')
     studs('#d8e1de')
   }else if(type==='enamel'&&/^(LÜFTUNG|FERNSPRECHER)$/.test(text)){
     print(text,128,42,222,48,narrow)
     screws()
   }else if(type==='plateNo'||type==='enamel'){
     box(5,5,246,74,fg,2)
     word(text,128,46,64,204,fg,'bold','Arial')
     studs('#c4c6bf')
   }else if(['gothic','wood','stone'].includes(type)){
     for(let i=0;i<200;i++)rect(r()<.4?'#ffcf8911':'#20100f1a',r()*w,r()*h,28+r()*43,.65)
     line(fg,1.4,16,10,240,10);line(fg,1.4,16,74,240,74)
     for(let x of [12,244]){
       line(fg,1.8,x,23,x-4,42,x,61,x+4,42,x,23)
       rect(fg,x-6,40,12,2)
     }
     word(text,129,46,42,210,'#0e080790','bold','Georgia')
     word(text,128,44,42,210,fg,'bold','Georgia')
   }else if(type==='shop'){
     const c=ct.createLinearGradient(0,0,0,84)
     c.addColorStop(0,'#0006');c.addColorStop(.57,'#fff1');c.addColorStop(1,'#0007')
     rect(c);rect(fg,0,6,256,2);rect(fg,0,75,256,1)
     word(text,130,48,54,228,'#0008','900','Georgia')
     word(text,128,44,54,228,fg,'900','Georgia')
   }else if(type==='paper'){
     rect('#521f1544',6,11,245,2);rect('#521f1544',6,71,245,2)
     word(text,128,43,40,227,fg,'bold','Courier New')
   }else if(type==='red'){
     rect('#732622',5,4,246,76)
     for(let i=0;i<5;i++)for(const x of [6,236])polygon('#ecd3a9',x,5+i*15,x+14,12+i*15,x+14,19+i*15,x,12+i*15)
     print(text,128,42,204,49,narrow,'#f2e7d4')
   }else if(type==='glass'&&/^[A0-9., :−-]+$/.test(text)){
     print(text,128,42,235,58,'bold 64px Courier New, monospace')
     for(let j=2;j<84;j+=4)rect('#0003',0,j,256,1)
   }else if(type==='glass'){
     word(text,128,45,59,241)
   }else{
     if(type==='metal')for(let j=2;j<83;j+=3)rect('#fff1',0,j,256,1)
     rect('#0005',0,77,256,7);rect('#fff4',0,2,256,3)
     if(type==='office')rect(fg,5,10,3,60)
     word(text,129,43,47,226,fg,'600','Arial')
     studs('#cac0a3')
   }
   const g=ct.createLinearGradient(0,0,49,104)
   g.addColorStop(0,'#e1ddc637');g.addColorStop(.36,'#eee4c707');g.addColorStop(1,'#1c131520')
   rect(g,0,0,256,84)
   for(let j=0;j<175;j++)rect(r()<.57?'#0c09081f':'#e1daca1d',r()*w,r()*h,1+r()*1.7,r()*1.65)
   ct.restore()
}
function signCapacity(text,type){
   if(type==='plaza')return text.length<=10?36:24
   if(type==='mall')return text.length<=10?36:24
   // Half-width glass fasciae and short storefront names. Keep the larger
   // slots for registration plates, enamel numbers and clue graphics.
   if(type==='glass'&&!/\d/.test(text)&&text.length<=12)return 12
   if(['shop','metal','office'].includes(type)&&!/\d/.test(text)&&text.length<=10)return 10
   if(text.length<=5&&!/\d/.test(text)&&['office','metal','shop','glass','academic'].includes(type))return 8
   if(type==='enamel'||type==='flat'||text.length<4||type==='plate'&&!text.includes('013'))return 8
   return type!=='plate'&&text.length>=6?(type==='way'?4:5):3
}
function signStyle(text){
   return /^[А-Я]\s*\d{3}\s*[А-Я]{2}\s*\d{2,3}$/.test(text)?'plate':
    text==='ОСТРОВ КАНТА'?'island':
    /^(УЛ\.|ПЛ\.)|ПР-Т|УЛ\.|БУЛЬВАР|МОСТ$|ДЕРЕВНЯ$/.test(text)?'way':
    /СОБОР|KANT|ALBRECHT|КРИПТА|1724/.test(text)?'gothic':
    /^(ВИКТОРИЯ|ЯНТАРЬ|ЕВРОПА|ПРЕССА|С НОВЫМ)/.test(text)?'shop':
    /ПОЛИЦИЯ|СКОРАЯ|ДПС/.test(text)?'glass':/^[0-9]+[А-Я]?$/.test(text)?'enamel':'office'
}
let atlas
class Mesh{
 constructor(){this.v=[];this.x=this.y=this.z=this.s=0;this.c=1}
 at(x=0,z=0,a=0,y=0){this.x=x;this.z=z;this.s=sin(a);this.c=cos(a);this.y=y;return this}
 point(a,C,t,u,v){let x=a[0],z=a[2];this.v.push((this.offsetX||0)+this.x+this.c*x+this.s*z,this.y+a[1],(this.offsetZ||0)+this.z+this.c*z-this.s*x,(C>>16&255)/255,(C>>8&255)/255,(C&255)/255,u,v,t)}
 // Smooth corners without a normal buffer. The same compact normal codec is
 // used by the actor. A chamfer has 6 planar faces, 12 strips and 8 corners.
 smooth(p,n,c,t=306){
   this.point(p,c,t+.4*(this.c*n[2]-this.s*n[0]),this.c*n[0]+this.s*n[2],n[1])
 }
 // Open profile, no buried caps between the foot, bowl and rolled rim.
 // Reuse the same ring for the inner lip and the recessed soil or snow.
 vessel(x,y,z,r,h,clay,rim,fill,n=10,snow=false){
   const ring=(i,w,H)=>[x+r*w*cos(i*2*PI/n),y+h*H,z+r*w*sin(i*2*PI/n)]
   let R=.68,Y=0
   for(const [w,H,c,t] of [[.929,.824,clay,21],[1,.86,rim,0],[.994,1,rim,0],[.86,.97,rim,0]]){
     for(let i=0;i<n;i++){
       const k=tint(c,.87+.11*cos((i+.5)*2*PI/n))
       this.quad(ring(i,R,Y),ring(i+1,R,Y),ring(i+1,w,H),ring(i,w,H),k,t,.31,H-Y)
     }
     R=w;Y=H
   }
   for(let i=0;i<n;i++)this.tri(ring(i,R,Y),ring(i+1,R,Y),[x,y+h*.94,z],fill,snow?3:6)
 }
 // Texture 274 is the opaque part of detail page 12. The two sides of
 // each blade share a raised midrib and meet again at the drooping tip.
 blade(root,left,fold,right,tip,c,curved=false){
   const put=(p,u,v,k)=>this.point(p,tint(c,k),274,.755+.24*u,.02+.96*v)
   for(const [p,u,k] of [[left,0,.91],[right,1,1.07]]){
     put(root,.5,1,.48);put(p,u,.43,k);put(fold,.5,.4,1.19)
     if(curved){
       const end=p.map((v,i)=>mix(v,tip[i],.53)+(i===1?.046:0))
       put(fold,.5,.4,1.19);put(p,u,.43,k);put(end,u,.21,k)
       put(fold,.5,.4,1.19);put(end,u,.21,k);put(tip,.5,0,.92)
     }else{
       put(fold,.5,.4,1.19);put(p,u,.43,k);put(tip,.5,0,.92)
     }
   }
 }
 // Winter juniper. An opaque, irregular core carries the depth and
 // mottled self-shade. Short cutout sprays grow outwards and then up,
 // with separate leaders instead of a common apex.
 juniper(x,y,z,r,h,seed){
   const f=rng(seed),twist=f()*PI*2,lean=(f()-.5)*.37
   const c=[0x92ad8d,0x829e89,0x77998c,0xa0ad80][floor(f()*4)]
   const width=t=>(.93-.54*t*t)*(.81+.19*sin(PI*t))
   const pt=(a,t,d,u=0)=>[x+r*(lean*t+d*cos(a)-u*sin(a)),y+h*t,z+r*(d*sin(a)+u*cos(a))]
   const n=7,colour=t=>tint(c,.73+.56*t)
   let prev
   for(const t of [.032,.23,.49,.695,.853]){
     const row=Array.from({length:n},(_,i)=>{
       const a=twist+2*PI*i/n+.15*f()
       return pt(a,t+(f()-.5)*.086,width(t)*(.72+.21*f()))
     })
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n,u=.012+f()*.259,v=.02+f()*.5
       const put=(p,k,l)=>this.point(p,colour((p[1]-y)/h),274,u+.204*k,v+.46*l)
       put(prev[i],0,1);put(prev[j],1,1);put(row[j],1,0)
       put(prev[i],0,1);put(row[j],1,0);put(row[i],0,0)
     }
     prev=row
   }
   for(let i=0;i<n;i++){
     this.point(prev[i],c,274,.04,.47)
     this.point(prev[(i+1)%n],c,274,.24,.45)
     this.point(pt(twist,.897,.063),c,274,.12,.02)
   }
   const count=h>1.75?62:h>1?54:32
   for(let i=0;i<count;i++){
     const a=twist+i*2.39996+.86*f(),t=.017+.816*i/count+.088*(f()-.5)
     const w=width(t),s=w*(.68+f()*.36),d=w*(.94+f()*.48)
     const reach=min(.44,r/h*1.41)*(.55+.59*f())
     const tip=min(.96+.12*f(),t+reach)
     const bank=(f()-.5)*.53,bend=(f()-.5)*.69
     const k=tint(c,(.51+.46*t)*(.69+.56*f()))
     const v=f()<t*.67?.5:0
     const put=(side,top)=>{
       const p=pt(a,(top?tip:t)+side*bank*reach,top?d:s*.85,side*s*.73+(top?bend:0))
       this.point(p,top?k:tint(k,.54),297,side<0?.501:.749,v+(top?.003:.497))
     }
     put(-1,0);put(1,0);put(1,1);put(-1,0);put(1,1);put(-1,1)
   }
 }
 boxwood(x,y,z,r,h,seed,n=9,sprays=29){
   const f=rng(seed),twist=f()*PI
   const pt=(i,d,H)=>[x+r*d*cos(twist+i*2*PI/n),y+h*H,z+r*d*sin(twist+i*2*PI/n)]
   const rings=[[.04,.21],[.25,.84],[.53,1],[.82,.81],[.978,.32]]
   let prev
   for(const [H,d] of rings){
     const row=Array.from({length:n},(_,i)=>pt(i,d*(.932+f()*.117),H+.058*(f()-.5)))
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n
       const put=(p,u,v)=>this.point(p,tint(0x88a385,.49+.69*(p[1]-y)/h),274,.007+.48*u,.014+.97*v)
       const a=f()*.44,b=f()*.55
       put(prev[i],a,b+.44);put(prev[j],a+.52,b+.44);put(row[j],a+.52,b)
       put(prev[i],a,b+.44);put(row[j],a+.52,b);put(row[i],a,b)
     }
     prev=row
   }
   for(let i=0;i<n;i++){
     this.point(prev[i],0xa7bf99,274,.01,.46)
     this.point(prev[(i+1)%n],0xa7bf99,274,.12,.46)
     this.point([x,y+h,z],0xb8c7ae,274,.06,.33)
   }
   for(let i=0;i<sprays;i++){
     const t=(i+.5)/sprays,a=twist+i*2.4,s=sin(a),c=cos(a),d=Math.sqrt(4*t*(1-t))
     // Roll alternate shoots so an edge-on view never shows horizontal shelves.
     const roll=(i%2?1:-1)*(.46+.83*f())
     const p=(u,v)=>[x+r*(c*d*v-s*u*cos(roll)),y+h*(.5+(t-.5)*v+.07*(v-.9)+.41*u*sin(roll)),z+r*(s*d*v+c*u*cos(roll))]
     const k=tint(t>.74?0xd4e7e1:0x819370,.51+.47*t),V=t>.65?.5:0
     const put=(u,v,U,T)=>this.point(p(u,v),k,297,U,V+T)
     const end=1.074+.046*f()
     put(-.193,.85,.501,.497);put(.193,.85,.749,.497);put(.193,end,.749,.003)
     put(-.193,.85,.501,.497);put(.193,end,.749,.003);put(-.193,end,.501,.003)
   }
 }
 cushion(x,y,z,w,h,d,c,r=.025,t=307){
   r=min(r,w*.47,h*.47,d*.47)
   const axes=[[1,0,0],[0,1,0],[0,0,1]],L=[w*.5-r,h*.5-r,d*.5-r]
   const vertex=(axis,s,i,j,q=axis)=>{
     const u=(axis+1)%3,v=(axis+2)%3,p=[x,y,z]
     p[axis]+=s*L[axis];p[u]+=i*L[u];p[v]+=j*L[v]
     const sign=q===axis?s:q===u?i:j
     p[q]+=r*sign
     this.smooth(p,sign===1?axes[q]:axes[q].map(a=>-a),c,t)
   }
   for(let a=0;a<3;a++)for(const s of [-1,1]){
     for(let k of [0,1,2,0,2,3])vertex(a,s,k===1||k===2?1:-1,k>1?1:-1)
     for(const i of [-1,1])for(let k of [0,1,2,0,2,3])
       vertex(a,s,i,k===1||k===2?1:-1,k<2?a:(a+1)%3)
   }
   for(const s of [-1,1])for(const i of [-1,1])for(const j of [-1,1])
     for(let a=0;a<3;a++)vertex(0,s,i,j,a)
 }
 tri(a,b,c,k,t=0){this.point(a,k,t,0,1);this.point(b,k,t,1,1);this.point(c,k,t,.5,0)}
 quad(a,b,c,d,k,t=0,u=1,v=1){
   // Institutional glazing reflects the street without a residential plate.
   if(this.office&&(t===12||t===16||t===17||t>=29&&t<=32))t=27
   if(this.streetLevel!=null&&(t===12||t===16||t===17||t>=29&&t<=32)&&
      abs(c[1]-a[1])>.72&&abs(b[0]-a[0])+abs(b[2]-a[2])>.44){
     const key=Math.imul(floor(19*(this.x+a[0])+37*(this.z+a[2])+91*a[1]),2654435761)>>>0
     // Hundredths store 1-based room IDs. Offices get cool glass,
     // while named shops supply their specific display in the mesh.
     const lobby=t===17&&a[1]<.5&&c[1]<2.6&&u===1&&abs(b[0]-a[0])<1.1
     const row=t===17?2:t===12||key%9===1?0:key%3===0?1:2
     t+=(lobby?19:1+row*4+(key>>>11)%4)*.01
   }
   this.point(a,k,t,0,v);this.point(b,k,t,u,v);this.point(c,k,t,u,0);this.point(a,k,t,0,v);this.point(c,k,t,u,0);this.point(d,k,t,0,0)}
 // Register in the same frame and yaw as the rendered step. Streaming a
 // chunk twice must not add another copy to the physics index.
 tread(x,y,z,w,h,d,...paint){
   if(this.walkable)this.walkable.add(this.v.length)
   this.box(x,y,z,w,h,d,...paint)
   this.contact?.(x,z,w,d,y+h*.5)
 }
 // Continue an exposed doorstep down a sloping pavement. Sample the
 // actual run, since the ground at the door may be above the bottom step.
 approach(x,y,front,w,color){
   if(this.streetLevel==null)return
   const gap=(z,u=x)=>y+this.y+this.streetLevel-relief.grade(this.x+u*this.c+z*this.s,this.z-u*this.s+z*this.c)
   const run=.255
   if(gap(front)<.223)return
   // Leave standing room in front of projecting door hardware.
   this.tread(x,y-.05,front+.14,w,.1,.28,color,21)
   front+=.28
   let count=2
   while(count<12&&gap(front+(count-1)*run)/count>.181)count++
   const edge=front+(count-1)*run,rise=gap(edge)/count
   const base=y-Math.max(gap(edge),gap(edge,x-w/2),gap(edge,x+w/2))-.081
   for(let j=1;j<count;j++){
     const top=y-j*rise
     this.tread(x,(top+base)/2,front+(j-.5)*run,w,top-base,run+.009,color,21)
   }
   this.box(x,(y+base)/2-.051,front-.118,w,y-base-.101,.235,color,21)
   if(count<5)return
   for(const side of [-1,1]){
     const u=x+side*(w*.5-.045)
     for(const j of [0,count-1]){
       this.box(u,y+.448-j*rise,front+j*run,.057,.893,.057,0x444749,10)
     }
     this.beam([u,y+.89,front],[u,y+.89-(count-1)*rise,edge],.07,0x444749,10)
     this.guard(u,(edge+front)/2,.057,edge-front,2.1)
   }
 }
 guard(x,z,w,d,height=2.16){
   this.contact?.(x,z,w,d,height,true)
 }
 box(x,y,z,w,h,d,k,t=0,l=2){
   let a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2,s=z-d/2,r=z+d/2,U=w/l,V=h/l,W=d/l
   let f=t<0?k:tint(k,.82),g=t<0?k:tint(k,.67)
   this.quad([a,p,r],[b,p,r],[b,q,r],[a,q,r],k,t,U,V)
   this.quad([b,p,s],[a,p,s],[a,q,s],[b,q,s],f,t,U,V)
   this.quad([b,p,r],[b,p,s],[b,q,s],[b,q,r],g,t,W,V)
   this.quad([a,p,s],[a,p,r],[a,q,r],[a,q,s],f,t,W,V)
   this.flat(x,q,z,w,d,t<0?k:tint(k,1.18),t,l)
   if(p>.06)this.flat(x,p,z,w,d,g,t,l)
 }
 flat(x,y,z,w,d,k,t=0,l=2){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],k,t,w/l,d/l)}
 beam(a,b,w,k,t=0){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],L=hypot(x,y,z)||1,R=hypot(x,z)||1
  let u=x||z?[z/R,0,-x/R]:[1,0,0],v=[y*u[2]/L,(z*u[0]-x*u[2])/L,-y*u[0]/L]
  let pt=(p,i)=>p.map((n,j)=>n+((i%3?-1:1)*u[j]+(i<2?1:-1)*v[j])*w*.5)
  for(let i=0;i<4;i++){let j=(i+1)%4;this.quad(pt(a,i),pt(a,j),pt(b,j),pt(b,i),i%2?tint(k,.74):k,t)}
 }
 cone(x,y,z,r,R,h,k,n=10,t=0){
  let p=(i,w,Y)=>[x+w*cos(i*2*PI/n),Y,z+w*sin(i*2*PI/n)]
  for(let i=0;i<n;i++){
   if(t===0&&n>=8&&h>.05){
     const a=i*2*PI/n,b=(i+1)*2*PI/n,q=(r-R)/h,l=hypot(1,q)
     const u=[cos(a)/l,q/l,sin(a)/l],v=[cos(b)/l,q/l,sin(b)/l]
     const A=p(i,r,y),B=p(i+1,r,y),C=p(i+1,R,y+h),D=p(i,R,y+h)
     this.smooth(A,u,k,309);this.smooth(B,v,k,309);this.smooth(C,v,k,309)
     this.smooth(A,u,k,309);this.smooth(C,v,k,309);this.smooth(D,u,k,309)
   }else this.quad(p(i,r,y),p(i+1,r,y),p(i+1,R,y+h),p(i,R,y+h),tint(k,.84+.16*sin(i*PI*2/n)),t,1,h/2)
   if(R)this.tri(p(i,R,y+h),p(i+1,R,y+h),[x,y+h,z],k,t)
  }
 }
 // The local +Z axis points into the street. Sink the backing into
 // the named wall plane, including on facades with projecting brick trim.
 address(wall,x,y,z,w,h,...copy){
   const back=wall-.008,front=z-.004
   this.box(x,y,(back+front)/2,w+.017,h+.017,front-back,0x263344,10)
   this.label(x,y,z,w,h,...copy)
 }
 label(x,y,z,w,h,text,fg='#ede8da',bg='#253444',yaw=0,style){
   let u=w/2*cos(yaw),v=-w/2*sin(yaw)
   const tile=atlas.label(text,fg,bg,style,w/h)
   const [id,top,bottom,left=.005,right=.995]=Array.isArray(tile)?tile:[tile,0,1]
   const a=[x-u,y-h/2,z-v],b=[x+u,y-h/2,z+v],c=[x+u,y+h/2,z+v],d=[x-u,y+h/2,z-v]
   this.point(a,0xffffff,id,left,bottom);this.point(b,0xffffff,id,right,bottom);this.point(c,0xffffff,id,right,top)
   this.point(a,0xffffff,id,left,bottom);this.point(c,0xffffff,id,right,top);this.point(d,0xffffff,id,left,top)
 }
 decal(x,y,z,w,h,index,back=false,plate=false){
   const rows=plate?16:2,u=(index%4)/4,v=floor(index/4)/rows
   for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
     this.point([x+(a-.5)*w*(back?-1:1),y+(.5-b)*h,z],0xffffff,plate?289:290,u+(.02+a*.96)/4,v+(.04+b*.92)/rows)
 }
 // One warm catchlight, anchored on the visible surface. Its depth
 // stays at the attachment point, even when a wall is very thin.
 glint(x,y,z){
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])this.point([x,y,z],0xffda96,-2.36,u,v)
 }
 glow(x,y,z,r,c){for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])this.point([x,y,z],c,-2-.01*r,u*r,v*r)}
 shadow(x,y,z,w,d){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],0x141519,-3)}
}

// A frame used to grow a fresh JS array of several hundred thousand doubles.
// Keep GPU-ready storage across frames. The view still supports in-place edits
// by collectibles and other models before the next vertex is appended.
class FrameMesh extends Mesh{
 constructor(capacity=524288){super();this.data=new Float32Array(capacity);this.reset()}
 get v(){return this.data.subarray(0,this.used)}
 set v(value){this.data=value;this.used=value.length}
 reset(){
   this.indexed=false
   this.used=0;this.cars=undefined;this.offsetX=this.offsetZ=0
   return this.at()
 }
 reserve(n){
   if(this.used+n<=this.data.length)return
   const next=new Float32Array(max(this.data.length*2,this.used+n))
   next.set(this.data);this.data=next
 }
 point(a,C,t,u,v){
   this.reserve(9)
   const b=this.data,i=this.used,x=a[0],z=a[2]
   b[i]=this.offsetX+this.x+this.c*x+this.s*z;b[i+1]=this.y+a[1];b[i+2]=this.offsetZ+this.z+this.c*z-this.s*x
   b[i+3]=(C>>16&255)/255;b[i+4]=(C>>8&255)/255;b[i+5]=(C&255)/255
   b[i+6]=u;b[i+7]=v;b[i+8]=t;this.used=i+9
 }
 // Only the live driver uses shared vertices. Keep other triangles in
 // their original order within each pass, even across indexed patches.
 indexActor(){
   this.indexed=true
   this.order??=new Uint32Array(98304)
   this.shades??=[];this.glows??=[]
   this.shades.length=this.glows.length=this.count=this.cursor=0
   this.plainTriangles()
   this.actorStart=this.count
   return this
 }
 reserveOrder(n){
   if(this.count+n<=this.order.length)return
   const next=new Uint32Array(max(this.order.length*2,this.count+n))
   next.set(this.order);this.order=next
 }
 plainTriangles(){
   if(this.cursor===this.used)return
   this.reserveOrder((this.used-this.cursor)/9)
   for(let i=this.cursor;i<this.used;i+=27){
     const t=this.data[i+8],a=i/9
     if(Math.round(t)===-2)this.glows.push(a,a+1,a+2)
     else if(t===-3||t===-8||t===-9)this.shades.push(a,a+1,a+2)
     else{
       this.order[this.count++]=a;this.order[this.count++]=a+1;this.order[this.count++]=a+2
     }
   }
   this.cursor=this.used
 }
 finishOrder(){
   this.plainTriangles()
   const n=this.count,ns=this.shades.length,ng=this.glows.length
   this.reserveOrder(ns+ng)
   this.order.set(this.shades,n);this.order.set(this.glows,n+ns)
   return {n,ns,ng}
 }
 // Each vertex of the coat, limbs and gloves belongs to up to six
 // triangles. Transform it once and reuse the last two rows, keeping
 // the triangle order and normal encoding of the general Mesh path.
 surfaceRows(rows,col,colors,material,open,flip){
   const N=rows[0].length,L=rows.length,stride=N*9
   const count=(L-1)*(N-Number(open))*6
   if(this.indexed){
     this.plainTriangles();this.reserveOrder(count)
     this.reserve(L*stride)
   }else this.reserve(count*9)
   if(!this.strip||this.strip.length<2*stride)this.strip=new Float32Array(max(1024,2*stride))
   const d=this.data,v=this.indexed?d:this.strip,c=this.c,s=this.s,x0=this.offsetX+this.x,z0=this.offsetZ+this.z
   let out=this.used
   for(let i=0;i<L;i++){
     const row=rows[i],lo=rows[max(0,i-1)],hi=rows[min(L-1,i+1)]
     const cur=this.indexed?out:(i&1)*stride,prev=stride-cur
     for(let j=0;j<N;j++){
       const a=row[j?j-1:open?0:N-1],b=row[j<N-1?j+1:open?N-1:0],p=row[j]
       const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
       const X=hi[j][0]-lo[j][0],Y=hi[j][1]-lo[j][1],Z=hi[j][2]-lo[j][2]
       const u=y*Z-z*Y,w=z*X-x*Z,t=x*Y-y*X
       const scale=(flip?-1:1)/Math.sqrt(u*u+w*w+t*t+1e-18)
       const k=colors?colors(i,j):col[i]??col,h=cur+j*9
       v[h]=x0+c*p[0]+s*p[2];v[h+1]=this.y+p[1];v[h+2]=z0+c*p[2]-s*p[0]
       v[h+3]=(k>>16&255)/255;v[h+4]=(k>>8&255)/255;v[h+5]=(k&255)/255
       v[h+6]=(c*u+s*t)*scale;v[h+7]=w*scale;v[h+8]=material+.4*(c*t-s*u)*scale
     }
     if(this.indexed){
       out+=stride
       if(i){
         const base=cur/9,o=this.order
         let q=this.count
         for(let j=open?1:0;j<N;j++){
           const a=base+(j?j-1:N-1),b=base+j
           o[q++]=a-N;o[q++]=b-N;o[q++]=b
           o[q++]=a-N;o[q++]=b;o[q++]=a
         }
         this.count=q
       }
       this.cursor=out
       continue
     }
     if(!i)continue
     for(let j=open?9:0;j<stride;j+=9){
       const k=j?j-9:stride-9
       for(let q=0;q<9;q++){
         d[out+q]=d[out+27+q]=v[prev+k+q]
         d[out+9+q]=v[prev+j+q]
         d[out+18+q]=d[out+36+q]=v[cur+j+q]
         d[out+45+q]=v[cur+k+q]
       }
       out+=54
     }
   }
   this.used=out
 }
 // Fuse joint and actor rotations once for rigid parts (head and boots).
 rigid(points,o,X,Y,Z){
   if(this.indexed){
     this.plainTriangles()
     // Cache once during loading. Match all eight float words, including
     // normals and material, so seams and hard edges stay distinct.
     const cache=this.parts??=new WeakMap()
     let part=cache.get(points)
     if(!part){
       const words=new Uint32Array(points.buffer,points.byteOffset,points.length)
       const ids=new Map(),vertices=[],order=new Uint32Array(points.length/8)
       for(let i=0;i<points.length;i+=8){
         const key=words.subarray(i,i+8).join(',')
         if(!ids.has(key)){
           ids.set(key,vertices.length/8)
           for(let j=i;j<i+8;j++)vertices.push(points[j])
         }
         order[i/8]=ids.get(key)
       }
       part={vertices:new Float32Array(vertices),order};cache.set(points,part)
     }
     const base=this.used/9
     this.reserveOrder(part.order.length)
     for(let i=0;i<part.order.length;i++)this.order[this.count++]=base+part.order[i]
     points=part.vertices
     this.cursor=this.used+points.length/8*9
   }
   this.reserve(points.length/8*9)
   const c=this.c,s=this.s,d=this.data
   const x0=this.x+this.offsetX+c*o[0]+s*o[2],y0=this.y+o[1],z0=this.z+this.offsetZ+c*o[2]-s*o[0]
   const xx=c*X[0]+s*X[2],xy=c*Y[0]+s*Y[2],xz=c*Z[0]+s*Z[2]
   const yx=X[1],yy=Y[1],yz=Z[1]
   const zx=c*X[2]-s*X[0],zy=c*Y[2]-s*Y[0],zz=c*Z[2]-s*Z[0]
   let j=this.used
   for(let i=0;i<points.length;i+=8){
     const x=points[i],y=points[i+1],z=points[i+2],k=points[i+6]
     const a=points[i+3],b=points[i+4],f=points[i+5]
     d[j++]=x0+xx*x+xy*y+xz*z;d[j++]=y0+yx*x+yy*y+yz*z;d[j++]=z0+zx*x+zy*y+zz*z
     d[j++]=(k>>16&255)/255;d[j++]=(k>>8&255)/255;d[j++]=(k&255)/255
     d[j++]=xx*a+xy*b+xz*f;d[j++]=yx*a+yy*b+yz*f;d[j++]=points[i+7]+.4*(zx*a+zy*b+zz*f)
   }
   this.used=j
 }
}

// Preserve source order inside each pass. Worker and local uploads share the
// same layout, including the translucent overlays and additive lights.
function packMesh(a,out){
 let ns=0,ng=0
 for(let i=8;i<a.length;i+=27){
   if(Math.round(a[i])===-2)ng+=27
   else if(a[i]===-3||a[i]===-8||a[i]===-9)ns+=27
 }
 const solid=a.length-ng-ns
 // Disposable room meshes can slide solid runs towards the front.
 // Save only the two smaller passes until their source has been consumed.
 const tail=a===out?new Float32Array(ns+ng):out
 let opaque=0,shade=a===out?0:solid,light=shade+ns
 for(let i=0;i<a.length;){
   const t=a[i+8]
   let dest,end=i+27,target=tail
   if(Math.round(t)===-2){dest=light;light+=27}
   else if(t===-3||t===-8||t===-9){dest=shade;shade+=27}
   else{
     dest=opaque;target=out
     while(end<a.length){
       const k=a[end+8]
       if(k===-3||k===-8||k===-9||Math.round(k)===-2)break
       end+=27
     }
     opaque+=end-i
   }
   if(target===a){
     if(dest!==i)a.copyWithin(dest,i,end)
   }else if(end-i>216&&a instanceof Float32Array)target.set(a.subarray(i,end),dest)
   else for(let j=i;j<end;j++)target[dest++]=a[j]
   i=end
 }
 if(a===out)out.set(tail,solid)
 return {n:solid/9,ns:ns/9,ng:ng/9}
}
// The collision boxes omit trim, railings and objects mounted above the
// floor. Test sight lines against the actual opaque triangles as well.
// Adjacent faces usually belong to the same prop. Bound small runs and
// their parents once per visit, retaining only positions and bounds.
function roomSight(vertices){
 const points=new Float32Array(vertices.length/3)
 let size=0
 for(let i=0;i<vertices.length;i+=27){
   const t=vertices[i+8]
   if(Math.round(t)===-2||t===-3||t===-8||t===-9)continue
   for(let j=i;j<i+27;j+=9){
     points[size++]=vertices[j];points[size++]=vertices[j+1];points[size++]=vertices[j+2]
   }
 }
 const group=9*8,leaves=Math.ceil(size/group),box=new Float32Array(leaves*12)
 for(let i=leaves*2-1;i>0;i--){
   const k=i*6
   if(i>=leaves){
     const start=(i-leaves)*group,end=min(size,start+group)
     for(let axis=0;axis<3;axis++){
       let lo=Infinity,hi=-Infinity
       for(let j=start+axis;j<end;j+=3){lo=min(lo,points[j]);hi=max(hi,points[j])}
       box[k+axis]=lo;box[k+3+axis]=hi
     }
   }else for(let axis=0;axis<3;axis++){
     const j=2*k+axis
     box[k+axis]=min(box[j],box[j+6]);box[k+3+axis]=max(box[j+3],box[j+9])
   }
 }
 return function blocked(x,y,z,X,Y,Z){
   const dx=X-x,dy=Y-y,dz=Z-z,ix=1/(dx||1e-10),iy=1/(dy||1e-10),iz=1/(dz||1e-10)
   const length=hypot(dx,dy,dz),near=.065/length,far=1-.12/length
   function hit(i){
     const k=i*6
     const a=(box[k]-x)*ix,b=(box[k+3]-x)*ix,c=(box[k+1]-y)*iy,d=(box[k+4]-y)*iy
     if(max(0,min(a,b),min(c,d))>min(1,max(a,b),max(c,d)))return false
     const e=(box[k+2]-z)*iz,f=(box[k+5]-z)*iz
     if(max(0,min(a,b),min(c,d),min(e,f))>min(1,max(a,b),max(c,d),max(e,f)))return false
     if(i<leaves)return hit(i*2)||hit(i*2+1)
     // Two-sided segment/triangle intersection (Möller–Trumbore).
     const start=(i-leaves)*group,end=min(size,start+group)
     for(let j=start;j<end;j+=9){
       const ax=points[j],ay=points[j+1],az=points[j+2]
       const ux=points[j+3]-ax,uy=points[j+4]-ay,uz=points[j+5]-az
       const vx=points[j+6]-ax,vy=points[j+7]-ay,vz=points[j+8]-az
       const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx
       const det=ux*px+uy*py+uz*pz
       if(abs(det)<1e-10)continue
       const tx=x-ax,ty=y-ay,tz=z-az,u=(tx*px+ty*py+tz*pz)/det
       if(u<0||u>1)continue
       const qx=ty*uz-tz*uy,qy=tz*ux-tx*uz,qz=tx*uy-ty*ux
       const v=(dx*qx+dy*qy+dz*qz)/det
       if(v<0||u+v>1)continue
       const t=(vx*qx+vy*qy+vz*qz)/det
       if(t>near&&t<far)return true
     }
     return false
   }
   return leaves>0&&hit(1)
 }
}

// The offline baker and room upload walk the same packed rectangles. Leave
// four texels between charts so bilinear filtering and WebP chroma stay local.
function roomCharts(a,n,id,panels=[]){
 const charts=[],width=id==='mall'?3072:1536
 const same=(i,j)=>a[i]===a[j]&&a[i+1]===a[j+1]&&a[i+2]===a[j+2]
 // A planar chart may be clipped by several outside walls or an atrium.
 // Preserve a common texel pitch across the triangulated and regular parts.
 for(const panel of panels)charts.push({j:panel.j,w:52,h:52,panel})
 for(let i=panels.at(-1)?.end||0;i+54<=n*9;i+=27){
   if(!same(i,i+27)||!same(i+18,i+36))continue
   const j=i;i+=27
   const t=Math.round(a[j+8])
   if(t<0||t>=28&&t<257||t>=280&&t!==307&&t!==306)continue
   const x=a[j],y=a[j+1],z=a[j+2],u=a[j+9]-x,v=a[j+10]-y,w=a[j+11]-z,
     l=a[j+45]-x,m=a[j+46]-y,k=a[j+47]-z
   const A=u*u+v*v+w*w,B=l*l+m*m+k*k
   if(A<.045||B<.045||A*B<.088||abs(u*l+v*m+w*k)>.001||
      abs(x+u+l-a[j+18])+abs(y+v+m-a[j+19])+abs(z+w+k-a[j+20])>.001)continue
   const horizontal=abs(v)+abs(m)<.001
   const density=id==='plaza'?(horizontal?7:5):id==='mall'?(horizontal?4.8:3.75):horizontal?(abs(y-3.5*Math.round(y/3.5))<.055?25:y>2.65&&A*B>49?6:23):10
   charts.push({j,w:Math.ceil(Math.sqrt(A)*density),h:Math.ceil(Math.sqrt(B)*density)})
 }
 charts.sort((a,b)=>b.h-a.h)
 let x=0,y=0,h=0
 for(const c of charts){
   if(x+c.w+4>width){y+=h;x=h=0}
   c.x=x+2;c.y=y+2;x+=c.w+4;h=max(h,c.h+4)
 }
 return {charts,width,height:y+h}
}
// Consecutive ABC ACD faces dominate street geometry. Compact in place
// after pass sorting, before sign remapping. Compare raw words so seams,
// signed zero, texture layers and normals cannot accidentally merge.
function streetMesh(m,bounds){
 const v=new Float32Array(m.v.length),packed=packMesh(m.v,v)
 const bits=new Uint32Array(v.buffer),count=v.length/9
 const order=count<=65535?new Uint16Array(count):new Uint32Array(count)
 let out=0
 function equal(a,b){
   for(let j=0;j<9;j++)if(bits[a+j]!==bits[b+j])return false
   return true
 }
 for(let i=0,j=0;i<v.length;){
   const quad=i+54<=v.length&&equal(i,i+27)&&equal(i+18,i+36)
   const a=out/9
   order[j++]=a;order[j++]=a+1;order[j++]=a+2
   if(out!==i)for(let k=0;k<27;k++)bits[out+k]=bits[i+k]
   out+=27;i+=27
   if(quad){
     order[j++]=a;order[j++]=a+2;order[j++]=a+3
     for(let k=0;k<9;k++)bits[out++]=bits[i+18+k]
     i+=27
   }
 }
 // Revert when the index buffer would cost more than it saves.
 if(out*4+order.byteLength>=v.byteLength){
   for(let j=count-1;j>=0;j--)for(let k=8;k>=0;k--)bits[j*9+k]=bits[order[j]*9+k]
   return {v,packed,bounds,cars:m.cars}
 }
 return {v:v.subarray(0,out),packed,bounds,cars:m.cars,order}
}

function meshBounds(a,g){
 let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
 for(let i=0;i<a.length;i+=9){
   x=min(x,a[i]);y=min(y,a[i+1]);z=min(z,a[i+2])
   X=max(X,a[i]);Y=max(Y,a[i+1]);Z=max(Z,a[i+2])
 }
 return a.length?[(x+X)/2,(y+Y)/2,(z+Z)/2,(X-x)/2+1,(Y-y)/2+1,(Z-z)/2+1]:[g.x,3,g.z,16,8,16]
}

// Small repeatable material library for the street, separate from the sign pages.
// All canvases are discarded after upload. No extra draws per window or tree.
function streetMaterials(gl,program){
 const c=document.createElement('canvas'),W=c.width=1024,H=c.height=512
 const g=c.getContext('2d'),r=rng(61339),target=gl.TEXTURE_2D_ARRAY
 gl.useProgram(program)
 gl.uniform1i(gl.getUniformLocation(program,'detailMap'),5)
 gl.activeTexture(gl.TEXTURE5)
 gl.bindTexture(target,gl.createTexture())
 gl.texStorage3D(target,11,gl.RGBA8,W,H,14)
 gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 const rect=(k,x=0,y=0,w=W,h=H)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const stroke=(k,w,...p)=>{
   g.beginPath();g.strokeStyle=k;g.lineWidth=w
   for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.stroke()
 }
 function save(layer){
   gl.texSubImage3D(target,0,0,0,layer,W,H,1,gl.RGBA,gl.UNSIGNED_BYTE,c)
   g.clearRect(0,0,W,H)
 }
 function light(x,y,R,k){
   let a=g.createRadialGradient(x,y,0,x,y,R)
   a.addColorStop(0,k);a.addColorStop(1,'#ffb25f00')
   rect(a,x-R,y-R,2*R,2*R)
 }
 // Cylindrical reflection probe. Warm masonry, slate, dark tree tracery,
 // pools of lamplight and a large opening between the two rows of houses.
 const air=g.createLinearGradient(0,0,0,H)
 for(const [t,k] of [[0,'#709abb'],[.32,'#f1f7f6'],[.51,'#ffd3a0'],[.53,'#242631'],[1,'#718495']])air.addColorStop(t,k)
 rect(air)
 for(let x=0;x<W;x+=2)for(let y=0;y<240;y+=2){
   const f=sin(x*.037+y*.053)+sin(y*.092-x*.024)+.4*sin(y*.26+x*.042)+r()*.4
   rect('rgba(28,53,85,'+clamp(.17+f*.115)+')',x,y,2,2)
 }
 for(let x=0;x<W;){
   const w=43+floor(r()*50),h=54+r()*88,y=270-h
   if(x%512>95){
     rect(['#394259','#77685c','#794d42','#222e3d','#ab9c80'][floor(r()*5)],x,y,w,h)
     rect('#232b36',x,y-6,w,8);rect('#cfdbdd',x,y-6,w,2)
     rect('#202636',x+14,y-14,6,9)
     rect('#13202f',x,241,w,31)
     for(let i=x+4;i<x+w-6;i+=12){
       for(let j=y+8;j<230;j+=18){
         rect('#202431',i,j-1,8,14)
         rect(r()<.1?'#ffc981':'#758899',i+1,j,5,9)
         rect('#d5b9a3',i-1,j+11,10,1)
       }
       rect(r()<.4?'#d29661':'#425261',i,246,9,20)
     }
     rect('#13191e77',x+w*.74,y,w*.26,h)
   }
   x+=w
 }
 for(let x=24;x<1020;x+=65+r()*62){
   stroke('#1f2831',2,x,277,x,177,x+9,173)
   light(x+10,176,26,'#ffb45be8');rect('#fffbe5',x+6,173,9,5)
   for(let j=0;j<21;j++)rect('#ffc58240',x+r()*10,273+r()*78,r()*9+2,1.3)
   const a=x-24
   stroke('#18202d',4,a,271,a-1,221)
   for(let j=0;j<15;j++){
     let u=a,v=226+r()*13
     for(let i=0;i<5;i++){
       let b=u+r()*18-9,d=v-r()*16
       stroke('#192330',1.8-i*.29,u,v,b,d)
       stroke('#182430',.77,b,d,b+r()*18-9,d-9*r())
       u=b;v=d
     }
   }
 }
 save(0)
 // Two half-width sprays per page. The stem emerges at bottom centre.
 for(let layer=1;layer<=2;layer++){
   for(let i=0;i<2;i++){
     g.save();g.translate(i*512,0);g.beginPath();g.rect(5,3,502,509);g.clip()
     function sprig(x,y,a,l,d){
       const u=x+l*sin(a),v=y-l*cos(a)
       stroke(d>2?'#46382e':'#534237',.94+d*.77,x,y,u,v)
       if(d>=2&&r()<.65)stroke('#ccdae2',.7+d*.38,x,y-d*.37,u,v-d*.37)
       if(d){
         sprig(u,v,a+.45*r()-.25,l*(.76+r()*.16),d-1)
         const side=r()<.5?1:-1
         sprig(u,v,a+side*(.35+r()*.57),l*(.51+r()*.37),d-1)
         if(d>2||r()<.41)sprig(mix(x,u,.57),mix(y,v,.57),a-side*(.41+r()*.66),l*.74,d-1)
       }else if(r()<(layer===1?.09:.64)){
         for(let j=0;j<5;j++){
           const p=u+r()*18-9,q=v+r()*15-7
           stroke(['#9b5831','#bd7938','#744430','#e4bc73','#483529'][floor(r()*5)],3+r()*4,p,q,p+5-r()*10,q+4+r()*8)
           if(r()<.34)stroke('#e6f4ff',3,p-2,q,p+5,q-1)
         }
       }
     }
     sprig(256,511,(i-.5)*.23,102,6)
     g.restore()
   }
   save(layer)
 }
 // Shelves at the far and near planes of the shop volume.
 for(let page=3;page<=4;page++){
   rect('#211919')
   for(let j=0;j<6;j++){
     const y=85+j*77
     rect('#593422',0,y,1024,11);rect('#c48e54',0,y,1024,3);rect('#090c10',0,y+11,1024,9)
     for(let x=0;x<1024;){
       const w=page===3?8+r()*15:22+r()*9,h=32+r()*24
       const k=['#923936','#c17938','#59664e','#7792a5','#c6a066','#2e4c64','#355354','#623937'][floor(r()*8)]
       if(page===3){
         rect(k,x,y-h,w-1,h);rect('#fff4',x+1,y-h,2,h)
         rect('#eed4a9',x+3,y-h+6,w-6,5)
         if(r()<.68)rect('#edd195',x+2,y-6,w-5,1.5)
       }else{
         rect(k,x+3,y-h*.73,w-6,h*.73);rect(k,x+w*.35,y-h,w*.29,h)
         rect('#edbc77',x+w*.34,y-h,w*.31,4);rect('#e4d7ae',x+4,y-24,w-8,16)
         rect(k,x+8,y-21,w-16,6);rect('#fffeee70',x+5,y-h*.7,2,19)
       }
       x+=w
     }
   }
   for(let x=0;x<=1024;x+=256){
     rect('#291a16',x-11,0,22,H);rect('#c49364',x-8,0,3,H)
     light(x+121,60,238,'#ffdb9561');light(x+96,270,173,'#ffb35736')
   }
   save(page)
 }
 // Cracked bitumen with embedded gravel, patched cuts and iron covers.
 rect('#999999')
 for(let j=0;j<30;j++)rect(r()<.5?'#20202018':'#ffffff13',r()*958,r()*480,r()*146,r()*73)
 for(let i=0;i<66000;i++)rect(r()<.54?'#11111139':'#ffffff43',r()*W,r()*H,.5+r()*1.7,.6+r())
 function crack(x,y,a,n,b){
   for(let j=0;j<n;j++){
     let u=x+cos(a)*(5+r()*11),v=y+sin(a)*(4+r()*12)
     stroke('#16191c49',b*2,x,y,u,v);stroke('#252529a3',b,x,y,u,v)
     if(b>1&&r()<.12)crack(u,v,a+1.1,7,.76)
     x=u;y=v;a+=r()*1.4-.7
   }
 }
 for(let j=0;j<6;j++)crack(r()*W,r()*H,6*r(),25,1.7)
 save(5)
 rect('#3a3940')
 for(let j=0;j<12;j++){
   g.beginPath();g.ellipse(512,256,498-j*38,249-j*19,0,0,2*PI)
   g.lineWidth=j<2?11:5;g.strokeStyle=j%2?'#807d73':'#17191c';g.stroke()
 }
 for(let j=0;j<36;j++)stroke('#958978',3,512+355*sin(j*PI/18),256+178*cos(j*PI/18),512+411*sin(j*PI/18),256+205*cos(j*PI/18))
 g.textAlign='center';g.fillStyle='#b9b19e';g.font='bold 80px serif';g.fillText('КГ',512,282)
 save(6)
 // Dedicated sheet for the kerbside fleet. Signs for story cars remain
 // on their existing pages, including the handprint and the double.
 for(let j=0;j<64;j++){
   let x=j%4*256,y=floor(j/4)*32
   rect('#e2e2d9',x,y,256,32)
   rect('#2b2926',x+195,y+1,2,30)
   g.font='bold 30px Arial';g.fillStyle='#191924'
   g.fillText('Т '+(315+j*51%673)+' СК',x+98,y+27,176)
   g.font='bold 22px Arial';g.fillText('39',x+224,y+22)
   rect('#345f9a',x+217,y+24,15,3);rect('#9b3530',x+217,y+27,15,3)
 }
 save(7)
 const cards=[
  ['БАНКОМАТ','24 ЧАСА','#125950'],['ВСТАВЬТЕ КАРТУ','или приложите к считывателю','#126b74'],
  ['ЗИМНЯЯ ПОЧТА','открытки  •  марки','#843732'],['ЭСПРЕССО','с собой   •   120 ₽','#553525'],
  ['БАЙКИ ПРЕГОЛИ','со слов водолазов','#2b4959'],['ЗЕЛИК ЗИМОЙ','куда спрятаться от ветра','#89482c'],
  ['СОМ II','ужасы   •   20.30','#103f48'],['БЕЗ ОСАДКОВ','фантастика   •   19.00','#812c29']]
 cards.forEach(([text,sub,k],j)=>{
   const x=j%4*256,y=floor(j/4)*256
   rect(k,x,y,256,256);rect('#ffdb98',x+9,y+8,238,240);rect(k,x+12,y+11,232,234)
   g.fillStyle='#fff0c8';g.font='bold 29px Arial';g.fillText(text,x+128,y+60,211)
   g.font='19px Arial';g.fillText(sub,x+128,y+220,218)
   g.beginPath();g.arc(x+128,y+129,48,0,2*PI);g.fillStyle='#e7ae60';g.fill()
   if(j===0||j===1){rect('#fef8d5',x+89,y+106,76,45);rect('#232530',x+89,y+114,76,9)}
   else if(j===3){rect('#552719',x+101,y+119,52,29);rect('#552719',x+90,y+154,76,4);for(let n=0;n<3;n++)stroke('#fffbd4',3,x+115+13*n,y+113,x+109+13*n,y+101,x+114+13*n,y+92)}
   else if(j===6){
     g.save();g.translate(x+128,y+128)
     for(let i=0;i<6;i++)stroke('#66a3a5',3,-101,4+i*10,-39,-5+i*10,53,8+i*10,101,2+i*10)
     g.beginPath();g.ellipse(0,12,71,29,0,0,2*PI);g.fillStyle='#101921';g.fill()
     for(const s of [-1,1]){
       g.beginPath();g.arc(s*41,4,5,0,2*PI);g.fillStyle='#ffc15b';g.fill()
       stroke('#ffe4a3',3,0,20,s*24,16,s*56,19,s*92,33,s*101,48)
       stroke('#ffe4a3',2,s*49,15,s*78,10,s*99,-3)
     }
     g.restore()
   }else if(j===7){
     g.save();g.translate(x+128,y+132)
     for(let i=-4;i<=4;i++)stroke('#ffdc9d',2,i*21+10,-51,i*21-5,-29)
     g.rotate(-.43)
     stroke('#171d28',6,0,-23,0,42,6,50,16,50,21,42)
     g.beginPath();g.moveTo(-77,-41);g.quadraticCurveTo(0,47,77,-41)
     g.quadraticCurveTo(0,-6,-77,-41);g.fillStyle='#162c3b';g.fill()
     for(const s of [-1,1])stroke('#162c3b',3,0,0,s*21,-12,s*39,-36)
     g.restore()
   }
   else{
     for(let i=0;i<5;i++)stroke('#c1dcdf',3,x+25,y+166+i*6,x+72,y+151+i*6,x+181,y+173+i*6,x+229,y+159+i*6)
     if(j%2){rect('#e5e4d1',x+129,y+102,22,57);rect('#301d22',x+124,y+93,32,12);rect('#301d22',x+130,y+121,21,9)}
     else{stroke('#202e3a',11,x+75,y+136,x+101,y+153,x+154,y+153,x+175,y+136,x+77,y+136);stroke('#202e3a',4,x+126,y+136,x+126,y+83,x+150,y+102,x+126,y+102)}
   }
 })
 save(8)
 // Slatted bread racks and flour-dusted loaves in the back of the bakery.
 rect('#29170f')
 for(let j=0;j<5;j++){
   const y=95+96*j
   for(let i=0;i<64;i++)rect('#503020',16*i,y-77,13,70)
   for(let i=0;i<18;i++){
     g.save();g.translate(57*i+24,y-25-r()*6);g.rotate(r()*.52-.26)
     const loaf=g.createLinearGradient(-24,0,24,0)
     loaf.addColorStop(0,'#7c3e1a');loaf.addColorStop(.4,'#e1a153');loaf.addColorStop(1,'#993e17')
     g.beginPath();g.ellipse(0,0,18+r()*6,29+r()*13,0,0,2*PI);g.fillStyle=loaf;g.fill()
     for(let q=-14;q<22;q+=13)stroke('#ffd590',4,-12,q,9,q-7)
     g.restore()
   }
   rect('#8c4924',0,y-9,W,14);rect('#deb579',0,y-9,W,3)
   for(let i=0;i<4;i++)rect('#edcf98',256*i+82,y-8,43,16)
 }
 for(let x=0;x<W;x+=256){rect('#40261d',x,0,10,H);light(x+110,72,218,'#ffb35888')}
 save(9)
 // Three columns, two rows. Share the notebook's drawings without allocating
 // six more tiles in the already crowded sign array.
 const print=document.createElement('canvas')
 print.width=340;print.height=510
 flyers.forEach((id,i)=>{
   paperArt(id,print)
   g.drawImage(print,i%3*W/3,floor(i/3)*H/2,W/3,H/2)
 })
 save(10)
 // One sheet for the printed surfaces of Plaza's merchandise. Keep the
 // spines, confectionery, accessories and posters on separate UV bands.
 g.save()
 const ink=(str,x,y,w,font,col='#ffedc4')=>{
   g.font=font;g.textAlign='center';g.fillStyle=col;g.fillText(str,x,y,w)
 }
 const dot=(k,x,y,a,b=a)=>{
   g.fillStyle=k;g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);g.fill()
 }
 const colors=['#7b2030','#22454f','#deb576','#1b364c','#a7452a','#90a28a','#44384b','#dbcdb1']
 rect('#261d21')
 for(let j=0;j<4;j++)for(let x=256*j,i=0;x<256*j+246;i++){
   const w=min(256*(j+1)-x,10+floor(r()*13)),h=89+r()*36
   rect(colors[(i+j*3)%8],x,128-h,w-1,h);rect('#fff4',x+1,128-h,1.8,h)
   for(let d of [137-h,141-h,114,118])rect('#eebc7a',x+2,d,w-4,1)
   g.save();g.translate(x+w/2,69);g.rotate(-PI/2)
   ink(['ПРУССИЯ','БАЛТИКА','Сказки','Город','ЯНТАРЬ','ВОДА'][i%6],0,4,h-32,'bold 11px Georgia')
   g.restore();x+=w
 }
 for(let i=0;i<8;i++){
   const x=i*64
   rect(['#a11621','#f9e4b7','#5c3524','#095466','#dc8b56','#f1b995','#33334d','#930f36'][i],x,128,64,128)
   g.strokeStyle='#ffcd75';g.lineWidth=2;g.strokeRect(x+4,133,56,117)
   rect('#632622',x+3,156,58,18)
   ink(i%2?'POMATTI':'МАРЦИПАН',x+32,169,54,'bold 11px Georgia')
   dot('#f6d995',x+32,202,24,22);dot('#613627',x+32,202,21,19)
   for(let t of [-1,1]){
     g.save();g.translate(x+32+t*6,202);g.rotate(t*.49)
     dot('#cc7836',0,0,6,14);dot('#ffbc68',-2,0,2,11);g.restore()
   }
   ink('Königsberg',x+32,239,52,'italic 12px Georgia')
 }
 for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   const x=513+i*42.5,y=129+j*63
   rect('#e6e2d9',x,y,40,60);rect(i%3?'#1e2b3c':'#d85217',x,y,40,9)
   rect('#c2c2c2',x+16,y+2,9,3)
   if(i%2){
     rect(colors[(i+j)%8],x+9,y+12,23,37);dot('#11181a',x+14,y+17,3)
   }else{
     g.lineWidth=3;g.strokeStyle='#32313c';g.beginPath();g.arc(x+19,y+31,13,PI,2*PI);g.stroke()
     for(let k of [-1,1])dot('#2d3340',x+19+k*12,y+34,5,9)
   }
   rect('#232937',x+8,y+53,24,3)
 }
 for(let j=0;j<4;j++){
   g.save();g.translate(j*256,256);g.beginPath();g.rect(0,0,256,256);g.clip()
   const sky=g.createLinearGradient(0,0,0,256)
   sky.addColorStop(0,['#0f3b61','#59213b','#1c545a','#be541b'][j])
   sky.addColorStop(.58,['#8fc9d3','#ffb278','#f6cc92','#dfa957'][j])
   sky.addColorStop(1,'#0e2938');rect(sky)
   dot('#fff8d5',166,93,32)
   for(let k=0;k<3;k++){
     g.beginPath();g.fillStyle=['#486072','#324451','#172939'][k]
     for(let x=0;x<=258;x+=2)g.lineTo(x,136+k*23+18*sin(x*.02+k)+7*sin(x*.052+j)+r()*3)
     g.lineTo(256,256);g.lineTo(0,256);g.fill()
   }
   if(j===0||j===2){
     for(let i=0;i<16;i++){
       const x=i*18,y=160-r()*32
       rect('#233342',x,y,17,45);stroke('#422732',5,x,y,x+8,y-10,x+17,y)
       for(let v=0;v<3;v++)rect('#eabc6d',x+5+v*4,y+6,2,4)
     }
     rect('#192c3b',64,99,23,80);stroke('#192c3b',6,64,99,76,53,86,99)
     dot('#ffca7b',75,112,5)
     for(let i=0;i<70;i++)rect('#ffe6b666',r()*256,180+74*r(),r()*25,1)
   }else if(j===1){
     for(let i=0;i<24;i++){
       const x=r()*256,y=176+r()*82
       for(let t=0;t<6;t++)stroke('#121d28',3,x-3-t*2,y-46+t*6,x,y-60+t*6,x+3+t*2,y-46+t*6)
     }
   }else{
     for(let i=0;i<17;i++){
       const x=r()*256,y=60+r()*190
       dot('#842e1a',x,y,30);dot(i%2?'#f8ae25':'#df5f22',x,y-3,28)
       dot('#fff1aa99',x-11,y-15,7,4);dot('#465721',x+7,y-28,16,6)
     }
   }
   ink(['ПОРТ','СНЕГ','ОТЛИВ','ФРУКТЫ'][j],128,41,207,'bold 35px Oswald, sans-serif','#fff5dc')
   g.restore()
 }
 g.restore();save(11)
 // One mip chain for boxwood, two edge sprays and a ribbed blade.
 // Keep the leafy mass opaque. Only short shoots at the perimeter use
 // the same cutout path as the winter trees, including their shadows.
 const bud=rng(29117)
 function shoot(x,y,a,l,brightness){
   const u=sin(a),v=-cos(a)
   stroke('#584c32',l*.054,x,y,x+l*u,y+l*v)
   for(let j=0;j<9;j++){
     const side=j%2?1:-1,b=a+side*(.35+.79*bud()),w=l*(.19+.13*bud())
     const d=l*(.14+j*.1),X=x+d*u+w*.6*sin(b),Y=y+d*v-w*.6*cos(b)
     const k=brightness*(.48+.38*bud()+j*.026)
     g.fillStyle='rgb('+floor(185*k)+','+floor(224*k)+','+floor(163*k)+')'
     g.beginPath();g.ellipse(X,Y,w,w*.49,b-PI/2,0,PI*2);g.fill()
     stroke('#eefbd366',w*.15,X-w*.77*sin(b),Y+w*.77*cos(b),X+w*.84*sin(b),Y-w*.84*cos(b))
   }
 }
 g.save();g.beginPath();g.rect(0,0,512,512);g.clip()
 rect('#344435')
 for(let j=0;j<720;j++){
   const x=bud()*552-20,y=bud()*552-20,a=bud()*5-2.5
   shoot(x,y,a,27+bud()*46,.55+bud()*.65)
 }
 g.restore()
 for(let j=0;j<2;j++){
   const x=640,y=256*j
   g.save();g.beginPath();g.rect(517,y+4,246,248);g.clip()
   for(let i=0;i<17;i++){
     const a=(i%2?1:-1)*bud()*1.04,l=62+bud()*59
     const X=x+sin(a)*(.56*l),Y=y+214-bud()*72
     stroke('#524830',5,x,y+252,X,Y)
     shoot(X,Y,a,l,.72+bud()*.47)
     if(j&&i%3===0)stroke('#eef6fbdf',7,X-11,Y-16,X+4,Y-21,X+15,Y-19)
   }
   g.restore()
 }
 // The midrib is registered to the crease of the folded mesh.
 const green=g.createLinearGradient(768,0,1024,0)
 for(const [t,k] of [[0,'#a4ad7e'],[.46,'#e0e9c5'],[.5,'#b3c189'],[.53,'#849265'],[1,'#d7e4c4']])green.addColorStop(t,k)
 rect(green,768,0,256,512)
 for(let i=0;i<80;i++)for(let s of [-1,1]){
   const y=i*9+bud()*6
   stroke(i%4?'#213a1b29':'#f0f7b875',1+bud()*2,896,y,896+s*58,y-36,896+s*128,y-121)
 }
 stroke('#dae8a6',5,896,512,896,0)
 save(12)
 gl.generateMipmap(target)
 gl.activeTexture(gl.TEXTURE0)
}

// Decode on approach. Only the renderer may commit these images to WebGL.
function decodePlate(source){
 const image=new Image(),plate={image}
 plate.ready=graphics.then(async files=>{
   const url=source(files)
   if(!url)return
   image.src=url
   await image.decode()
   plate.decoded=true
 }).catch(()=>{plate.failed=true}) // Retry failed files on another visit.
 return plate
}
let roomPlate
function preparePlate(id){
 if(!id||roomPlate?.id===id)return
 roomPlate=decodePlate(files=>location.protocol==='file:'?files.lighting?.[id]:'light-'+id+'.webp'+assetQuery)
 roomPlate.id=id
}
// Fixed 3x3 cache, with a one-texel border around each 192x176 metre
// section. A delayed decode can never overwrite a reassigned slot.
function streetCache(gl,program){
 const target=gl.TEXTURE_2D_ARRAY,slots=Array(9),index=new Float32Array(9).fill(-1)
 function array(name,unit,w,h,n,levels=1){
   gl.activeTexture(gl.TEXTURE0+unit)
   gl.bindTexture(target,gl.createTexture())
   gl.texStorage3D(target,levels,gl.RGBA8,w,h,n)
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,levels===1?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR)
   gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.uniform1i(gl.getUniformLocation(program,name),unit)
   gl.activeTexture(gl.TEXTURE0)
 }
 gl.useProgram(program)
 array('duskMap',14,770,706,9)
 array('elevations',15,1024,1024,4,11)
 const pages=gl.getUniformLocation(program,'pages[0]'),scans=gl.getUniformLocation(program,'scans'),motors=gl.getUniformLocation(program,'motors')
 let ready=false,parts=false,changed=true,lastX,lastZ
 graphics.then(async files=>{
   const images=await Promise.all(['weathering','casements','shops','motors'].map(async name=>{
     const image=new Image()
     image.src=files[name]
     try{await image.decode()}catch(e){
       if(name==='motors')return null
       throw e
     }
     return image
   }))
   if(images.some(i=>i&&(i.width!==1024||i.height!==1024)))return
   gl.activeTexture(gl.TEXTURE15)
   images.forEach((image,i)=>{
     if(!image)return
     gl.texSubImage3D(target,0,0,0,i,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,image)
   })
   gl.generateMipmap(target);gl.activeTexture(gl.TEXTURE0)
   parts=!!images[3];ready=changed=true
 }).catch(()=>{}) // Original procedural materials remain usable offline.
 function request(col,row){
   if(col<0||row<0||col>=6||row>=8)return
   const id=col+row*6,slot=col%3+(row%3)*3
   if(slots[slot]?.id===id)return
   slots[slot]?.image?.close?.()
   const ticket=slots[slot]={id}
   graphics.then(async files=>{
     if(slots[slot]!==ticket||!files.dusk?.[id])return
     const url=files.dusk[id]
     let image
     try{
       const source=await fetch(url)
       if(!source.ok||slots[slot]!==ticket)return
       image=await createImageBitmap(await source.blob(),{premultiplyAlpha:'none'})
     }catch{
       image=new Image()
       image.src=url
       try{await image.decode()}catch{return}
     }
     if(slots[slot]===ticket&&image.width===770&&image.height===706)ticket.image=image
     else image.close?.()
   })
 }
 return (x,z)=>{
   const u=floor((x+800)/192),v=floor((z+1024)/176)
   if(u!==lastX||v!==lastZ){
     lastX=u;lastZ=v
     request(u,v)
     for(let j=v-1;j<=v+1;j++)for(let i=u-1;i<=u+1;i++)request(i,j)
   }
   // One upload at most in any frame. The old metre grid covers misses.
   for(let i=0;i<9;i++){
     const slot=slots[i]
     if(!slot?.image)continue
     gl.activeTexture(gl.TEXTURE14)
     gl.texSubImage3D(target,0,0,0,i,770,706,1,gl.RGBA,gl.UNSIGNED_BYTE,slot.image)
     gl.activeTexture(gl.TEXTURE0)
     slot.image.close?.()
     slot.image=null;index[i]=slot.id;changed=true
     break
   }
   if(changed){
     gl.uniform1fv(pages,index);gl.uniform1i(scans,+ready);gl.uniform1i(motors,+parts)
     changed=false
   }
 }
}

function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false})
 if(!gl)throw Error('Для игры нужен WebGL 2. Включите аппаратное ускорение в браузере.')
 atlas=textures(gl)
 const header=`#version 300 es
 precision highp float;
 uniform vec3 eye,rightV,upV,front,man,aim;
 uniform vec2 size;
 uniform float t,fov,indoors,lamp,visibility,grainStrength,day,fire,macro;
 uniform vec4 lamps[8];uniform vec3 hues[8];
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
 `
 function program(vs,fs){
  let p=gl.createProgram()
  for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    let sh=gl.createShader(type);gl.shaderSource(sh,header+src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(p,sh)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return {p,u:Object.fromEntries('eye rightV upV front man aim size t fov indoors lamp visibility grainStrength day fire macro lamps hues joints lid'.split(' ').map(k=>[k,gl.getUniformLocation(p,k)]))}
 }
 const project=`vec4 project(vec3 v){vec3 a=v-eye;float d=dot(a,front);
 return vec4(dot(a,rightV)*fov*size.y/size.x,dot(a,upV)*fov,d*1.00035-.14,d);}`
 const film=`out vec4 outColor;
 vec3 sky(vec3 d){
  vec3 foggy=vec3(.216,.346,.413)+vec3(.154,.143,.137)*clamp(d.y*1.9+.3,0.,1.)+.105*max(0.,dot(d,vec3(-.72,.34,-.6)));
  vec3 lightDir=normalize(vec3(-.72,.135,-.6));
  float sun=max(0.,dot(d,lightDir));
  float haze=pow(sun,9.);
  foggy=mix(foggy,vec3(.785,.666,.577),.59*haze);
  foggy+=vec3(.276,.189,.096)*pow(sun,142.)-vec3(.082,.069,.061)*smoothstep(.15,.83,d.y);
  vec3 clear=mix(vec3(.96,.915,.841),vec3(.41,.686,.94),smoothstep(.0,.54,d.y));
  return mix(mix(mix(foggy,clear,day),vec3(.203,.076,.064),fire),vec3(.13,.135,.164),indoors);
 }
 vec3 film(vec3 c){
   vec2 p=gl_FragCoord.xy/size-.5;
   float n=hash(gl_FragCoord.xy+floor(t*24.)*15.);
   c=mix(c,vec3(dot(c,vec3(.24,.65,.11))),.045);
   c=(c-.28)*1.105+.269;
   c*=1.015-dot(p,p)*1.18;
   c+=vec3((n-.5)*grainStrength)*(1.-day*.68);
   return c;
 }`
 const cloud=`
 float cloudValue(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 vec3 stratus(vec3 d){
   vec2 p=d.xz*1.72/max(.04,d.y+.13)+vec2(.008*t,.004*t);
   mat2 rot=mat2(1.71,1.19,-1.19,1.71);
   float n=cloudValue(p)*.49;
   for(int i=1;i<5;i++){
    p=rot*p+vec2(.72,.167);
    n+=cloudValue(p)*(.48/exp2(float(i)));
   }
   float k=smoothstep(.03,.25,d.y)*(1.-day)*(1.-indoors);
   return sky(d)+vec3(.82,.89,1.)*k*(.125-.26*n);
 }`
 const sky=program(`void main(){gl_Position=vec4((gl_VertexID==1?3.:-1.),(gl_VertexID==2?3.:-1.),1.,1.);}`,film+cloud+`void main(){
 vec2 uv=2.*gl_FragCoord.xy/size-1.;vec3 dir=normalize(front*fov+uv.x*size.x/size.y*rightV+uv.y*upV);
 outColor=vec4(film(stratus(dir)),1.);}`)
 // Stabilise the light-space grid in world metres as the camera moves.
 const sunGrid=`
 // Share the outdoor depth target with the chest lamp. Perspective
 // projection from the light, independent of the third-person camera.
 vec4 torchClip(vec3 p){
   vec3 forward=normalize(aim),side=normalize(cross(forward,vec3(0.,1.,0.)));
   vec3 d=p-man;
   float z=dot(d,forward);
   return vec4(dot(d,side),dot(d,cross(side,forward)),1.00837*z-.20084,z);
 }
 uniform vec3 sunOrigin;
 const vec3 sunAxis=normalize(vec3(-.72,.59,-.60));
 vec3 sunClip(vec3 p){
   vec3 horizontal=normalize(cross(sunAxis,vec3(0.,1.,0.)));
   mat3 basis=mat3(horizontal,cross(horizontal,sunAxis),-sunAxis);
   vec3 centre=sunOrigin*basis;
   centre.xy=floor(centre.xy*32.)/32.;
   return (p*basis-centre)/vec3(32.,32.,94.);
 }`
 // Materials 325–329 are the stationary pipework, risers, wheel paint,
 // rotating hardware and stationary stem hardware, respectively.
 const mechanisms=`
 uniform vec4 joints[5];
 uniform vec3 lid;
 void articulate(inout vec3 p,inout vec3 n,float k){
   // The chest pin is parallel to X. Rotate the compressed normal with
   // the geometry in both the depth pass and the colour pass.
   if(k==332.||k==333.){
     float c=cos(lid.z),s=sin(lid.z);
     mat2 hinge=mat2(c,-s,s,c);
     p.yz=lid.xy+hinge*(p.yz-lid.xy);
     vec2 normal=hinge*vec2(n.y,(n.z-k)*2.5);
     n.yz=vec2(normal.x,k+.4*normal.y);
     return;
   }
   if(k<326.||k>329.)return;
   int i=clamp(int(round((p.x-joints[2].x)/.72))+2,0,4);
   vec4 joint=joints[i];
   if(k==327.||k==328.){
     float c=cos(joint.z),s=sin(joint.z);
     mat2 turn=mat2(c,-s,s,c);
     p.xy=joint.xy+turn*(p.xy-joint.xy);
     n.xy=turn*n.xy;
   }
   // The pipe flexes between the two fixed clamps.
   p.x+=joint.w*(1.-smoothstep(.38,.82,abs(p.y-joint.y)));
 }`
 const winterSun=program(sunGrid+mechanisms+`
 layout(location=0)in vec3 pos;layout(location=1)in vec3 color;layout(location=2)in vec3 uvw;
 out vec3 spray;
 void main(){
   float k=round(uvw.z);
   spray=vec3(uvw.xy,k-285.);
   vec3 p=pos,n=uvw;
   articulate(p,n,k);
   gl_Position=indoors>0.?torchClip(p):color.r>1.5||k==310.?vec4(2.,2.,2.,1.):vec4(sunClip(pos),1.);
 }`,`
 in vec3 spray;
 uniform highp sampler2DArray detailMap;
 void main(){
   if((spray.z==1.||spray.z==2.||spray.z==12.)&&texture(detailMap,spray).a<.32)discard;
 }`)
 const city=program(project+mechanisms+`
 layout(location=0)in vec3 pos;layout(location=1)in vec3 color;layout(location=2)in vec3 uvw;
 layout(location=3)in vec2 chart;
 out vec2 atlasUV;
 out vec3 v,c,tex;flat out int groundLayer;
 void main(){atlasUV=chart;v=pos;c=color;tex=uvw;groundLayer=int(c.r>1.5);if(groundLayer==1)c.r-=2.;
 // These smooth parts have no irradiance charts. Project the wear
 // coordinates before turning the wheel so the chips stay on its rim.
 if(round(uvw.z)>=325.&&round(uvw.z)<=334.){
   atlasUV=pos.xy+vec2(.73,-.59)*pos.z;
   if(round(uvw.z)==330.||round(uvw.z)==332.)
     atlasUV=pos.yz;
   articulate(v,tex,round(uvw.z));
 }
 if(round(uvw.z)== -2.){
   // Positive fractional codes distinguish the tiny moving particles and
   // candle halos from regular glow cards in the same additive pass.
   float radius=1.;
   if(uvw.z> -1.95){
     float phase=dot(pos,vec3(57.1,13.7,22.4));
     if(uvw.z> -1.85){
       v+=vec3(.062*sin(t*.71+phase),.096*sin(t*.45+phase),.053*cos(t*.62+phase));
       c*=smoothstep(.64,1.36,length(v-eye))*(.46+.33*sin(t*1.3+phase));
       tex.z=-2.0001;
     }else{
       radius=.87+.08*sin(t*8.+phase)+.055*sin(t*13.4+phase);
       c*=radius;tex.z=-2.0016;
     }
   }
   if(uvw.z< -2.35){
     float pixel=max(.00001,dot(v-eye,front)*2./(size.y*fov));
     // Keep the core legible at low resolution and in distant fixed shots.
     // The whole card stays at the depth of the item, including the halo.
     // Vary the rays, halo and scale. The pale core stays lit at the trough.
     // Use the attachment point so adjacent items shimmer out of phase.
     float pulse=.5+.5*sin(3.9*t+dot(pos,vec3(2.7,1.3,4.1)));
     c*=.77+.68*pulse*pulse;
     float radiusPx=clamp(min(size.x,size.y)*.026,11.,24.)*(1.+.11*pulse);
     v+=(uvw.x*rightV+uvw.y*upV)*clamp(.14,radiusPx*pixel,1.35*radiusPx*pixel);
   }else v+=(uvw.x*rightV+uvw.y*upV)*radius-front*.11;
 }
 if(round(uvw.z)==310.){
   vec3 tangent=uvw-vec3(0.,0.,310.);
   vec3 across=cross(tangent,front);
   float radius=length(tangent);
   float pixel=max(.00001,dot(v-eye,front)*2./(size.y*fov));
   v+=across*(max(radius,.66*pixel)/max(.000001,length(across)));
   tex=vec3(clamp(radius/pixel,0.,1.),0.,310.);
 }
 gl_Position=project(v);
 }`,film+cloud+sunGrid+viaduct.canopy+`
 in vec2 atlasUV;
 uniform highp sampler2D irradiance;
 uniform bool mapped;
 uniform float roomDim;
 in vec3 v,c,tex;flat in int groundLayer;
 uniform highp sampler2DArray tiles;
 uniform highp sampler2DArray duskMap,elevations;
 uniform float pages[9],fixedBulb[8];
 uniform bool scans,motors;
 uniform highp sampler2D faultMap,streetMap,tabby,roomField,finishes,pantry,silver;
 uniform vec4 silverRect;
 uniform float silverZ;
 uniform bool hasField;
 uniform float storey,blackout,lowest,powerFront;
 uniform highp samplerCube carMap;
 uniform vec4 carCentre;
 uniform highp sampler2DArray detailMap;
 uniform highp sampler2DShadow shadeMap;
 uniform bool sunOn;
 uniform vec4 wetLion;
 float torchVisibility(vec3 p,vec3 n){
   vec4 clip=torchClip(p);
   if(!sunOn||clip.w<=.1)return 1.;
   vec3 uv=.5+.5*clip.xyz/clip.w;
   float slope=1.-abs(dot(normalize(p-man),n));
   uv.z-=(.00023+.00072*slope)/clip.w;
   vec2 d=vec2(.00067,.00034);
   return .25*(texture(shadeMap,uv+vec3(d,0.))+texture(shadeMap,uv-vec3(d,0.))+
     texture(shadeMap,uv+vec3(d.y,-d.x,0.))+texture(shadeMap,uv-vec3(d.y,-d.x,0.)));
 }
 float shade(vec3 p,vec3 n){
   vec3 uv=sunClip(p);
   float weight=1.-smoothstep(.72,.99,max(abs(uv.x),abs(uv.y)));
   if(weight<=0.)return 0.;
   uv=uv*.5+.5;
   uv.z-=(.013+.026*(1.-abs(dot(sunAxis,n))))/188.;
   const vec2 d=vec2(.00039,.00018);
   float blocked=1.-.25*(texture(shadeMap,uv+vec3(d,0.))+
     texture(shadeMap,uv-vec3(d,0.))+texture(shadeMap,uv+vec3(d.y,-d.x,0.))+
     texture(shadeMap,uv-vec3(d.y,-d.x,0.)));
   return weight*blocked;
 }
 vec3 town(vec3 ray,vec3 p,float rough){
   vec2 uv=vec2(atan(ray.x,ray.z)*.159155+.003*(p.x+p.z),.548-.44*ray.y-.012*p.y);
   vec3 facade=textureLod(detailMap,vec3(uv,0.),rough).rgb;
   vec3 cloud=sky(ray)*(.56+.77*facade.g);
   return mix(facade*vec3(.82,.89,.98),cloud,smoothstep(.63,1.13,ray.y));
 }
 // Ray in metres behind the pane. Sideways motion changes the overlap
 // of the near display, pendants, rear wall and wooden floor independently.
 vec3 interior(vec2 uv,vec3 view,float width,float height,float seed,float layer){
   vec2 slope=view.xy/max(.12,view.z);
   vec2 origin=vec2((uv.x-.5)*width,uv.y*height);
   float ceiling=-.23,floorY=height+.12;
   float dz=clamp((view.y<0.?ceiling-origin.y:floorY-origin.y)/max(.001,abs(slope.y))*sign(view.y),0.,3.4);
   vec2 hit=origin+slope*dz;
   float x=hit.x+seed*3.1;
   vec3 shop=texture(detailMap,vec3(x*.158,(hit.y-ceiling)/(floorY-ceiling),layer)).rgb;
   if(dz<3.399){
     vec2 grid=vec2(x,dz);
     if(view.y<0.){
       vec2 tile=fract(grid*vec2(.89,1.4));
       vec2 bulb=tile-.5;
       shop=vec3(.47,.36,.25)*(.55+.45*smoothstep(.0,.014,min(tile.x,tile.y)));
       shop+=vec3(1.,.79,.52)*(.011/(.006+dot(bulb,bulb)));
     }else{
       shop=texture(tiles,vec3(grid*.41,8.)).rgb*vec3(.74,.49,.33);
     }
   }
   shop*=.72+.28*cos(x*3.7);
   vec2 near=origin+slope*.57;
   float f=near.y/height;
   vec3 goods=texture(detailMap,vec3(.37*near.x+seed,f*2.7-1.76,layer)).rgb;
   if(f>.65&&f<1.&&dz>.57)shop=goods*1.13;
   vec2 bulb=origin+slope*1.36;
   bulb.x=mod(bulb.x+seed,1.55)-.775;
   bulb.y-=.31;
   if(dz>1.36){
     if(abs(bulb.x)<.009&&bulb.y<0.)shop=vec3(.08);
     if(abs(bulb.x)<.165+.76*bulb.y&&bulb.y<0.)shop=vec3(.23,.105,.065);
     if(abs(bulb.x)<.16&&abs(bulb.y)<.022)shop=vec3(1.7,1.36,.91);
     shop+=vec3(1.,.63,.24)*(.017/(.021+dot(bulb,bulb)));
   }
   vec2 trim=min(uv,1.-uv)*vec2(width,height);
   return shop*smoothstep(.025,.056,min(trim.x,trim.y));
 }

 void main(){
  vec3 ray=v-eye;float dist=length(ray);vec3 dir=ray/max(dist,.001);float m=round(tex.z);
  // At minimum boom, clear the near plane of projecting trim and awnings.
  if(indoors==0.&&dist<.43&&distance(eye.xz,man.xz)<1.12)discard;
  if(groundLayer==1&&m!=-4.){
    float depthBand=textureLod(faultMap,(v.xz+vec2(800.,1024.))/vec2(1152.,1408.),0.).r;
    if(m==-7. ? depthBand>.84 : m==-6. ? depthBand<.17 : depthBand>.32)discard;
  }
  if(groundLayer==1&&abs(v.x+166.)<1.46&&v.z> -392.51&&v.z< -387.18&&abs(v.y-11.38)<.055&&m>=1.&&m<=3.)discard;
  float level=storey>0.?clamp(floor((v.y+.04)/storey),lowest,2.):0.;
  float groundY=indoors==0.?v.y-man.y+1.32:v.y-level*storey;
  bool dark=hasField&&v.y<blackout;
  bool emergency=dark&&blackout>0.&&distance(v,lamps[0].xyz)<.29;
  if(dark&&m== -1.&&!emergency)m=0.;
  float fog=smoothstep(.03,1.,dist/visibility);
  fog=mix(fog,1.-exp(-dist*1.68/visibility),indoors==0.?.37:.64);
  if(indoors==0.){
   float mist=texture(tiles,vec3((v.xz+v.y*.07)*.013+vec2(.004*t,.0),1.)).r;
   fog+=fog*(1.-fog)*((mist-.5)*.56+.42*exp(-abs(groundY)*.45));
   fog*=1.-.22*smoothstep(3.,16.,groundY)*(1.-smoothstep(.57,.98,dist/visibility));
  }
  fog=mix(fog,1.,smoothstep(.76,1.,dist/visibility));
  // A low layer of river fog hides the base of distant landmarks.
  if(visibility>180.)fog=mix(fog,1.,smoothstep(180.,228.,visibility)*smoothstep(102.,140.,dist)*(1.-smoothstep(.1,10.8,v.y)));
  fog=mix(fog,smoothstep(.57,1.,dist/visibility),day);
  if(m== -2.){
    if(tex.z< -2.35){
      vec2 p=abs(tex.xy);
      float d=length(p);
      float core=1.-smoothstep(.145,.26,d);
      float rays=(1.-smoothstep(.015,.117,min(p.x,p.y)))*(1.-smoothstep(.18,.95,d));
      float halo=exp(-5.6*d*d)*(1.-smoothstep(.72,1.,d));
      outColor=vec4((vec3(1.,.98,.88)*core+c*(1.12*rays+.51*halo))*(1.-fog),1.);
      return;
    }
    if(dark&&!emergency)discard;
    float z=length(tex.xy);
    float falloff=1.-smoothstep(.19,1.,z/max(.01,abs(tex.z+2.)*100.));
    outColor=vec4(c*(.39*exp(-z*3.1)+.72*exp(-z*11.))*(1.-fog)*falloff,1.);return;
  }
  if(m>=400.&&m<656.){
    outColor=vec4(texture(tiles,vec3(clamp(tex.xy,.003,.997),m-400.)).rgb,1.);
    return;
  }
  if(m==335.){
    // Unsynchronised monochrome CRTs. A line slips at the head of the
    // rolling band. Once in a while the noise resolves into a faint seal.
    vec2 p=tex.xy*2.-1.;
    float phase=t+c.r*23.,tick=floor(phase*25.);
    float lineY=floor(tex.y*182.);
    float drift=fract(tex.y-.32*phase);
    vec2 cell=vec2(floor(tex.x*226.+7.*exp(-drift*29.)),lineY);
    vec3 hash=fract(vec3(cell.xyx+tick*vec3(3.,7.,1.))*vec3(.1031,.103,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    float snow=fract((hash.x+hash.y)*hash.z);
    float tone=.153+.689*snow+.144*exp(-drift*13.)-.084*mod(lineY,2.);
    float signal=1.-smoothstep(.19,.429,abs(mod(phase,29.)-14.5));
    if(signal>0.){
      vec2 q=p*vec2(1.33,1.);
      q.x+=.018*snow;
      float radius=length(q);
      float sigil=min(abs(radius-.708),abs(radius-.63));
      float a=atan(q.y,q.x)+1.571;
      float phaseId=mod(floor(phase/29.)+floor(c.r*11.),3.);
      if(phaseId==2.){
        sigil=min(sigil,abs(abs(q.x)+abs(q.y)-.61));
        sigil=min(sigil,abs(length(q*vec2(.57,1.))-.23));
      }else{
        float triangle=cos(mod(a+1.0472,2.0944)-1.0472)*radius;
        sigil=min(sigil,abs(triangle-.302));
        if(phaseId==1.)sigil=min(sigil,abs(cos(mod(a,2.0944)-1.0472)*radius-.302));
      }
      sigil=min(sigil,min(abs(radius-.159),max(abs(q.x),abs(q.y)-.45)));
      tone=mix(tone,.095+.184*snow+.691*(1.-smoothstep(.017,.048,sigil)),signal);
    }
    float mask=1.-smoothstep(.916,1.07,dot(p*p,p*p));
    vec3 phosphor=vec3(.696,.865,.972)*tone*(1.-.19*dot(p,p));
    outColor=vec4(film(mix(vec3(.096,.117,.127),phosphor,mask)),1.);return;
  }
  if(m==336.){
    // Flood water in Europa. World-space waves keep the highlights
    // continuous over the crest and on the puddles left on each rail.
    vec2 g=textureLod(tiles,vec3(v.xz*.64+vec2(.031,-.117)*t,1.),2.).rg-.5;
    vec2 ripple=.07*sin(v.zx*vec2(16.,7.)+g*3.+t*vec2(3.7,-2.8))+.17*g;
    vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
    vec3 r=reflect(dir,n);
    float edge=pow(1.-abs(dot(dir,n)),3.);
    vec3 pool=mix(vec3(.032,.096,.112),vec3(.236,.402,.427),edge);
    vec2 p=v.xz+r.xz*(2.68-(v.y+52.))/max(.05,abs(r.y));
    float glow=exp(-6.*min(abs(p.y+2.86),min(abs(p.y+7.42),abs(p.y+10.85))));
    pool+=vec3(.53,.81,.82)*glow*(1.-smoothstep(.94,1.64,abs(p.x)));
    pool+=vec3(.44,.082,.041)*exp(-1.9*abs(p.x))*(1.-smoothstep(0.,2.,abs(p.y+10.9)));
    pool+=vec3(.07,.12,.133)*smoothstep(.1,.39,g.x+g.y);
    outColor=vec4(film(pool),1.);return;
  }
  if(m==324.){
    vec3 n=normalize(vec3(tex.xy,(tex.z-m)*2.5));
    float glint=pow(abs(dot(n,normalize(vec3(.55,0.,.84)))),14.);
    float edge=pow(1.-abs(dot(n,dir)),2.);
    float bead=textureLod(tiles,vec3(v.x*5.,v.y*2.7+t*2.6,1.),2.).r;
    vec3 water=mix(vec3(.153,.212,.221),vec3(.58,.68,.67),bead);
    water+=vec3(.68,.81,.94)*(.71*glint+.8*edge);
    outColor=vec4(film(water),1.);return;
  }
  if(m==323.){
    // Local coordinates on the rising waterline. The stream and last
    // waves die away independently, leaving the window in the surface.
    vec2 p=tex.xy,offset=p-vec2(0.,.046);
    float r=length(offset),depth=clamp((v.y-.991)*7.,0.,1.);
    vec2 u=offset/max(r,.001);
    vec2 noise=textureLod(tiles,vec3(p*1.42+vec2(.04,-.11)*t,1.),2.6).rg-.5;
    float phase=126.*r-18.*t+noise.x*1.7;
    vec2 slope=u*(cos(phase)+.41*sin(phase*1.64))*.126*exp(-5.*r)*c.r;
    slope+=noise*(.018+c.r*(.043+.52*exp(-23.*r)));
    vec3 n=normalize(vec3(slope.x,1.,slope.y)),R=reflect(dir,n);
    float d=length(p+.039*depth*dir.xz+slope*.071);
    float waste=(1.-smoothstep(.049,.06,d))*(1.-smoothstep(.09,.73,depth));
    float edge=pow(pow(abs(p.x/.396),4.8)+pow(abs(p.y/.283),4.8),1./4.8);
    vec3 pool=mix(vec3(.54,.56,.47),vec3(.113,.25,.251),depth);
    pool*=.78+.22*smoothstep(-.22,.11,p.y)-.36*smoothstep(.79,1.,edge);
    pool*=1.-waste*(.42+.47*(1.-smoothstep(.036,.039,d)));
    vec2 windowUV=R.xz/max(.01,R.y);
    float pane=(1.-smoothstep(.47,.64,abs(windowUV.x+.38)))*smoothstep(-1.5,-1.23,windowUV.y);
    pane*=smoothstep(.009,.058,abs(windowUV.x+.34))*smoothstep(.008,.066,abs(windowUV.y+.89));
    pool+=vec3(.42,.58,.68)*pane*(.28+pow(1.-abs(dot(n,dir)),2.));
    pool+=vec3(.87,.75,.53)*(.38*exp(-32.*abs(windowUV.y+.68))+.13*exp(-13.*abs(windowUV.y+.63)));
    pool+=vec3(.69,.85,.82)*(c.g*exp(-r*36.)*(.6+noise.x)+.33*exp(-119.*abs(edge-.958)));
    outColor=vec4(film(pool),1.);return;
  }
  if(m==312.){
    vec4 fur=texture(tabby,tex.xy,-.27);
    if(fur.a<.32)discard;
    // A slow blink. Overlapping lids cover the irises without stretching
    // the whiskers, brow or silhouette of the face.
    float blink=1.-smoothstep(.04,.19,abs(mod(t,5.1)-2.55));
    if(blink>0.){
      bool rightEye=tex.x>.39;
      vec2 p=tex.xy-(rightEye?vec2(.478,.196):vec2(.323,.187));
      p.y+=p.x*(rightEye?.083:-.12);
      float rim=1.-smoothstep(.86,1.13,length(p/vec2(rightEye?.04:.029,.018)));
      float lid=smoothstep(.018*(1.-blink),.018*(1.-blink)+.002,abs(p.y)+.0018);
      vec3 hair=texture(tabby,tex.xy-vec2(.002,.042)).rgb;
      hair*=.54+.42*smoothstep(.001,.006,abs(p.y));
      fur.rgb=mix(fur.rgb,hair,lid*rim);
    }
    vec3 coat=fur.rgb*c*(.64+.31*smoothstep(0.,.65,1.-tex.y));
    outColor=vec4(film(mix(coat,sky(dir),fog)),1.);return;
  }
  if(m== -9.){
    float noise=texture(tiles,vec3(tex.xy*.83+vec2(.21,-.37)*t,1.)).g;
    float foglet=1.-smoothstep(.06,.43+.14*noise,length(tex.xy-.5));
    outColor=vec4(.8,.87,.94,.235*c.r*foglet*(1.-fog));return;
  }
  if(m== -8.){
    // One blended sheet per window. Derive the plane from world positions
    // so the driver's door reflects correctly through its entire swing.
    vec3 n=normalize(cross(dFdx(v),dFdy(v)));
    vec3 r=reflect(dir,n);
    bool rail=c.r>.65;
    vec2 uv=tex.xy;
    float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
    float salt=texture(tiles,vec3(uv*vec2(4.,.52),1.)).g;
    float rim=(1.-smoothstep(.0,.081,edge))*(.21+salt);
    float frost=smoothstep(.86,1.08,uv.y+salt*.142)*.46+rim*.38;
    float drops=0.;
    if(dist<8.){
      vec2 g=uv*vec2(79.,62.);
      vec2 bead=fract(g)-.18-.64*vec2(hash(floor(g)),hash(floor(g)+27.));
      drops=(1.-smoothstep(.055,.185,length(bead)))*step(.87,hash(floor(g)+3.))*(1.-smoothstep(3.,8.,dist));
    }
    vec3 env=town(r,vec3(v.x,groundY,v.z),.56+frost);
    if(!rail&&carCentre.w>.5&&length(v-carCentre.xyz)<3.05){
      vec4 hit=textureLod(carMap,r,.61+frost);
      env=mix(env,hit.rgb,hit.a);
    }
    float fres=pow(max(0.,1.-abs(dot(dir,n))),3.);
    vec3 sheen=env*(.56+.43*fres)+vec3(.023,.055,.075)+frost*vec3(.32,.384,.42)+drops*.24;
    float alpha=(rail?.248:.396)+.52*fres+frost*.67+drops*.23;
    outColor=vec4(film(mix(sheen,sky(dir),fog)),min(.94,alpha+.6*fog));return;
  }
  // Motor atlas, row-major from 350. 359..361 reuse the three
  // reflectors with a powered filament behind the fluted lens.
  if(m>=350.&&m<=361.){
    bool on=m>=359.;
    float part=on?m-356.:m-350.;
    vec2 uv=tex.xy;
    vec2 sheet=(vec2(mod(part,3.),floor(part/3.))+.009+.982*uv)/3.;
    vec3 detail=motors?texture(elevations,vec3(sheet,3.),-.32).rgb:vec3(.61);
    vec3 n=normalize(cross(dFdx(v),dFdy(v)));
    vec3 ray=reflect(dir,n);
    float facing=abs(dot(dir,n));
    vec3 col=c*detail*(vec3(.49,.57,.66)+.37*day+.24*max(n.y,0.));
    if(part<6.){
      float radius=length(uv-.5)*2.;
      float gleam=pow(max(0.,dot(ray,normalize(vec3(-.69,.45,.61)))),22.);
      col+=detail*(.12+.14*facing+gleam*.47)+vec3(.04,.053,.063)*radius;
      if(on){
        float fall=1.-smoothstep(.08,.99,radius);
        col+=c*((.228+.43*detail)*fall+1.16*pow(fall,6.));
      }
    }else if(part==6.)col+=detail*c*.59;
    else if(part==8.)col+=vec3(.118,.089,.073)+detail*.22;
    outColor=vec4(film(mix(col,sky(dir),fog)),1.);return;
  }
  if(m== -3.&&tex.x<0.){
    float side=smoothstep(.0,.14,min(-tex.x,tex.x+1.));
    outColor=vec4(c,.62*(1.-tex.y)*(1.-tex.y)*side*(1.-fog));return;
  }
  if(m== -3.&&tex.x>1.5){
    float h=tex.y;
    float width=.116+.089*smoothstep(.15,.43,h)-.091*smoothstep(.67,.84,h);
    float edge=abs(tex.x-2.5)-width;
    float silhouette=(1.-smoothstep(-.075,.119+.18*h,edge))*smoothstep(.0,.17,h)*(1.-smoothstep(.61,1.,h));
    outColor=vec4(.036,.041,.063,c.r*silhouette*(1.-fog));return;
  }
  if(m== -3.){outColor=vec4(c,.76*(1.-fog)*(1.-smoothstep(.05,.5,length(tex.xy-.5))));return;}
  if(m==310.){
    float cover=.54+.46*smoothstep(.02,.77,tex.x);
    vec3 bark=c*(vec3(.39,.46,.54)+day*.32);
    outColor=vec4(film(mix(sky(dir),bark,cover*(1.-fog))),1.);
    return;
  }
  if(m==289.||m==290.||m==293.){
    vec3 paper=texture(detailMap,vec3(tex.xy,m==289.?7.:m==293.?10.:8.),-.57).rgb;
    outColor=vec4(film(mix(paper*(m==289.?.57:m==293.?.71:1.04),sky(dir),fog)),1.);
    return;
  }
  if(m==286.||m==287.||m==297.){
    vec4 spray=texture(detailMap,vec3(tex.xy,m-285.),-.48);
    if(spray.a<mix(.48,.16,smoothstep(8.,43.,dist)))discard;
    vec3 limb=spray.rgb*c*(vec3(.69,.76,.84)+day*.31);
    outColor=vec4(film(mix(limb,sky(dir),fog)),1.);
    return;
  }
  vec3 st=tex;
  if((m>=257.&&m<=273.)||(m>=281.&&m<=288.)||m==292.)st.z=0.;
  // Concrete flags measured in metres, with lighter worn lips and dirty joints.
  bool sidewalk=m==291.;
  if(sidewalk){m=2.;st.z=2.;}
  if(m==2.||m==6.||m==21.||m==8.||m==23.)st.xy=1.-abs(mod(st.xy,2.)-1.);
  if(m==7.||m==37.)st.xy*=vec2(2.1,1.53);
  if(m==3.)st.xy=v.xz*.247;
  bool smoothPart=m>=300.;
  vec3 surface=m==274.?texture(detailMap,vec3(tex.xy,12.),-.24).rgb:smoothPart?vec3(.959):texture(tiles,st,m>=28.?-1.25:-.38).rgb;
  vec3 albedo=c*(m<0.?vec3(1.):surface);
  // The nine scans are projected in metres so grout lines cross wall joints.
  if(m>=261.&&m<=269.){
    float cell=m-261.;
    vec2 uv=cell<3.||cell==6.||cell==7.?v.xz:vec2(v.x+v.z,-v.y);
    uv/=cell==3.?1.08:cell==1.?1.32:cell==2.?1.81:cell==5.?1.38:2.06;
    if(cell==3.)uv.y*=365./418.;
    if(cell==1.)uv.x*=408./418.;
    vec2 tile=1.-abs(mod(uv,2.)-1.);
    vec2 region=vec2(mod(cell,3.),floor(cell/3.));
    vec2 size=cell==3.?vec2(.988,.866):cell==1.?vec2(.974,.988):vec2(.988);
    surface=texture(finishes,(region+.006+tile*size)/3.,-.36).rgb;
    albedo=c*surface*1.14;
    if(cell==2.){
      vec2 border=min(tex.xy,1.-tex.xy);
      float band=min(border.x,border.y);
      if(band<.039)albedo*=vec3(.39,.46,.54)+.73*step(.41,cos(379.*band));
    }
  }
  if(m==275.)albedo=texture(detailMap,vec3(tex.xy,13.),-.5).rgb*vec3(.86,.76,.71);
  if(m==272.)albedo=c*texture(detailMap,vec3(tex.xy,11.),-.5).rgb*1.22;
  if(m==273.){
    // Suspended ceiling panels and their narrow metal seams, in world metres.
    vec2 grid=v.xz/.6;
    vec2 line=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.0001));
    float edge=1.-smoothstep(.0,.9,min(line.x,line.y));
    albedo=c*(.96-.24*edge+.065*hash(floor(grid)));
  }
  if(m==270.){
    vec3 goods=textureSize(pantry,0).x>1?texture(pantry,tex.xy,-.54).rgb:texture(detailMap,vec3(tex.xy,4.)).rgb;
    albedo=c*goods*1.13;
  }
  if(m==271.){
    vec2 edge=min(tex.xy,1.-tex.xy);
    float dirt=texture(tiles,vec3(tex.xy*vec2(1.7,.49),1.)).g;
    float tarnish=(1.-smoothstep(.0,.091,min(edge.x,edge.y)))*(.11+.58*dirt);
    vec3 glass=vec3(.27,.34,.36)+.12*tex.y;
    if(abs(v.z-silverZ)<.005){
      vec3 image=texture(silver,(v.xy-silverRect.xy)*silverRect.zw).rgb;
      glass=mix(glass,image*vec3(.91,.97,.99),.91);
    }
    glass+=.106*(dirt-.5)+.055*smoothstep(.86,1.,tex.y);
    outColor=vec4(film(mix(glass,vec3(.143,.118,.08),tarnish)),1.);
    return;
  }
  if(m==257.){
    vec2 p=v.xz*2.85;
    vec2 edge=.5-abs(fract(p)-.5);
    float seam=smoothstep(.003,.026,min(edge.x,edge.y));
    float stone=texture(tiles,vec3(v.xz*.78,21.)).r;
    vec3 clay=mix(vec3(.86,.82,.72),vec3(.31,.41,.39),step(.86,hash(floor(p))));
    clay=mix(vec3(.25,.33,.31),clay,smoothstep(.122,.141,edge.x+edge.y));
    albedo=c*mix(vec3(.22),clay,seam)*(.61+stone*.55);
  }
  if(m==258.){
    vec2 p=vec2(v.x+v.z,v.y)*vec2(4.4,3.8);
    vec2 f=abs(fract(p)-.5);
    float d=abs(f.x+f.y-.43);
    float leaves=smoothstep(.13,.21,length(f*vec2(1.6,1.))+.043*cos(f.y*29.));
    float paper=texture(tiles,vec3(v.xz+v.y*.17,6.)).r;
    albedo=c*(.48+.38*paper+.14*leaves-.153*(1.-smoothstep(.012,.036,d)));
  }
  if(m==259.){
    vec2 edge=.5-abs(tex.xy-.5);
    float border=min(edge.x,edge.y);
    vec2 p=abs(fract(v.xz*2.18)-.5);
    float knot=abs(p.x+p.y-.44);
    float dye=texture(tiles,vec3(v.xz*1.14,5.)).r;
    vec3 fibre=mix(vec3(.54,.158,.09),vec3(.88,.606,.33),1.-smoothstep(.017,.05,knot));
    if(border<.097)fibre=mix(vec3(.135,.212,.232),vec3(.853,.68,.39),step(.68,cos(border*157.)));
    albedo=fibre*(.59+.69*dye);
  }
  if(m==260.){
    vec2 p=tex.xy;
    vec3 town=mix(vec3(.137,.202,.287),vec3(.46,.606,.65),p.y);
    float roof=.36+.23*hash(vec2(floor(p.x*4.),9.));
    vec2 pane=fract(p*vec2(17.,14.));
    if(p.y>roof){
      town*=.62;
      if(pane.x>.26&&pane.y>.32&&hash(floor(p*vec2(17.,14.)))>.87)town+=vec3(.61,.39,.2);
    }
    float ice=texture(tiles,vec3(p*vec2(1.61,.55),3.)).r;
    float rim=length(p-.5)+.22*ice;
    town+=vec3(.31,.392,.423)*smoothstep(.415,.77,rim);
    for(int i=1;i<=2;i++){
      float k=float(i);
      vec2 flake=(p+vec2(.012*sin(t*.71+p.y*7.),-t*.077*k))*24.*k;
      float dust=hash(floor(flake));
      town+=vec3(.36)*(1.-smoothstep(.015,.115,length(fract(flake)-vec2(.22+dust*.61,dust))))*step(.81,dust);
    }
    outColor=vec4(film(mix(town,sky(dir),fog)),1.);return;
  }
  if(sidewalk){
    vec2 p=tex.xy;
    vec2 d=.5-abs(fract(p)-.5);
    float grout=min(d.x,d.y),aa=max(.001,fwidth(grout)*.65);
    float seam=smoothstep(.005-aa,.005+aa,grout);
    float stone=.885+.09*hash(floor(p));
    float speck=texture(tiles,vec3(v.zx*.913,1.)).g;
    float frost=texture(tiles,vec3(v.xz*.169,3.)).g;
    float stain=texture(tiles,vec3(v.xz*.56,21.)).r;
    surface=vec3(stone*(.36+.38*speck+.37*frost+.22*stain)*(.57+.43*seam));
    surface+=.113*seam*(1.-smoothstep(.007,.017,grout));
    albedo=c*surface;
  }
  if(m==288.){
    if(length(tex.xy-.5)>.49)discard;
    albedo=texture(detailMap,vec3(tex.xy,6.)).rgb;
  }
  if(groundLayer==1 && (m==1.||m==281.)){
    vec2 uv=vec2(dot(v.xz,vec2(.082,-.036)),dot(v.xz,vec2(.072,.164)));
    uv.y=1.-abs(mod(uv.y,2.)-1.);
    vec3 tar=texture(detailMap,vec3(uv,5.)).rgb;
    float grit=texture(tiles,vec3(v.zx*.88,1.)).g;
    if(m==281.){
      if(grit*.52+tar.r*.48<.438)discard;
      albedo*=.18+.59*tar+.52*grit;
    }else{
      albedo=mix(albedo,c*vec3(.61,.604,.599),.56)*(.08+tar*1.14+.45*grit);
    }
  }
  vec3 pools=vec3(0.);
  float localMap=0.;
  float streetAO=1.;
  if(groundLayer==1 && m>=1. && m<=3.){
    vec2 grid=(v.xz+vec2(800.,1024.))/vec2(192.,176.);
    vec2 cell=floor(grid);
    int slot=int(dot(mod(cell,3.),vec2(1.,3.)));
    if(all(greaterThanEqual(cell,vec2(0.)))&&all(lessThan(cell,vec2(6.,8.)))&&
       pages[slot]==cell.x+6.*cell.y){
      vec2 uv=(fract(grid)*vec2(768.,704.)+1.)/vec2(770.,706.);
      vec4 field=textureLod(duskMap,vec3(uv,float(slot)),0.);
      streetAO=.19+.81*field.a;
      pools=field.rgb*(1.-day)*(1.79-.55*smoothstep(.35,.91,field.r));
      localMap=1.;
    }else{
      vec4 baked=textureLod(streetMap,grid/vec2(6.,8.),0.);
      pools=baked.rgb*(1.-day);
      streetAO=1.-.49*baked.a;
    }
    albedo*=streetAO;
  }
  if(indoors==0. && m==3. && groundY<.16){
   vec3 drift=texture(tiles,vec3(v.zx*.057,3.)).rgb;
   albedo=mix(albedo,c*drift,.32);
  }
  if(groundLayer==1 && (m==1.||m==2.||m==3.)){
    vec3 fields=textureLod(faultMap,(v.xz+vec2(800.,1024.))/vec2(1152.,1408.),0.).gba;
    if(m==3.){
      vec3 mud=texture(tiles,vec3(v.zx*.377,1.)).rgb;
      float grain=texture(tiles,vec3(v.xz*.87,23.)).r;
      float thaw=smoothstep(.636,.979,grain*.39+mud.g*.64+surface.g*.46);
      vec3 turf=mix(vec3(.36,.28,.21),vec3(.391,.448,.264),smoothstep(.2,.62,grain));
      vec3 lawn=mix(turf*(.44+mud+grain*.34),albedo,.09+.87*thaw);
      albedo=mix(albedo,lawn,fields.r);
      albedo=mix(albedo,mud*vec3(.85,.788,.727),fields.b*(1.-.72*thaw));
    }
    albedo*=1.-.69*fields.g;
  }
  // The missing watch. A long signal followed by a group of three.
  if(m== -5.){
   float beat=mod(t,8.);
   float glow=1.-smoothstep(.59,.71,abs(beat-1.));
   if(beat>2.&&beat<4.4)glow=1.-smoothstep(.12,.21,abs(mod(beat-2.,.8)-.4));
   albedo*=.28+glow*2.7;
  }
  if(m==-4.||m==-6.||m==-7.){
    vec2 plane=v.xz*.52+vec2(.11,.79)*v.y;
    float grit=texture(tiles,vec3(plane,1.)).g;
    float coarse=texture(tiles,vec3(plane*vec2(.63,1.1),21.)).g;
    // Exposed aggregate. Break the courses along the wall and carry the
    // fracture lines over the asphalt lip, independent of the mesh seams.
    vec2 bed=v.xz*mat2(.81,.59,-.59,.81)+vec2(.19,1.21)*v.y;
    vec2 deform=texture(tiles,vec3(bed*.123,1.)).rg;
    vec2 shale=vec2(dot(v.xz,vec2(.32,.23)),v.y*2.7+.036*v.z-.043*v.x);
    vec2 fissure=bed*.71+.19*deform+.058*vec2(coarse,grit);
    float joint=abs(fract(fissure.x-.44*abs(fract(fissure.y*.84)-.5)+.46*sin(fissure.y*1.6)+.27*sin(fissure.x*1.7+fissure.y))-.5);
    float layer=abs(fract(shale.y+.47*deform.g+.21*coarse+.09*grit)-.5);
    float flint=texture(tiles,vec3(bed*1.79,2.)).r;
    float seam=(1.-smoothstep(.006,.026,joint))*(1.-smoothstep(8.,23.,dist));
    float veins=(1.-smoothstep(.012,.075,layer))*(1.-smoothstep(-.41,.03,groundY));
    albedo*=.09+grit*.67+coarse*.86+flint*.52;
    albedo*=1.-.69*seam-.29*veins;
    albedo+=vec3(.14,.125,.11)*smoothstep(.58,.88,flint)*smoothstep(-2.,-.3,groundY);
    fog*=mix(.12,1.,smoothstep(-2.9,-.08,groundY));
  }
  float puddle=0.;
  vec3 col=albedo;
  if(m>=0.){
   vec3 norm=normalize(cross(dFdx(v),dFdy(v)));
   if(smoothPart)norm=normalize(vec3(tex.xy,(tex.z-m)*2.5));
   if(scans&&indoors==0.&&abs(norm.y)<.2&&(m==6.||m==7.||m==21.)){
     // Project in metres along the wall. Mirror the edges of each swatch.
     vec2 wall=vec2(dot(v.xz,vec2(norm.z,-norm.x)),-v.y);
     bool brick=m==7.;
     float worn=step(.49,c.r-c.b+.4);
     vec2 cell=brick?vec2(1.,0.):m==21.?vec2(0.,1.):vec2(worn);
     vec2 grain=wall/(brick?vec2(3.21,2.25):vec2(3.34,3.83));
     vec2 uv=1.-abs(mod(grain,2.)-1.);
     vec3 scan=texture(elevations,vec3((cell+.012+.976*uv)*.5,0.),-.36).rgb;
     float rain=texture(tiles,vec3(wall*vec2(.21,.036),1.)).g;
     vec3 base=brick?scan*mix(c,vec3(1.),.66)*1.28:scan*c*1.12;
     albedo=mix(base,albedo,brick?.13:.21)*(.76+.46*rain);
     surface=scan;
   }
   if((m>=261.&&m<=269.)||m==7.||m==2.||m==6.||m==8.||m==21.||m==23.||m==25.){
    float bump=dot(surface,vec3(.23,.48,.29));vec3 du=dFdx(v),dv=dFdy(v);
    vec3 n=normalize(norm-(normalize(du)*dFdx(bump)+normalize(dv)*dFdy(bump))*.77);
    norm=mix(norm,n,.72*(1.-smoothstep(3.,21.,dist)));
   }
   float incidence=max(dot(norm,vec3(-.49,.77,-.4)),0.);
   float ao=mix(.69,1.,smoothstep(0.,1.45,groundY));
   if(norm.y>.8)ao=1.;
   if(m==6.||m==7.||m==23.)ao*=mix(.71,1.,smoothstep(.2,1.6,groundY));
   bool glazing=(m>=29.&&m<=36.);
   if(m==12.||m==16.||m==27.||glazing)ao*=1.31;
   vec3 lit=mix(vec3(.418,.54,.625)+vec3(.315,.272,.211)*incidence,vec3(.39,.42,.49)+.13*incidence,indoors)*ao;
   lit+=day*(vec3(.45,.384,.26)+incidence*.23);
   lit*=mix(vec3(1.),vec3(.61,.39,.45),fire);
   float refl=0.;
   if((glazing||m==12.||m==16.||m==17.||m==27.)&&indoors==0.){
     vec3 ray=reflect(dir,norm);
     float skyline=smoothstep(.04,.31,ray.y+.09*sin(dot(ray.xz,vec2(33.,21.))));
     float fres=pow(1.-clamp(abs(dot(dir,norm)),0.,1.),3.);
     refl=(.032+.21*skyline+.19*fres)*(m==12.?.47:1.);
   }
   if(m==1.||m==2.||m==4.){
    float wet=texture(tiles,vec3(v.xz*.094,1.)).r;
    refl=clamp(1.+dir.y,0.,1.)*(.018+smoothstep(.42,.85,wet)*.31);
    if(m==1.)albedo*=.69+smoothstep(.62,.95,wet)*.45;
    if(m==4.){refl=.17+.42*texture(tiles,vec3(v.xz*.23+vec2(.008*t,.014*t),4.)).r;albedo*=.58;}
   }
   if(m==8.&&norm.y>.83&&groundY<.14&&indoors==0.){
    float damp=texture(tiles,vec3(v.xz*.19,1.)).g;
    refl=pow(clamp(1.+dir.y,0.,1.),2.)*(.07+.33*smoothstep(.35,.76,damp));
    albedo*=.81;
   }
   // Depressions fill before the surrounding slush. Two scales in world
   // coordinates keep the waterline continuous across pavement seams.
   if(indoors==0. && norm.y>.78 && groundY<.3 && (m==1.||m==2.||m==8.)){
     vec2 wetUV=v.xz*mat2(.081,.059,-.059,.081);
     float wetPatch=texture(tiles,vec3(wetUV,1.)).g;
     float grain=texture(tiles,vec3(v.zx*.57,1.)).r;
     float pool=.73*wetPatch+.27*grain+.07*sin(v.x*1.36+v.z*1.65+grain*3.);
     puddle=(sidewalk?.34:1.)*smoothstep(.465,.675,pool)*(1.-smoothstep(16.,32.,dist))*(m==2.?.61:1.);
     float fres=pow(max(0.,1.+dir.y),2.);
     albedo*=1.-.44*puddle;
     refl+=puddle*(.076+.28*fres);
   }
   vec3 shine=vec3(0.);
   if(smoothPart){
    float rim=pow(1.-clamp(dot(norm,-dir),0.,1.),3.);
    float gloss=m==301.||m==304.?1.06:m==303.?.65:m==305.?1.4:m==306.?.87:.36;
    float sheen=pow(max(0.,dot(reflect(dir,norm),normalize(vec3(-.39,.86,.27)))),m==303.?19.:10.);
    shine+=vec3(.72,.79,.91)*(.091*rim+.069*sheen)*gloss;
    if(m==301.||m==302.||m==304.){
      // Small fibres only at portrait distance. Mip selection suppresses
      // moire on the turn and the fine flecks disappear in the fog.
      vec2 flake=(v.xz-man.xz)*vec2(4.,3.)+v.y*vec2(1.7,-6.);
      float fibre=texture(tiles,vec3(flake,3.)).r;
      albedo*=1.+(fibre-.63)*(m==302.?.46:.31)*(1.-smoothstep(2.5,6.,dist));
      shine+=rim*vec3(.033,.039,.045);
    }
    if(m==318.){
      // Waxed coat. Orient the grain with the player and soften the
      // wet highlights at a distance, retaining the cold rim on folds.
      vec2 p=v.xz-man.xz;
      vec2 local=vec2(dot(p,vec2(-aim.z,aim.x)),dot(p,aim.xz));
      vec2 uv=local*vec2(1.7,1.3)+groundY*vec2(.61,1.93);
      vec2 across=vec2(local.y*1.72+groundY*.39,local.x*1.14-groundY*1.81);
      float wear=.56*texture(tiles,vec3(uv,1.)).g+.44*texture(tiles,vec3(across,1.)).g;
      float grain=texture(tiles,vec3(across*3.7,3.)).r;
      float close=1.-smoothstep(2.6,6.,dist);
      float mottling=(wear-.56)*.62+(grain-.75)*.46;
      albedo*=1.+mottling*(.46+.54*close);
      float damp=smoothstep(.55,.79,wear+.13*(grain-.71));
      shine+=vec3(.69,.81,.98)*(.065*rim+(.028+.086*damp)*sheen+.011*damp);
    }
    if(m==319.){
      vec2 p=vec2(v.z+v.x*.67,v.y);
      float fleck=texture(tiles,vec3(p*3.1,3.)).r;
      float nap=texture(tiles,vec3(p*vec2(2.1,.81),1.)).g;
      albedo*=.53+.33*fleck+.39*nap;
      shine+=vec3(.078,.081,.09)*rim;
    }
    if(m==321.||m==322.){
      // Kitchen reflections. Broad enamel highlights, sharp chrome edges,
      // an amber strip light, the window mullion and a dark counter line.
      vec3 r=reflect(dir,norm);
      float wear=texture(tiles,vec3(v.xz*4.6+v.y*3.1,1.)).g;
      float y=r.y+.023*(wear-.5);
      float strip=exp(-81.*abs(y-.59))+.61*exp(-47.*abs(y+.37));
      float window=(1.-smoothstep(.43,.51,abs(r.x+.28)))*smoothstep(-.25,.04,y)*smoothstep(.03,.069,abs(r.x+.28));
      vec3 env=mix(vec3(.073,.064,.057),vec3(.63,.67,.68),smoothstep(-.19,.28,y));
      env+=vec3(.86,.95,1.)*window+vec3(1.,.839,.61)*strip;
      env+=vec3(.47,.413,.357)*(1.-smoothstep(-.74,-.45,y));
      env*=1.-.81*exp(-15.*abs(y+.09));
      if(m==321.){
        shine+=env*(.64+.29*rim)*(.81+.22*wear);
        albedo*=.124;
      }else{
        albedo*=.84+.105*wear;
        shine+=env*(.055+.196*rim)+.13*sheen;
      }
    }
    if(m==320.){
      vec3 r=reflect(dir,norm);
      float stripe=exp(-32.*abs(r.y-.51))+.39*exp(-16.*abs(r.y+.29));
      shine+=vec3(.64,.77,.84)*(.27*stripe+.095*rim);
    }
    if(m==306.){
      vec3 r=reflect(dir,norm);
      float shoulder=smoothstep(-.2,.39,r.y);
      shine+=vec3(.17,.193,.224)*shoulder*(.41+rim)* .51;
      lit*=.78+.22*smoothstep(-.511,.4,norm.y);
    }
    lit+=.08+.18*incidence;
   }
   if(m==316.){
     vec2 uv=vec2(v.x*.83-v.z*.64,v.y+.245*v.x+.376*v.z);
     float flakes=texture(tiles,vec3(uv*1.72,3.)).r;
     float lumps=texture(tiles,vec3(uv*.513,1.)).g;
     albedo*=.41+.34*flakes+.29*lumps;
     shine*=.045;
   }
   if(m==313.||m==314.||m==315.||m==317.){
     // Pitting is anchored in object space. Soft sky, a warm key and a
     // narrow grazing band pick out ridges independently of scene bloom.
     vec2 uv=vec2(v.x*.83-v.z*.64,v.y+.245*v.x+.376*v.z);
     if(m==317.)uv*=4.;
     if(m==314.)uv*=1.83;
     float pit=texture(tiles,vec3(uv*1.83,1.)).g;
     float grain=texture(tiles,vec3(uv*4.7,1.)).r;
     float cloud=texture(tiles,vec3(uv*.371,1.)).g;
     vec3 N=normalize(norm+vec3(pit-.5,grain-.45,.5-pit)*.14);
     vec3 V=-dir,R=reflect(dir,N);
     float edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
     vec3 key=normalize(vec3(-.72,.94,.5)+.46*V);
     float direct=max(0.,dot(N,key));
     float high=pow(max(0.,dot(R,key)),26.);
     float rimlight=pow(max(0.,dot(R,normalize(vec3(.85,.38,-.54)))),11.);
     vec3 sun=vec3(1.,.89,.71),cold=vec3(.57,.74,.91);
     vec3 base=c*(.81+.22*pit+.19*grain);
     vec3 ambient=vec3(.42,.46,.51)+.21*N.y+.18*cloud+sun*.51*direct;
     if(m==317.){
       float rubbed=smoothstep(.32,.79,c.r+.21*(cloud-.54)+.21*(pit-.5));
       float polish=pow(max(0.,dot(R,key)),mix(18.,74.,rubbed));
       vec3 skyBand=mix(vec3(.05,.037,.03),vec3(.69,.78,.88),smoothstep(-.32,.62,R.y+.081*(grain-.5)));
       float tint=smoothstep(.49,.73,.6*cloud+.4*grain)*(1.-rubbed);
       vec3 alloy=mix(base,vec3(.135,.214,.181),.54*tint);
       col=alloy*(.42*ambient+skyBand*(.33+.32*rubbed)+.12*direct);
       col+=mix(alloy,sun,.3)*(.83*polish+.27*rimlight+.21*edge);
       col+=town(R,v,2.4)*(.23+.18*edge)*alloy;
     }else if(m==314.){
       float chisel=texture(tiles,vec3(uv*1.14,3.)).r;
       float fleck=texture(tiles,vec3(uv*3.47,1.)).g;
       float tooth=smoothstep(.35,.68,pit*.32+grain*.25+chisel*.23+fleck*.2);
       float stain=texture(tiles,vec3(uv*vec2(.71,.34),1.)).r;
       col=base*ambient*(.57+.48*tooth+.21*stain)+.029*high+.063*cold*edge;
       col*=mix(vec3(.79,.81,.82),vec3(1.13,1.07,.98),cloud);
       if(wetLion.w>0. && distance(v,wetLion.xyz)<1.9){
         // Rain-darkened stone with a broken reflection of the winter sky.
         // Long streaks pool on projecting surfaces and follow gravity.
         vec3 p=v-wetLion.xyz;
         vec2 run=vec2(17.*(p.z+.28*p.x)+.22*cloud,.92*p.y+.24*wetLion.w);
         float trail=smoothstep(.43,.69,texture(tiles,vec3(run,1.)).g);
         float wet=clamp(.42+.57*trail+.24*N.y+.17*tooth,0.,1.);
         vec3 sheen=mix(vec3(.05,.07,.08),cold,smoothstep(.16,.71,R.y));
         col*=1.-.49*wet;
         col+=wet*(sheen*(.13+.48*edge)+sun*(.52*high+.18*rimlight));
       }
     }else{
       float rust=smoothstep(.42,.694,cloud*.65+pit*.35)*(.52-.28*N.y);
       base=mix(base,vec3(.15,.295,.258),rust);
       vec3 metal=mix(cold,sun,.71);
       col=base*ambient*.83+metal*high*(.21+.24*pit)+rimlight*metal*.25;
       col+=town(R,v,2.8)*(.12+.26*edge)*mix(c,vec3(1.),.3);
       if(m==315.)col+=vec3(.265,.093,.011)*(.92-edge)*(.52+pit);
     }
     outColor=vec4(film(mix(col,sky(dir),fog)),1.);return;
   }
   if(m==307.||m==308.){
     vec2 surfaceUV=vec2(v.x+v.z*.47,v.y+.69*v.z-.22*v.x);
     if(m==307.){
       float vein=texture(tiles,vec3(surfaceUV*vec2(.45,1.36),8.)).r;
       albedo*=.74+.61*vein;
     }else{
       float weave=texture(tiles,vec3(surfaceUV*2.7,3.)).r;
       albedo*=.75+.33*weave;
       shine+=vec3(.039)*pow(1.-clamp(dot(norm,-dir),0.,1.),2.);
     }
   }
   if(indoors==0.){
     if(sunOn){
       float shadow=shade(v,norm);
       lit*=mix(vec3(1.),vec3(.69,.77,.86),shadow);
       lit+=vec3(.23,.175,.101)*max(0.,dot(norm,sunAxis))*(1.-shadow);
       refl*=1.-shadow*.37;
     }
     float cover=shelter(v,2.4);
     lit*=1.-cover*vec3(.43,.39,.33);
     refl*=1.-cover*.77;
   }
   float varnish=0.;
   bool plumbing=m>=325.&&m<=329.;
   bool timber=m==330.||m==332.;
   bool hinges=m==331.||m==333.;
   if(timber){
     // The grain follows the original boards. Deviate around knots,
     // with tighter growth rings, raised fibres and worn bevels.
     vec2 uv=abs(norm.x)>.7?atlasUV.yx:vec2(v.x,atlasUV.x+.93*atlasUV.y);
     vec2 cells=uv*vec2(1.54,3.9);
     vec2 knot=fract(cells)-.5;
     knot.x+=.29*sin(37.*floor(cells.y));
     float d=length(knot*vec2(1.24,1.39));
     float grain=texture(tiles,vec3(uv*vec2(.62,2.1),1.),1.8).g;
     uv.y+=.076*knot.y*exp(-20.*d*d)+.004*sin(21.*uv.x+18.*uv.y)+.006*(grain-.54);
     float vein=texture(tiles,vec3(uv*vec2(.42,11.3),1.),.24).r;
     float split=texture(tiles,vec3(uv*vec2(.69,23.),1.)).g;
     float dust=texture(tiles,vec3(uv*4.6,3.)).r;
     float rings=sin(uv.y*419.+3.7*vein+grain*6.+4.*sin(13.*uv.y+uv.x*3.));
     float ridge=1.-max(max(abs(norm.x),abs(norm.y)),abs(norm.z));
     float crack=(1.-smoothstep(.19,.38,split))*(1.-smoothstep(.39,.61,vein));
     float stain=(1.-smoothstep(.016,.117,d))*(.55+grain*.39);
     albedo*=.17+.59*grain+.51*vein+.21*dust+.065*rings-.45*crack;
     albedo=mix(albedo,albedo*vec3(.39,.31,.23),stain);
     albedo+=vec3(.29,.191,.107)*ridge*(.6+dust);
     albedo=max(albedo,vec3(.026));
     varnish=.09+.17*vein+.48*ridge;
   }
   if(hinges||m==334.){
     bool brass=m==334.;
     vec2 uv=atlasUV;
     float pit=texture(tiles,vec3(uv*9.1,1.)).g;
     float dirt=texture(tiles,vec3(uv*2.9,1.),.68).g;
     float rust=1.-smoothstep(.506,.581,.71*dirt+.29*pit+(brass?.155:0.));
     vec3 oxide=brass?vec3(.14,.213,.174):vec3(.493,.18,.062);
     albedo=mix(albedo,oxide,rust)*(.23+.81*pit+.36*dirt);
     float edge=pow(1.-clamp(dot(norm,-dir),0.,1.),2.);
     vec3 r=reflect(dir,norm);
     varnish=(brass?.89:.48)*(.3+pit)*(1.-.94*rust);
     shine+=vec3(1.,.823,.614)*varnish*(.22*edge+.41*exp(-16.*abs(r.y-.53))+.12*abs(r.x));
   }
   if(plumbing){
     bool bare=m>=328.;
     vec2 uv=atlasUV;
     // Moisture trails, islands of loose enamel and the pale primer
     // around their edges. Fine oxide pits break up the reflection.
     vec2 reverseUV=uv+vec2(-1.41,.84)*v.z;
     float run=texture(tiles,vec3(reverseUV*vec2(5.4,.62),1.),1.4).r;
     float patchiness=texture(tiles,vec3(uv*1.67,1.),1.5).g;
     float flake=texture(tiles,vec3(reverseUV*6.7,1.),.48).r;
     float pit=texture(tiles,vec3(uv*13.,3.)).g;
     float loss=.52*patchiness+.28*run+.2*flake+.13*(pit-.76);
     float limit=bare?.454:m==327.?.51:.536;
     float edge=clamp(.24*fwidth(loss),.005,.03);
     float rust=1.-smoothstep(limit-edge,limit+edge,loss);
     float lip=1.-smoothstep(.002,.021,abs(loss-limit-.012));
     vec3 oxide=mix(vec3(.129,.058,.032),vec3(.69,.29,.085),smoothstep(.34,.81,flake));
     oxide*=.35+.8*pit;
     albedo*=.41+.38*run+.28*flake+.31*pit;
     albedo=mix(albedo,vec3(.84,.71,.51),lip*(bare?.19:.54));
     albedo=mix(albedo,oxide,rust);
     varnish=(bare?1.45:.86)*(1.-.94*rust);
     vec3 r=reflect(dir,norm);
     float band=exp(-19.*abs(r.y-.53))+.64*exp(-37.*abs(r.x+.46));
     float rim=pow(max(0.,1.-abs(dot(norm,dir))),3.);
     shine+=vec3(.79,.88,1.)*varnish*(.47*band+.25*rim);
   }
   float directWeight=1.;
   if(hasField){
     if(mapped&&atlasUV.x>0.&&!dark&&(m<325.||m>334.)){
       lit=textureLod(irradiance,atlasUV,0.).rgb*(255./115.)*roomDim;
       directWeight=0.;
     }else{
       vec2 uv=(v.xz+vec2(16.,26.))*.025;
       uv+=norm.xz*.005;
       if(storey>0.)uv.y=(level-lowest+uv.y)/(3.-lowest);
       vec4 bounce=texture(roomField,uv);
       float floorMix=(1.-smoothstep(.08,.72,v.y-level*storey))*max(norm.y,0.);
       directWeight=1.-.83*floorMix;
       lit*=vec3(.77,.797,.824);
       lit+=bounce.rgb*(.28+.86*floorMix);
       if(dark){
         lit=vec3(.147,.184,.226)*(.86+.21*incidence)*ao;
         shine*=.15;
         directWeight=blackout>0.?1.:.037;
       }
       lit*=1.-bounce.a*floorMix*.84;
     }
     if(m==6.||m==7.||m==10.||m==20.||m==258.){
       float age=texture(tiles,vec3(vec2(v.x+v.z,v.y*.46)*.74,1.)).r;
       albedo*=.77+.39*age;
     }
     if(m==320.||m==264.||m==262.||m==261.||m==267.||m==268.||m==270.)
       varnish=m==320.?.88:m==264.?.39:m==270.?.08:.18;
     if(m==22.||m==257.||m==11.||m==8.||m==21.||m==307.||m==306.||m==10.){
       float wear=texture(tiles,vec3(v.xz*.63+v.y*.38,1.)).r;
       varnish=(.12+.48*wear)*(m==21.?.42:1.);
     }
   }
   // The precomputed light map shows all lamps on. Reveal each pool
   // of bounced light when its overhead relay closes.
   if(powerFront<30.){
     float litPart=1.-smoothstep(powerFront-1.6,powerFront+1.6,v.z);
     lit=mix(vec3(.091,.109,.133)*ao,lit,litPart);
     shine*=litPart;
   }
   // Mapped diffuse surfaces need no runtime point lights. Retain the
   // view-dependent highlight on polished wood, tiles and metal.
   if(directWeight>0.||varnish>0.)for(int i=0;i<8;i++){
    vec3 d=lamps[i].xyz-v;
    float q=length(d);float f=clamp(1.-q/max(.1,lamps[i].w),0.,1.);
    lit+=hues[i]*f*f*directWeight*(1.-localMap*fixedBulb[i])*(.65+max(0.,dot(norm,d/max(q,.01))));
    if(varnish>0.&&f>0.&&!dark){
      float reflection=max(0.,dot(reflect(dir,norm),d/max(q,.01)));
      shine+=varnish*(directWeight==0.?min(.78,lit.g):1.)*hues[i]*f*(.37*pow(reflection,13.)+1.27*pow(reflection,72.));
    }
    if(indoors==0.&&lamps[i].w>0.){
      // A short illuminated volume around the bulb, truncated at the nearest wall.
      vec3 source=lamps[i].xyz-eye;
      vec3 sep=source-dir*clamp(dot(dir,source),0.,dist);
      // Soft skirt below each shade in the freezing mist.
      sep.y*=sep.y>0.?.63:1.;
      float volume=.073/(.74+dot(sep,sep)*2.3);
      shine+=volume*hues[i]*(1.-day);
    }
    if(refl>0.&&f>0.){
     float align=clamp(dot(normalize(dir.xz),normalize(d.xz+.0001)),0.,1.);
     vec3 specLight=hues[i]*mix(1.,streetAO*(.33+.67*smoothstep(.01,.38,pools.r+pools.b)),localMap*fixedBulb[i]);
     shine+=specLight*refl*pow(align,105.)*f*2.21;
     if(puddle>.02){
       float scatter=pow(align,47.+100.*puddle);
       float spec=pow(max(0.,dot(reflect(dir,vec3(0.,1.,0.)),d/q)),17.);
       shine+=specLight*puddle*(.51*scatter+2.35*spec)*sqrt(f);
     }
    }
   }
   vec3 beam=v-man;
   float len=length(beam);float k=dot(normalize(beam),aim);
   float cone=smoothstep(.78,.97,k)*1.12+smoothstep(.958,.996,k)*.86;
   if(hasField&&lamp>0.){
     // A warm spot, a soft penumbra and a little reflected light on
     // nearby floorboards and the coat, even under a steep camera.
     vec3 spill=dark?vec3(.414,.394,.337):vec3(.123,.112,.1);
     lit+=spill*(1.-smoothstep(.25,4.36,len));
     if(k>.72&&len<16.){
       float edge=smoothstep(.72,.93,k);
       float hot=smoothstep(.91,.995,k);
       float power=(.87*edge+1.12*hot)*pow(1.-len/16.,1.38)*(dark?1.23:.82);
       float mask=torchVisibility(v,norm);
       float scatter=mix(.77,1.,abs(dot(norm,normalize(beam))));
       lit+=vec3(1.,.932,.79)*power*mask*scatter;
       shine+=vec3(.16,.15,.117)*power*varnish*mask*pow(max(0.,dot(reflect(dir,norm),-normalize(beam))),22.);
     }
   }else lit+=lamp*vec3(1.,.945,.84)*cone*pow(clamp(1.-len/17.,0.,1.),1.8)*(.48+.6*max(0.,dot(norm,-normalize(beam))));
   if(groundLayer==1 && m>=1. && m<=3.){
    // Lamp halos beyond the eight live lights, broken up by snow and thaw.
    lit+=pools*mix(.57+.66*smoothstep(8.,22.,dist),1.,localMap);
    shine+=pools*refl*.47;
   }
   if(m==300.){
     // Preserve the planes of the face in the headlamps.
     lit=lit/(1.+.56*max(vec3(0.),lit-1.04));
   }
   if(plumbing){
     // Curved fittings fall away from the beam sooner than the plaster.
     lit*=.44+.5*max(0.,dot(norm,-normalize(beam)));
     lit/=1.+.33*max(lit-1.,vec3(0.));
   }
   col=albedo*lit+shine+refl*vec3(.45,.5,.56);
   if(hasField&&((m>=325.&&m<=334.)||m<300.||m==320.||m==307.||m==306.)){
     // Soften the shoulder of overlapping light pools on plaster and glaze.
     vec3 peak=max(col-.73,vec3(0.));
     col+=peak/(1.+2.9*peak)-peak;
   }
   if(indoors==0.){
     bool autoGlass=m==311.||m==282.,paint=m==305.||m==283.;
     if(autoGlass||paint){
       vec3 r=reflect(dir,norm);
       float facing=abs(dot(dir,norm));
       float fres=pow(max(0.,1.-facing),3.);
       vec3 reflected=mix(vec3(.109,.139,.161),stratus(r),smoothstep(-.19,.015,r.y));
       if(dist<21.)reflected=mix(town(r,vec3(v.x,groundY,v.z),2.29),reflected,.33+.67*smoothstep(8.,21.,dist));
       if(carCentre.w>.5&&length(v-carCentre.xyz)<2.98){
         vec4 hit=textureLod(carMap,r,autoGlass?.42:1.96);
         reflected=mix(reflected,hit.rgb,hit.a);
       }
       float salt=texture(tiles,vec3((v.xz+v.y)*.86,1.)).g;
       float clean=smoothstep(.15,.83,groundY+.24*salt);
       vec3 coat=albedo*lit*vec3(1.05,1.,.96);
       float spec=pow(max(0.,dot(r,normalize(vec3(-.72,.135,-.6)))),82.);
       float gloss=autoGlass?.49+.27*fres:(.19+.38*fres)*(.36+.64*clean);
       col=coat*(autoGlass?.25:.84)+gloss*reflected+shine*.32+vec3(1.,.76,.46)*spec*.32;
       if(!autoGlass){
         float brine=smoothstep(.31,.77,salt)*(1.-smoothstep(.0,.42,groundY+.04));
         col+=vec3(.157,.136,.112)*(1.-clean)*salt+brine*vec3(.082,.083,.073);
       }
       for(int i=0;i<8;i++){
         vec3 delta=lamps[i].xyz-v;
         float k=clamp(1.-length(delta)/max(.1,lamps[i].w*1.7),0.,1.);
         col+=hues[i]*k*.56*pow(max(0.,dot(r,normalize(delta))),autoGlass?119.:56.);
       }
     }
     if(glazing||m==12.||m==16.||m==17.||m==27.||m==284.||m==285.||m==292.){
       float edge=pow(1.-clamp(abs(dot(dir,norm)),0.,1.),3.);
       vec3 reflection=town(reflect(dir,norm),vec3(v.x,groundY,v.z),.88+.04*dist);
       float fade=1.-smoothstep(20.,51.,dist);
       float pane=round((tex.z-m)*100.)-1.;
       if(scans&&pane>=0.&&pane<20.&&m!=27.&&dist<66.){
         // Recessed rooms. The sill stays still while the room moves behind it.
         vec2 uv=fract(tex.xy),edgeUV=min(uv,1.-uv);
         vec2 tangent=vec2(dot(dir.xz,vec2(norm.z,-norm.x)),-dir.y);
         vec2 inset=clamp(uv*.74+.13+tangent*.184,.012,.988);
         vec2 address=vec2(mod(pane,4.),floor(pane*.25));
         vec3 sampleAt=vec3((address+inset)*.25,1.);
         if(pane>=16.)sampleAt=vec3((vec2(mod(pane,2.),floor((pane-16.)*.5))+inset)*.5,2.);
         vec3 room=texture(elevations,sampleAt,-.24).rgb;
         float rim=smoothstep(.008,.113,min(edgeUV.x,edgeUV.y));
         bool warm=pane<4.||pane>=12.;
         float level=pane>=16.?(pane==18.?.88:1.38):warm?(pane<4.?1.41:1.04):.73;
         vec3 through=room*level*(.65+.35*rim);
         through+=vec3(.018,.031,.047)*(1.-rim);
         float fresnel=(warm?.114:.27)+.48*edge;
         vec3 glass=mix(through+shine*.31,reflection,fresnel);
         col=mix(col,glass,(1.-smoothstep(41.,66.,dist))*(.94-.39*day));
       }else if(m==17.||m==284.||m==285.||m==292.){
         // Recover size and axes from the UV basis even on a sloping street.
         vec2 ux=dFdx(tex.xy),uy=dFdy(tex.xy);
         float det=ux.x*uy.y-ux.y*uy.x;
         vec3 U=(dFdx(v)*uy.y-dFdy(v)*ux.y)/det,V=(dFdy(v)*ux.x-dFdx(v)*uy.x)/det;
         float width=length(U),height=length(V);
         vec2 uv=fract(tex.xy);
         vec3 centre=v-U*(uv.x-.5)-V*(uv.y-.5);
         float seed=hash(floor(centre.xz*2.+.01));
         if(m!=17.&&height>1.25&&width>.48&&abs(norm.y)<.16&&fade>0.){
           float layer=m==292.?9.:m==285.?4.:3.;
           vec3 ray=vec3(dot(dir,normalize(U)),dot(dir,normalize(V)),abs(dot(dir,norm)));
           vec3 room=interior(uv,ray,width,height,seed,layer);
           float power=.74+.16*seed;
           vec3 behind=mix(vec3(.054,.066,.086),room,power);
           col=mix(col,behind+shine*.39,fade*(1.-edge));
         }
         col=mix(col,reflection,.26+.52*edge);
       }else{
         col=mix(col,reflection,(m==12.?.08:m==27.?.42:.24)+.34*edge);
         if(m==12.)col+=albedo*vec3(.51,.42,.29);
       }
     }
   }
   if(m==3.)col*=.91;
   if(indoors==0.&&m==4.){
    // Two crossing trains of wind ripples. The reflected sky is the
    // fallback wherever the reflected ray misses the visible depth buffer.
    vec2 p=v.xz;
    float eddy=texture(tiles,vec3(p*.067+vec2(-.008,.013)*t,4.)).r;
    p.y+=.41*eddy+.17*sin(.67*p.x+.38*p.y-.42*t);
    float swell=sin(dot(p,vec2(.75,3.8))+1.64*t+.56*sin(p.x*1.1-t*.58));
    float chop=sin(dot(p,vec2(-2.31,7.2))-2.3*t+swell);
    float a=texture(tiles,vec3(p*vec2(.087,.57)+vec2(.012,-.072)*t,1.)).r;
    float b=texture(tiles,vec3(p.yx*vec2(.39,.141)+vec2(.087,.032)*t,23.)).r;
    float capillary=sin(dot(p,vec2(4.2,15.4))+chop*1.9+7.*b-t*3.1);
    float wind=(.42*swell+.29*chop+.19*capillary+1.97*(a-b))*(1.-.7*smoothstep(12.,69.,dist));
    vec3 n=normalize(vec3(.033*chop+.066*(a-.5),1.,wind*.085));
    vec3 R=reflect(dir,n);
    float fres=pow(1.-clamp(-dot(dir,n),0.,1.),4.);
    float sun=pow(max(0.,dot(R,normalize(vec3(-.72,.135,-.6)))),208.);
    vec3 deep=vec3(.053,.133,.146)+vec3(.021,.043,.049)*wind;
    float glint=smoothstep(.67,1.,wind+.18*capillary)*smoothstep(.06,.68,b+.65*eddy-.34);
    col=mix(deep,sky(R)*vec3(.77,.87,.91),.19+.69*fres)+shine*.73+vec3(1.,.79,.52)*sun*.5;
    col+=vec3(.12,.14,.15)*glint;
    fog*=.56+.44*smoothstep(.48,1.,dist/visibility);
    outColor=vec4(film(mix(col,sky(dir),fog)),.28+clamp(wind,-1.,1.)*.18);
    return;
   }
  }
  outColor=vec4(film(mix(col,dark?vec3(.063,.079,.102):sky(dir),fog)),1.-.46*puddle);
 }`)
 streetMaterials(gl,city.p)
 const streamLight=streetCache(gl,city.p),permanent=new WeakSet(),fixedMask=new Float32Array(8)
 const fixedBulb=gl.getUniformLocation(city.p,'fixedBulb[0]')
 // Bake a light field once on entry. Sweep rays to wall corners, clipping each
 // lamp to its own visibility polygon. The alpha channel stores contact shade.
 gl.uniform1i(gl.getUniformLocation(city.p,'roomField'),9)
 const field=gl.createTexture(),hasField=gl.getUniformLocation(city.p,'hasField')
 gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,field)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 gl.activeTexture(gl.TEXTURE0)
 const powerFrontLocation=gl.getUniformLocation(city.p,"powerFront")
 const blackoutLocation=gl.getUniformLocation(city.p,"blackout")
 const lowestLocation=gl.getUniformLocation(city.p,"lowest")
 const storeyLocation=gl.getUniformLocation(city.p,"storey")
 const roomDim=gl.getUniformLocation(city.p,"roomDim")
 const mapped=gl.getUniformLocation(city.p,'mapped'),irradiance=gl.createTexture()
 gl.uniform1i(gl.getUniformLocation(city.p,'irradiance'),13)
 gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,irradiance)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 gl.activeTexture(gl.TEXTURE0)
 function mapRoom(buff,force=false){
   const set=buff.plates
   if(!set||!force&&!set.done)return
   // Freeze this visit, even if a slow response arrives after the deadline.
   buff.plates=null
   if(preparing===set)preparing=null
   if(set.light.failed&&roomPlate===set.light)roomPlate=null
   for(const material of set.materials)material.upload()
   const {image,decoded}=set.light
   if(!decoded||buff.height!==image.naturalHeight||buff.width!==image.naturalWidth)return
   gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,irradiance)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
   gl.activeTexture(gl.TEXTURE0)
   buff.mapped=true
 }
 let baked=null
 function bakeRoom(area){
   // Pack independent irradiance and contact masks vertically. The same
   // XZ coordinate may be a doorway upstairs and a solid wall below.
   const count=area.storey?3-area.lowest:1,S=512
   gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,field)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S,S*count,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   for(let f=0;f<count;f++){
     const y=(f+area.lowest)*area.storey
     const walls=count===1?area.walls:area.walls.filter(b=>b[5]===y&&!b.segment)
     const sources=count===1?area.sources||area.lights:area.sources.filter(a=>a[1]>=y&&a[1]<y+area.storey)
       .map(([x,h,z,r,c])=>[x,h-y,z,r,c])
     gl.texSubImage2D(gl.TEXTURE_2D,0,0,f*S,S,S,gl.RGBA,gl.UNSIGNED_BYTE,roomLayer({walls,sources}))
   }
   gl.activeTexture(gl.TEXTURE0)
   baked=area
 }
 function roomLayer(area){
   const image=document.createElement('canvas'),S=image.width=image.height=512
   const c=image.getContext('2d',{alpha:false,willReadFrequently:true})
   c.setTransform(12.8,0,0,12.8,16*12.8,26*12.8)
   c.globalCompositeOperation='lighter'
   // Canvas spans [-16,24] x [-26,14]. Keep a full metre of padding
   // around the raster, including walls just outside it that cast shadows.
   const walls=[]
   for(const [u,v,w,d,h] of area.walls){
     if(h>=1.17)walls.push(u-w/2,u+w/2,v-d/2,v+d/2)
   }
   for(const [x,y,z,r,col] of area.sources||area.lights){
     const reach=Math.min(11,r)
     if(x+reach< -17||x-reach>25||z+reach< -27||z-reach>15)continue
     const boxes=[],angles=[]
     for(let i=0;i<64;i++)angles.push(i*Math.PI/32-Math.PI)
     for(let i=0;i<walls.length;i+=4){
       const l=walls[i]-x,b=walls[i+1]-x,n=walls[i+2]-z,s=walls[i+3]-z
       if(l>reach||b< -reach||n>reach||s< -reach||l<.13&&b>-.13&&n<.13&&s>-.13)continue
       boxes.push(l,b,n,s)
       for(let X of [l,b])for(let Z of [n,s]){
         const a=Math.atan2(Z,X)
         angles.push(a-.0002,a+.0002)
       }
     }
     c.beginPath()
     for(const a of angles.sort((a,b)=>a-b)){
       const dx=cos(a)||.00001,dz=sin(a)||.00001
       let t=reach
       for(let i=0;i<boxes.length;i+=4){
         const l=boxes[i],b=boxes[i+1],n=boxes[i+2],s=boxes[i+3]
         if(dx>0?b<=0:l>=0)continue
         if(dz>0?s<=0:n>=0)continue
         const lo=max(dx>0?l/dx:b/dx,dz>0?n/dz:s/dz,0)
         if(lo<min(t,dx>0?b/dx:l/dx,dz>0?s/dz:n/dz))t=lo
       }
       c.lineTo(x+t*dx,z+t*dz)
     }
     const g=c.createRadialGradient(x,z,0,x,z,reach)
     for(let j=0;j<=8;j++){
       const f=1-j/8
       g.addColorStop(j/8,'rgba('+(col>>16)+','+(col>>8&255)+','+(col&255)+','+(.81*f*f/(1+.065*y*y))+')')
     }
     c.fillStyle=g;c.fill()
   }
   const pixels=c.getImageData(0,0,S,S)
   c.globalCompositeOperation='source-over';c.fillStyle='black';c.fillRect(-16,-26,40,40)
   for(const [x,z,w,d,h] of area.walls){
     if(h<.24)continue
     for(const spread of [.056,.18,.38]){
       c.fillStyle='rgba(255,255,255,'+(spread<.1?.39:spread<.2?.24:.12)+')'
       c.fillRect(x-w/2-spread,z-d/2-spread,w+2*spread,d+2*spread)
     }
   }
   const mask=c.getImageData(0,0,S,S).data
   for(let i=0;i<mask.length;i+=4)pixels.data[i+3]=mask[i]
   return pixels.data
 }
 // A separate RGBA sampler keeps the fur and whiskers out of the sign atlas.
 gl.uniform1i(gl.getUniformLocation(city.p,'tabby'),7)
 const fur=gl.createTexture(),portrait=new Image()
 gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,fur)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.activeTexture(gl.TEXTURE0)
 portrait.onload=()=>{
   gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,fur)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,portrait)
   gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0)
 }
 graphics.then(({tabby})=>{if(tabby)portrait.src=tabby})
 // Shared materials stay resident after their first upload. A late decode
 // can be picked up at the next doorway without changing the current shot.
 const plates={}
 for(const [name,index] of [['finishes',10],['pantry',11]]){
   const texture=gl.createTexture(),unit=gl.TEXTURE0+index
   gl.uniform1i(gl.getUniformLocation(city.p,name),index)
   gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([184,179,164,255]))
   gl.activeTexture(gl.TEXTURE0)
   let pending,uploaded=false
   plates[name]={
     load(){
       if(uploaded)return
       pending??=decodePlate(files=>files[name])
       return pending.ready
     },
     upload(){
       if(pending?.failed)pending=null
       if(!pending?.decoded)return
       gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,texture)
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pending.image)
       gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0)
       uploaded=true;pending=null
     }
   }
 }
 // Rotate the tall pane into a landscape detail layer on first entry.
 let freezer
 plates.freezer={
   load(){
     if(freezer===true)return
     freezer??=decodePlate(files=>files.freezer)
     return freezer.ready
   },
   upload(){
     if(freezer?.failed)freezer=null
     if(!freezer?.decoded)return
     const c=document.createElement('canvas')
     c.width=1024;c.height=512
     const g=c.getContext('2d')
     g.translate(1024,0);g.rotate(Math.PI/2)
     g.drawImage(freezer.image,0,0,512,1024)
     gl.activeTexture(gl.TEXTURE5)
     gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,13,1024,512,1,gl.RGBA,gl.UNSIGNED_BYTE,c)
     gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
     gl.activeTexture(gl.TEXTURE0)
     freezer=true
   }
 }
 let preparing
 function prepareRoom(id){
   preparePlate(id)
   if(preparing?.light===roomPlate)return preparing
   const materials=[plates.finishes]
   if(id==='market'||id==='pantry'||id==='sweet'||id==='plaza')materials.push(plates.pantry)
   if(id==='plaza')materials.push(plates.freezer)
   const set=preparing={light:roomPlate,materials}
   set.ready=Promise.all([set.light.ready,...materials.map(m=>m.load())]).then(()=>{set.done=true})
   return set
 }
 const silverRect=gl.getUniformLocation(city.p,'silverRect'),silverZ=gl.getUniformLocation(city.p,'silverZ')
 gl.uniform1i(gl.getUniformLocation(city.p,'silver'),12)
 gl.uniform1f(silverZ,-100)
 const shadowFbo=gl.createFramebuffer(),shadowSize=2048
 gl.useProgram(winterSun.p)
 gl.uniform1i(gl.getUniformLocation(winterSun.p,'detailMap'),5)
 gl.useProgram(city.p)
 gl.uniform1i(gl.getUniformLocation(city.p,'shadeMap'),6)
 const wetLion=gl.getUniformLocation(city.p,'wetLion')
 const sunOn=gl.getUniformLocation(city.p,'sunOn')
 gl.activeTexture(gl.TEXTURE6)
 const shadowDepth=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,shadowDepth)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize)
 for(const key of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowDepth,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 const shadowsReady=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
 // A second depth attachment holds only stationary outdoor geometry.
 // The flashlight and moving casters always use the live attachment.
 const sunView=gl.getUniformLocation(winterSun.p,'sunOrigin')
 const sunSample=gl.getUniformLocation(city.p,'sunOrigin')
 const sunCentre=new Float32Array(3)
 // Same basis as sunClip. Project the box once per static buffer.
 // Allow for the 1/32 m texel snap and float precision at city scale.
 const sunLength=hypot(.72,.59,.60),horizontal=hypot(.60,.72)
 const sunPlanes=[[.60/horizontal,0,-.72/horizontal,32.05],
   [.72*.59/(horizontal*sunLength),horizontal/sunLength,.60*.59/(horizontal*sunLength),32.05],
   [.72/sunLength,-.59/sunLength,.60/sunLength,94.05]]
 function outsideSun(b){
   if(!b.bounds)return false
   if(!b.sunBox){
     const [x,y,z,w,h,d]=b.bounds
     b.sunBox=sunPlanes.map(([u,v,t,r])=>[x*u+y*v+z*t,r+w*abs(u)+h*abs(v)+d*abs(t)])
   }
   for(let i=0;i<3;i++){
     const p=sunPlanes[i],q=b.sunBox[i]
     if(abs(q[0]-(sunCentre[0]*p[0]+sunCentre[1]*p[1]+sunCentre[2]*p[2]))>q[1])return true
   }
   return false
 }
 let streetDepth=null,staticCasters=null
 function allocateStreetDepth(){
   const fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,shadowSize,shadowSize)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE)return fbo
   gl.deleteRenderbuffer(depth);gl.deleteFramebuffer(fbo)
   return false
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0)
 const flakes=program(project+viaduct.canopy+`
 out float alpha;out vec3 crystal;
 void main(){
  float i=float(gl_VertexID);float seed=hash(vec2(i*.62,i));float speed=.67+seed;
  vec3 v=vec3(hash(vec2(i,1.)),hash(vec2(i,18.)),hash(vec2(1.,i)))*vec3(25.,14.,25.);
  v+=vec3(t*.55+sin(t*.72+i)*.3,-t*speed,.3*cos(i+t*.45));
  vec3 span=vec3(25.,14.,25.);
  v=mod(v-eye+span*.5,span)-span*.5+eye;
  gl_Position=project(v);float z=length(v-eye);
  alpha=(.34+seed*.56)*smoothstep(.25,1.1,z)*(1.-smoothstep(8.,12.5,z))*smoothstep(-1.88,-1.69,v.y)*(1.-shelter(v,.14));
  // Light falling snow per point, using the same shortlist as the road.
  vec3 light=vec3(0.);
  for(int j=0;j<8;j++){
    float q=max(0.,1.-length(v-lamps[j].xyz)/max(.01,lamps[j].w*.89));
    light+=hues[j]*q*q;
  }
  crystal=min(vec3(1.),vec3(.69,.78,.9)+light*vec3(.87,.41,.13));
  alpha*=min(1.38,.84+light.r);
  gl_PointSize=clamp((.012+.027*seed)*size.y/max(1.,z),1.4,11.);
 }`,`in float alpha;in vec3 crystal;out vec4 outColor;void main(){outColor=vec4(crystal,alpha*(1.-smoothstep(.15,.55,length(gl_PointCoord-.5))));}`)
 // A depth-aware contact pass. Opposing samples cancel the slope of unbroken walls.
 const grade=program(`void main(){
   gl_Position=vec4((gl_VertexID==1?3.:-1.),(gl_VertexID==2?3.:-1.),0.,1.);
 }`,`uniform highp sampler2D colourMap,depthMap;
 uniform bool simple;
 out vec4 result;
 float zAt(vec2 uv){
   float z=texture(depthMap,uv).r;
   return .07/(1.000175-z);
 }
 float horizon(float dz,float r){
   return clamp(dz/max(.001,r),-1.,1.)*(1.-smoothstep(.31,1.18,abs(dz)));
 }
 vec3 glare(vec2 uv,float lod){
   vec3 c=textureLod(colourMap,uv,lod).rgb;
   return max(vec3(0.),c-.476)*smoothstep(.45,.84,max(c.r,max(c.g,c.b)));
 }
 void main(){
   vec2 uv=gl_FragCoord.xy/size;
   float grain=(hash(gl_FragCoord.xy+floor(t*24.)*15.)-.5)*grainStrength;
   if(simple){
     result=vec4(texelFetch(colourMap,ivec2(gl_FragCoord.xy),0).rgb+grain,1.);
     return;
   }
   vec2 fringe=uv-.5;
   vec4 raw=textureLod(colourMap,uv,0.);vec3 ink=raw.rgb;
   // Directional subpixel resolve, confined to high contrast edges.
   // Preserve the centre of thin marks, distant railings and film grain.
   vec2 px0=1./size;
   vec3 luma=vec3(.299,.587,.114);
   float lum=dot(ink,luma);
   float nw=dot(textureLod(colourMap,uv+vec2(-.76,.76)*px0,0.).rgb,luma);
   float ne=dot(textureLod(colourMap,uv+.76*px0,0.).rgb,luma);
   float sw=dot(textureLod(colourMap,uv-.76*px0,0.).rgb,luma);
   float se=dot(textureLod(colourMap,uv+vec2(.76,-.76)*px0,0.).rgb,luma);
   float lo=min(min(nw,ne),min(sw,se)),hi=max(max(nw,ne),max(sw,se));
   if(hi-lo>max(.043,lum*.143)){
     vec2 tangent=vec2(sw+se-nw-ne,nw+sw-ne-se);
     vec2 axis=px0*clamp(tangent/(min(abs(tangent.x),abs(tangent.y))+.038),vec2(-3.),vec2(3.));
     vec3 pair=(textureLod(colourMap,uv-.2*axis,0.).rgb+textureLod(colourMap,uv+.2*axis,0.).rgb)*.5;
     vec3 wide=pair*.5+(textureLod(colourMap,uv-.5*axis,0.).rgb+textureLod(colourMap,uv+.5*axis,0.).rgb)*.25;
     float value=dot(wide,luma);
     ink=mix(ink,value<lo||value>hi?pair:wide,.68);
   }
   vec2 delta=fringe*dot(fringe,fringe)*3.2/size;
   ink.rb=mix(ink.rb,vec2(textureLod(colourMap,uv+delta,0.).r,textureLod(colourMap,uv-delta,0.).b),.38);
   float z=zAt(uv),occl=0.;
   if(raw.a<.93 && z<69. && indoors==0.){
     // Water packs a wave slope below .5, wet streets store coverage
     // above .5. Reuse this pass and the opaque depth buffer for both.
     bool river=raw.a<.5;
     float strength=river?1.:clamp((1.-raw.a)/.46,0.,1.);
     vec3 V=vec3(2.*fringe*vec2(size.x/size.y,1.)/fov,1.);
     vec3 vertical=vec3(rightV.y,upV.y,front.y);
     vec3 ray=reflect(V,vertical)+vertical*(river?(raw.a-.28)*.81:.057*(.82-strength)+.013*(hash(gl_FragCoord.xy)-.5));
     float stepLen=.3;
     for(int i=0;i<16;i++){
       vec3 q=V*z+ray*stepLen;
       vec2 p=.5+q.xy*fov*.5*vec2(size.y/size.x,1.)/q.z;
       vec2 border=min(p,1.-p);
       if(min(border.x,border.y)<.002||q.z<.1)break;
       float gap=q.z-zAt(p);
       if(gap>0. && gap<.46+.33*stepLen){
         vec4 hit=textureLod(colourMap,p,0.);
         if(hit.a>.94){
           float weight=smoothstep(.002,.08,min(border.x,border.y))*(1.-smoothstep(27.,69.,z));
           vec3 reflected=hit.rgb;
           if(!river){
             // A crossing can span several metres. Refine the first hit
             // before sampling so lit windows stay attached to their walls.
             float nearT=max(0.,(stepLen-.25)/1.27),farT=stepLen;
             for(int j=0;j<3;j++){
               float mid=(nearT+farT)*.5;
               vec3 probe=V*z+ray*mid;
               vec2 sampleUV=.5+probe.xy*fov*.5*vec2(size.y/size.x,1.)/probe.z;
               if(probe.z>zAt(sampleUV)){farT=mid;p=sampleUV;}else nearT=mid;
             }
             reflected=textureLod(colourMap,p,0.).rgb;
             vec2 blur=vec2(1.,2.)*px0*(1.46-strength);
             reflected=(reflected*2.+textureLod(colourMap,p+blur,0.).rgb+textureLod(colourMap,p-blur,0.).rgb)*.25;
           }
           ink=mix(ink,reflected*(river?vec3(.71,.91,.96):vec3(.87,.916,.95)),.59*weight*strength);
           break;
         }
       }
       stepLen=1.27*stepLen+.25;
     }
   }else if(z<36.){
    vec2 arm=vec2(.953,.301);
    float px=clamp(.24*size.y*fov/max(z,.1),4.,39.);
    for(int i=1;i<=7;i++){
      float r=px*float(i)*.143;
      vec2 dp=arm*r/size;
      float radius=2.*r*z/(size.y*fov);
      float a=horizon(z-zAt(uv+dp),radius);
      float b=horizon(z-zAt(uv-dp),radius);
      occl+=max(0.,a+b-.15)*(1.12-.065*float(i));
      arm=mat2(-.738,.675,-.675,-.738)*arm;
    }

   }
   ink*=1.-min(.47,.092*occl)*(1.-smoothstep(8.,36.,z));
   if(macro>.5 && z>.81){
     float blur=smoothstep(.81,2.3,z);
     vec2 b=px0*blur*3.;
     float lod=blur*2.7;
     vec3 nearBlur=textureLod(colourMap,uv+b,lod).rgb+textureLod(colourMap,uv-b,lod).rgb;
     b.x=-b.x;
     nearBlur+=textureLod(colourMap,uv+b,lod).rgb+textureLod(colourMap,uv-b,lod).rgb;
     ink=mix(ink,nearBlur*.25,blur);
   }
   vec3 halo=.25*glare(uv,2.1)+.38*glare(uv,3.8)+.33*glare(uv,5.);
   for(int i=1;i<=3;i++){
     vec2 offset=vec2(4.*float(i*i),0.)/size;
     halo+=.062*(glare(uv+offset,2.8)+glare(uv-offset,2.8));
   }
   ink+=halo*(1.-ink*.72)*vec3(1.,.959,.924);
   // Soft toe for the blue hour, with amber highlights on tungsten lights.
   vec3 graded=ink*(.9+.23*smoothstep(.03,.64,ink)) + vec3(.005,.015,.021);
   graded+=vec3(.066,.018,-.025)*smoothstep(.41,.89,ink.r);
   result=vec4(mix(ink,graded,(1.-indoors)*(1.-day))+grain,1.);
 }`)
 // A single channel holds the strip of failed ground. Build from the true
 // playable polygon so the outer bank never eats into walkable pavement at
 // an acute corner. Reuse across terrain, curbs, decals, tracks and snow.
 {
  const box=document.createElement('canvas'),W=1152,H=1408
  box.width=W;box.height=H
  const g=box.getContext('2d',{alpha:false,willReadFrequently:true})
  g.translate(800,1024);g.strokeStyle='#999';g.lineWidth=14;g.lineJoin='round'
  const chain=p=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])}
  g.beginPath();for(const line of (typeof district!=='undefined'?district.debris:[]))chain(line)
  g.stroke();g.strokeStyle="#fff";g.lineWidth=10;g.stroke();g.beginPath();if(typeof district!=='undefined')chain(district.edge);g.fill('evenodd')
  const pixels=g.getImageData(0,0,W,H).data
  // Other channels are stable in world space. Soften contact shadows around
  // the actual building outlines and break up the snow between paved paths.
  function layer(channel,paint){
    g.fillStyle='#000';g.fillRect(-800,-1024,W,H)
    paint()
    const src=g.getImageData(0,0,W,H).data
    for(let i=0;i<src.length;i+=4)pixels[i+channel]=src[i]
  }
  if(typeof district!=='undefined'){
    g.lineCap='round'
    const blocks=(ink,size)=>{
     g.strokeStyle=ink;g.lineWidth=size;g.beginPath()
     for(const [,,,p] of district.blocks){chain(p);g.closePath()}
     g.stroke()
    }
    const verges=(ink,extra,cap=8)=>{
     g.strokeStyle=ink
     for(const [t,,w,p] of district.roads)if(t<=cap){
      g.beginPath();chain(p);g.lineWidth=w+extra;g.stroke()
     }
    }
    layer(1,()=>{
      blocks('#535353',21)
      verges('#666',8,3)
      g.fillStyle='#eee'
      for(const p of district.greens){g.beginPath();chain(p);g.fill()}
      for(const [x,z] of district.trees){
       g.beginPath();g.arc(x,z,2.7,0,Math.PI*2);g.fill()
      }
      verges('#000',1.9);blocks('#111',2.4)
    })
    layer(2,()=>{
      for(const [ink,w] of [['#252525',10],['#555',5],['#999',2.35],['#fff',1.16]])blocks(ink,w)
    })
    layer(3,()=>{
      verges('#bbb',5.9,4);verges('#444',2.8,4);verges('#000',.35)
    })
  }
  gl.activeTexture(gl.TEXTURE3)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  for(const param of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.activeTexture(gl.TEXTURE0)
  gl.useProgram(city.p)
  gl.uniform1i(gl.getUniformLocation(city.p,'faultMap'),3)
  gl.uniform1i(gl.getUniformLocation(city.p,'streetMap'),4)
  box.width=box.height=1
 }
 // Static, low-frequency street lighting is sampled only on draped surfaces.
 // Keep it independent of the camera so distant pools never pop on and off.
 function bake(world){
  for(const light of world.lights)if(light[1]-world.grade(light[0],light[2])>.28&&light[3]>2)permanent.add(light)
  const W=1152,H=1408,data=new Uint8Array(W*H*4)
  function pool(x,z,r,gain){
    for(let j=max(0,floor(z+1024-r));j<=min(H-1,z+1024+r);j++){
     const v=(j-1023.5-z)/r
     for(let i=max(0,floor(x+800-r));i<=min(W-1,x+800+r);i++){
       const u=(i-799.5-x)/r,w=1-u*u-v*v
       if(w<=0)continue
       const o=(j*W+i)*4
       if(typeof gain==='number')data[o+3]=min(255,data[o+3]+gain*w*w)
       else for(let k=0;k<3;k++)data[o+k]=min(255,data[o+k]+gain[k]*w*w*w)
     }
    }
  }
  for(const [x,z,r] of world.planted)pool(x+.64,z+.36,2.1+3.1*r,144)
  for(const [x,z,,r] of world.additions)pool(x+.56,z+.31,1.8+r,119)
  for(const [x,y,z,r,c] of world.lights){
    const h=y-world.grade(x,z)
    if(r<3||h<.21||h>=r)continue
    const f=.49*(1-h/r)
    pool(x,z,min(9.7,r*.94),[(c>>16&255)*f,(c>>8&255)*f,(c&255)*f])
  }
  gl.activeTexture(gl.TEXTURE4)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
  for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
  gl.activeTexture(gl.TEXTURE0)
 }
 // One small reflection probe for the nearest parked car. Draw one face
 // per frame from static chunks, including geometry behind the player.
 // The clear alpha represents sky, so changing clouds don't need a recapture.
 const capture=program(project+`
 layout(location=0)in vec3 pos;layout(location=1)in vec3 color;layout(location=2)in vec3 uvw;
 out vec3 p,c,tex;
 void main(){
   p=pos-eye;c=color;tex=uvw;
   if(c.r>1.5)c.r-=2.;
   gl_Position=project(pos);
 }`,`
 in vec3 p,c,tex;out vec4 outColor;
 uniform highp sampler2DArray tiles,detailMap;
 void main(){
   float k=round(tex.z);
   vec2 local=vec2(dot(p.xz,aim.xy),dot(p.xz,vec2(-aim.y,aim.x)));
   if((abs(local.x)<1.26&&abs(local.y)<2.57&&abs(p.y)<1.24)||k==310.)discard;
   vec3 col=c;
   if(k==286.||k==287.||k==297.){
     vec4 sprig=texture(detailMap,vec3(tex.xy,k-285.));
     if(sprig.a<.32)discard;
     col*=sprig.rgb;
   }else if(k>0.&&k<256.)col*=texture(tiles,tex).rgb;
   if(k==4.)col=vec3(.118,.235,.284);
   if(k>=0.)col*=vec3(.58,.65,.76);
   outColor=vec4(col,1.-smoothstep(8.,55.,length(p)));
 }`)
 const side=192,probeFbo=gl.createFramebuffer(),probeDepth=gl.createRenderbuffer()
 const cube=gl.createTexture(),cubePos=gl.getUniformLocation(city.p,'carCentre')
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_CUBE_MAP,cube)
 gl.texStorage2D(gl.TEXTURE_CUBE_MAP,8,gl.RGBA8,side,side)
 gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.activeTexture(gl.TEXTURE0)
 gl.useProgram(city.p);gl.uniform1i(gl.getUniformLocation(city.p,'carMap'),8)
 gl.useProgram(capture.p);gl.uniform1i(gl.getUniformLocation(capture.p,'detailMap'),5)
 gl.bindRenderbuffer(gl.RENDERBUFFER,probeDepth)
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,side,side)
 gl.bindFramebuffer(gl.FRAMEBUFFER,probeFbo)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,probeDepth)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 const axes=[
  [[1,0,0],[0,0,-1],[0,-1,0]],[[-1,0,0],[0,0,1],[0,-1,0]],
  [[0,1,0],[1,0,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,-1]],
  [[0,0,1],[1,0,0],[0,-1,0]],[[0,0,-1],[-1,0,0],[0,-1,0]]
 ]
 let probe=null,face=0
 function reflectCars(chunks,buffers,player){
   let best=16*16,next=null
   for(const b of buffers)if(b.cars)for(const car of b.cars){
     const [x,y,z]=car,d=(player.x-x)**2+(player.y+1.24-y)**2+(player.z-z)**2
     if(d<best){best=d;next=car}
   }
   if(!next)return
   if(!probe||probe[0]!==next[0]||probe[2]!==next[2]){probe=next;face=0}
   if(face>=6)return
   gl.bindFramebuffer(gl.FRAMEBUFFER,probeFbo)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+face,cube,0)
   gl.viewport(0,0,side,side);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
   gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.useProgram(capture.p)
   const a=capture.u,[f,r,u]=axes[face],[x,y,z,c,s]=probe
   gl.uniform3f(a.eye,x,y,z);gl.uniform3f(a.aim,c,-s,0)
   gl.uniform2f(a.size,side,side);gl.uniform1f(a.fov,1)
   gl.uniform3fv(a.front,f);gl.uniform3fv(a.rightV,r);gl.uniform3fv(a.upV,u)
   for(const b of chunks){
     if(!b.n||b.dynamic)continue
     // Axis-aligned 90 degree cube face. Test the most distant box
     // corner along the face normal against both lateral intervals.
     if(b.bounds){
       const [X,Y,Z,w,h,d]=b.bounds,dx=X-x,dy=Y-y,dz=Z-z
       const far=dx*f[0]+dy*f[1]+dz*f[2]+w*abs(f[0])+h*abs(f[1])+d*abs(f[2])
       if(far<0||abs(dx)>far+w||abs(dy)>far+h||abs(dz)>far+d)continue
     }
     triangles(b,0,b.n)
   }
   gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
   gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   if(++face===6){gl.activeTexture(gl.TEXTURE8);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);gl.activeTexture(gl.TEXTURE0)}
 }
 const target=gl.createFramebuffer()
 const colour=gl.createTexture(),depth=gl.createTexture()
 let frameW=0,frameH=0,complete=false
 gl.useProgram(grade.p)
 const simple=gl.getUniformLocation(grade.p,'simple')
 gl.uniform1i(gl.getUniformLocation(grade.p,'colourMap'),1)
 gl.uniform1i(gl.getUniformLocation(grade.p,'depthMap'),2)
 function attach(W,H){
   gl.bindFramebuffer(gl.FRAMEBUFFER,target)
   if(W!==frameW||H!==frameH){
     frameW=W;frameH=H
     for(let [tex,point] of [[colour,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_ATTACHMENT]]){
       gl.bindTexture(gl.TEXTURE_2D,tex)
       let rgb=tex===colour
       // The widest glare tap is LOD 5. The depth sampler only reads level 0.
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,rgb?5:0)
       gl.texImage2D(gl.TEXTURE_2D,0,rgb?gl.RGBA8:gl.DEPTH_COMPONENT24,W,H,0,rgb?gl.RGBA:gl.DEPTH_COMPONENT,rgb?gl.UNSIGNED_BYTE:gl.UNSIGNED_INT,null)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,rgb?gl.LINEAR:gl.NEAREST)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,rgb?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
       gl.framebufferTexture2D(gl.FRAMEBUFFER,point,gl.TEXTURE_2D,tex,0)
     }
     gl.bindTexture(gl.TEXTURE_2D,null)
     complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
   }
   if(!complete)gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   return complete
 }
 // Opaque triangles, contact shadows, then additive billboards share a single VBO.
 let scratch=new Float32Array(65536)
 function upload(m,previous){
  let a=m.v,buff=previous||{buf:gl.createBuffer(),vao:gl.createVertexArray()},size=a.length
  if(!m.indexed&&!m.packed&&!m.disposable&&scratch.length<size)scratch=new Float32Array(max(size,scratch.length*2))
  const data=m.indexed||m.packed||m.disposable?a:scratch
  buff.indexed=!!(m.indexed||m.order&&m.packed)
  buff.bounds=m.bounds
  buff.actorStart=m.indexed?m.actorStart:null
  Object.assign(buff,m.indexed?m.finishOrder():m.packed||packMesh(a,data))
  buff.cars=m.cars;buff.dynamic=m instanceof FrameMesh&&!m.interior||!!previous
  gl.bindBuffer(gl.ARRAY_BUFFER,buff.buf)
  // WebGL interprets a zero length as the remainder of the source buffer.
  if(!size)gl.bufferData(gl.ARRAY_BUFFER,0,gl.STATIC_DRAW)
  else if(previous&&size<=buff.capacity)gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,size)
  else{gl.bufferData(gl.ARRAY_BUFFER,data,buff.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW,0,size);buff.capacity=size}
  if(!size)buff.capacity=0
  if(!previous){
   gl.bindVertexArray(buff.vao)
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
   if(m.interior){
     // Repaint snow behind the glass and blinking signals against the
     // saved depth. Keep the static room VBO and its lightmap UVs intact.
     const live=[]
     for(let j=0;j<buff.n;j+=3){
       const material=Math.round(data[j*9+8])
       if(material===260||material===-5)live.push(j,j+1,j+2)
     }
     if(live.length){
       buff.live=gl.createBuffer();buff.indices=live.length
       gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buff.live)
       gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(live),gl.STATIC_DRAW)
     }
     buff.plates=prepareRoom(m.interior)
     const {charts,width,height}=roomCharts(data,buff.n,m.interior,m.panels),uv=new Uint16Array(size/9*2)
     for(const {j,x,y,w,h,panel} of charts){
       if(panel){
         for(let k=j;k<panel.end;k+=9){
           uv[k/9*2]=Math.round((x+(data[k]-panel.x)*w/13)/width*65535)
           uv[k/9*2+1]=Math.round((y+(panel.z+13-data[k+2])*h/13)/height*65535)
         }
         continue
       }
       const l=Math.round(x/width*65535),r=Math.round((x+w)/width*65535)
       const t=Math.round(y/height*65535),b=Math.round((y+h)/height*65535)
       uv.set([l,t,r,t,r,b,l,t,r,b,l,b],j/9*2)
     }
     Object.assign(buff,{id:m.interior,width,height,uv:gl.createBuffer()})
     gl.bindBuffer(gl.ARRAY_BUFFER,buff.uv);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW)
     gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.UNSIGNED_SHORT,true,4,0)
   }
   gl.bindVertexArray(null)
  }
  if(buff.indexed){
    gl.bindVertexArray(buff.vao)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buff.order??=gl.createBuffer())
    const count=buff.n+buff.ns+buff.ng
    let order=m.order
    if(m.indexed&&size/9<=65535){
      if(!m.shortOrder||m.shortOrder.length<count)m.shortOrder=new Uint16Array(order.length)
      m.shortOrder.set(order.subarray(0,count));order=m.shortOrder
    }
    buff.indexBytes=order.BYTES_PER_ELEMENT
    if(count)gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,order,buff.dynamic?gl.STREAM_DRAW:gl.STATIC_DRAW,0,count)
    gl.bindVertexArray(null)
  }
  return buff
 }
 function triangles(b,start,n){
   gl.bindVertexArray(b.vao)
   if(b.indexed)gl.drawElements(gl.TRIANGLES,n,b.indexBytes===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,start*b.indexBytes)
   else gl.drawArrays(gl.TRIANGLES,start,n)
 }
 // A moving part has a fixed triangle count and its contact shadow
 // follows its solid faces in the source mesh.
 function updateParts(buffer,mesh,solid,shade,end){
   if(scratch.length<mesh.v.length)scratch=new Float32Array(mesh.v.length)
   scratch.set(mesh.v)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer.buf)
   gl.bufferSubData(gl.ARRAY_BUFFER,solid*4,scratch,0,end)
   gl.bufferSubData(gl.ARRAY_BUFFER,(buffer.n*9+shade)*4,scratch,end,mesh.v.length-end)
 }
 // One off-axis frustum through the nearest visible bank of mirrors. Clip
 // at the silvering itself. Only opaque vertices enter this inexpensive pass.
 const glassPass=program(`
 layout(location=0)in vec3 pos;layout(location=1)in vec3 color;layout(location=2)in vec3 uvw;
 out vec3 p,c,tex;
 void main(){
   p=pos;c=color;tex=uvw;
   float dz=pos.z-eye.z,nearZ=aim.z-eye.z;
   vec2 xy=((pos.xy-eye.xy)*nearZ-(aim.xy-eye.xy)*dz)/size;
   gl_Position=vec4(xy,1.02*dz-2.02*nearZ,dz);
 }`,`
 uniform highp sampler2DArray tiles;
 uniform highp sampler2D finishes;
 in vec3 p,c,tex;out vec4 outColor;
 void main(){
   float k=round(tex.z);
   vec3 N=normalize(cross(dFdx(p),dFdy(p)));
   if(k>=300.)N=normalize(vec3(tex.xy,2.5*(tex.z-k)));
   vec3 paint=c;
   if(k>0.&&k<256.)paint*=texture(tiles,tex).rgb;
   if(k==264.||k==262.){
     vec2 st=k==264.?vec2(p.x+p.z,-p.y*365./418.)/1.08:p.xz*vec2(408./418.,1.)/1.32;
     vec2 uv=1.-abs(mod(st,2.)-1.);
     vec2 grid=k==264.?vec2(0.,1.):vec2(1.,0.);
     paint*=texture(finishes,(grid+.006+uv*(k==264.?vec2(.988,.866):vec2(.974,.988)))/3.).rgb;
   }
   float lum=.44+.28*abs(N.y)+.11*N.x+.081*N.z;
   outColor=vec4(paint*(k<0.?1.:lum),1.);
 }`)
 gl.useProgram(glassPass.p);gl.uniform1i(gl.getUniformLocation(glassPass.p,'finishes'),10)
 const silver=gl.createTexture(),mirrorFbo=gl.createFramebuffer(),mirrorDepth=gl.createRenderbuffer()
 gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,silver)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,320,192)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.activeTexture(gl.TEXTURE0)
 gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFbo)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,silver,0)
 gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth)
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,320,192)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth)
 const silverReady=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 let lastGlass=null,lastStamp=-1
 function reflectRoom(room,cam,f,r,u,zoom,aspect,post,buffers){
   let best=6,selected=null
   for(const g of room?.mirrors||[]){
     const x=g.x-cam[0],y=g.y-cam[1],z=g.z-cam[2],d=hypot(x,y,z),depth=x*f[0]+y*f[1]+z*f[2]
     if(z>-.085||depth<=0||d>=best||cam[0]<g.l||cam[0]>g.r||cam[2]>g.s)continue
     if(abs(x*r[0]+z*r[2])>depth*aspect/zoom+g.w/2||
        abs(x*u[0]+y*u[1]+z*u[2])>depth/zoom+g.h/2)continue
     best=d;selected=g
   }
   if(!selected||!silverReady){lastGlass=null;return}
   const stamp=performance.now()
   if(selected===lastGlass&&stamp-lastStamp<(post?62:112))return
   lastGlass=selected;lastStamp=stamp
   const {x,y,z,w,h}=selected
   gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFbo);gl.viewport(0,0,320,192)
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
   gl.clearBufferfv(gl.COLOR,0,[.18,.21,.23,1]);gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.useProgram(glassPass.p)
   gl.uniform3f(glassPass.u.eye,cam[0],cam[1],2*z-cam[2])
   gl.uniform3f(glassPass.u.aim,x,y,z+.004)
   gl.uniform2f(glassPass.u.size,w*.5,h*.5)
   for(const b of buffers)if(b.n)triangles(b,0,b.n)
   gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,post?target:null)
 }
 // One reusable colour + depth plate, allocated only for settled fixed
 // views. Match the postprocessing target so a blit preserves depth exactly.
 let backdrop=null
 function drawBackdrop(W,H,room,cam,look,lights,opts){
   if(!backdrop)backdrop={fbo:gl.createFramebuffer(),color:gl.createRenderbuffer(),depth:gl.createRenderbuffer()}
   const b=backdrop
   if(W!==b.w||H!==b.h){
     b.w=W;b.h=H;b.key=null
     gl.bindFramebuffer(gl.FRAMEBUFFER,b.fbo)
     for(const [buffer,format,point] of [[b.color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[b.depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
       gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
       gl.renderbufferStorage(gl.RENDERBUFFER,format,W,H)
       gl.framebufferRenderbuffer(gl.FRAMEBUFFER,point,gl.RENDERBUFFER,buffer)
     }
     gl.bindRenderbuffer(gl.RENDERBUFFER,null)
     b.ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
     gl.bindFramebuffer(gl.FRAMEBUFFER,target)
   }
   if(!b.ready)return false
   const key=[...cam,...look,cam.fov,opts.blackout,opts.lid?.[2],opts.valves,...lights.slice(0,8).flat()].join()
   if(b.room!==room||b.key!==key){
     b.room=room;b.key=key
     gl.bindFramebuffer(gl.FRAMEBUFFER,b.fbo)
     gl.clear(gl.DEPTH_BUFFER_BIT)
     gl.bindVertexArray(room.vao)
     gl.drawArrays(gl.TRIANGLES,0,room.n)
     gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target)
   }else gl.bindFramebuffer(gl.READ_FRAMEBUFFER,b.fbo)
   gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,target)
   return true
 }
 // Test small landmarks against the depth that actually reached the screen,
 // including streamed facades, props and the actor. Never read pixels or wait
 // for the GPU. Drop pending results on a cut, resize or lost eligibility.
 const sights=new Map()
 const sightShader=program(project+`
 uniform vec4 samples[12];
 void main(){
   vec4 p=samples[gl_VertexID];
   vec4 clip=project(p.xyz);
   // Test the near surface, leaving a margin for the edge of the frame.
   float d=clip.w-p.w;
   if(d<.15||length(p.xyz-eye)>visibility*.94||any(greaterThan(abs(clip.xy),vec2(.86,.82)*clip.w)))
     gl_Position=vec4(2.,2.,2.,1.);
   else gl_Position=project(mix(eye,p.xyz,d/clip.w));
   gl_PointSize=3.;
 }`,`out vec4 colour;void main(){colour=vec4(0.);}`)
 const samples=gl.getUniformLocation(sightShader.p,'samples[0]')
 function inSight(id,points,cam,look,time,prompt=false){
   let s=sights.get(id)
   if(!s){
     s={query:gl.createQuery(),since:null,prompt}
     sights.set(id,s)
   }
   s.points=points
   // Street actions already passed both CPU rays. Keep that immediate
   // result until depth is available, then also respect live occluders.
   if(!s.pending)return prompt
   const stable=canvas.width===s.w&&canvas.height===s.h&&time-s.time<.25&&
     cam.every((v,i)=>abs(v-s.eye[i])<.52&&abs(v-look[i]-s.axis[i])<.43)
   if(!stable){s.since=null;s.stale=true;s.hidden=false}
   if(!gl.getQueryParameter(s.query,gl.QUERY_RESULT_AVAILABLE))return prompt&&!s.hidden
   s.pending=false
   if(prompt){
     s.hidden=!s.stale&&!gl.getQueryParameter(s.query,gl.QUERY_RESULT)
     return !s.hidden
   }
   if(s.stale||!gl.getQueryParameter(s.query,gl.QUERY_RESULT)){s.since=null;return false}
   s.since??=s.time
   return time-s.since>=.09
 }
 function testSights(use,cam,look,time,prompt){
   let testing=false
   for(const [id,s] of sights){
     if(s.prompt!==prompt)continue
     if(!s.points){gl.deleteQuery(s.query);sights.delete(id);continue}
     if(!s.pending){
       if(!testing){
         testing=true;gl.bindVertexArray(null);use(sightShader)
         gl.colorMask(false,false,false,false);gl.depthMask(false)
       }
       gl.uniform4fv(samples,s.points)
       gl.beginQuery(gl.ANY_SAMPLES_PASSED,s.query)
       gl.drawArrays(gl.POINTS,0,s.points.length/4)
       gl.endQuery(gl.ANY_SAMPLES_PASSED)
       s.pending=true;s.stale=false;s.time=time;s.eye=cam.slice()
       s.axis=cam.map((v,i)=>v-look[i]);s.w=canvas.width;s.h=canvas.height
     }
     s.points=null
   }
   if(testing){gl.colorMask(true,true,true,true);gl.depthMask(true);gl.useProgram(city.p)}
 }
 function draw(buffers,cam,look,player,time,inside,lights,opts){
  if(opts.room)mapRoom(buffers[0])
  if(opts.room&&baked!==opts.room)bakeRoom(opts.room)
  if(!inside&&opts.post&&opts.casters)reflectCars(opts.casters,buffers,player)
  const W=canvas.width,H=canvas.height
  const fixed=inside&&cam.backdrop&&!player.lamp&&!opts.vision&&buffers[0].mapped
  const offscreen=(opts.post||fixed)&&attach(W,H),post=opts.post&&offscreen
  gl.viewport(0,0,W,H)
  let d=look.map((k,i)=>k-cam[i]),dist=hypot(...d),len=hypot(d[0],d[2])||.001
  let f=d.map(k=>k/dist),r=[-d[2]/len,0,d[0]/len],u=[-f[1]*r[2],len/dist,f[1]*r[0]]
  if(lastGlass||opts.room?.mirrors?.length){
    reflectRoom(opts.room,cam,f,r,u,opts.fov*min(1,W/H*1.08),W/H,offscreen,buffers)
    gl.viewport(0,0,W,H)
  }
  let lamps=new Float32Array(32),hues=new Float32Array(24)
  for(let i=0;i<min(8,lights.length);i++){
    fixedMask[i]=permanent.has(lights[i])?1:0
    let [x,y,z,rad,k]=lights[i];lamps.set([x,y,z,rad],i*4);hues.set([(k>>16&255)/193,(k>>8&255)/193,(k&255)/193],i*3)
  }
  let slope=opts.lampSlope??-.18
  if(opts.room?.surface&&player.lamp&&player.x>6.75){
    const y=opts.room.surface(player.x+sin(player.a)*1.3,player.z-cos(player.a)*1.3,player.y)
    if(y!==null&&abs(y-player.y)<.96)slope+=.69*(y-player.y)
  }
  const lampScale=opts.room?1/Math.hypot(1,slope):.98
  function use(shader){
    gl.useProgram(shader.p);let a=shader.u
    if(opts.valves&&a.joints)gl.uniform4fv(a.joints,opts.valves)
    if(opts.lid&&a.lid)gl.uniform3fv(a.lid,opts.lid)
    gl.uniform3fv(a.eye,cam);gl.uniform3fv(a.front,f);gl.uniform3fv(a.rightV,r);gl.uniform3fv(a.upV,u)
    gl.uniform2f(a.size,W,H);gl.uniform1f(a.t,shader===flakes?opts.snowTime:time);gl.uniform1f(a.indoors,+inside);// Apply indoor grain once, after compositing the live and cached layers.
    const grainPass=inside&&offscreen?shader===grade:shader!==grade
    gl.uniform1f(a.grainStrength,grainPass?.013+opts.radio*.048:0)
    gl.uniform1f(a.fov,opts.fov*min(1,W/H*1.08));gl.uniform1f(a.visibility,inside?(opts.interiorRange||29):opts.fog)
    gl.uniform3f(a.man,player.x,1.32+(player.y||0),player.z);gl.uniform3f(a.aim,sin(player.a)*lampScale,opts.room?slope*lampScale:-.18,-cos(player.a)*lampScale)
    gl.uniform1f(a.day,opts.day||0);gl.uniform1f(a.fire,opts.fire||0);gl.uniform1f(a.macro,opts.macro?1:0)
    gl.uniform1f(a.lamp,player.lamp?1:0);gl.uniform4fv(a.lamps,lamps);gl.uniform3fv(a.hues,hues)
  }
  const cast=shadowsReady&&(inside?!!opts.room&&player.lamp:post)
  if(cast){
   gl.viewport(0,0,shadowSize,shadowSize)
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2.)
   use(winterSun)
   if(inside){
     gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFbo);gl.clear(gl.DEPTH_BUFFER_BIT)
     batch(buffers[0],buffers[0].n,0)
     if(opts.room.doors)batch(buffers[1],buffers[1].n,0)
   }else{
     const list=opts.casters,x=player.x,y=1.32+(player.y||0),z=player.z
     // The final buffer changes on every frame. Invalidate on any
     // streamed VBO change, even if the number of cells stays constant.
     const last=list.length-1,cache=last>0&&list[last].dynamic&&(streetDepth??=allocateStreetDepth())
     const rebuild=!cache||!staticCasters||staticCasters.length!==last||
       (x-sunCentre[0])**2+(y-sunCentre[1])**2+(z-sunCentre[2])**2>4||
       staticCasters.some((b,i)=>b!==list[i])
     if(rebuild){
       sunCentre[0]=x;sunCentre[1]=y;sunCentre[2]=z
       gl.uniform3fv(sunView,sunCentre)
       gl.bindFramebuffer(gl.FRAMEBUFFER,cache||shadowFbo);gl.clear(gl.DEPTH_BUFFER_BIT)
       staticCasters=cache?list.slice(0,last):null
       for(const b of staticCasters||list)if(!outsideSun(b))batch(b,b.n,0)
     }
     if(cache){
       gl.bindFramebuffer(gl.READ_FRAMEBUFFER,cache)
       gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,shadowFbo)
       gl.blitFramebuffer(0,0,shadowSize,shadowSize,0,0,shadowSize,shadowSize,gl.DEPTH_BUFFER_BIT,gl.NEAREST)
       batch(list[last],list[last].n,0)
     }
   }
   gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null)
   gl.bindFramebuffer(gl.FRAMEBUFFER,post?target:null);gl.viewport(0,0,W,H)
  }
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);use(city);if(opts.wet)gl.uniform4fv(wetLion,opts.wet);else gl.uniform4f(wetLion,0,0,0,0)
  gl.uniform1i(sunOn,+cast);gl.uniform1i(hasField,opts.room?1:0);gl.uniform1f(storeyLocation,opts.room?.storey||0)
  if(!inside){gl.uniform3fv(sunSample,sunCentre);streamLight(cam[0],cam[2])}
  gl.uniform1fv(fixedBulb,fixedMask)
  gl.uniform1f(roomDim,1-(opts.vision||0)*(.46+.17*sin(time*4)))
  gl.uniform1i(mapped,opts.room&&buffers[0].mapped?1:0)
  gl.uniform1f(blackoutLocation,opts.blackout??-100)
  gl.uniform1f(powerFrontLocation,opts.powerFront??100)
  gl.uniform1f(lowestLocation,opts.room?.lowest||0)
  gl.uniform1f(silverZ,lastGlass?.z??-100)
  if(lastGlass){
    const {x,y,w,h}=lastGlass
    gl.uniform4f(silverRect,x-w*.5,y-h*.5,1/w,1/h)
  }
  function batch(b,n,start){
   if(!n)return
   triangles(b,start,n)
  }
  if(post&&probe&&face===6)gl.uniform4f(cubePos,probe[0],probe[1],probe[2],1)
  else gl.uniform4f(cubePos,0,0,0,0)
  // Only opaque, static geometry is reusable. Draw Ilya, his shadow,
  // props, glows and film grain live. A flashlight needs the full scene.
  const room=buffers[0]
  // Test all live geometry, including Ilya, against the same room depth
  // whether it was just drawn or restored from the fixed camera.
  const reuse=fixed&&offscreen&&!lastGlass&&drawBackdrop(W,H,room,cam,look,lights,opts)
  if(reuse&&room.live){
    gl.bindVertexArray(room.vao)
    gl.drawElements(gl.TRIANGLES,room.indices,gl.UNSIGNED_INT,0)
  }
  // Sample action depth after props but before the driver's opaque triangles.
  // Scripted first looks below still require the complete rendered view.
  const live=buffers[buffers.length-1]
  const split=sights.size&&live.actorStart!=null&&Array.from(sights.values()).some(s=>s.prompt)
  for(let i=reuse?1:0;i<buffers.length;i++){
    const b=buffers[i]
    batch(b,split&&b===live?b.actorStart:b.n,0)
  }
  if(sights.size)testSights(use,cam,look,time,true)
  if(split)batch(live,live.n-live.actorStart,live.actorStart)
  if(opts.horizon){
   const {mesh,sight}=opts.horizon
   gl.uniform1f(city.u.visibility,sight)
   batch(mesh,mesh.n,0)
   gl.uniform1f(city.u.visibility,opts.fog)
  }
  if(opts.exposure){gl.bindVertexArray(null);drawExposure(opts.exposure,use)}
  if(opts.contact){gl.bindVertexArray(null);drawFilm(opts.contact,use)}
  if(sights.size)testSights(use,cam,look,time,false)
  // The sky triangle is at far depth. Shade only uncovered pixels.
  gl.bindVertexArray(null);use(sky);gl.drawArrays(gl.TRIANGLES,0,3)
  use(city)
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
  for(let b of buffers)batch(b,b.ns,b.n)
  if(!inside){gl.bindVertexArray(null);use(flakes);gl.drawArrays(gl.POINTS,0,opts.snow);use(city)}
  gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE)
  for(let b of buffers)batch(b,b.ng,b.n+b.ns)
  gl.bindVertexArray(null)
  gl.depthMask(true)
  if(offscreen){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,colour)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,post?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST)
   if(post)gl.generateMipmap(gl.TEXTURE_2D)
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,depth)
   use(grade);gl.uniform1i(simple,+!post)
   gl.drawArrays(gl.TRIANGLES,0,3)
   gl.activeTexture(gl.TEXTURE0)
  }
 }
 // A small depth-tested print on the moving receipt. Keep it separate from
 // the 256px sign atlas and the static copy used by the inventory.
 let exposure
 function drawExposure(frame,use){
   if(!exposure){
     const shader=program(project+`
       uniform vec3 corners[3];
       out vec2 uv;
       void main(){
         const vec2 p[6]=vec2[](vec2(0,0),vec2(0,1),vec2(1,1),vec2(0,0),vec2(1,1),vec2(1,0));
         uv=p[gl_VertexID];
         gl_Position=project(corners[0]+uv.x*(corners[1]-corners[0])+uv.y*(corners[2]-corners[0]));
       }`,`
       uniform highp sampler2D negative;
       in vec2 uv;out vec4 colour;
       void main(){
         vec3 ink=texture(negative,uv).rgb;
         float grain=hash(floor(uv*vec2(602.,404.)))-.5;
         colour=vec4(ink*vec3(1.,.98,.94)+grain*.073,1.);
       }`)
     const canvas=document.createElement('canvas')
     canvas.width=664;canvas.height=444
     const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
     ctx.setTransform(2,0,0,2,332,236)
     const tex=gl.createTexture()
     gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex)
     gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,canvas.width,canvas.height)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
     for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
     exposure={shader,tex,ctx,corners:gl.getUniformLocation(shader.p,'corners'),image:gl.getUniformLocation(shader.p,'negative')}
   }
   const {shader,tex,ctx,corners,image}=exposure
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex)
   if(exposure.index!==frame.index){
     bridgeExposure(ctx,frame.index/24)
     gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,ctx.canvas)
     exposure.index=frame.index
   }
   gl.activeTexture(gl.TEXTURE0)
   use(shader);gl.uniform1i(image,1);gl.uniform3fv(corners,frame.corners)
   gl.drawArrays(gl.TRIANGLES,0,6)
 }
 const drawFilm=negatives.renderer(gl,program,project)
 const develop=createDarkroom(gl,program)
 return {develop,inSight,upload,updateParts,draw,bake,prepareRoom,mapRoom,free(b){if(backdrop?.room===b)backdrop.room=null;if(b.order)gl.deleteBuffer(b.order);if(b.live)gl.deleteBuffer(b.live);if(b.uv)gl.deleteBuffer(b.uv);gl.deleteVertexArray(b.vao);gl.deleteBuffer(b.buf)}}
}
