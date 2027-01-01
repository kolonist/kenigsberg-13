'use strict'
function createDarkroom(gl,program){
 const source=new Image()
 graphics.then(files=>{source.src=files.bridgePrint})
 let paint=null
 function prepare(){
   if(paint)return
   const surface=program(`
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(2.*p-1.,0.,1.);
    }`,darkroomSurface)
   function texture(slot){
     const tex=gl.createTexture()
     gl.activeTexture(slot);gl.bindTexture(gl.TEXTURE_2D,tex)
     for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
     return tex
   }
   const plate=texture(gl.TEXTURE1)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([210,210,210,255]))
   gl.useProgram(surface.p)
   gl.uniform1i(gl.getUniformLocation(surface.p,'plate'),1)
   gl.activeTexture(gl.TEXTURE0)
   let uploaded=false
   paint=t=>{
     gl.disable(gl.BLEND)
     gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
     gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,plate)
     if(!uploaded&&source.naturalWidth){
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
       gl.generateMipmap(gl.TEXTURE_2D)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
       uploaded=true
     }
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
uniform highp sampler2D plate;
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
 // Impressions advance by themselves. Each new print stays on the developed paper.
 for(int i=0;i<10;i++){
   float step=float(i);
   vec2 q=uv-vec2(.43+.054*step,.081+.007*step+.008*cos(step*3.14159));
   q=rot(-.11+.17*cos(step*3.14159))*q;
   vec2 heel=(q+vec2(.009,0.))*vec2(210.,235.);
   vec2 toe=(q-vec2(.005,0.))*vec2(99.,190.);
   float mark=exp(-dot(heel,heel))+exp(-dot(toe,toe))*(.8+.2*cos(q.x*1550.));
   silver-=.62*mark*smoothstep(3.75+.34*step,3.98+.34*step,t);
 }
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
