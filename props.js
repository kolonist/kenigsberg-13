// Collectibles are modelled face up in their resting positions. The same
// geometry is used on the table and on both sides of the inspection screen.
var {propModel,propHeight}=(()=>{
  const {PI,sin,cos,hypot,abs,min,max}=Math, tau=2*PI;
  const cache=new Map();
  const brass=0xba8546,light=0xe6bc79,brown=0x5b3825,ash=0x403631;
  const zinc=0xbebebb,steel=0x8d9598,iron=0x4c5256,ink=0x231e21;
  const ivory=0xefe1c1,linen=0xe8dec9,red=0xad2424;
  const circle=(x,z,r,a)=>[x+r*cos(a),z+r*sin(a)];
  const point=([x,z],h)=>[x,h,z];
  const mixPt=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const shade=(k,v)=>(min(255,(k>>16)*v)<<16)|(min(255,(k>>8&255)*v)<<8)|min(255,k%256*v);
  const glyph={
    'И':[[0,0,0,9,5,0,5,9]],
    'К':[[0,0,0,9],[5,0,0,4.5,5,9]],
    'Л':[[0,9,1,8,1.5,0,5,0,5,9]],
    'Ь':[[0,0,0,9,4,9,5,8,5,5.5,4,4.5,0,4.5]],
    'Е':[[5,0,0,0,0,9,5,9],[0,4.5,4,4.5]],
    '7':[[0,0,5,0,1.5,9]],
    '8':[[1,4.5,0,3.5,0,1,1,0,4,0,5,1,5,3.5,4,4.5,1,4.5,0,5.5,0,8,1,9,4,9,5,8,5,5.5,4,4.5]],
    '9':[[5,4,4,5,1,5,0,4,0,1,1,0,4,0,5,1,5,7,3,9,1,9]],
    '0':[[ 1,0,4,0,5,1,5,8,4,9,1,9,0,8,0,1,1,0]],
    '1':[[0,2.4,2.9,.1,2.9,9],[.5,9,5.4,9]],
    '2':[[0,1.3,1.4,0,4.2,0,5,1,5,3.2,0,9,5.4,9]],
    '3':[[.1,.9,1.5,0,3.9,0,5,1,5,3.1,3.3,4.3,1.9,4.3,3.3,4.3,5.3,5.2,5.3,7.6,4,9,1.1,9,0,8]],
    '4':[[4,9,4,0,0,6,5.6,6]],
    '5':[[5,0,0,0,0,4.1,4,4.1,5,5,5,8,4,9,.8,9,0,8.2]],
    '6':[[4.8,.8,3.9,0,1.4,0,0,1.9,0,7.8,1.3,9,3.9,9,5,8,5,5.6,4.1,4.3,1.6,4.3,0,5.5]],
    'А':[[0,9,2.5,0,5.3,9],[1,6.1,4.6,6.1]],
    'В':[[0,9,0,0,3.9,0,5,.9,5,3.3,4,4.5,0,4.5,4,4.5,5,5.5,5,8.1,4.1,9,0,9]]
  };
  function make(id){
    if(cache.has(id))return cache.get(id);
    const faces=[];
    let seed=213161;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const tri=(a,b,c,k,t=0)=>faces.push([a,b,c,null,k,t]);
    const quad=(a,b,c,d,k,t=0)=>faces.push([a,b,c,d,k,t]);
    function link(A,B,k,t=0){
      for(let j=0;j<A.length;j++){
        const n=(j+1)%A.length, color=typeof k==='function'?k(j):k;
        if(B.length===1)tri(A[j],A[n],B[0],color,t);
        else if(A.length===1)break;
        else quad(A[j],A[n],B[n],B[j],color,t);
      }
      if(A.length===1)for(let j=0;j<B.length;j++)tri(A[0],B[j],B[(j+1)%B.length],typeof k==='function'?k(j):k,t);
    }
    // Turned profiles include undercuts, rolled lips, open sockets and holes.
    function turned(x,z,n,rows,horizontal=false) {
      let ring;
      for(const [h,r,k,t] of rows){
        const row=Array.from({length:r?n:1},(_,i)=>{
          const a=tau*i/n;
          return horizontal?[h,x+r*cos(a),z+r*sin(a)]:[x+r*cos(a),h,z+r*sin(a)];
        });
        if(ring)link(ring,row,i=>shade(k,1+.072*cos(tau*i/n+1)),t);
        ring=row;
      }
    }
    function rim(x,z,H,r,R,y,k,n=32,t=0){
      for(let i=0;i<n;i++){
        const p=(j,d,h)=>point(circle(x,z,d,j*tau/n),h);
        if(r===0)tri(p(i,R,y),p(i+1,R,y),[x,H,z],k,t);
        else quad(p(i,r,H),p(i+1,r,H),p(i+1,R,y),p(i,R,y),k,t);
      }
    }
    function stroke(path,w,k,at,t=0,steps=1){
      for(let i=2;i<path.length;i+=2){
        const [u,v,U,V]=path.slice(i-2,i+2),a=U-u,b=V-v,r=w*.5/hypot(a,b);
        if(!isFinite(r))continue;
        const corner=(x,y,j,s)=>at(x+r*(s*b+j*.46*a),y+r*(j*.46*b-s*a));
        for(let j=0;j<steps;j++){
          const sample=(n,s)=>corner(u+a*n/steps,v+b*n/steps,n===0?-1:n===steps?1:0,s);
          quad(sample(j,1),sample(j+1,1),sample(j+1,-1),sample(j,-1),k,t);
        }
      }
    }
    function text(str,x,z,size,w,k,at){
      [...str].forEach((ch,i)=>{for(const path of glyph[ch]||[])stroke(path,w,k,(u,v)=>at(x+size*(u+8*i),z+v*size),0,id==='fuse'?5:1)});
    }
    const flat=y=>(x,z)=>[x,y,z];
    function plate(poly,y,H,k,t=0) {
      const lo=poly.map(p=>point(p,y)),hi=poly.map(p=>point(p,H));
      link(lo,hi,shade(k,.67),t);
      for(let i=1;i<poly.length-1;i++){
        tri(hi[0],hi[i],hi[i+1],k,t);
        tri(lo[0],lo[i],lo[i+1],shade(k,.78),t);
      }
    }
    function tile(x,z,w,d,y,Y,k,t=0){
      plate([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],y,Y,k,t);
    }
    function screw(x,z,y,r,k=steel,sign=1){
      turned(x,z,10,[[y,r],[y+.004*sign,.88*r,k],[y+.005*sign,0,shade(k,1.18)]]);
      const a=rand()*PI;
      stroke([x-.76*r*cos(a),z-.76*r*sin(a),x+.76*r*cos(a),z+.76*r*sin(a)],r*.32,ink,flat(y+.006*sign));
    }
    function marks(x,z,y,a,b,n,k,size=.029){
      for(let i=0;i<n;i++){
        const t=rand()*tau,r=a+(b-a)*rand();
        const X=x+r*cos(t),Z=z+r*sin(t),w=.001+rand()*.004;
        tri([X,y,Z],[X+w,y,Z+w*.83],[X+size*(rand()-.5),y,Z-size*rand()],shade(k,.63+rand()*.59));
      }
    }
    if(id==='mobile'){
      const rubber=0x202126,glass=0x101217,key=0x33363c;
      function pad(x,z,w,d,y,Y,k,power=.72){
        const path=Array.from({length:24},(_,i)=>{
          const a=tau*i/24,edge=n=>Math.sign(n)*abs(n)**power;
          return [edge(cos(a))*w/2+x,edge(sin(a))*d/2+z];
        });
        plate(path,y,Y,k);
      }
      pad(0,0,.423,1,0,.084,rubber,.47);
      pad(0,0,.424,.992,.084,.091,glass,.47);
      pad(0,0,.418,.988,.091,.125,rubber,.47);
      pad(0,-.013,.387,.942,.125,.14,0x787c86,.5);
      pad(0,-.184,.39,.584,.14,.146,glass,.58);
      pad(0,-.411,.17,.104,.146,.155,key,1);
      pad(0,-.186,.297,.261,.146,.15,0xf5b047,.36);
      pad(0,.068,.181,.113,.14,.15,glass,1);
      pad(0,.068,.149,.087,.15,.159,key,1);
      for(const side of [-1,1]){
        pad(side*.132,.047,.067,.048,.14,.155,rubber,1);
        rim(side*.132,.047,.156,0,.005,.156,ivory);
        pad(side*.12,.122,.056,.055,.14,.154,rubber,1);
        stroke([-.014,.005,-.009,-.004,.009,-.004,.014,.005],.006,side<0?0x43c3ac:red,
          (x,z)=>[x+side*.12,.155,z+.122+x*side*.38]);
      }
      for(let j=0;j<12;j++){
        const side=j%3-1,last=j>=9,x=side*(last?.09:.105),z=.168+Math.floor(j/3)*.064+abs(side)*.023;
        pad(x,z,last&&side?.047:.083,.044,.14,.154,key);
        if(!last||!side)text(String((j+1)%10),x-.007,z-.012,.0027,.004,ivory,flat(.155));
        else if(side>0)for(const d of [-.005,.005]){
          stroke([x+d,z-.011,x+d,z+.011],.003,ivory,flat(.155));
          stroke([x-.011,z+d,x+.011,z+d],.003,ivory,flat(.155));
        }
        else for(let i=0;i<3;i++){
          const a=i*PI/3,u=.01*cos(a),v=.01*sin(a);
          stroke([x-u,z-v,x+u,z+v],.003,ivory,flat(.155));
        }
      }
      for(let i=-2;i<=2;i++)rim(i*.019,.427,.141,0,.003,.141,glass);
    }else if(id==='sprat'){
      const tomato=0xc3311e,navy=0x14394a,gold=0xffce70;
      turned(0,0,64,[[.012,0],[.012,.41,zinc],[.019,.438,steel],[0,.465,zinc],[0,.487,iron],
        [.012,.5,zinc],[.036,.5,steel],[.047,.486,ivory],[.068,.486,navy],[.082,.486,gold],
        [.284,.486,tomato],[.298,.486,gold],[.319,.486,navy],[.331,.5,zinc],[.352,.5,steel],
        [.361,.489,ivory],[.359,.463,zinc],[.342,.451,iron],[.339,.436,gold],[.339,0,tomato]]);
      rim(0,0,.341,.39,.404,.341,gold,64);
      text('КИЛЬКА',-.292,-.083,.013,.98,ivory,flat(.344));
      // Two silver sprats on the lithographed lid.
      for(const s of [-1,1]){
        const fish=(x,z,h=.346)=>[s*x,h,.159*s+z];
        for(let j=0;j<20;j++){
          const p=(i,q)=>fish(-.235+i*.02,.034*cos(i*.16)+q*.061*sin(PI*i/20));
          for(const k of [-1,1])quad(p(j,0),p(j+1,0),p(j+1,k),p(j,k),k<0?navy:ivory);
        }
        tri(fish(.145,-.033),fish(.235,-.098),fish(.235,.025),gold);
        rim(-s*.166,.159*s+.013,.348,0,.014,.348,gold,12);
        rim(-s*.166,.159*s+.013,.35,0,.008,.35,ink,10);
      }
      for(let j=0;j<3;j++)rim(0,0,.01,.231+j*.043,.246+j*.043,.006,steel,48);
      text('02',-.113,-.077,.018,1,iron,(x,z)=>[x,.009,-z]);
      marks(0,0,.351,.32,.44,76,zinc);
    }else if(id==='watch'){
      const patina=0x28645b,dial=0xf2dfa8;
      turned(0,0,64,[[0,0],[0,.29,brass],[.006,.31,light],[.008,.324,brown],[.018,.366,brass],
        [.037,.388,light],[.056,.393,brown],[.066,.389,brass],[.086,.39,brass,23],
        [.098,.381,brown],[.115,.384,light],[.126,.367,brass],[.128,.332,light],
        [.118,.322,brown],[.117,.312,patina],[.117,0,dial]]);
      tile(0,-.394,.082,.062,.04,.09,brown);
      for(let j=-3;j<=3;j++)tile(j*.015,-.434,.015,.045,.032,.097,j%2?light:brass);
      turned(0,-.504,32,[[.055,.061],[.068,.058,brown],[.077,.068,light],[.073,.08,brass],
        [.047,.08,brass],[.044,.065,light],[.055,.061,brown]]);
      for(let i=0;i<60;i++){
        const a=i*tau/60,mark=(r,h)=>point(circle(0,0,r,a),h);
        stroke([.298*cos(a),.298*sin(a),(i%5?.28:.257)*cos(a),(i%5?.28:.257)*sin(a)],i%5?.006:.014,ink,flat(.119));
        if(i%5===0)tri(mark(.332,.129),mark(.364,.129),point(circle(0,0,.345,a+.025),.13),patina);
      }
      for(const [str,x,z] of [['12',-.044,-.234],['3',.196,-.03],['6',-.018,.17],['9',-.229,-.03]])
        text(str,x,z,.0066,1.37,ink,flat(.12));
      const hand=(minute,r,w,y)=>{
        const a=tau*minute/60,at=(d,b)=>[d*sin(a)+b*cos(a),y,-d*cos(a)+b*sin(a)];
        quad(at(-.056,0),at(.036,w),at(r,0),at(.036,-w),ink);
      };
      hand(30+13/12,.176,.024,.122);hand(13,.253,.015,.125);
      turned(0,0,16,[[.121,.022],[.136,.022,brown],[.14,0,light]]);
      stroke([-.204,.229,-.146,.149,-.159,.117,-.101,.051],.004,steel,flat(.132));
      stroke([-.146,.149,-.084,.124,-.068,.136],.003,iron,flat(.132));
      marks(0,0,.12,.233,.31,90,patina);
      for(let i=0;i<3;i++)rim(0,0,-.001,.226+.015*i,.232+.015*i,-.002,brown,56);
      text('1313',-.17,-.05,.0118,.91,ink,(x,z)=>[x,-.002,-z]);
      marks(0,0,-.003,.125,.287,108,patina);
    }else if(['lace','wire','ships','kite','film'].includes(id)){
      const blue=0x215474,sea=0x347372,gold=0xd49533;
      if(id==='lace'){
        // Amber cabochons set in a brass swallow with a forked tail.
        for(const s of [-1,1]){
          const wing=[[0,.08],[.26,.105],[.62,-.28],[.29,-.218],[0,-.106]];
          plate(wing.map(([x,z])=>[x*s,z]),0,.045,brass);
          for(let j=0;j<4;j++){
            const t=j/4,u=t+.208;
            plate([[s*(.026+t*.154),.055],[s*(.215+t*.34),-.16-t*.087],
              [s*(.215+u*.34),-.16-u*.087],[s*(.026+u*.154),.062]],.046,.066,[0xba5820,gold,0xf5bd4b,0x96401c][j]);
          }
          plate([[0,.067],[.183*s,.369],[0,.247]],0,.056,gold);
        }
        turned(0,.01,28,[[0,.127],[.072,.141,brass],[.085,.127,light],[.09,.115,brown],[.127,.094,0xb54816],[.162,.059,gold],[.17,0,light]]);
        turned(.03,-.171,20,[[0,.067],[.071,.078,brown],[.095,0,gold]]);
        rim(.046,-.198,.099,0,.014,.099,ink);
        plate([[.063,-.211],[.148,-.247],[.09,-.176]],.03,.057,light);
        for(let j=0;j<3;j++)stroke([-.31-j*.018,-.217,-.24-j*.018,.082],.011,red,flat(.073));
      }else if(id==='wire'){
        turned(0,0,64,[[0,0],[0,.4,iron],[.018,.441,steel],[.12,.45,ink],[.14,.46,brown],[.158,.44,ink],[.164,.402,brass],[.181,.383,light],[.182,.357,ink],[.19,.309,brown],[.194,.292,zinc],[.185,0,steel]]);
        for(let j=1;j<=4;j++)for(let i=0;i<j*7;i++){
          const [x,z]=circle(0,0,.06*j,i*tau/(j*7));
          rim(x,z,.197,0,.014,.197,ink,9);
        }
        for(const dx of [-.35,.35])screw(dx,0,.189,.034);
        for(let i=0;i<6;i++)rim(0,0,.156,.419+i*.005,.422+i*.005,.156,0x994722,56);
        turned(-.188,-.102,14,[[.2,.041],[.213,.04,0xa57533],[.234,.025,light],[.241,0,ivory]]);
      }else if(id==='ships'){
        turned(0,0,48,[[0,0],[0,.454,brass],[.055,.481,brass],[.071,.466,light],[.062,.422,brass],[.061,0,blue]]);
        for(let i=0;i<32;i++){
          const [x,z]=circle(0,0,.442,i*tau/32);
          rim(x,z,.072,0,.012,.072,ivory,8);
        }
        tile(-.02,-.058,.458,.139,.064,.08,ivory);
        tile(0,-.19,.1,.132,.066,.094,red);
        for(const s of [-1,1]){
          tile(s*.238,-.112,.022,.286,.061,.084,light);
          stroke([s*.327,-.02,s*.235,-.26,0,-.115],.009,light,flat(.096));
        }
        plate([[-.386,0],[.386,0],[.294,.158],[-.239,.158]],.081,.105,ink);
        for(let j=-2;j<3;j++)rim(.104*j,.054,.107,0,.022,.107,light);
        for(let j=0;j<3;j++)stroke([-.301+j*.038,.201+j*.043,-.119,.174+j*.043,.051,.211+j*.043,.241-j*.033,.185+j*.043],.015,ivory,flat(.083));
      }else if(id==='kite'){
        // Horizontal wooden bobbin, individual wraps, scarf knot.
        turned(.174,0,36,[[-.468,0],[-.468,.197,brown],[-.423,.221,light],[-.35,.221,brass],[-.324,.16,brown],[.324,.16,blue],[.354,.221,brown],[.419,.221,brass],[.468,.197,light],[.468,0,brown]],true);
        for(let i=0;i<34;i++){
          const x=-.323+.019*i,r=.165+.013*rand();
          turned(.174,0,28,[[x,r],[x+.009,r+.007,i%4?0x417cb1:0x9abdc5],[x+.02,r,blue]],true);
        }
        stroke([-.18,-.34,-.03,-.06,.02,.205,.26,.23,.297,.294,.206,.332],.017,0x98c2df,flat(.364));
        for(const s of [-1,1])plate([[0,-.053],[.103*s,-.193],[.092*s,-.03],[.01,.012]],.366,.391,red);
        tile(0,-.044,.051,.082,.393,.414,ivory);
      }else{
        tile(0,0,.97,.774,0,.018,linen);
        tile(0,-.035,.89,.594,.019,.022,0x948574);
        text('06 13',.159,.304,.007,.94,brown,flat(.04));
      }
      // The inspection camera flips around X. Cut the stamp in reverse Z.
      const underside=(x,z)=>[x,-.064,-z];
      tile(0,0,.41,.178,-.06,-.035,light);
      tile(0,0,.372,.149,-.062,-.06,brass);
      for(const x of [-.163,.163])screw(x,0,-.062,.013,iron,-1);
      const n=Object.keys(keepsakes).indexOf(id)+1;
      text(String(n),-.1,-.032,.008,1.3,ink,underside);
      stroke([-.017,-.064,-.017,.064],.008,brown,underside);
      text(keepsakes[id].digit,.039,-.062,.014,1.14,ink,underside);
    }else if(id==='floatKey'){
      // Cork, red lead paint and a small brass warded key.
      turned(.16,0,24,[[-.046,.075],[.052,.075,brown],[.067,.091,light],[.056,.116,brass],[-.046,.116,brown],[-.046,.075,brass]]);
      turned(0,0,16,[[-.57,0],[-.57,.087,brown],[-.55,.139,red],[-.37,.147,red],[-.344,.148,ivory],[-.132,.144,0xcc9658],[-.115,.118,light],[-.115,0,brown]],true);
      turned(0,0,12,[[-.12,.025],[.078,.025,steel]],true);
      turned(0,0,12,[[.25,.04],[.289,.04,brass],[.31,.062,light],[.333,.036,brown],[.617,.036,brass],[.631,.025,light],[.631,0,brass]],true);
      tile(.529,.059,.123,.114,-.023,.024,brass);
      for(const x of [.48,.566])tile(x,.134,.039,.056,-.024,.025,light);
      for(let j=0;j<68;j++){
        const a=tau*rand(),x=-.31+.162*rand();
        const p=(u,v)=>[u,.149*cos(v),.149*sin(v)];
        tri(p(x,a),p(x+.014,a),p(x+.007,a+.067),brown);
      }
      text('13',-.306,-.055,.012,1,ink,(x,z)=>[x,Math.sqrt(.15**2-z*z),z]);
    }else if(/^flat\d+$/.test(id)){
      // A stamped cylinder key, with a split ring and a painted address tag.
      const number=id.slice(4),paint={15:0x9f4334,12:0x315e81,4:0x326b62,9:0xba812e,6:0x583951}[number];
      const metal=Number(number)%2?brass:zinc;
      const loop=(x,z,r,R,h,k)=>turned(x,z,36,[[h-.012,r],[h+.012,r,iron],[h+.018,R-.009,k],[h+.013,R,ivory],[h-.013,R,k],[h-.012,r,steel]]);
      loop(-.178,0,.112,.129,.054,steel);
      plate([[-.125,-.086],[-.074,-.134],[.075,-.134],[.145,-.057],[.145,.057],[.075,.134],[-.074,.134],[-.125,.086]],0,.045,metal);
      for(const s of [-1,1]){
        const y=s===1?.046:-.001;
        rim(-.08,0,y,0,.031,y,ink);
        rim(-.08,0,y,.031,.038,y,ivory);
        for(let i=0;i<5;i++)tile(.036,(i-2)*.028,.105,.009,y,y+.003*s,shade(metal,.64));
      }
      tile(.315,0,.437,.093,.005,.041,metal);
      tile(.164,0,.054,.157,0,.045,metal);
      tile(.33,.018,.403,.016,.041,.046,shade(metal,.61));
      for(let j=0;j<7;j++){
        const x=.196+j*.046,d=.027+.031*(1+sin(Number(number)+j*2.7));
        plate([[x,-.042],[x+.018,-.042-d],[x+.046,-.042]],.006,.04,metal);
      }
      plate([[.531,-.046],[.576,.034],[.531,.046]],.005,.041,metal);
      plate([[-.647,-.117],[-.348,-.117],[-.268,-.049],[-.268,.049],[-.348,.117],[-.647,.117],[-.677,.078],[-.677,-.078]],0,.032,paint);
      loop(-.31,0,.014,.025,.032,light);
      tile(-.498,0,.262,.169,.032,.039,linen);
      text(number,number.length===1?-.528:-.579,-.057,.0126,.98,ink,flat(.04));
      for(let i=0;i<6;i++)tile(-.558+i*.026,0,.012,.17,-.003,0,shade(paint,.66));
      marks(.013,0,.046,.054,.097,18,metal);
    }else if(id==='key'){
      const x=-.313;
      // Wrought Gothic bow. Its lancet, quatrefoil and twin lights echo the west portal.
      const outline=[[-.506,0],[-.475,-.066],[-.432,-.114],[-.383,-.144],[-.312,-.163],
        [-.196,-.163],[-.179,-.152],[-.179,.152],[-.196,.163],[-.312,.163],[-.383,.144],[-.432,.114],[-.475,.066]];
      const loop=(scale,h)=>outline.map(([u,z])=>[x+(u-x)*scale,h,z*scale]);
      let A=loop(1,-.016);
      for(const [s,y,k] of [[1,.016,0x71412d],[.968,.023,light],[.838,.023,brass],
          [.801,.014,0x86603a],[.801,-.014,brown],[.838,-.023,0xb59150],[.967,-.023,0x84522f],[1,-.016,brown]]){
        const B=loop(s,y);link(A,B,k,23);A=B;
      }
      for(const s of [-1,1]){
        link(loop(.925,.0234*s),loop(.893,.0234*s),brown);
        for(let i=0;i<34;i++){
          const j=Math.floor(rand()*outline.length),h=.0239*s;
          const edge=q=>mixPt(loop(q,h)[j],loop(q,h)[(j+1)%outline.length],.07+.82*rand());
          tri(edge(.873),edge(.962),edge(.928),i%4?0x75502c:0x628373);
        }
      }
      for(let i=0;i<4;i++){
        const a=i*PI/2,c=-.37+.043*cos(a),d=.043*sin(a);
        turned(c,d,14,[[-.017,.041],[.016,.041,brown],[.02,.035,light],[.017,.024,brass],[-.017,.024,brown],[-.017,.041,brass]]);
      }
      for(const s of [-1,1]){
        const x=-.273;
        const arc=(a,r,y)=>[x-r*sin(a),y,s*(.064-r*cos(a))];
        for(let i=0;i<10;i++){
          const a=i*PI/10,b=a+PI/10;
          for(const y of [-.013,.013])quad(arc(a,.054,y),arc(a,.072,y),arc(b,.072,y),arc(b,.054,y),brass,23);
          for(const r of [.054,.072])quad(arc(a,r,-.013),arc(a,r,.013),arc(b,r,.013),arc(b,r,-.013),brown);
        }
        tile(-.186,.144*s,.051,.056,-.027,.027,light,23);
        tile(-.254,.126*s,.124,.019,-.012,.013,brass,23);
      }
      turned(0,0,12,[[-.46,0],[-.46,.009,brass],[-.216,.011,light],[-.199,.035,brown],[-.161,.046,brass],
        [-.15,.058,light],[-.135,.059,0x805b30],[-.13,.052,0xb78b4b],[-.125,.059,light],[-.113,.059,brass],
        [-.09,.038,brown],[-.067,.03,brass],[-.042,.031,0x90723f],[-.035,.04,light],[-.023,.04,brown],
        [-.018,.034,light],[.207,.032,0xa36d39,23],[.214,.038,light],[.226,.038,brown],[.231,.043,light],[.243,.043,0xa8804f],
        [.255,.033,brown],[.461,.033,brass,23],[.492,.027,light],[.495,0,0x715432]],true);
      // Unevenly worn bit, with deep wards cut into its outline.
      const wards=[[.259,.443,.071],[.259,.294,.136],[.317,.441,.098],[.338,.391,.145],[.419,.443,.137]];
      for(const [a,b,z] of wards){
        tile((a+b)*.5,z*.5,b-a,z,-.022,.022,0xb57e40,23);
        tile((a+b)*.5,z-.003,b-a,.006,-.0224,.0224,0xd1ad71);
      }
      for(let i=0;i<22;i++){
        const a=-.018+rand()*.195,d=.026*(rand()-.5);
        tri([a,.034,d],[a+.006,.0345,d+.003],[a+.021,.033,d],i%4?0xe4b970:0x668875);
      }
    }else if(id==='fuse'){
      const blue=0x31538a,copper=0xb17850,porcelain=0xfff3d9;
      turned(0,0,32,[[-.35,.124],[-.314,.137,ivory],[-.302,.137,porcelain],[-.28,.133,ivory],
        [-.26,.131,porcelain],[-.239,.131,blue],[-.221,.131,ivory],[-.211,.131,blue],[-.187,.131,porcelain],
        [.211,.131,porcelain],[.221,.131,blue],[.239,.131,porcelain],[.26,.131,blue],
        [.28,.133,porcelain],[.302,.137,ivory],[.314,.137,porcelain],[.35,.124,ivory]],true);
      for(const s of [-1,1]){
        const rows=[[.302,.133],[.306,.153,copper],[.334,.153,0xdbb686],[.338,.149,brown],
          [.352,.149,copper],[.356,.154,light],[.438,.154,0xb3805c,23],[.442,.151,brown],
          [.453,.151,brass],[.459,.157,light],[.477,.157,copper],[.486,.144,0xe6b387],[.487,.051,copper,23],
          [.49,.041,ash],[.495,.036,steel],[.5,.024,zinc],[.5,0,steel]];
        turned(0,0,24,rows.map(([x,...rest])=>[x*s,...rest]),true);
        for(let i=0;i<50;i++){
          const a=rand()*tau,h=(.361+rand()*.069)*s;
          const p=(d,u)=>[h+d*s,.155*cos(a+u),.155*sin(a+u)];
          tri(p(0,0),p(.003,.051),p(.009*rand(),.17*rand()),i%4?0x755342:0x6a8c7d);
        }
      }
      const ceramic=(x,z)=>[x,.1326*cos(z/.131),.1326*sin(z/.131)];
      text('6А',-.062,-.083,.0098,1.22,blue,ceramic);
      text('250В',-.092,.033,.0065,1.16,0x334977,ceramic);
      stroke([-.163,-.047,-.134,.063,-.102,-.047,-.163,-.047],.009,blue,ceramic,0,6);
      stroke([-.134,-.026,-.144,.002,-.125,.002,-.134,.028],.007,blue,ceramic);
      for(const a of [-1.34,.962,2.649]){
        const at=(x,z)=>ceramic(x,z+a*.131);
        stroke([.301,0,.261,.008,.252,-.006,.22,-.019,.203,-.012,.155,-.027,.102,-.022,.084,-.049],.0023,0x5c5142,at);
        stroke([.203,-.012,.173,.016,.143,.019,.119,.037],.0019,0x83624e,at);
      }
    }else if(id==='reel'){
      // The tape pack is visible through three openings between swept spokes.
      turned(0,0,44,[[-.064,.119],[-.064,.417,0x62382a],[-.055,.43,0x4c291c],[.054,.43,0x33211b],
        [.064,.417,0x633524],[.064,.119,0x4d3025]]);
      for(const r of [.198,.236,.34,.362,.392,.401,.404,.411])rim(0,0,.065,r,r+.002,.065,0xa46e46,48);
      for(const s of [-1,1]){
        const face=(x,z)=>[x,s*.095,z];
        turned(0,0,48,[[.064*s,.418],[.065*s,.49,0x9f9b8c],[.073*s,.5,zinc],[.083*s,.5,iron],
          [.089*s,.494,0xebebe3],[.092*s,.464,zinc],[.09*s,.458,iron],[.09*s,.416,steel],
          [.081*s,.409,zinc],[.064*s,.418,iron]]);
        turned(0,0,32,[[.059*s,.043],[.061*s,.19,iron],[.079*s,.19,steel],[.09*s,.174,zinc],
          [.09*s,.105,zinc],[.094*s,.098,0x68584a],[.098*s,.091,0xd1c9b8],[.098*s,.056,steel],
          [.094*s,.044,iron]]);
        for(let j=0;j<3;j++){
          const a=j*tau/3+PI*.5;
          const local=(u,v,h)=>[u*sin(a)+v*cos(a),h*s,v*sin(a)-u*cos(a)];
          const shape=[[-.078,.153],[-.077,.185],[-.072,.232],[-.082,.353],[-.111,.39],[-.138,.418],
            [.138,.418],[.111,.39],[.082,.353],[.072,.232],[.077,.185],[.078,.153]];
          const rings=[[.065,1],[.081,1],[.09,.944]].map(([h,q])=>shape.map(([x,z])=>local(x*q,z,h)));
          link(rings[0],rings[1],iron);link(rings[1],rings[2],0xe8dfce);
          for(let i=0;i<5;i++){
            quad(rings[0][i],rings[0][i+1],rings[0][10-i],rings[0][11-i],steel);
            quad(rings[2][i],rings[2][i+1],rings[2][10-i],rings[2][11-i],0xc6c7bd);
          }
          const [sx,,sz]=local(0,.141,.09);
          screw(sx,sz,.093*s,.019,iron,s);
          const tag=(x,z)=>local(x,z,.094);
          if(j===0&&s===1){
            const tape=[[-.081,.235],[-.047,.24],[.039,.228],[.085,.232],[.083,.372],[.033,.371],[.027,.362],[-.021,.376],[-.079,.383]];
            for(let i=0;i<tape.length;i++)tri(tag(0,.301),tag(...tape[i]),tag(...tape[(i+1)%tape.length]),0xe6d7ae);
            text('13',-.064,.257,.01,1.64,red,flat(.096));
            stroke([-.051,.364,.023,.358,.064,.352],.005,red,flat(.097));
          }else{
            for(const q of [-1,1]){
              stroke([q*.047,.221,q*.047,.369],.005,0x808689,tag);
              stroke([q*.052,.221,q*.052,.369],.003,0xe8e5d8,tag);
            }
            if(j===2)text('250',-.047,.275,.0045,.98,0x656664,tag);
            else stroke([-.024,.274,0,.319,.023,.274,0,.286,-.024,.274],.004,iron,tag);
          }
          quad(local(-.009,.041,.1),local(.009,.041,.1),local(.009,.077,.1),local(-.009,.077,.1),ink);
        }
        marks(0,0,.093*s,.462,.488,74,0x8e725b,.013);
        marks(0,0,.092*s,.11,.162,31,iron,.014);
      }
      turned(0,0,24,[[-.094,.044],[.094,.044,0x393435]]);
      for(let i=0;i<12;i++){
        const p=(j,y)=>point(circle(0,0,.432+.018*(j/12)**3,.1+j*.032),y);
        quad(p(i,-.052),p(i+1,-.052),p(i+1,.052),p(i,.052),i<8?0xcb9e53:0xa53924);
      }
    }else if(id==='lens'){
      const x=-.107;
      // Silver bezel with a missing circular insert in the mounting lug.
      turned(x,0,52,[[-.059,.317],[-.06,.361,steel],[-.058,.371,zinc],[-.047,.383,iron],[-.042,.388,zinc],
        [.028,.388,0x878d91,23],[.032,.393,iron],[.041,.393,zinc],[.047,.386,iron],[.053,.374,0xeee9d9],
        [.054,.34,steel],[.056,.337,iron],[.061,.33,zinc],[.058,.32,0xcac6b6],[.038,.311,iron],[-.059,.317,0x4a5351]]);
      for(let j=0;j<104;j++){
        const a=tau*j/104;
        const at=(d,h,r=.389)=>point(circle(x,0,r,d+a),h);
        quad(at(0,-.031),at(.014,-.031),at(.014,.019),at(0,.019),j%4?0x50575a:0xc2bfae);
        const b=j%8===0?.34:j%2===0?.348:.357;
        quad(at(0,.055,b),at(.011,.055,b),at(.011,.055,.372),at(0,.055,.372),0x242c32);
      }
      for(let i=0;i<5;i++){
        const [X,Z]=circle(x,0,.355,PI+i*tau/5);
        screw(X,Z,.056,.014,steel);
        screw(X,Z,-.061,.016,steel,-1);
      }
      // Convex smoked glass with hand-painted reflected winter sky and glints.
      const curve=(u,v,s)=>[u,s*(.092-.055*((u-x)**2+v*v)/.1),v];
      for(const s of [-1,1]){
        const glass=(a,r)=>curve(...circle(x,0,r,a),s);
        const steps=36;
        const colors=[0x1e3549,0x29465e,0x365679,0x447498,0x6593ae,0x7ca9b9,0x426681,0x203645];
        for(let i=0;i<steps;i++){
          const a=tau*i/steps,b=tau*(i+1)/steps;
          for(let j=0;j<8;j++){
            const r=.321*j/8,R=.321*(j+1)/8;
            const k=shade(colors[j],.78-.38*sin(a+.79)-.086*cos(4*a));
            if(j)quad(glass(a,r),glass(a,R),glass(b,R),glass(b,r),k);
            else tri(glass(a,r),glass(a,R),glass(b,R),k);
          }
        }
        for(let j=0;j<17;j++){
          const a=3.294+.066*j,b=a+.066,r=.254-.023*sin(j*.19);
          const at=(a,r)=>{const p=glass(a,r);p[1]+=.0016*s;return p};
          quad(at(a,.252),at(b,.252),at(b,r),at(a,r),j<11?0xb7d4d7:0x9cc3cf);
        }
        for(let j=0;j<27;j++){
          const a=tau*rand(),r=.057+.21*rand();
          const at=(a,r)=>{const p=glass(a,r);p[1]+=.001*s;return p};
          tri(at(a,r),at(a+.017,r),at(a-.022,r+.018),0x9baeb7);
        }
      }
      plate([[.232,-.146],[.394,-.121],[.394,.121],[.232,.146]],-.038,.038,steel,23);
      turned(.381,0,32,[[-.05,.072],[-.05,.111,zinc],[-.041,.119,steel],[.043,.119,iron],
        [.053,.107,zinc],[.053,.094,steel],[.059,.093,light],[.059,.082,brass],[.05,.073,brown],[-.05,.072,iron]]);
      rim(.381,0,.04,0,.079,.04,0x272d33,24);
      rim(.381,0,.041,.052,.061,.041,0x71706b,24);
      for(let i=0;i<8;i++){
        const z=PI*i/4;
        stroke([...circle(.381,0,.057,z),...circle(.381,0,.074,z)],.006,ash,flat(.043));
      }
      marks(x,0,.056,.339,.371,89,0x616d69,.01);
      for(let i=0;i<4;i++)stroke([-.248+i*.011,.316,-.259+i*.011,.348],.006,ink,flat(.057));
      // A single light is left in the glass. Its motion is added at draw time.
    }else if(id==='orbit'){
      const patina=0x508078,bronze=0xab7944,old=0x8c6339;
      const Y=.031;
      turned(0,0,56,[[-Y,.409],[-Y,.478,bronze,23],[-.034,.48,brown],[-.034,.489,light],[-.026,.498,brass],
        [-.018,.5,bronze],[.017,.5,brown],[.03,.492,bronze],[.035,.488,light],[.035,.472,brass],
        [.031,.468,brown],[.031,.422,old,23],[.034,.417,brass],[.034,.411,light],[Y,.409,brown]]);
      // Each star is an actual puncture. The bevel follows the irregular layout
      // on both sides, so light passes through as the thin plate turns.
      const stars=[];
      for(const [a,b,n,start] of [[.19,.307,17,.29],[.307,.41,23,.09]]){
        const row=[];
        for(let i=0;i<n;i++){
          const angle=(j)=>start+tau*j/n;
          const p=(u,r)=>circle(0,0,r,angle(i+u));
          const r=(a+b)*.5,h=.011+.017*rand(),hasHole=rand()>.24;
          const [x,z]=p(.368+.276*rand(),r+.016*(rand()-.5));
          const outline=[p(0,a),p(0,r),p(0,b),p(.5,b),p(1,b),p(1,r),p(1,a),p(.5,a)];
          const edge=(q,y)=>outline.map((v,j)=>point(circle(x,z,q,angle(i)-2.356+j*PI/4),y));
          const wallA=edge(h,Y-.008),wallB=edge(h,-Y+.009);
          if(hasHole)link(wallA,wallB,brown);
          for(const s of [-1,1]){
            const loop=outline.map(v=>point(v,Y*s)),bevel=edge(h+.006,Y*s);
            if(hasHole){
              link(loop,bevel,s===1?bronze:old,23);
              link(bevel,s===1?wallA:wallB,s===1?light:brass);
            }else link(loop,[[x,Y*s,z]],s===1?bronze:old,23);
          }
          if(hasHole)row.push([x,z,h]);
        }
        stars.push(row);
      }
      for(const s of [-1,1]){
        rim(0,0,s*Y,0,.191,s*Y,bronze,48,23);
        for(const r of [.19,.307,.406])rim(0,0,.032*s,r-.002,r+.002,.032*s,brass,56);
        for(let i=0;i<120;i++){
          const a=tau*i/120;
          const p=r=>circle(0,0,r,a);
          stroke([...p(i%5===0?.424:.449),...p(.463)],i%5===0?.008:.004,brown,flat(.032*s));
        }
        for(let i=0;i<29;i++){
          const a=rand()*tau;
          const color=rand()<.4?patina:0x694e30;
          tri(point(circle(0,0,.471,a),.036*s),point(circle(0,0,.487,a+.067),.036*s),point(circle(0,0,.478,a+.204*rand()),.036*s),color);
        }
      }
      const join=(p,q)=>{
        const length=hypot(q[0]-p[0],q[1]-p[1]),a=mixPt(p,q,(p[2]+.01)/length),b=mixPt(q,p,(q[2]+.01)/length);
        stroke([a[0],a[1],b[0],b[1]],.006,0x432916,flat(.0325));
        stroke([a[0],a[1],b[0],b[1]],.0033,0xe5b456,flat(.033));
      };
      for(let j=0;j<stars.length;j++)for(let i=0;i<stars[j].length;i++){
        const row=stars[j],p=row[i];
        if(i>0&&i%4!==1)join(p,row[i-1]);
        if(j>0&&i%3===0){
          const prev=stars[j-1],d=q=>hypot(q[0]-p[0],q[1]-p[1]);
          join(p,prev.reduce((a,b)=>d(a)<d(b)?a:b));
        }
      }
      rim(0,0,.034,0,.095,.034,0x313a39,24);
      rim(0,0,.034,.091,.102,.034,light,24);
      for(let i=0;i<16;i++){
        const a=tau*i/16,r=i%2?.054:.092;
        const left=point(circle(0,0,.042,a-.198),.035),right=point(circle(0,0,.042,a+.198),.035);
        const peak=point(circle(0,0,r,a),.035);
        tri([0,.045,0],left,peak,light);tri([0,.045,0],peak,right,old);
      }
      // Lighthouse engraving on the reverse, and the oily whorls of a thumb.
      // The reverse uses -X, matching a turn about the long axis in the viewer.
      rim(0,0,-.033,0,.185,-.033,0xcf9d60,36);
      const back=(x,z)=>[-x,-.035,z];
      const etch=(path,w=.006)=>stroke(path,w,0x382a23,back);
      etch([-.067,.123,-.042,-.067,.042,-.067,.067,.123,-.067,.123],.012);
      etch([-.074,-.07,.074,-.07,-.057,-.069,-.057,-.091,.057,-.091,.057,-.073]);
      etch([-.034,-.09,-.034,-.14,.034,-.14,.034,-.09,-.034,-.09,-.034,-.14,0,-.183,.034,-.14]);
      for(const s of [-1,1]){
        etch([s*.038,-.121,s*.118,-.134]);
        etch([s*.038,-.113,s*.147,-.082]);
      }
      for(let j=0;j<3;j++){
        const h=-.035+j*.048;
        etch([-.046-.003*j,h,.042+j*.005,h-.026],.014);
        etch([-.107,.126+j*.013,-.038,.121+j*.013,.047,.143+j*.013,.107,.121+j*.013],.005);
      }
      for(let i=0;i<13;i++){
        const r=.009+.0078*i,line=[];
        for(let j=0;j<19;j++){
          const a=-1.42+.305*j+.003*i;
          const x=.189+r*.86*cos(a)+r*.14*sin(2*a),z=.204+r*sin(a)-r*.39*cos(a);
          if(stars.some(row=>row.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+.003)))line.length=0;
          else {
            line.push(x,z);
            if(line.length===4){
              stroke(line,.0042,i%3?0x674529:0x775332,back);
              line.splice(0,2);
            }
          }
        }
      }
      marks(0,0,.036,.419,.483,142,0x362d28,.01);
    }else if(id==='veil'){
      const shadeFolds=[0xd1c4ad,0xfaf4e6,0xcac0ad,0xafa38c,0xddd1bc,0xc2b39c];
      // The centre is a loop of rolled linen gathered into an overhand knot.
      // Use the local tangent so the folds stay continuous over each crossing.
      const centre=a=>[.079*(sin(a)+2*sin(2*a)),.175-.085*sin(3*a),.061*(cos(a)-2*cos(2*a))-.032];
      const detail=64;
      function knot(i,j){
        const a=tau*i/detail,b=tau*j/18+.38*sin(3*a);
        const p=centre(a),d=centre(a+.001).map((v,n)=>v-p[n]);
        const u=Math.atan2(d[2],d[0]),v=Math.atan2(d[1],hypot(d[0],d[2]));
        const R=.081+.006*sin(7*a)+.008*sin(j*2.087+a)+.005*sin(j*3.1-a);
        const q=R*cos(b),r=R*sin(b);
        return [p[0]-sin(u)*q-cos(u)*sin(v)*r,p[1]+r*cos(v),p[2]+cos(u)*q-sin(u)*sin(v)*r];
      }
      for(let i=0;i<detail;i++)for(let j=0;j<18;j++){
        const A=knot(i,j),B=knot(i+1,j),C=knot(i+1,j+1),D=knot(i,j+1);
        const k=shade(shadeFolds[j%6],.79+.21*min(1,A[1]/.238)+.064*cos(i*.61));
        quad(A,B,C,D,k,5);
        if(j===1||j===13){
          const up=p=>p.map((v,n)=>v+(v-centre(i*tau/detail)[n])*.021);
          const x=up(mixPt(A,D,.4)),y=up(mixPt(B,C,.4));
          quad(x,y,up(mixPt(B,C,.52)),up(mixPt(A,D,.52)),j===1?0x99805b:0xfdf6de);
        }
      }
      // Uneven torn ends drape down either side of the folded translation.
      for(const s of [-1,1]){
        function flap(t,u){
          const z=.155*t*s+.193*sin(t*4.08)*s+.044*sin(t*7.213)-.081;
          const w=.063+.089*t+.031*sin(t*2.49);
          const edge=.026*cos(u*21.84)+.018*sin(u*15.3+s);
          const x=s*(.11+.428*t+.046*sin(t*5.26)+edge*t**5+.05*u*t);
          const y=.035+.116*(1-t)**2+.027*sin(2.842*t)**2+.014*cos(9*u+3*t)+.013*sin(14*u+5*t);
          return [x,y,z+u*w];
        }
        for(let i=0;i<16;i++)for(let j=-9;j<9;j++){
          const T=i/16,U=j/9;
          const a=flap(T,U),b=flap(T+.0625,U),c=flap(T+.0625,U+1/9),d=flap(T,U+1/9);
          const k=shade(linen,.88+.07*sin(8*U+3*T)+.048*sin(13*U+5*T));
          quad(a,b,c,d,k,5);
          if(j===-8||j===7){
            const top=p=>[p[0],p[1]+.002,p[2]];
            quad(top(mixPt(a,d,.21)),top(mixPt(b,c,.21)),top(mixPt(b,c,.48)),top(mixPt(a,d,.48)),i%2?0xb7a695:0x958474);
          }
          if(i===15){
            for(let k=0;k<2;k++){
              const p=mixPt(b,c,rand());
              const q=[p[0]+s*(.014+.072*rand()),max(.004,p[1]-.017),p[2]+.051*rand()-.026];
              tri(p,[p[0],p[1]+.003,p[2]+.004],q,rand()>.5?linen:0xb8ab94);
            }
          }
        }
      }
      const paper=(x,z,h=0)=>[x+.055-z*.328,.067-.144*z+.006*sin(x*18)+h,z+.328*x];
      const edge=(x,z)=>paper(x,z+.008*sin(x*118));
      for(let i=0;i<12;i++){
        const x=-.161+i*.0268;
        quad(paper(x,.017),paper(x+.0268,.017),edge(x+.0268,.405),edge(x,.405),i===6?0xbc9561:0xddbe88);
      }
      const at=(x,z)=>paper(x,z,.002);
      stroke([-.144,.047,-.144,.386,.144,.386,.144,.041],.003,0x895032,at);
      for(let i=0;i<8;i++){
        let x=-.117;
        for(let j=0;j<12;j++){
          const w=.011+rand()*.007,z=.173+i*.015;
          stroke([x,z,x+w*.4,z+.003*rand(),x+w,z-.003*rand()],.0028,brown,at);
          x+=w+.004;
        }
      }
      text('2А',.022,.307,.0065,1.08,0x3c4656,at);
      for(let j=0;j<24;j++){
        const a=j*PI/12;
        stroke([...circle(-.068,.327,.044,a),...circle(-.068,.327,.044,a+PI/12)],.004,0x964129,at);
      }
      stroke([-.068,.298,-.068,.354,-.068,.319,-.093,.319,-.044,.319],.011,0x854531,at);
    }else if(id==='bone'){
      const age=0xb99865,shadeBone=0x897250,deep=0x574332,tooth=0xe0c997;
      const eye=[-.101,-.132],n=48;
      // Carved oval. Loft the faces from the drilled eye, leaving the hole open.
      const oval=(r,h)=>Array.from({length:n},(_,i)=>{
        const a=tau*i/n,d=1+.016*sin(7*a)+.007*cos(12*a);
        return [.38*d*r*cos(a)*(1-.123*sin(a)),h,.5*r*sin(a)*d];
      });
      const bore=(r,h)=>Array.from({length:n},(_,i)=>point(circle(...eye,r,tau*i/n),h));
      const cap=oval(.947,.04),bottom=oval(.947,-.04);
      link(bore(.027,-.039),bore(.027,.039),deep,8);
      link(cap,bore(.027,.039),0xae8d60,6);
      link(bottom,bore(.027,-.039),0xb09466,6);
      link(oval(.946,-.04),oval(1,-.027),age);
      link(oval(1,-.027),oval(1,.018),i=>i%4?0x836748:0x9d8159,6);
      link(oval(1,.018),oval(.947,.04),tooth);
      for(const s of [-1,1]){
        let last=oval(.953,s*.039);
        for(const [r,h,k] of [[.915,.05,tooth],[.866,.05,age],[.851,.044,deep],[.799,.046,tooth],[.785,.04,shadeBone]]){
          const next=oval(r,h*s);link(last,next,k);last=next;
        }
        for(let i=0;i<36;i++){
          const a=tau*i/36;
          const mark=(q,r)=>[.38*r*cos(a+q)*(1-.123*sin(a+q)),s*.052,.5*r*sin(a+q)];
          tri(mark(-.035,.922),mark(.035,.922),mark(.006,.866),deep);
          if(i%3===0)tri(mark(.051,.829),mark(.03,.887),mark(.086,.869),shadeBone);
        }
      }
      function relief(poly,h,H,k,shadow=shadeBone){
        const at=(p,y)=>point(p,y);
        const A=poly.map(p=>at(p,h));
        const centre=poly.reduce(([x,z],p)=>[x+p[0]/poly.length,z+p[1]/poly.length],[0,0]);
        const B=poly.map(p=>at(mixPt(p,centre,.239),H));
        link(A,B,j=>shade(shadow,.9+.14*cos(j)));
        link(B,[at(centre,H*1.03)],k);
      }
      // Long, forked beard with individually cut locks and ridges.
      for(let j=-8;j<=8;j++){
        const u=j/8,z=.367-.187*abs(u)+.034*sin(j*2.9),x=.21*u;
        const A=[x,.054,.048-.074*abs(u)],D=[x*.59+.016*sin(j),.068,z];
        let last=null;
        for(let k=0;k<=7;k++){
          const f=k/7,c=mixPt(A,D,f),r=(.047-.021*abs(u))*(1-f**3);
          c[0]+=.011*sin(9*f+j*.37);c[1]+=(.039-.024*abs(u))*sin(PI*f);
          const left=[c[0]-r,c[1],c[2]],high=[c[0],c[1]+.016,c[2]],right=[c[0]+r*.52,c[1]-.006,c[2]];
          if(last){
            quad(last[0],last[1],high,left,j%3?tooth:0xd9b782);
            quad(last[1],last[2],right,high,j%3?0x997d54:shadeBone);
          }
          last=[left,high,right];
        }
      }
      for(const s of [-1,1]){
        const mirror=poly=>poly.map(([x,z])=>[x*s,z]);
        relief(mirror([[.073,-.305],[.213,-.238],[.258,-.164],[.256,.012],[.195,.191],[.167,.052],[.151,-.122]]),.04,.071,tooth);
        relief(mirror([[.008,-.305],[.126,-.292],[.214,-.231],[.183,-.173],[.057,-.184],[.005,-.169]]),.04,.092,0xe1c38f);
        relief(mirror([[.024,-.152],[.182,-.22],[.188,-.161],[.074,-.162],[.03,-.131]]),.079,.108,linen);
        relief(mirror([[.041,-.084],[.167,-.109],[.196,-.05],[.144,.035],[.062,.026]]),.041,.083,0xc0a276);
        relief(mirror([[.016,-.016],[.074,-.031],[.164,.036],[.181,.119],[.089,.061],[.034,.039]]),.076,.125,ivory);
        // The folded shroud on the old man's brow.
        relief(mirror([[0,-.387],[.116,-.357],[.194,-.289],[.226,-.204],[.197,-.218],[.101,-.284],[0,-.296]]),.059,.104,linen);
        for(let i=0;i<4;i++){
          const at=(x,z)=>[x*s,.106,z];
          stroke([.012,-.351+i*.011,.087,-.331+i*.01,.145,-.304+i*.011],.004,i%2?0xa38557:ivory,at);
        }
      }
      rim(...eye,.044,.027,.059,.044,deep,18);
      rim(...eye,.046,.026,.032,.046,ink,18);
      rim(.106,-.133,.043,0,.048,.045,deep,14);
      rim(.105,-.134,.052,0,.024,.05,ink,14);
      rim(.101,-.141,.053,0,.007,.053,ivory,8);
      relief([[-.096,-.355],[-.008,-.389],[.071,-.352],[.057,-.299],[-.016,-.284],[-.081,-.301]],.054,.112,0xeddfba);
      relief([[-.046,-.279],[.028,-.289],[.062,-.236],[.023,-.163],[-.031,-.166]],.048,.092,0xd3b482);
      for(let j=0;j<3;j++)stroke([-.038,-.262+j*.017,.011,-.269+j*.017,.05,-.253+j*.017],.003,shadeBone,flat(.095));
      relief([[-.023,-.163],[.029,-.163],[.066,-.035],[.035,.001],[-.057,-.023]],.082,.139,tooth);
      relief([[-.061,.043],[.054,.043],[.03,.076],[-.044,.078]],.091,.103,deep);
      for(let i=0;i<21;i++){
        const a=tau*rand(),x=.299*cos(a),z=.392*sin(a);
        stroke([x,z,.95*x+.008,.95*z,.92*x-.011,.92*z,x*.876,z*.876],.003,deep,flat(.053));
      }
      // Reverse stamp. A piece of cloth is trapped between the teeth.
      for(const s of [-1,1]){
        const side=poly=>poly.map(([x,z])=>[s*x,z]);
        relief(side([[.039,-.253],[.127,-.294],[.21,-.199],[.231,-.101],[.177,-.16],[.056,-.195]]),-.041,-.063,tooth);
        relief(side([[.039,-.052],[.165,-.062],[.206,.056],[.169,.101],[.051,.042]]),-.041,-.071,age);
        relief(side([[.007,-.021],[.068,.045],[.011,.032]]),-.067,-.076,deep);
        rim(.106*s,-.133,-.043,.028,.064,-.048,deep,16);
      }
      relief([[-.161,.043],[-.071,.031],[.112,.044],[.178,.082],[.157,.19],[0,.242],[-.166,.177]],-.042,-.067,0x41332c);
      for(let i=-4;i<=4;i++){
        const x=i*.035;
        const z=.072+.012*cos(i*.77);
        relief([[x-.018,z-.028],[x+.017,z-.031],[x+.014,z+.036],[x-.011,z+.03]],-.071,-.084,tooth);
        const a=.179-.009*abs(i);
        relief([[x-.013,a-.029],[x+.013,a-.029],[x+.015,a+.031],[x-.017,a+.037]],-.072,-.086,ivory);
      }
      const cloth=(u,v)=>[u*.093+v*.148+.046*sin(v*4),-.083-.023*v-.009*sin(v*8+u*5),
        .096+v*.231+.026*cos(u*18)*v**6-.045*u*v];
      for(let j=-6;j<6;j++)for(let i=0;i<8;i++){
        const x=j/6,y=i/8;
        const a=cloth(x,y),b=cloth(x+1/6,y),c=cloth(x+1/6,y+.125),d=cloth(x,y+.125);
        quad(a,b,c,d,j===-5?0x807d72:j%3?0xe1d8be:0xb29677,5);
        if(i===7){
          for(let k=0;k<4;k++){
            const p=mixPt(d,c,rand());
            tri(p,[p[0]+.004,p[1],p[2]],[p[0]+rand()*.04,p[1]-.006,p[2]+.057*rand()],linen);
          }
        }
      }
      // Twine passes through the eye and over the side of the seal.
      const path=[[-.103,-.063,-.133],[-.103,.057,-.133],[-.107,.11,-.129],
        [-.142,.119,-.128],[-.194,.118,-.151],[-.288,.081,-.123],[-.358,.063,-.11],
        [-.386,.021,-.085],[-.39,-.043,-.043],[-.361,-.063,-.014],[-.307,-.068,-.01],
        [-.255,-.071,-.037],[-.163,-.081,-.141],[-.103,-.063,-.133],[-.159,-.089,-.096],
        [-.239,-.095,-.027],[-.358,-.061,-.009],[-.431,.003,.026],[-.476,.023,.081],[-.43,.017,.127],[-.412,.013,.192]];
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],w=i<15?.008:.005;
        const edge=(p,dx,dz)=>[p[0]+dx*w,p[1],p[2]+dz*w];
        quad(edge(a,0,-1),edge(a,0,1),edge(b,0,1),edge(b,0,-1),0xfff9e6);
        quad(edge(a,-1,0),edge(a,1,0),edge(b,1,0),edge(b,-1,0),linen);
        quad(edge(a,1,0),[a[0],a[1]+w,a[2]], [b[0],b[1]+w,b[2]],edge(b,1,0),ivory);
      }
    }
    if(!faces.length)return null;
    // Bounding normalization also compensates for hand-shaped, asymmetric silhouettes.
    const points=new Set(),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const f of faces)for(let i=0;i<4&&f[i];i++)points.add(f[i]);
    for(const p of points)for(let i=0;i<3;i++){lo[i]=min(lo[i],p[i]);hi[i]=max(hi[i],p[i])}
    const scale=1/max(...hi.map((v,i)=>v-lo[i])),offset=[(hi[0]+lo[0])*.5,lo[1],(hi[2]+lo[2])*.5];
    for(const p of points)for(let i=0;i<3;i++)p[i]=(p[i]-offset[i])*scale;
    const item={faces,height:(hi[1]-lo[1])*scale,offset,scale};
    cache.set(id,item);
    return item;
  }
  function propModel(m,id,t=0,print,part){
    const item=make(id);
    if(!item)return;
    if(part!=='motion')for(const [a,b,c,d,k,f] of item.faces){
      if(d)m.quad(a,b,c,d,k,f);
      else m.tri(a,b,c,k,f);
    }
    if(part==='fixed')return;
    if(part==='rim'){
      const [x,y,z]=item.offset,k=item.scale
      m.glint((.204-x)*k,(-.061-y)*k,(.086-z)*k)
    }
    if(id==='film'&&print){
      const [x,y,z]=item.offset,k=item.scale
      print(m,(u,v)=>[((u-.5)*.892-x)*k,(.023-y)*k,((v-.5)*.596-.035-z)*k])
    }
    if(id==='watch'){
      const a=-tau*Math.floor(t)/60,p=item.offset,r=item.scale;
      const at=(d,b)=>[(d*sin(a)+b*cos(a)-p[0])*r,(.129-p[1])*r,(-d*cos(a)+b*sin(a)-p[2])*r];
      m.quad(at(-.076,-.005),at(.276,-.004),at(.276,.004),at(-.076,.005),red);
    }
    if(id==='lens'){
      const p=item.offset,r=item.scale;
      const x=.074*cos(.614*t),z=.096*sin(t*.614)+.013*sin(t*1.93);
      const a=[(-.107+x-p[0])*r,(min(.092,.096-.55*(x*x+z*z))-p[1])*r,(z-p[2])*r];
      for(let j=0;j<8;j++){
        const at=i=>[a[0]+(i%2?.006:.026)*cos(i*PI/4),a[1],a[2]+(i%2?.006:.021)*sin(i*PI/4)];
        m.tri(a,at(j),at(j+1),0xfffcd3,-1);
      }
    }
  }
  function propHeight(id){return make(id)?.height||0}
  return {propModel,propHeight};
})();
