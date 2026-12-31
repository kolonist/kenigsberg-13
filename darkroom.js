'use strict'
// Orthographic negative. The child has her own depth buffer, lit in the
// snowy scene before either the emulsion or the developer is evaluated.
function winterCoat(t,out){
 const {sin,cos,PI,hypot}=Math
 const fade=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
 const turn=fade(4.09,4.91),walk=fade(5.33,5.98)
 const step=Math.max(0,(t-5.62)/.338),phase=PI*step
 const brush=fade(4.53,4.99)-fade(5.32,5.93)
 const shake=sin(21*(t-4.9))*brush
 const sway=sin(phase)*walk
 const bounce=.013*walk*Math.abs(sin(phase))-.029*brush
 const yaw=3.52-2.19*turn+.51*walk+.094*sway
 const headYaw=3.74-2.62*turn+.86*walk-.052*sway
 const countStart=out.length
 const place=(a,x,y,z)=>[x*cos(a)+z*sin(a),y+bounce,z*cos(a)-x*sin(a)]
 const point=(x,y,z)=>place(yaw,x,y,z)
 const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
 function strip(rings,k){
   for(let j=1;j<rings.length;j++){
     const a=rings[j-1],b=rings[j]
     for(let i=1;i<a.length;i++){
       for(const p of [a[i-1],a[i],b[i],b[i],b[i-1],a[i-1]])out.push(p[0],p[1],p[2],k)
     }
   }
 }
 // The profile is a series of elliptical cross sections. Use a little
 // extra fabric at the hem so the pleats swing after the body turns.
 function loft(rows,at,k,n=26){
   strip(rows.map(([y,w,d,z=0],i)=>Array.from({length:n+1},(_,j)=>{
     const a=2*PI*j/n
     return at(w*cos(a),y,z+d*sin(a),a,i)
   })),k)
 }
 function ball(p,w,h,d,k,n=14){
   loft(Array.from({length:10},(_,i)=>{
     const a=PI*(i/9-.5)
     return [h*sin(a),w*cos(a),d*cos(a)]
   }),(x,y,z)=>plus(p,x,y,z),k,n)
 }
 function limb(a,b,r,s,k){
   const [x,y,z]=b.map((v,i)=>v-a[i]),l=hypot(x,y,z)||1
   const c=hypot(y,x)||1,u=[y/c,-x/c,0],v=[z*x/c/l,z*y/c/l,-c/l]
   strip([[0,r*.78],[.12,r],[.47,(r+s)*.49],[.74,s],[.83,s*1.04],[1,s*.92]].map(([f,h])=>
     Array.from({length:15},(_,j)=>a.map((p,i)=>p+(b[i]-p)*f+h*(u[i]*sin(j*PI/7)+v[i]*cos(j*PI/7))))),k)
 }
 for(const s of [-1,1]){
   // Alternate support feet. While one boot is planted, its companion
   // travels two half-strides on an arc over the snow.
   const p=step+(s<0?1:0),i=Math.floor(p/2)*2-(s<0?1:0),u=Math.min(1,p%2)
   const f=u*u*(3-2*u),lift=Math.sin(PI*u)
   const x=(Math.max(0,i-.5)*(1-f)+(i+1.5)*f-step)*.2516*walk-.072*s*(1-walk)
   const z=-s*.065*walk+.012*s-.052*s*turn*(1-walk)
   const ankle=[x,.068+.079*lift+.022*sin(PI*(s<0?fade(4.01,4.52):fade(4.45,4.95))),z]
   const hip=point(.069*s,.48,0)
   const knee=[(hip[0]+x)/2+.023+.076*lift,.263+.032*lift,z-.02]
   ball(knee,.043,.045,.043,.2)
   limb(hip,knee,.057,.043,.19)
   limb(knee,ankle,.042,.032,.205)
   const angle=s<0?3.5-2.06*fade(4.01,4.52):3.51-2.04*fade(4.45,4.95)
   const boot=(x,y,z)=>plus(ankle,x*cos(angle)+z*sin(angle),y,z*cos(angle)-x*sin(angle))
   loft([[-.073,.001,.001,.029],[-.072,.043,.076,.029],[-.06,.044,.08,.029],[-.041,.044,.077,.028],[-.028,.04,.05,.01],[.011,.038,.039],[.092,.047,.046],[.101,.043,.042]],boot,.095,18)
   loft([[-.074,.042,.078,.029],[-.069,.046,.078,.028],[-.061,.045,.077,.028]],boot,.067)
   for(let j=0;j<3;j++)ball(boot(0,.026*j-.019,.034),.018,.003,.004,.18,9)
   loft([[.08,.046,.048],[.084,.051,.05],[.107,.049,.048],[.11,.042,.042]],boot,.34,18)
 }
 loft([[.301,.001,.001],[.303,.195,.144],[.317,.198,.142],[.382,.184,.131],[.49,.157,.117],[.558,.138,.101],[.609,.132,.096],[.683,.148,.111],[.747,.134,.092],[.782,.09,.078],[.79,.038,.041]],
   (x,y,z,a)=>{
     const hem=Math.max(0,(.59-y)*3.47),r=1+hem*(.033*cos(12*a)+.019*sin(21*a))
     return point(x*r,y+hem*.008*cos(6*a),z*r-hem*(.051*walk+.031*sway))
   },.307,52)
 for(let j=0;j<5;j++){
   const y=.715-.065*j,z=[.112,.109,.106,.106,.12][j]
   for(const a of [-1,1]){
     const p=point(.043*a,y,z-.002)
     ball(p,.012,.012,.008,.084,9)
     ball(plus(p,.002,.003,.006),.008,.008,.004,.514,9)
   }
 }
 for(const s of [-1,1]){
   limb(point(s*.087,.46,.092),point(s*.133,.426,.068),.01,.01,.435)
   for(let j=0;j<5;j++)limb(point(.069*s,.3+.03*j,.131-.009*j),point(.069*s,.33+.03*j,.123-.009*j),.003,.003,.387)
 }
 loft([[.545,.14,.104],[.55,.144,.107],[.579,.139,.104],[.584,.134,.1]],point,.191)
 for(const s of [-1,1]){
   const shoulder=point(.13*s,.712,.002)
   const elbow=point(s*(.177+.019*brush),.567+.05*brush,.025+s*.072*sway+.059*brush)
   const hand=point(s*.181-(s>0?.296:.115*s)*brush,.423+brush*(s>0?.235+.042*shake:.165),.04+s*.123*sway+brush*.153)
   ball(shoulder,.061,.061,.061,.27)
   limb(shoulder,elbow,.067,.053,.312)
   for(let i=0;i<5;i++){
     const a=i/5,at=shoulder.map((v,k)=>v*(1-a)+elbow[k]*a)
     ball(at,.067-.014*a,.037,.065-.014*a,.299+.018*sin(i*8),11)
   }
   ball(elbow,.054,.053,.051,.25)
   const at=f=>hand.map((v,i)=>elbow[i]+(v-elbow[i])*f)
   limb(elbow,at(.91),.054,.045,.268)
   limb(at(.74),at(.91),.049,.048,.45)
   for(let j=0;j<3;j++)limb(at(.76+.05*j),at(.79+.05*j),.051,.051,.23)
   // Snow sheds from the nearer sleeve at each flick.
   if(s<0&&t<5.68)for(let j=0;j<38;j++){
     const a=.56+.29*sin(51.5*j),b=j*3.93
     const f=Math.max(0,t-4.91-.34*(j%5)/5)
     const r=.0026+.0017*Math.cos(j*2.7)
     if(f<.18+.16*Math.cos(j)*Math.cos(j))
       ball(plus(at(a),.04*cos(b)-.4*f,.043+.016*sin(b)-3.4*f*f+.34*f,.027+.11*f),r,r,r,.99,5)
   }
   ball(hand,.037,.048,.038,.195)
   ball(plus(hand,-.023*s,.003,.022),.019,.024,.021,.22)
 }
 // Face in profile, hair beneath the hat and two plaits.
 const head=(x,y,z)=>{
   const a=.05+brush*.373
   return place(headYaw,x,.812+(y-.812)*cos(a)-z*sin(a),z*cos(a)+(y-.812)*sin(a))
 }
 loft([[.791,.025,.021,.037],[.803,.052,.061,.03],[.84,.077,.085,.014],[.877,.086,.091],[.935,.082,.08],[.965,.01,.01]],head,.735)
 ball(head(0,.848,.099),.009,.011,.013,.68)
 ball(head(0,.828,.096),.018,.003,.004,.225)
 ball(head(0,.874,-.027),.092,.091,.085,.164)
 for(let j=0;j<23;j++){
   const a=j*.132+.129
   const r=.092+.004*sin(j*91.)
   limb(head(r*cos(a),.885,-r*sin(a)-.023),head(.093*cos(a),.797+.014*sin(j*31.),-.098*sin(a)-.027),.012,.016,.138+.04*sin(j*5.1))
 }
 for(const s of [-1,1]){
   ball(head(.037*s,.864,.091),.012,.006,.003,.368,11)
   ball(head(.037*s,.862,.095),.009,.003,.002,.148,10)

   ball(head(.038*s,.875,.091),.014,.002,.003,.211)

   ball(head(.073*s,.858,-.023),.027,.058,.068,.134)
   let a=head(.074*s,.847,-.042)
   for(let i=1;i<=9;i++){
     const b=head(s*(.066+.003*i+.005*sin(2*i)),.85-.018*i,-.066-.009*i-.011*sway)
     limb(a,b,.021-i*.001,.019-i*.001,.168)
     a=b
   }
   ball(a,.016,.011,.014,.61)
 }
 // Scarf, trailing end, tassels and knitted hat.
 loft([[.738,.1,.114],[.753,.127,.123],[.783,.117,.123],[.802,.102,.107],[.813,.083,.086]],point,.47)
 for(let i=0;i<2;i++){
   let p=point(.068,.776,-.115)
   for(let j=1;j<14;j++){
     const k=j/13
     const q=point(.066+.045*i+.025*sin(4*k+1.4*walk),.77-k*(.243-i*.062)+walk*.039*k,-.121-.041*k-walk*k*(.074+.042*cos(phase-3*k)))
     limb(p,q,.026,.027,j%4===0?.241:.48)
     p=q
   }
 }
 loft([[.887,.088,.096],[.93,.105,.106],[.979,.092,.091,-.008],[1.01,.066,.059,-.012],[1.024,.018,.02,-.023]],head,.53)
 loft([[.886,.091,.099],[.89,.106,.11],[.932,.111,.111],[.937,.099,.098]],(x,y,z,a)=>{
   const rib=1+.016*sin(39*a)
   return head(x*rib,y,z*rib)
 },.59,80)
 for(let j=0;j<2;j++)loft([[.895+.019*j,.109,.113],[.9+.019*j,.11,.114]],head,.31,44)
 for(let j=0;j<21;j++){
   const a=2*PI*j/21
   ball(head(.108*sin(a),.907,.114*cos(a)),.005,.005,.005,.895,6)
 }
 for(let i=0;i<11;i++)ball(head(.024*sin(i*1.71),1.046+.018*cos(i*2.7),-.026+.02*cos(i*1.71)),.026,.028,.026,.683,9)
 return out.length-countStart
}

