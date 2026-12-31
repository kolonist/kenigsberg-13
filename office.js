// Street elevation, local origin at pavement level on the centre of the door.
function policeEntrance(m){
  const {sin,cos,hypot,PI}=Math;
  const iron=0x383c41,brass=0xc49856,stone=0xb3a38d,cream=0xe6dcc6,snow=0xd4d8d8;
  const box=(...args)=>m.box(...args);
  const front=(x,y,z,w,h,k,t=0,u=1,v=1)=>{
    const l=x-w*.5,r=x+w*.5;
    m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],k,t,u,v);
  };
  function disk(x,y,z,r,k,n=10){
    const p=j=>[x+r*cos(j*2*PI/n),y+r*sin(j*2*PI/n),z];
    for(let i=0;i<n;i++)m.tri(p(i),p(i+1),[x,y,z],k);
  }
  function line(x,y,X,Y,z,w,k){
    const l=w*.5/hypot(X-x,Y-y),u=(Y-y)*l,v=(x-X)*l;
    m.quad([x+u,y+v,z],[X+u,Y+v,z],[X-u,Y-v,z],[x-u,y-v,z],k);
  }
  const warm=0xd4c0a3,base=0x817366,trim=0x705343,oak=0x523c32;
  // The ochre street elevation runs uninterrupted either side of the
  // fictional public entrance. Limit its stone trim to the actual portal.
  for(const s of [-1,1]){
    const x=2.443*s;
    box(x,1.444,.152,.608,2.801,.358,stone,6);
    box(x,.419,.257,.665,.763,.401,base,21);
    for(let i=0;i<6;i++)box(x,.974+i*.291,.318,.597,.27,.15,warm,6);
    box(x,2.746,.303,.694,.147,.454,cream);
  }
  // Dark stained panelled doors in a stone reveal.
  box(0,1.369,.076,4.567,2.711,.179,0x928571,21);
  front(0,.084,.173,2.431,2.51,0x282522);
  box(0,.064,.516,4.412,.086,1.077,base,21);
  box(0,.133,.411,3.892,.071,.832,stone,21);
  box(0,.175,.391,2.468,.027,.529,iron,10);
  for(const s of [-1,1]){
    const x=s*.511;
    box(x,1.249,.217,1.006,2.168,.101,oak,8);
    for(const [y,h] of [[.28,.526],[.858,1.394]]){
      front(x,y,.276,.835,h,0x302724);
      front(x,y+.027,.281,.766,h-.058,0x8c6441,8);
      front(x,y+.065,.291,.701,h-.133,y<.5?0x4e372b:0x344047,10);
      front(x,y+.131,.3,.619,h-.262,y<.5?0x704830:0x6a7a85,y<.5?8:16);
      for(const q of [-1,1])box(x+q*.409,y+h*.5,.31,.043,h,.045,trim,8);
    }
    for(const y of [1.209,1.918])front(x,y,.321,.653,.036,oak);
    front(x,.89,.324,.039,1.331,oak);
    box(x,.236,.293,.928,.075,.031,0x977446,23);
    for(const y of [1.011,1.437]){
      disk(.142*s,y,.303,.049,brass);
      m.beam([s*.142,y,.311],[s*.142,y,.428],.042,brass);
    }
    m.beam([s*.142,.997,.423],[s*.142,1.449,.423],.048,brass);
    box(s*1.117,1.307,.275,.131,2.335,.197,oak,8);
    for(let i=0;i<7;i++)box(s*1.293,.335+i*.323,.228,.213,.308,.304,stone,6);
  }
  box(0,2.376,.27,2.229,.116,.218,trim,8);
  box(0,2.501,.237,2.906,.164,.434,cream);
  // Wall lanterns beneath the snow-capped projecting entrance.
  for(const s of [-1,1]){
    const x=1.782*s;
    box(x,2.187,.232,.107,.253,.168,iron);
    m.beam([x,2.261,.269],[x,2.261,.639],.046,iron);
    m.beam([x,2.262,.589],[x,2.137,.589],.046,iron);
    box(x,1.976,.59,.185,.347,.184,s===-1?0xffdda3:0xdbc89d,s===-1?-1:0);
    for(const y of [1.79,2.158])box(x,y,.59,.255,.041,.237,iron,23);
    for(const q of [-1,1])box(x+q*.081,1.969,.688,.022,.378,.02,iron);
    if(s===-1)m.glow(x,1.976,.724,.511,0xfab96b);
    m.beam([s*2.114,2.012,.258],[s*2.114,2.646,1.338],.091,iron,23);
    m.beam([s*2.114,2.107,.419],[s*2.114,2.629,.419],.077,iron);
  }
  box(0,2.724,.764,4.879,.197,1.581,0x50443e,10);
  box(0,2.851,.763,4.948,.076,1.616,snow,3);
  box(0,2.651,1.516,4.98,.089,.148,0x686865,23);
  box(0,3.008,1.522,3.383,.61,.201,0x233349,10);
  m.label(0,3.009,1.635,3.272,.516,'ПОЛИЦИЯ','#f7f1dc','#1c3758');
  m.label(2.435,1.624,.407,.621,.193,'М. ГАЛКОВСКОГО, 2','#e1e2d3','#2c405b');
  box(0,2.598,.868,1.573,.041,.197,0xffdb9c,-1);
  m.shadow(0,.038,.651,6.387,2.984);
  // Weathered commemorative plaque. The shallow cast relief is intentionally
  // stylised to remain legible at walking distance.
  const x=-1.786;
  box(x,1.242,.234,.629,.817,.137,0x3f3c38,21);
  front(x,.872,.308,.573,.739,0x876847,23);
  front(x,.888,.322,.549,.701,0x483a32);
  for(const s of [-1,1])for(const q of [-1,1])disk(x+.234*s,1.239+.313*q,.331,.016,brass,6);
  disk(x,1.416,.339,.121,brass,16);
  disk(x,1.416,.344,.105,0x73593b,16);
  for(let i=0;i<6;i++)front(x,.994+.044*i,.333,i%3?.356:.264,.012,brass);
  for(let i=0;i<5;i++){
    const star=j=>[x+.071*sin(j*2*PI/5),1.415+.071*cos(j*2*PI/5)];
    line(...star(i),...star(i+2),.352,.011,brass);
  }
  for(const s of [-1,1]){
    line(x+.025*s,1.277,x+.136*s,1.373,.351,.012,brass);
    for(let i=0;i<5;i++){
      const u=x+s*(.042+i*.022),y=1.289+i*.02;
      m.tri([u,y,.351],[u+.038*s,y+.013,.351],[u+.016*s,y+.016,.351],brass);
    }
  }
}