function createDarkroom(gl,program){
 const source=new Image()
 graphics.then(files=>{source.src=files.bridgePrint})
 let paint=null
 function prepare(){
   if(paint)return
   const figure=program(`
    layout(location=0) in vec4 vertex;
    out float wool;
    out vec3 pos;
    void main(){
      pos=vertex.xyz;wool=vertex.w;
      float stepIndex=max(0.,(t-5.62)/.338);
      vec2 uv=vec2(.598+.079*stepIndex,.097+.012*stepIndex)+vec2(.314,.471)*(vec2(pos.x,pos.y-.089*pos.z));
      gl_Position=vec4(uv*2.-1.,-.7*pos.z,1.);
    }`,`
    in float wool;
    in vec3 pos;
    out vec4 colour;
    void main(){
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      float v=.048+wool*(.48+.45*max(0.,dot(n,normalize(vec3(-.6,.88,.1))))+.13*n.z);
      if(pos.y>.887)v+=.036*sin(481.*pos.x+sin(pos.y*61.))+.019*cos(382.*pos.y);
      if(pos.y>.313&&pos.y<.546)v+=.021*cos(56.*pos.y+91.*pos.x+7.*pos.z);
      v+=.184*pow(max(0.,1.-abs(n.z)),3.)*max(n.y,0.);
      v+=.11*(hash(floor(pos.xy*401.))-.5);
      colour=vec4(vec3(v),1.);
    }`)
   const surface=program(`
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(2.*p-1.,0.,1.);
    }`,darkroomSurface)
   const vao=gl.createVertexArray(),buf=gl.createBuffer()
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)
   gl.bindVertexArray(null)
   const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
   const W=1152,H=768
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   function texture(slot){
     const tex=gl.createTexture()
     gl.activeTexture(slot);gl.bindTexture(gl.TEXTURE_2D,tex)
     for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
     return tex
   }
   const child=texture(gl.TEXTURE2)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,child,0)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   const plate=texture(gl.TEXTURE1)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([210,210,210,255]))
   gl.useProgram(surface.p)
   gl.uniform1i(gl.getUniformLocation(surface.p,'plate'),1)
   gl.uniform1i(gl.getUniformLocation(surface.p,'child'),2)
   gl.activeTexture(gl.TEXTURE0)
   let uploaded=false
   const vertices=[]
   let data=new Float32Array(240000)
   paint=t=>{
     gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true)
     gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,W,H)
     gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT)
     if(t>1.55&&t<7.91){
       vertices.length=0
       winterCoat(t,vertices)
       gl.useProgram(figure.p);gl.uniform1f(figure.u.t,t)
       gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
       if(data.length<vertices.length)data=new Float32Array(vertices.length*2)
       data.set(vertices)
       gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,0,vertices.length)
       gl.drawArrays(gl.TRIANGLES,0,vertices.length/4);gl.bindVertexArray(null)
     }
     gl.bindFramebuffer(gl.FRAMEBUFFER,null)
     gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
     gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,plate)
     if(!uploaded&&source.naturalWidth){
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
       gl.generateMipmap(gl.TEXTURE_2D)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
       uploaded=true
     }
     gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,child)
     gl.activeTexture(gl.TEXTURE0);gl.disable(gl.DEPTH_TEST)
     gl.useProgram(surface.p);gl.uniform1f(surface.u.t,t)
     gl.uniform2f(surface.u.size,gl.drawingBufferWidth,gl.drawingBufferHeight)
     gl.drawArrays(gl.TRIANGLES,0,3)
   }
 }
 return t=>{prepare();paint(t)}
}

// Table space in units of one half-width of the tray. Trace the water
// surface and the paper separately so that the reflections stay on top.
const darkroomSurface=`
uniform highp sampler2D plate,child;
out vec4 colour;
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float gauss(float x){return exp(-x*x);}
float grain(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float rect(vec2 p,vec2 s,float r){
 vec2 d=abs(p)-s+r;
 return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
float line(vec2 p,vec2 a,vec2 b){
 vec2 v=b-a;
 return length(p-a-v*sat(dot(p-a,v)/dot(v,v)));
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec2 wave(vec2 p,float age,float frequency){
 float r=length(p)+.001,front=age*1.13-r;
 return p/r*gauss((front-.087)*4.1)*cos(front*frequency)*exp(-1.39*r)*smoothstep(0.,.17,age);
}
vec2 slope(vec2 p,float bank){
 vec2 n=wave(p-vec2(-.68,.22),t-.47,49.)*.06+
        wave(p-vec2(.749,-.263),t-.87,77.)*.065+
        wave(p-vec2(.649,-.285),t-1.54,83.)*.048+
        wave(p-vec2(-.714,-.328),t-3.23,63.)*.046+
        wave(p-vec2(.691,-.089),t-7.22,71.)*.079+
        wave(p-vec2(.775,-.278),t-8.51,47.)*.048+
        wave(p-vec2(-.83,-.41),t-1.11,37.)*.054;
 n+=vec2(sin(14.*p.x+5.*p.y+3.4*t),cos(19.*p.y-7.*p.x+3.7*t))*(.004+.022*exp(-.65*t));
 n+=.005*vec2(sin(6.*p.x+t*2.7),sin(p.y*8.-t*3.1));
 n+=.17*exp(51.*min(0.,bank))*normalize(p+.00001)*smoothstep(-.13,0.,bank);
 return n;
}
float dust(vec2 uv,float seed){
 vec2 p=uv*vec2(38.,25.)+seed;
 float g=hash(floor(p));
 return smoothstep(.91,1.,g)*(1.-smoothstep(.007,.061,length(fract(p)-.5)));
}
float mitten(vec2 p){
 p=rot(.29)*p;
 float d=rect(p,vec2(.044,.067),.042);
 d=min(d,line(p,vec2(-.027,-.03),vec2(-.061,.012))-.016);
 return min(d,rect(p+vec2(0,.067),vec2(.038,.017),.006));
}
vec3 exposure(vec2 uv,vec2 p,float age,float fibres){
 vec2 coord=vec2(uv.x,1.-uv.y);
 float silver=texture(plate,coord).r;
 float start=smoothstep(3.82,4.56,t);
 float snowTime=max(0.,t-4.);
 vec2 b=vec2(.00067,.00099);
 vec4 girl=(4.*texture(child,uv)+texture(child,uv+b)+texture(child,uv-b)+texture(child,uv+vec2(b.x,-b.y))+texture(child,uv+vec2(-b.x,b.y)))*.125;
 // The shadow and scuffed snow remain on the pavement after she leaves.
 float stepIndex=max(0.,(t-5.62)/.338);
 vec2 foot=vec2(.598+.079*stepIndex,.097+.012*stepIndex);
 vec2 track=vec2((uv.x-.598)/.079,uv.y-.097-.152*(uv.x-.598));
 float j=floor(track.x+.5);
 track=vec2((track.x-j)*3.9,(track.y+.007*cos(3.14159*j))*126.);
 if(j>=0.&&t>5.62&&j<=stepIndex)silver-=.176*exp(-dot(track,track));
 vec2 sh=(uv-foot+vec2(.033,.006))*vec2(10.3,54.);
 silver*=1.-.39*exp(-dot(sh,sh))*smoothstep(2.6,4.,t);
 vec2 feet=(uv-foot)*vec2(16.2,165.);
 silver*=1.-.51*exp(-dot(feet,feet))*smoothstep(2.6,4.,t);
 silver=mix(silver,girl.x/max(.01,girl.a),girl.a*smoothstep(2.56,3.98,t));
 vec2 drift=vec2(.014,.081)*snowTime;
 silver+=start*(.31*dust(uv+drift,3.)+.45*dust(.53*uv+drift,41.));
 // Dark grains reduce first. A shallow wash of dilute developer moves
 // across the fibre, with different onset times even at the same density.
 float grad=grain(p*4.3)+.46*grain(p*11.)+.18*grain(p*32.)-.82;
 float localAge=age-.36*grad-.11*fibres;
 float density=1.-smoothstep(.016,.978,silver);
 float image=(.062+.88*density)*smoothstep(.56+1.44*silver,2.38+1.34*silver,localAge);
 float edge=rect(p,vec2(.761,.507),.002);
 float border=1.-smoothstep(-.001,.001,edge);
 float base=.948+.026*fibres+.018*grad;
 float printValue=base-border*image;
 float stain=mitten(p-vec2(.736,-.117));
 float wet=1.-smoothstep(-.006,.009,stain+.011*grain(p*103.));
 wet*=smoothstep(7.21,7.53,t)*(.18+.21*grain(p*285.)+.08*sin(p.x*432.+p.y*127.));
 printValue*=1.-wet;
 // Safelight is strongest on the paper edges and reflects off the bath.
 float red=1.-smoothstep(.72,3.48,t)*.93;
 vec3 tint=mix(vec3(.984,.967,.936),vec3(1.,.441,.348),red);
 tint=mix(tint,vec3(1.,.724,.624),.18*(1.-border));
 vec3 c=vec3(.021,.017,.024)+max(.0,printValue)*tint*(.94-.055*p.x-.068*dot(p,p));
 c+=.058*wet*gauss((stain+.008)*147.);
 return c;
}
vec3 bench(vec2 p,float edge,float grit){
 float wood=grain(p*vec2(9.,129.))*.48+grain(p*vec2(3.3,46.))*.27;
 float crack=smoothstep(.47,.5,abs(fract(p.y*3.1+.314)-.5));
 vec3 c=vec3(.127,.055,.042)*(.52+wood+grit*.28-.3*crack);
 c+=vec3(.49,.047,.009)*gauss((p.x+1.28)*3.)*gauss((p.y-.39)*1.63);
 c*=.43+.57*smoothstep(.0,.17,edge);
 // Perforated film curling off the left of the worktop.
 vec2 strip=rot(.217)*p+vec2(1.307,.223);
 if(abs(strip.x)<.139){
   float y=fract(strip.y*3.59);
   float negative=texture(plate,vec2(y,.5+strip.x*5.)).r;
   float hole=rect(vec2(abs(strip.x)-.116,(fract(strip.y*25.13)-.5)*.04),vec2(.011,.008),.003);
   float frame=step(abs(strip.x),.091)*step(abs(y-.5),.474);
   vec3 tint=vec3(.209,.069,.049)*(.65+frame*(.72-1.28*negative));
   tint+=vec3(.51,.071,.016)*gauss((strip.y-.49)*4.5);
   c=mix(tint,c,1.-smoothstep(-.001,.001,hole));
 }
 // Knurled dial of the darkroom timer. Raised glass, hand and index marks.
 vec2 q=p-vec2(1.295,.369);
 float r=length(q),a=atan(q.x,q.y);
 if(r<.246){
   float glint=gauss((cos(a+.81)-.62)*9.);
   c=vec3(.112,.084,.067)*(.73+.24*cos(a*90.));
   if(r<.228)c=vec3(.082+.12*glint);
   if(r<.205)c=vec3(.091,.059,.046)+vec3(.61,.195,.093)*step(.154,r)*step(.86,cos(a*60.));
   if(r<.192&&r>.127&&cos(a*12.)>.982)c=vec3(.915,.392,.216);
   if(line(q,vec2(0.),.174*vec2(sin(.10472*(t-.46)),cos(.10472*(t-.46))))<.005)c=vec3(.94,.097,.022);
   c+=vec3(.47,.249,.16)*(gauss((r-.21)*171.)*glint+.35*gauss((q.x-q.y+.11)*20.));
   if(r<.018)c=vec3(.57,.312,.164);
 }
 // Beads spilled on the table.
 vec2 cell=p*17.,id=floor(cell);
 float spot=length(fract(cell)-.5);
 if(hash(id)>.812){
   float rad=.036+.21*hash(id+62.);
   c*=1.-.4*(1.-smoothstep(rad-.02,rad,spot));
   c+=gauss((spot-rad)*65.)*vec3(.334,.09,.04)*sat(.55+3.*(fract(cell.x)-.5));
 }
 return c;
}
void main(){
 vec2 screen=(gl_FragCoord.xy-.5*size)/size.y;
 float aspect=size.x/size.y, push=smoothstep(.48,4.75,t)-.43*smoothstep(7.24,8.84,t);
 float span=max(mix(1.81,1.255,push),mix(2.33,1.79,push)/aspect);
 vec2 plane=span*screen;
 float tilt=.319-.196*push;
 vec2 p=rot(-.072+.102*push)*(plane/(1.-plane.y*tilt*.308));
 p.y*=1.+.69*tilt*tilt;
 p+=vec2(-.064+.092*push,.019-.034*push);
 float grit=hash(gl_FragCoord.xy+floor(t*19.))-.5;
 float mottle=grain(p*172.)-.5;
 float lip=rect(p,vec2(1.044,.755),.112);
 float bank=rect(p,vec2(.963,.669),.063);
 vec3 c;
 vec3 safe=vec3(1.,.119,.047);
 if(lip>0.)c=bench(p,lip,mottle);
 else if(bank>0.){
   // Glossy moulded darkroom tray. Scuffed ivory plastic with a rolled edge.
   vec2 norm=normalize(p-clamp(p,-vec2(.902,.606),vec2(.902,.606))+.00001);
   float face=dot(norm,vec2(-.57,.82));
   float ridge=gauss((lip+.031)*58.);
   float spec=gauss((lip+.028+.014*face)*260.)+.79*gauss((bank-.006)*255.);
   c=vec3(.59,.192,.141)*(.35+ridge*.63+.32*face+.16*mottle);
   c+=safe*spec*.53+vec3(.67,.392,.272)*spec*sq(face);
   c+=.29*gauss((lip+.003)*322.)*vec3(.86,.326,.153);
   c*=1.-.43*gauss((lip+.013)*184.);
 }else{
   vec2 n=slope(p,bank);
   vec2 b=p+.148*n+vec2(0.,.017);
   float ribs=abs(fract(b.x*9.5)-.5);
   float rib=gauss((ribs-.12)*21.);
   float trough=.71+.24*cos(b.x*59.69);
   c=vec3(.352,.105,.079)*(trough+.10*mottle+.27*rib)*(.57+.43*smoothstep(-.087,-.012,-bank));
   // A slightly bowed sheet touches down left edge first, then floats
   // just below the surface. Its moving contact line seeds the ripples.
   float fall=1.-smoothstep(.06,1.27,t);
   float lift=smoothstep(8.54,9.12,t);
   vec2 paper=rot(.027-.057*fall+.016*sin(2.47*t)*exp(-t*.73))*(p-vec2(.096,-.128)*fall);
   float age=t-.56-.49*paper.x+.07*paper.y;
   float under=smoothstep(-.12,.13,age);
   paper+=under*(.0017*vec2(sin(1.41*t),cos(1.84*t))+.195*n);
   paper.y+=fall*.183*(.51+paper.x);
   float curl=lift*pow(sat(.47+paper.x*.63-paper.y*.31),4.);
   paper+=vec2(.013,.072)*curl;
   age-=curl*9.8;
   float fibres=hash(floor(paper*1023.))-.5;
   float d=rect(paper,vec2(.813,.562),.005)+.00092*fibres;
   float shade=rect(paper+vec2(-.015,.026+.041*fall+.06*curl),vec2(.813,.562),.009);
   c*=.46+.54*smoothstep(.0,.03,shade);
   vec3 printColour=exposure(.5+paper/vec2(1.522,1.014),paper,age,fibres);
   c=mix(c,printColour,1.-smoothstep(-.0015,.0015,d));
   c+=vec3(.49,.186,.06)*gauss(age*34.)*step(d,.0);
   c+=vec3(.092,.082,.071)*gauss((d+.003)*341.);
   // Fluorescent strip and red lamp reflected in the moving bath.
   vec2 q=p+3.56*n;
   float ray=q.y-.451+.149*q.x+.054*push+.018*sin(t*2.9);
   float band=(gauss(ray*83.)+.78*gauss((ray-.035)*128.)+.19*gauss(ray*14.))*(1.-smoothstep(-.19,.67,q.x));
   // Caustics at the little wave crests, including the circular echoes
   // of the drops as the tongs leave the tray.
   float glint=smoothstep(.011,.065,length(n))*(.18+.64*gauss((q.y+.23)*3.))*(.58+.42*grain(q*13.));
   c+=glint*vec3(.46,.382,.313)*(1.-smoothstep(-.088,-.068,bank))*under;
   float lamp=gauss((q.x+.914)*5.)*gauss((q.y-.303)*3.7);
   float shine=gauss((q.x-1.01+.12*q.y)*13.)*.31;
   float pool=1.-step(.0,-age)*step(d,0.);
   c+=pool*(vec3(.49,.327,.258)*(band*.51+shine)+safe*(.81*lamp+.12*gauss((q.x+.8)*7.)));
   c+=vec3(.41,.164,.082)*gauss((bank+.015)*287.);
   c*=1.-.54*exp(58.*bank);
   // Tiny trapped bubbles cling to the edge of the paper.
   vec2 grid=(p+.016*n)*48.;
   float seed=hash(floor(grid));
   if(seed>.72&&d>-.028&&d<.075){
     vec2 offset=fract(grid)-.5;
     float sizeB=.033+.25*pow(hash(floor(grid)+34.),4.);
     float rr=length(offset);
     c*=1.-.37*(1.-smoothstep(sizeB-.039,sizeB+.024,rr));
     c+=vec3(.87,.64,.49)*gauss((rr-sizeB)*25.)*sat(.28+offset.y*4.-offset.x);
   }
 }
 // Stainless print tongs release the curled corner, move away and
 // return to lift it as the timer reaches eight seconds.
 float move=smoothstep(.92,1.91,t)-smoothstep(7.67,8.54,t);
 vec2 tong=rot(.49-.22*move)*(p-vec2(.771+.75*move+.067*(1.-smoothstep(.06,1.27,t)),-.308+.066*move-.068*smoothstep(8.54,9.12,t)-.154*(1.-smoothstep(.06,1.27,t))));
 float arm=rect(tong-vec2(.44,0.),vec2(.439,.029),.022);
 float pad=rect(tong-vec2(.047,0.),vec2(.082,.036),.022);
 float edge=min(arm,pad);
 c*=1.-.45*gauss((edge+.005)*39.);
 if(edge<0.){
   float v=tong.y;
   float steel=.16+.64*gauss((v-.018)*307.)+.28*gauss((v+.012)*188.)+.084*grit;
   c=vec3(1.,.714,.644)*steel;
   if(pad<0.)c=vec3(.246,.102,.069)*(.72+v*6.+.15*sin(323.*tong.x))+.08*gauss((v-.021)*291.);
   if(tong.x>.26)c*=.76+.18*sin(235.*tong.x);
   if(tong.x>.117&&tong.x<.19){
     float r=length(tong-vec2(.152,0.));
     c*=1.-.54*gauss((r-.017)*225.);
     c+=.54*gauss((r-.012)*318.)*sat(.5+v*49.);
   }
 }
 float vignette=1.-.26*dot(screen,screen);
 c=c*max(.45,vignette)+.034*grit;
 colour=vec4(c,1.);
}`
