// Recorded and procedural effects share the same mix.
const sound = (() => {
  let ac, main, score, field, props, reflections, scoreFilter, noise, windL, windR, vent, receiver;
  let panting, breathIndex=0, lastBreath=-10;
  const snowWalk = {count:16, remaining:[], last:-1, rate:[.87,.97], level:.15};
  const snowRun = {count:8, remaining:[], last:-1, rate:[.94,1], level:.15};
  const steel = {count:8, remaining:[], last:-1, rate:[.88,.94], level:.265};
  const mallTile = {count:12, remaining:[], last:-1, rate:[.94,1], level:.24};
  let cabin, scream, water, duet, punchUntil=0, duckUntil=0;
  let scene = 'menu', volume = .85, music = .8, muted = false, hidden = false;
  let elapsed = 0, tick = 0, far = 12, foot = 1, sleepTimer, reverb, phoneReady = 0;
  const source = new URL(document.currentScript?.src || location.href);
  const recording = name => new URL(name + source.search, source);
  const url = recording('waves.mp3');
  const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
  const sat = x => Math.max(0, Math.min(1, x || 0));
  // Score level, wind exposure, reflected sound, ventilation resonance, score low-pass.
  const spaces = {
    menu:     [.94, .72, .12,   0, 17000],
    intro:    [.42, .65, .24, 108,  2200],
    street:   [.72,   1, .17,   0, 17000],
    quayside: [.54,1.14,.36,73,12500],
    arch:     [.61,.32,.78,83,5600],
    exposed:  [.58,1.48,.21,0,15800],
    gallery:  [.47,1.7,.06,0,14500],
    tower:    [.56, .74, .44, 328,  9500],
    museum:   [.31, .12, .72,  89,  4200],
    church:   [.49, .26, .83, 144,  6600],
    cellar:   [.28, .04, .69,  85,  1200],
    school:   [.48, .19, .48, 350,  7000],
    hospital: [.36, .12, .55, 203,  3800],
    police:   [.46, .22, .33, 117,  5600],
    market:   [.44, .17, .31,  96,  5200],
    mall:     [.47, .12, .71, 162,  8200],
    hall:     [.53, .21, .53, 225,  5700],
    bunker:   [.31, .03, .57, 153,  1900],
    lab:      [.29, .02, .44, 103,  1350],
    lock:     [.30, .015,.41, 74, 3200],
    study:    [.39, .03,.31, 0, 4600],
    pause:    [.32,   0,   0,   0,   900]
  };
  function gain(out, level = 0) {
    const node = ac.createGain();
    node.gain.value = level;
    node.connect(out);
    return node;
  }
  function filter(type, hz, q) {
    const node = ac.createBiquadFilter();
    node.type = type;
    node.frequency.value = hz;
    node.Q.value = q;
    return node;
  }
  function pan(out, side) {
    if (!side || !ac.createStereoPanner) return out;
    const node = ac.createStereoPanner();
    node.pan.value = side;
    node.connect(out);
    return node;
  }
  function target(param, goal, time) {
    param.setTargetAtTime(goal, ac.currentTime, time);
  }
  function noiseSource() {
    const source = ac.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    return source;
  }
  function bed(freq, q, side) {
    const buffer = noiseSource(), band = filter('bandpass', freq, q);
    const level = gain(pan(field, side));
    buffer.connect(band);
    band.connect(level);
    buffer.start(0, Math.random() * noise.duration);
    return { level: level.gain, freq: band.frequency };
  }
  // A near-field pocket radio. The mono bed is a grain montage of local
  // MegaSonics Static Attack + Blast C/D with AM flutter and contact faults.
  // Its squelch opens in fits at the fringe, and holds open near a source.
  function makeRadio() {
    const speaker = gain(pan(radioBus,.14));
    const body = filter('lowpass',2100,.8);
    const dry = gain(body), backup = gain(body), source = noiseSource();
    const band = filter('bandpass',1170,.88);
    body.connect(speaker);
    source.connect(band); band.connect(backup);
    source.start(0,3.54);
    let active=false, carrier=null, dropout=0, next=0, drift=0, level=0, still=0, loaded=false;
    async function tune() {
      const clip=url.protocol==='file:' ? (await graphics).receiver : recording('receiver.mp3');
      if (!clip) return;
      const response=await fetch(clip);
      if (!response.ok) return;
      const buffer=await ac.decodeAudioData(await response.arrayBuffer());
      const samples=buffer.getChannelData(0), n=Math.floor(buffer.sampleRate*.16);
      for (let i=0;i<n;i++) {
        const k=samples.length-n+i, a=i*Math.PI/(2*n);
        samples[k]=samples[k]*Math.cos(a)+samples[i]*Math.sin(a);
      }
      carrier=ac.createBufferSource();
      carrier.buffer=buffer; carrier.loop=true;
      carrier.loopStart=n/buffer.sampleRate; carrier.loopEnd=buffer.duration;
      carrier.connect(dry); carrier.start(0,rnd(.2,buffer.duration-.22));
      target(dry.gain,1,.12);
      loaded=true;
    }
    tune().catch(()=>{}); // Keep the filtered noise if the recording cannot be loaded.
    return function radio(signal, focus) {
      const now=ac.currentTime;
      if (signal < (active ? .034 : .077)) {
        if (active) {
          target(speaker.gain,0,.052);
          active=false; still=0; next=0; level=0; dropout=0;
        }
        return;
      }
      if (!active) {
        active=true;
        hit(1930,521,.119,.188,.14,.004,0,.93,radioBus);
        hit(492,184,.098,.147,.14,.006,.026,1.52,radioBus);
      }
      // Distance changes wake up the radio. A pause to read or look around
      // leaves a faint carrier, without a new tuning click when it comes back.
      if (Math.abs(level-signal)>.073 || !level) {still=now;level=signal;}
      const rest=1-.81*sat((now-still-1.05)/2.3);
      if (now>=drift) {
        drift=now+rnd(.22,1.36);
        if(carrier) target(carrier.playbackRate,rnd(.78,1.05)+.087*signal,.075);
        target(band.frequency,rnd(658,1520),.052);
        target(body.frequency,1650+signal*2350+rnd(-315,394),.09);
      }
      if (now>=next) {
        next=now+rnd(.17,.57)*(1.51-.73*signal);
        dropout=now+rnd(.042,.23)*(1.26-signal*.87);
        for(let i=0;i<1+Math.floor(signal*3);i++){
          const d=i*rnd(.019,.055);
          hit(rnd(1210,3460),rnd(354,904),rnd(.031,.158),rnd(.083,.32),0,.003,d,rnd(.74,1.9),body);
        }
      }
      const gate=now<dropout ? .09+.43*signal : rnd(.79,1.16);
      target(speaker.gain,(.044+.19*signal**.84)*rest*gate*focus,.046);
      target(backup.gain,loaded ? .05 : rnd(.76,1.14),.089);
    };
  }
  // One short stereo impulse, with a pre-delay and scattered early reflections.
  function roomResponse() {
    const rate = ac.sampleRate;
    const impulse = ac.createBuffer(2, Math.floor(rate * 1.15), rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let brown = 0;
      for (let i = Math.floor(rate * .015); i < data.length; i++) {
        brown = .75 * brown + rnd(-.25, .25);
        data[i] = brown * Math.exp(-6 * i / rate);
      }
      for (const t of [.014, .022, .038, .065, .082]) {
        data[Math.floor(rate * (t + rnd(0, .003)))] = 6 * Math.exp(-t * 21);
      }
    }
    reverb = ac.createConvolver();
    reverb.buffer = impulse;
    props.connect(reverb);
    reverb.connect(reflections);
  }
  // An unbroken D/A drone is already on the tape. A separate pair of players
  // phrases around it. The clock makes exactly 64 pulses per crossfaded loop,
  // irrespective of the context sample rate. Scene changes only replace future
  // notes. The old hammers, bows and room wet signal finish their releases.
  function players(out) {
    const bus=gain(out), hall=ac.createConvolver(), damp=filter('lowpass',3700,.18);
    hall.buffer=reverb.buffer;
    bus.connect(damp);damp.connect(hall);hall.connect(gain(out,.58));
    const wave=partials=>ac.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
    const felt=wave([0,1,.45,.106,.17,.08,.019,.023,.01]);
    const bow=wave([0,.8,.42,.49,.12,.17,.091,.052,.044,.06,.044,.03,.021]);
    const wire=wave([0,1,.18,.036,.012,.02]);
    function note(when,key,length,velocity,side,legato){
      const body=gain(pan(bus,side)), env=body.gain, hz=440*Math.pow(2,(key-69)/12);
      const start=legato?length*.36:.012;
      env.setValueAtTime(0,when);
      env.linearRampToValueAtTime(velocity,when+start);
      if(legato)env.linearRampToValueAtTime(.74*velocity,when+length*.64);
      else env.exponentialRampToValueAtTime(velocity*.4,when+.23);
      env.exponentialRampToValueAtTime(.00001,when+length);
      // The unison beats gradually. A light octave in the struck voice dies
      // before its fundamental. There is no ongoing oscillator per address.
      for(let i=0;i<2;i++){
        const s=ac.createOscillator(), end=when+length;
        s.setPeriodicWave(legato?bow:i?wire:felt);
        s.frequency.value=i?(legato?hz+.38:hz*2.0024):hz;
        s.detune.setValueAtTime(legato?(i?-13:3):6,when);
        s.detune.linearRampToValueAtTime(i?-2:0,when+start+.12);
        if(!i)s.connect(body);
        else {
          const second=gain(body,legato?.46:.3);
          if(!legato)second.gain.setTargetAtTime(0,when+.03,.26);
          s.connect(second);
        }
        s.start(when);s.stop(end+.01);
      }
    }
    const parts={
      intro: [62,69,65,64,61,62,57,60],
      frost: [69,64,62,57,60,55,57,62],
      bank:  [69,64,62,58,60,55,57,61],
      ash:   [69,63,62,58,57,55,51,50],
      glass: [74,69,67,64,65,60,62,69],
      nave:  [62,69,72,76,74,67,65,64],
      ward:  [69,70,64,63,57,58,65,64],
      vault: [57,58,51,50,45,46,52,51],
      lock:  [62,61,57,58,52,51,57,61],
      open:  [61,62,69,76,74,69,67,62],
      lost:  [69,65,64,57,55,53,52,50],
      sky:   [62,64,69,76,78,81,76,74],
      hell:  [57,58,63,61,57,51,46,45]
    };
    let clock=ac.currentTime, beat=82.8/64, next=0, cueAt=-100, accent='', until=0;
    let location='menu', phrase='', step=0, repeat=0, pressure=0, lastAttack=-100;
    // Independent cycles for the right hand, bass and rests give a long
    // search room to breathe. Leave space for the rings by the bridge.
    const crossing=[
      [69,65, 0,64, 0,62,57, 0],
      [62, 0,72, 0,69,67, 0,64],
      [57,60,62, 0, 0,65, 0, 0],
      [ 0,76,74,72,69, 0, 0,62],
      [65, 0, 0,64, 0,57,58, 0],
      [ 0, 0,50, 0,57,62, 0,69],
      [70,69, 0,64, 0, 0,61,62]
    ];
    let distance=999, answer='lost', crossingStep=0;
    function walkHome(at){
      const i=crossingStep++,j=i%8,row=Math.floor(i/8),near=sat((143-distance)/97)
      const voice=crossing[row%7][j],bass=[38,45,34,41,38][row%5]
      const echo=answer==='sky'?9:answer==='hell'?1:5
      if(j===0||j===5&&row%3!==0)
        note(at,bass+(j===0?0:7),beat*(j===0?7:4),.043-near*.024,j?-.43:.28,true)
      if(voice&&(j%2===0||near<.64)){
        note(at,voice,beat*3.6,(.061-near*.038)*(j===0?1:.81),.29*Math.sin(i*.72),false)
        if(j===3&&row%4!==1&&near<.53)note(at+.38*beat,voice+echo,3.8,.019,-.47,false)
      }
      if(near>.63&&j===6)note(at,50+echo,beat*5,.019,.08,true)
      next+=beat*(row%3===2?2:1.75)*[1.5,.5,1,1,1.25,.75,.75,1.25][j]
    }
    const inside={church:'nave',hall:'nave',tower:'glass',museum:'glass',market:'glass',
      school:'ward',mall:'ward',police:'ward',hospital:'ward',bunker:'vault',cellar:'vault',lab:'vault'};
    // A soft attack answers the action on the next quarter pulse. The bowed
    // tail and the room impulse are shared with the continuously playing duet.
    let lastFind=-100
    function find(count){
      const now=ac.currentTime
      if(now-lastFind<2.1||hidden||muted||!music)return
      lastFind=now
      const at=clock+Math.ceil((now+.025-clock)*4/beat)*beat/4
      const [a,b,c]=[[69,74,76],[74,69,65],[62,69,72],[76,77,69]][count%4]
      note(at,a,beat*3,.062,-.25,false)
      note(at+beat*.5,b,beat*3.8,.047,.31,false)
      note(at,50,beat*5,.051,-.13,true)
      if(count%3===0)note(at+beat*1.5,c,beat*3,.029,.14,false)
    }
    function cue(name,duration=7) {
      if(name==='glass'&&ac.currentTime<until&&['lock','open','vault'].includes(accent))return;
      cueAt=ac.currentTime;
      accent=name;until=cueAt+duration;
    }
    function advance() {
      const now=ac.currentTime;
      if(scene!=='pause'&&scene!=='study'&&scene!=='lock')location=scene;
      if(scene==='menu'){accent='';until=0;phrase='';return}
      if(scene==='pause')return;
      const name=(now<until?accent:null) ||
        (scene==='lock'?'lock':location==='intro'?'intro':inside[location]||
          (pressure>=2?'crossing':pressure>=1?'ash':pressure>=.5?'bank':'frost'));
      if(phrase!==name){
        // Keep the ringing tails. The new phrase starts on the shared grid.
        // Leave space for the attack of the last scheduled note.
        next=clock+Math.ceil((Math.max(now+.05,lastAttack+.63)-clock)*4/beat)*beat*.25;
        step=0;repeat=0;phrase=name;
      }
      if(now+.22<next)return;
      const score=parts[name]||parts.frost;
      const urgent=['ward','vault','lock','hell'].includes(name);
      const j=step%8, pace=name==='intro'||name==='open'||name==='lock'?1:urgent?1.5:name==='frost'?4:name==='bank'?3:2;
      if(next<=now)next=clock+Math.ceil((now+.03-clock)*4/beat)*beat*.25;
      lastAttack=next;
      if(name==='crossing'){walkHome(next);return}
      const voice=score[j], d=beat*pace;
      if(!(name==='frost'&&j%3===2)){
        note(next,voice+(repeat%2&&j===3?12:0),4.4+j%3,(j%4===0?.077:.052)*(name==='frost'?.53:1),j%2?.32:-.24,false);
      }
      if(j%4===0 || urgent&&j%2===0){
        const root=urgent?voice-12:j===0?38:45;
        note(next+.023,root,Math.min(8.7,d*(urgent?2.45:4.15)),urgent?.051:.038,j%4===0?.43:-.36,true);
      }
      if(urgent&&j%2===1)note(next+d*.51,voice-12,2.4,.025,-.46,false);
      step++;
      if(j===7)repeat++;
      next+=d*(j===2?.75:j===3?1.25:1);
    }
    return {
      sync(time,seconds){clock=time;beat=seconds/64},
      cue,advance,find,
      story(level,d,kind){
        if(level<2)crossingStep=0
        pressure=level;distance=d??999;answer=kind
      },
      mix(){
        const amount=scene==='menu'?0:scene==='pause'?.13:scene==='study'?.71:1;
        target(bus.gain,music*amount,.46);
      }
    }
  }
  // Every recording has the same 86 s master length. Prepare the next
  // room during the fade. Keep the dwell time and the street's clock.
  const beds=new Map(), pending=new Set(), unavailable=new Set()
  let origin=0, period=82.8, wanted='waves', active='waves', readyAt=0
  async function loadScore() {
    await layer('waves')
  }
  async function recordingBuffer(key){
    const src=url.protocol==='file:'?(await graphics)[key]:recording(key+'.mp3')
    if(!src)throw Error(key)
    const result=await fetch(src)
    if(!result.ok)throw Error(result.statusText)
    return ac.decodeAudioData(await result.arrayBuffer())
  }
  let overlap
  async function prepareLoop(key){
    const buffer=await recordingBuffer(key)
    // Blend the opening into the last three seconds. Looping then skips the
    // already-heard head, so the join happens between adjacent audio samples.
    const fade = Math.min(buffer.length >> 2, Math.floor(3.2 * buffer.sampleRate));
    if(!overlap||overlap.length!==fade*2){
      // Every bed is decoded at the same context rate. Compute the curve
      // once at startup, retaining the original double precision.
      overlap=new Float64Array(fade*2)
      for(let i=0;i<fade;i++){
        const a=i*Math.PI/(2*fade)
        overlap[2*i]=Math.cos(a);overlap[2*i+1]=Math.sin(a)
      }
    }
    for(let ch=0;ch<buffer.numberOfChannels;ch++){
      const samples=buffer.getChannelData(ch),tail=buffer.length-fade
      for(let i=0;i<fade;i++){
        samples[tail+i]=samples[tail+i]*overlap[2*i]+samples[i]*overlap[2*i+1]
      }
    }
    return {buffer,fade}
  }
  // Decoding an 86 s buffer can block the main thread on completion.
  // Keep at most one speculative buffer and never wait for it at a door.
  let prepared
  function prepareScore(id){
    const key=scoreKey(id)
    if(prepared?.key===key)return
    prepared=null
    if(!ac||key==='waves'||beds.has(key)||pending.has(key)||unavailable.has(key))return
    prepared={key,ready:prepareLoop(key).catch(()=>null)}
  }
  async function layer(key){
    const ready=prepared?.key===key?prepared.ready:null
    if(ready)prepared=null
    const {buffer,fade}=await ready||await prepareLoop(key)
    const track = ac.createBufferSource();
    track.buffer = buffer;
    track.loopStart = fade / buffer.sampleRate;
    track.loopEnd = buffer.duration;
    track.loop = true;
    const start = gain(scoreFilter);
    track.connect(start)
    const time=ac.currentTime+.04
    if(key==='waves'){
      period=track.loopEnd-track.loopStart
      origin=time
      duet.sync(origin,period)
      target(start.gain,1,.28)
    }
    const offset=time-origin
    track.start(time,offset<buffer.duration?offset:track.loopStart+(offset-track.loopStart)%period)
    beds.set(key,{track,level:start.gain})
  }
  function scoreKey(id){
    return ['cellar','lab','bunker','gilding','redroom','church'].includes(id)?'arches':
      /^(home|flat)/.test(id)||['school','etude','hall','lecture','stacks','seam','postbox','plants','shiphome','loft'].includes(id)?'windows':'waves'
  }
  function scoreRoom(id){
    const key=scoreKey(id)
    if(unavailable.has(key)){wanted='waves';return}
    if(wanted===key)return
    wanted=key
    readyAt=ac.currentTime+(key==='waves'?.18:.85)
  }
  function blend(){
    if(wanted===active||ac.currentTime<readyAt||!beds.has('waves'))return
    if(!beds.has(wanted)){
      if(pending.has(wanted))return
      const key=wanted
      pending.add(key)
      layer(key).catch(()=>{
        // A missing recording should never leave the old interior playing.
        if(wanted===key){wanted='waves';readyAt=0}
        unavailable.add(key)
        console.warn('Недоступен фон помещения',key)
      }).finally(()=>pending.delete(key))
      return
    }
    const pulse=period/64,now=ac.currentTime
    const at=origin+Math.ceil((now+.055-origin)/pulse)*pulse
    for(const [key,{level}] of beds){
      // A new destination can arrive mid-fade. Start from the interpolated
      // value on the audio thread, without a discontinuity or overlapping curves.
      if(level.cancelAndHoldAtTime)level.cancelAndHoldAtTime(at)
      else level.cancelScheduledValues(at)
      level.setTargetAtTime(key===wanted?1:0,at,key===wanted?.86:1.55)
    }
    active=wanted
  }
  // Keep the score clock running silently. The song belongs to the walk,
  // independent of room changes, indoor filters and score crossfades.
  let backing, effects, radioBus, vocal, songFade, song, upcoming, retryAt=0
  let songStart=0, fading=false
  // Schedule both ends on the source clock, independently of frames and room
  // changes. Ease the equal-power angle so neither edge starts with a jump.
  function crossfade(){
    const active=!!song?.buffer&&music>0
    if(active===fading)return
    fading=active
    const now=ac.currentTime
    const lanes=[backing.gain,effects.gain,songFade.gain]
    for(const lane of lanes){
      const value=lane.value
      lane.cancelScheduledValues(now)
      lane.setValueAtTime(value,now)
    }
    function point(at,x){
      const t=x*x*(3-2*x),angle=t*Math.PI/2
      backing.gain.linearRampToValueAtTime(Math.cos(angle),at)
      effects.gain.linearRampToValueAtTime(1-.3*t,at)
      songFade.gain.linearRampToValueAtTime(Math.sin(angle),at)
    }
    if(!active)return point(now+.35,0)
    const duration=song.buffer.duration
    const rise=Math.min(16,duration/2),fall=Math.min(12,duration/2)
    const end=songStart+duration
    // Rejoining after the music slider was at zero keeps the original timeline.
    const join=Math.max(songStart,now+.35)
    if(join>=end)return
    point(join,Math.min(1,(join-songStart)/rise,(end-join)/fall))
    for(let i=1;i<=96;i++){
      const at=songStart+rise*i/96
      if(at>join)point(at,i/96)
    }
    for(let i=0;i<=96;i++){
      const at=end-fall+fall*i/96
      if(at>join)point(at,1-i/96)
    }
  }
  function walkSong(key,onStart){
    if(!enabled()||!music||song||ac.currentTime<retryAt)return
    // Fetch on approach. Decode only on entry, then release on completion.
    if(upcoming?.key!==key){
      const bytes=(async()=>{
        const src=url.protocol==='file:'?(await graphics)[key]:recording(key+'.mp3')
        const response=await fetch(src)
        if(!response.ok)throw Error(response.statusText)
        return response.arrayBuffer()
      })().catch(err=>{
        if(upcoming?.bytes===bytes){
          upcoming=null
          retryAt=ac.currentTime+5
        }
        console.warn(key,err)
        return null
      })
      upcoming={key,bytes}
    }
    if(!onStart)return
    const node=song=ac.createBufferSource()
    upcoming.bytes.then(bytes=>{
      if(node!==song)return
      if(!bytes)throw Error('Missing recording')
      return ac.decodeAudioData(bytes)
    }).then(buffer=>{
      if(node!==song)return
      upcoming=null
      node.buffer=buffer
      node.connect(songFade)
      node.onended=()=>{if(song===node){song=null;mix()}}
      songStart=ac.currentTime+.01
      node.start(songStart)
      mix()
      onStart()
    }).catch(err=>{
      if(node===song){song=upcoming=null;retryAt=ac.currentTime+5;mix()}
      console.warn(key,err)
    })
  }
  function mix() {
    if (!ac) return;
    target(main.gain, hidden || muted ? 0 : volume, .028);
    const [base, , wet, , cutoff] = spaces[scene] || spaces.street;
    const level = base;
    crossfade()
    target(vocal.gain,music*.78,.04)
    duet.mix();
    target(score.gain, level * music, .42);
    target(scoreFilter.frequency, cutoff, .35);
    target(reflections.gain, wet, .18);
    target(radioBus.gain, scene === 'pause' ? .06 : 1, .16);
    target(field.gain, scene === 'pause' ? .06 : 1, .16);
  }
  function enabled() {
    return ac?.state === 'running' && !hidden && !muted && volume > 0;
  }
  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!ac) {
      ac = new Context();
      ac.addEventListener('statechange', () => sound.onstatechange?.());
      main = gain(ac.destination);
      const limiter = ac.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 6;
      limiter.ratio.value = 8;
      limiter.attack.value = .003;
      limiter.release.value = .21;
      limiter.connect(main);
      backing=gain(limiter,1)
      effects=gain(limiter,1)
      vocal=gain(limiter)
      songFade=gain(vocal)
      score = gain(backing);
      scoreFilter = filter('lowpass', 16000, -.5);
      scoreFilter.connect(score);
      field = gain(backing);
      radioBus = gain(effects);
      props = gain(effects, 1);
      reflections = gain(effects);
      roomResponse();
      duet=players(backing);
      if(url.protocol!=='file:')fetch(recording('line.mp3'))
        .then(res=>res.arrayBuffer()).then(buf=>ac.decodeAudioData(buf))
        .then(buf=>scream=buf).catch(()=>console.warn('Запись таксофона недоступна'));
      noise = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = rnd(-1, 1);
      windL = bed(149, .94, -.7);
      windR = bed(378, 1.32, .74);
      vent = bed(115, 3.8, -.19);
      receiver = makeRadio();
      recordingBuffer('snow').then(buf=>snowWalk.buffer=snowRun.buffer=buf)
        .catch(()=>console.warn('Запись шагов по снегу недоступна'));
      recordingBuffer('tile').then(buf=>mallTile.buffer=buf).catch(()=>console.warn('Запись шагов по плитке недоступна'));
      recordingBuffer('steel').then(buf=>steel.buffer=buf).catch(()=>console.warn('Запись шагов по металлу недоступна'));
      if(url.protocol!=='file:')fetch(recording('panting.mp3'))
        .then(res=>res.arrayBuffer()).then(buf=>ac.decodeAudioData(buf))
        .then(buf=>panting=buf).catch(()=>console.warn('Запись дыхания недоступна'));
      if(url.protocol!=='file:')fetch(recording('drain.mp3'))
        .then(res=>res.arrayBuffer()).then(buf=>ac.decodeAudioData(buf))
        .then(buf=>water=buf).catch(()=>console.warn('Запись воды недоступна'));
      if(url.protocol!=='file:')fetch(recording('cabin.mp3'))
        .then(res=>res.arrayBuffer()).then(buf=>ac.decodeAudioData(buf))
        .then(buf=>cabin=buf).catch(()=>console.warn('Запись из машины недоступна'));
      mix();
      loadScore().catch(err => console.warn('Музыка недоступна', err.message));
    }
    if (!hidden && ac.state !== 'running') ac.resume().catch(() => {});
  }
  function settings(all, song, silent) {
    volume = sat(all);
    music = sat(song);
    muted = !!silent;
    mix();
  }
  function muteForTab(value) {
    hidden = !!value;
    if (!ac) return;
    clearTimeout(sleepTimer);
    mix();
    if (hidden) sleepTimer = setTimeout(() => ac.suspend().catch(() => {}), 170);
    else unlock();
  }
  // One-shot transient. A zero Q selects a sinusoidal body, a positive Q excites
  // a swept resonator with noise. Source nodes stop after their release.
  function hit(from, to, dur, level, side = 0, attack = .003, delay = 0, q = 0, out = props) {
    const t = ac.currentTime + .004 + delay;
    const env = gain(pan(out, side));
    const source = q ? noiseSource() : ac.createOscillator();
    const resonator = q ? filter('bandpass', from, q) : source;
    if (q) source.connect(resonator);
    resonator.connect(env);
    resonator.frequency.setValueAtTime(from, t);
    resonator.frequency.exponentialRampToValueAtTime(to, t + dur);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    env.gain.exponentialRampToValueAtTime(.00001, t + dur);
    if (q) source.start(t, Math.random() * noise.duration);
    else source.start(t);
    source.stop(t + dur + .01);
  }
  // Each surface has a separate heel, sole and scuff signature.
  const soles = {
    snow:    [ 85,  640, 1720, .32, .14],
    asphalt: [112, 1370, 3200, .21, .19],
    stone:   [146, 2050, 2530, .16, .21],
    tile:    [183, 2700, 3870, .14, .18],
    wood:    [124,  820, 1310, .19, .24],
    mat:     [89,   476,  950, .26, .12],
    rug:     [78,   358,  785, .28, .09],
    linoleum:[107,  701, 1720, .15, .16],
    steel:   [108,  650, 1140, .17, .17]
  };
  // Each surface shuffles its own 480 ms contacts, including across landings.
  function recordedStep(bank, side, force, first=0) {
    const {remaining, count, buffer, rate, level} = bank;
    if (!remaining.length) {
      for (let n = 0; n < count; n++) remaining.push(n);
    }
    let i = Math.floor(Math.random() * remaining.length);
    if (remaining[i] === bank.last) i = (i + 1) % remaining.length;
    bank.last = remaining.splice(i, 1)[0];
    const boot = ac.createBufferSource();
    boot.buffer = buffer;
    boot.playbackRate.value = rnd(...rate);
    boot.connect(gain(pan(props, side), level * force));
    boot.start(ac.currentTime + .004, (first + bank.last) * .48, .47);
  }
  function step(surface, run, room, weight=1) {
    if (!ac || hidden || muted) return;
    foot *= -1;
    const side = .13 * foot, k = rnd(.9, 1.1) + foot * .035;
    const [thud, heel, grit, drag, level] = soles[surface] || soles.asphalt;
    const force = weight*(ac.currentTime<punchUntil?.28:1)*(run ? 1.19 : .9) * rnd(.88, 1.06)*(surface==='rug'?.54:surface==='mat'?.73:1);
    if (surface === 'snow' && snowWalk.buffer)
      return run ? recordedStep(snowRun, side, force, snowWalk.count) : recordedStep(snowWalk, side, force);
    if (surface === 'steel' && steel.buffer) return recordedStep(steel, side, force);
    if (surface === 'tile' && (room === 'mall' || room === 'plaza') && mallTile.buffer)
      return recordedStep(mallTile, side, force);
    const toe = run ? .045 : rnd(.068, .089);
    hit(thud * k, 49, .19, .092 * force, side, .007);
    hit(heel * k, 361, .115, level * force, side, .005, 0, .81);
    hit(grit * k, grit * .36, drag, .106 * force, side, .017, toe, .88);
    hit(510, 225, .33, .082 * force, side, .054, toe, 1.24);
    if (surface === 'snow') {
      for (let i = 0; i < 4; i++) hit(rnd(1950, 4400), 650, .13, .076 * force, side, .009, .026 * i, 1.6);
    } else if (surface === 'wood') hit(286 * k, 156, .26, .029 * force, side, .008, toe);
    else if(surface==='mat'){
      for(const d of [.038,.074,.114])hit(1384,556,.071,.104*force,side,.004,d,1.3)
    }else if(surface==='tile'||surface==='linoleum'){
      hit(1990*k,1200,.086,.013*force,side,.002,toe)
      if(Math.random()<(run?.24:.14)){
        // A damp rubber sole momentarily catching on gloss.
        const f=rnd(920,1470)
        hit(f,1.52*f,.149,.153*force,side,.028,toe,6)
        hit(1.46*f,.98*f,.102,.107*force,side,.014,toe+.042,9)
      }
    }
    if(room){
      const wide=room==='mall'||room==='church'||room==='hall'
      const delay=wide?.133:room==='market'?.067:.049
      hit(heel*k*.66,258,wide?.51:.32,(wide?.168:.096)*force,-side*2,.011,delay,1.57)
      if(wide)hit(heel*k*.43,215,.54,.076*force,side,.022,delay*1.78,1.68)
    }
  }
  function bell(strength, side) {
    // Inharmonic partials of a distant bronze casting.
    const detune = rnd(.994, 1.006);
    for (const [freq, dur, level] of [[121, 8, .074], [239, 7, .047], [241, 6, .024], [287, 5, .033],
      [363, 4, .019], [491, 3, .018], [678, 2, .013], [1036, 1.4, .008]]) {
      hit(freq * detune, freq, dur, level * strength, side, .046);
    }
    hit(580, 130, .72, .18 * strength, side, .037, 0, 1.45);
  }
  // Two engines crossing the bridge in opposite directions. A single
  // distance curve drives pan, level and Doppler shift for engine and tyres.
  function passBy(after,side,pitch,rate){
    const t=ac.currentTime+after,track=pan(props,side),bus=gain(track)
    if(reverb)bus.connect(gain(reverb,.22))
    const rub=noiseSource(),road=filter('bandpass',980,.69)
    rub.connect(road);road.connect(gain(bus,.33))
    rub.start(t,.19);rub.stop(t+3.06)
    const engine=[1,2,3,4,6].map((h,i)=>{
      const osc=ac.createOscillator()
      osc.connect(gain(bus,[.136,.067,.039,.023,.013][i]))
      osc.start(t);osc.stop(t+3.06)
      return osc.frequency
    })
    for(let i=0;i<=60;i++){
      const at=t+i*.05,x=(i-29)*rate,dist=Math.hypot(1,x),v=x/dist
      const f=1-.079*v
      const g=Math.min(1,i*.14,(60-i)*.112)
      bus.gain.linearRampToValueAtTime(g/dist,at)
      if(track.pan)track.pan.linearRampToValueAtTime(-v*side,at)
      road.frequency.linearRampToValueAtTime(f*(571+1420/dist),at)
      for(let j=0;j<engine.length;j++)engine[j].linearRampToValueAtTime(pitch*[1,2,3,4,6][j]*f*(1+.027*Math.sin(i*.153)),at)
    }
  }
  // The recorder in the laboratory belongs to the evidence overlay. Its
  // transport and meters share the audio clock even on a very slow frame.
  let tape=null
  function eject(){
    if(!tape)return
    const now=ac.currentTime
    target(tape.bus.gain,0,.011)
    for(const [source,end] of tape.nodes)if(end>now+.08)source.stop(now+.08)
    tape=null
  }
  // The same knocks at either tape speed, including their reversed decay.
  function tapeTrial(reverse,fast){
    if(!ac||hidden||muted)return
    const n=Math.ceil(ac.sampleRate*1.65)
    const b=ac.createBuffer(1,n,ac.sampleRate),samples=b.getChannelData(0)
    for(let i=0;i<n;i++)samples[i]=(Math.random()-.5)*.032
    for(const [at,f] of [[.09,310],[.38,310],[.91,870]]){
      for(let i=Math.ceil(at*ac.sampleRate);i<n;i++){
        const u=i/ac.sampleRate-at
        samples[i]+=Math.exp(-u*(f===870?7:16))*(.21*Math.sin(6.283*f*u)+.08*Math.sin(6.283*f*2.7*u)+.16*(Math.random()-.5))
      }
    }
    if(!reverse)samples.reverse()
    const source=ac.createBufferSource()
    source.buffer=b;source.playbackRate.value=fast?1:.5;source.connect(props);source.start()
    return ()=>source.stop()
  }
  function playTape(){
    eject()
    if(!ac||hidden||muted)return
    const start=ac.currentTime+.033,bus=gain(props,.96),nodes=[]
    tape={start,bus,nodes}
    const add=(node,out,at,length,offset=0)=>{
      node.connect(out);node.start(start+at,offset);node.stop(start+at+length)
      nodes.push([node,start+at+length])
    }
    const paper=filter('bandpass',1186,1.08),speed=gain(bus)
    paper.connect(gain(speed,.59))
    for(const [u,g] of [[0,0],[.041,.51],[.17,.145],[2,.31],[2.2,.087],[3.58,.173],[4,.05],[6.06,.051],[6.22,.25],[7,.1],[9.67,.31],[10.12,.044],[11.3,.24],[11.91,.052],[12.91,.079],[13.17,.303],[13.5,0]])
      speed.gain.linearRampToValueAtTime(g,start+u)
    add(noiseSource(),paper,0,13.55)
    for(let i=0;i<27;i++){
      const tick=noiseSource(),click=gain(pan(bus,(i%2?.4:-.31)),.091)
      const t=.497*i+.042
      click.gain.setTargetAtTime(0,start+t,.0039)
      add(tick,click,t,.067,.053*i)
    }
    // A spill of coins on a saucer in second thirteen. The tape bus owns
    // every partial so rewinding also cuts the metallic tail.
    for(const [t,hz,level,x] of [[12.03,2270,.087,-.18],[12.15,2860,.082,.14],[12.22,1954,.093,.26],[12.28,2482,.084,-.09],[12.42,2931,.069,.19],[12.61,2280,.044,.11],[12.87,2292,.033,.08],[13.02,2278,.025,.04]]){
      for(const ratio of [1,1.42,2.38]){
        const partial=ac.createOscillator(),env=gain(pan(bus,x))
        partial.frequency.value=hz*ratio
        env.gain.setValueAtTime(0,start+t)
        env.gain.linearRampToValueAtTime(level/ratio,start+t+.0018)
        env.gain.exponentialRampToValueAtTime(.00001,start+t+.32/ratio)
        add(partial,env,t,.36)
      }
    }
    duet.cue('vault',13.5)
  }
  function tapeTime(){
    return tape?Math.min(13.55,Math.max(0,ac.currentTime-tape.start)):-1
  }
  let joinedAt=-100
  function fx(name, side = 0, strength = 1, tone = 'first') {
    if (!ac || hidden || muted) return;
    if(name==='lift')duet.cue('lock',8);
    if(name==='crash')duet.cue('intro',8.4);
    if(name==='door'&&scene!=='intro')duet.cue('glass',1.45);
    if(['paper','key','door','locked','knock','splash','reel','signal'].includes(name))
      duckUntil=Math.max(duckUntil,ac.currentTime+(name==='splash'||name==='reel'?3.7:1.55));
    switch (name) {
      case 'radioHiss':
        hit(1980,1450,1.4,.28*strength,side,.04,0,.62)
        break
      case 'spoon':
        hit(1480,1350,.15,.097*strength,side)
        hit(2640,2500,.09,.042*strength,side)
        hit(360,145,.08,.059*strength,side,.003,0,2)
        break
      case 'relay':
        hit(1260,427,.062,.16*strength,side,.002,0,1.9)
        hit(218,146,.07,.058*strength,side,.002,.023)
        break;
      case 'hooks':
        for(let i=0;i<5;i++){
          hit(1824,1760,.113,.016*strength,side,.002,i*.132)
          hit(4190,2928,.071,.091*strength,side,.001,i*.132,1.7)
        }
        break;
      case 'swing':
        hit(867,1210,.33,.021*strength,side,.062)
        hit(1178,637,.49,.023*strength,side,.015,.22)
        hit(2050,830,.86,.091*strength,side,.131,0,3.8)
        break;
      case 'stoneDrop':
        hit(3450,1120,.062,.13*strength,side,.001,0,1.6)
        hit(808,1510,.108,.053*strength,side,.002,.003)
        hit(1710,2420,.074,.021*strength,-side,.004,.034)
        break;
      case 'leak':
        hit(2591,1268,1.26,.33*strength,side,.13,0,1.21)
        hit(659,338,.83,.31*strength,side,.056,0,.91)
        break;
      case 'squall':
        hit(278,1642,1.58,.22*strength,side,.53,0,1.4)
        hit(940,270,1.35,.17*strength,-side,.19,.81,2)
        break;
      case 'snapRib':
        hit(1320,114,.18,.27*strength,side,.001,0,1.1)
        hit(193,71,.21,.069*strength,side,.001,.02)
        break;
      case 'gullCry':
      case 'purrCall': {
        const f=name==='gullCry'?1150:507
        for(const n of [1,2,3]){
          hit(f*.74*n,f*n,.14,.032*strength/n,side,.042)
          hit(f*n,f*.63*n,.42,.041*strength/n,side,.015,.1)
        }
        hit(f*2,f,.41,.068*strength,side,.051,0,4)
        break;
      }
      case 'kick':
        hit(168,59,.23,.102*strength,side)
        hit(893,90,.16,.23*strength,side,.001,0,.9)
        break;
      case 'valve':
        hit(716,263,.42,.13*strength,side,.025,0,8)
        hit(163,119,.51,.062*strength,side,.04,.06)
        hit(1805,73,.18,.27*strength,side,.002,.25,1.4)
        break;
      case 'pipes':
      case 'tap': {
        // Continuous turbulence under individual drops and water hammer.
        // The shortening air column rings higher as the basin fills.
        const tap=name==='tap',duration=tap?2.68:2.33,now=ac.currentTime+.006
        for(const [lo,hi,q,level] of tap?[[2900,2010,.76,.072],[511,857,3.8,.12],[221,381,12,.13]]:
            [[112,247,1.8,.29],[249,677,.69,.147]]){
          const src=noiseSource(),pipe=filter('bandpass',lo,q),env=gain(pan(props,side))
          src.connect(pipe);pipe.connect(env)
          if(reverb)env.connect(gain(reverb,.39))
          pipe.frequency.setValueAtTime(lo,now)
          pipe.frequency.exponentialRampToValueAtTime(hi,now+duration)
          env.gain.setValueAtTime(0,now)
          for(let d=tap?.09:.27;d<duration-.17;d+=rnd(.07,.18))
            env.gain.linearRampToValueAtTime(level*strength*rnd(.79,1.1),now+d)
          env.gain.linearRampToValueAtTime(0,now+duration)
          src.start(now,rnd(0,noise.duration));src.stop(now+duration+.01)
        }
        if(tap){
          for(let d=.12;d<duration;d+=rnd(.021,.069)){
            const f=rnd(480,1710)
            hit(f,1.41*f,.074,rnd(.009,.028)*strength,side,.003,d,9)
            hit(f,1.9*f,.04,rnd(.003,.012)*strength,side,.003,d)
          }
          break
        }
        for(let j=0;j<8;j++){
          const pan=side*(1-j/8),d=.13*j+.011*j*j
          hit(143,66,.42,.12*strength/(1+j*.31),pan,.005,d)
          hit(610,118,.34,.29*strength/(1+j*.35),pan,.006,d,3.6)
          hit(821-j*29,751-j*37,.19,.023*strength,pan,.004,d)
        }
        break;
      }
      case 'bath':
        // Short wash across the paper followed by the wave at the far wall.
        for(const [d,pan,v] of [[0,side,1],[.28,-side,.42],[.51,side,.23]]){
          hit(510,170,.82,.22*v*strength,pan,.095,d,1.34)
          hit(2890,680,.57,.084*v*strength,pan,.063,d,.91)
        }
        for(const [d,f] of [[.06,524],[.18,825],[.33,712],[.65,910]]){
          hit(f,f*1.73,.091,.012*strength,side,.002,d)
          hit(3100,1091,.064,.046*strength,side,.002,d,2)
        }
        break;
      case 'printDrop':
        hit(879,1692,.11,.027*strength,side,.004)
        hit(2210,630,.22,.077*strength,side,.003,0,1.75)
        hit(498,710,.18,.018*strength,side,.008,.075)
        break;
      case 'dryTap':
        hit(3362,547,.35,.17,side,.024,0,1.11)
        hit(845,226,.18,.13,side,.012,.33,1.5)
        hit(383,659,.082,.043,side,.013,.53)
        break;
      case 'bubble':
        for(const [d,f] of [[0,364],[.126,537],[.31,282],[.42,470]]){
          hit(f,2.27*f,.12,.064,side,.024,d)
          hit(1285,630,.19,.14,side,.006,d,.97)
        }
        break;
      case 'doorTap':
        // Only the player's hand and a loose fitting on this side of the door.
        for(const d of [0,.24]){
          hit(154,116,.36,.19*strength,side,.003,d)
          hit(921,242,.128,.26*strength,side,.002,d,1.3)
        }
        hit(1938,1872,.43,.037*strength,side,.003,.29)
        break;
      case 'ceramic':
        hit(3240,3190,.41,.031*strength,side,.002)
        hit(1830,1810,.56,.056*strength,side,.002)
        hit(3890,980,.073,.13*strength,side,.002,0,2.8)
        break;
      case 'hum':
        hit(104,98,1.84,.041*strength,side,.23)
        hit(219,192,1.98,.17*strength,side,.32,0,6)
        break;
      case 'interference':
        hit(1480,610,.97,.33*strength,side,.064,0,.81)
        hit(3210,1630,.48,.22*strength,side,.11,.029,1.21)
        break;
      case 'winder':
        hit(2370,871,.058,.15*strength,side,.001,0,2.1)
        hit(682,638,.059,.026*strength,side,.001,.023)
        break;
      case 'shutter':
        hit(2380,371,.11,.24*strength,side,.001,0,1.22)
        hit(780,2610,.085,.29*strength,side,.001,.094,1.8)
        break;
      case 'pant': {
        if(!panting)break
        // Recorded breath cycles, cut at quiet points. Do not layer loops
        // when a slow frame or pause shortens the gap between two events.
        const now=ac.currentTime
        if(now-lastBreath<.78)break
        if(now-lastBreath>2.65)breathIndex=0
        const rapid=[5.62,6.69,7.66,8.68,9.69,10.76]
        const slow=[2.09,3.37,4.59,5.62]
        const cuts=strength>.69?rapid:slow
        const n=breathIndex?(breathIndex-1)%(cuts.length-1):-1
        const start=n<0?.93:cuts[n],end=n<0?2.08:cuts[n+1]
        const duration=Math.min((end-start)*1.06,1.81-.77*strength)
        const src=ac.createBufferSource(),g=gain(props,0)
        src.buffer=panting
        src.playbackRate.value=(end-start)/duration
        // Keep the initial gasp below the footsteps. Fade the last quiet
        // cycles completely as stamina recovers, without touching music/SFX.
        const volume=(n<0?.065:.143)*Math.pow(sat((strength-.19)/.81),.81)
        g.gain.setValueAtTime(0,now)
        g.gain.linearRampToValueAtTime(volume,now+.06)
        g.gain.setValueAtTime(volume,now+duration-.09)
        g.gain.linearRampToValueAtTime(0,now+duration)
        src.connect(g);src.start(now,start,end-start)
        src.onended=()=>{src.disconnect();g.disconnect()}
        lastBreath=now;breathIndex++
        break
      }
      case 'cutWire': {
        hit(1890,358,.17,.39,side,.006,0,1.6)
        hit(320,1300,1.68,.22,side,.48,.07,2.1)
        if(!strength)hit(128,42,1.07,.23,side,.13,.41,3.8)
        for(let i=0;i<strength;i++){
          hit(2921,903,.13,.51,side,.003,.55+i*.28,3.5)
          hit(89,482,1.34,.16,-side,.33,.41+i*.28,18)
        }
        break
      }
      case 'piano': {
        // Two slightly detuned strings, a short hammer impact and the
        // inharmonic partials of a small upright. One note per key press.
        const f=Number(tone)
        hit(790,156,.061,.083,side,.001,0,.53)
        for(const [ratio,amp,len] of [[1,.267,2.1],[1.0021,.137,2.3],[2.001,.124,1.3],[3.008,.068,.92],[4.023,.041,.72],[6.055,.019,.37]])
          hit(f*ratio*1.001,f*ratio,len,amp*strength,side,.004)
        break
      }
      case 'scanner':
        for(const t of [.06,.78,1.93]){
          hit(1270,1270,.126,.082,.14,.006,t)
          hit(2550,2550,.112,.024,.14,.005,t)
          hit(660,122,.24,.093,-.16,.009,t+.21,1.42)
        }
        hit(340,92,.42,.18,.1,.008,2.52,1.4)
        break
      case 'traffic': {
        if(ac.currentTime-joinedAt<3.2)break
        joinedAt=ac.currentTime
        hit(363,135,.128,.21,-.14,.001,.7)
        // A short, brittle fracture, then individual shards fading.
        for(let j=0;j<19;j++){
          const d=.724+.0026*j*j,p=rnd(-.3,.5),f=rnd(1850,7400)
          hit(f*1.6,f*.38,.093,.37/(1+j*.21),p,.001,d,.72)
          hit(f,f*.987,.55,.051/(1+j*.19),p,.001,d+.007)
          hit(f*.47,f*.476,.24,.028/(1+j*.235),p,.001,d+.006)
        }
        passBy(.566,-.96,118,.164)
        passBy(2.42,.97,73,.117)
        for(const f of [406,491]){
          hit(f,f*.939,.482,.052,.53,.033,2.718)
          hit(f*.958,f*.893,.66,.042,.12,.021,3.012)
        }
        break
      }
      case 'railpass': {
        duckUntil=Math.max(duckUntil,ac.currentTime+5.4)
        const pan=Math.max(-.84,Math.min(.84,side))
        // Two bogies crossing each rail joint. A short arc at the wire
        // accompanies the cold flashes above the amber headlight.
        for(let i=0;i<6;i++)for(const offset of [0,.151]){
          const d=.45+.803*i+offset,k=.26+.74*Math.sin(i*Math.PI/5)
          hit(202,67,.278,.29*k,pan,.005,d,1.5)
          hit(1634,748,.124,.147*k,pan,.003,d+.006,2.1)
          hit(393,379,.31,.036*k,pan,.004,d+.018)
        }
        hit(138,111,6.4,.327,pan,2.57,0,3.3)
        hit(2140,610,6.32,.235,pan,2.82,0,.89)
        hit(743,628,5.6,.03,pan,2.55,.14)
        for(const d of [1.63,1.77,3.52])hit(5700,980,.148,.34,pan,.001,d,1.3)
        break
      }
      case 'flyby':passBy(.12,.95,102,.19);break
      case 'behind':
        for(const [d,p] of [[.66,.56],[1.21,.2],[1.828,-.23],[2.65,-.67]]){
          hit(171,65,.276,.29,p,.013,d)
          hit(1178,537,.203,.28,p,.019,d,1.52)
          hit(873,369,.259,.26,p,.031,d+.09,1.36)
          hit(180,88,.43,.09,p,.033,d+.11,1.32)
        }
        break
      case 'voices':
      case 'breath': {
        if(!cabin)break
        duckUntil=Math.max(duckUntil,ac.currentTime+4.2)
        const voices=name==='voices'
        for(const [d,p,r] of voices?[[0,-.52,.68],[.58,.65,1.12],[1.38,-.16,.891]]:[[0,.32,.753]]){
          const s=ac.createBufferSource(),voice=filter('bandpass',1360,.62)
          s.buffer=cabin;s.playbackRate.value=r;s.connect(voice)
          voice.connect(gain(pan(props,p),voices?1.13:1.52))
          if(reverb)voice.connect(gain(reverb,.63))
          s.start(ac.currentTime+d,voices?.27:0,voices?1.49:1.94)
        }
        break
      }
      case 'splash':
      case 'reel': {
        const spool=name==='reel', recording=spool?cabin:water;
        if(spool){
          hit(1773,215,.088,.26,-.32,.002,0,1.42);
          for(let j=0;j<10;j++)hit(792,228,.06,.062,-.21,.002,.21+j*.238,1.23);
          hit(1192,141,.13,.23,-.27,.002,2.52,1.34);
        }
        if(!recording){if(!spool)fx('riverFoam',side,.47*strength);break}
        const source=ac.createBufferSource(), tone=filter(spool?'bandpass':'lowpass',spool?1450:3490,spool?.72:.48);
        source.buffer=recording;
        source.playbackRate.value=spool?.888:.87;
        source.connect(tone);
        tone.connect(gain(pan(props,spool?-.21:side),spool?1.73:.88));
        if(reverb)tone.connect(gain(reverb,spool?.25:.82));
        source.start(ac.currentTime+(spool?.26:.03),0,spool?1.94:recording.duration);
        break;
      }
      case 'lift':
        hit(92,43,1.8,.14,.13,.19,0,1.848);
        hit(1330,1325,.87,.054,-.18,.006,.42);
        hit(2677,2672,.489,.021,-.08,.007,.42);
        hit(229,78,.516,.117,.18,.069,.894,2.1);
        break;
      case 'steam':
        // Escaping steam above the boiler house, not a hand turning a valve.
        hit(2850,419,3.8,.113*strength,side,.34,.8,1.4);
        hit(1210,371,3.1,.133*strength,side,.19,.85,1.1);
        break;
      case 'pager':
        for(const t of [0,.22,.44]){
          hit(1860,1857,t===.44?.24:.107,.054*strength,side,.005,t);
          hit(3721,3714,.072,.012*strength,side,.003,t);
        }
        break;
      case 'relay13':
        for(const d of [.15,1.33,1.7,2.07]){
          hit(648,166,.061,.21,-.28,.001,d,1.34)
          hit(1320,68,.22,.11,.14,.006,d+.036,.35)
        }
        break
      case 'dial':
        // Pulse dial, one short ring, then the relays pull in.
        for(let i=0;i<8;i++)hit(648,166,.061,.17,-.28,.001,i*.078,1.34)
        hit(518,518,.264,.05,.22,.031,.742)
        hit(569,569,.264,.04,.22,.031,.742)
        hit(1320,68,.401,.12,-.11,.007,1.11,.35)
        break;
      case 'swing':
      case 'shut': {
        const close=name==='shut'
        hit(1180,457,.074,.123,side,.002,0,1.52)
        hit(close?449:316,close?277:586,.392,.034,side,.041,.067,3.8)
        hit(936,461,.261,.017,side,.091,.149)
        break
      }
      case 'latch':
        hit(136,49,.249,.23,side,.004,0)
        hit(788,197,.105,.17,side,.002,.045,1.27)
        break
      case 'cork':
        hit(441,177,.121,.094,side,.002)
        hit(1270,366,.16,.122,side,.002,.006,1.6)
        hit(601,318,.062,.047,side,.004,.087,1.3)
        break;
      case 'celluloid':
        hit(2200,4800,.34,.15*strength,side,.052,0,.92)
        hit(5900,1900,.41,.13*strength,side,.065,.11,1.43)
        hit(693,318,.15,.13*strength,side,.003,.24,2.6)
        break;
      case 'platform':
        // Air brakes, two wheel joints and a distant horn under the roof.
        hit(420,109,3.8,.29,side,.49,0,1.7)
        hit(2860,747,3.5,.14,.4,.59,.22,.84)
        for(const offset of [0,.16,.75,.91,1.55,1.71])hit(231,106,.35,.095,side,.009,offset,2.4)
        for(const f of [192,241,383])hit(f,f*.969,2.95,.016,side,.32,.49)
        break;
      case 'rustle':
      case 'unfold': {
        // Sliding fibres, small crackles as the crease resists, then
        // a low papery snap when the two hands pull the sheet taut.
        const open=name==='unfold',length=open?1.08:.38
        const strokes=open?[.01,.18,.52,.73]:[.015,.15]
        for(const beat of strokes){
          const d=beat+rnd(0,.044),v=rnd(.75,1.1)*strength
          hit(rnd(1280,1930),rnd(3400,5050),rnd(.38,.57),.22*v,side,.046,d,.72)
          hit(rnd(2700,4200),rnd(650,1010),.35,.17*v,side,.034,d+.067,1.31)
          hit(790,370,.24,.185*v,side,.006,d+.058,1.24)
          for(let i=0;i<5;i++){
            const start=d+rnd(.02,.175)
            hit(rnd(2750,7310),rnd(950,3230),rnd(.044,.12),rnd(.04,.137)*v,side,.002,start,1.15)
          }
        }
        if(open){
          hit(1720,464,.233,.22*strength,side,.006,length-.081,.94)
          hit(562,238,.159,.29*strength,side,.004,length-.054,1.91)
        }
        break;
      }
      case 'lidStop':
        // The cover hits its stop, then the loose hardware settles.
        hit(161,96,.31,.16*strength,side,.003)
        hit(504,184,.089,.125*strength,side,.002,0,1.8)
        hit(2135,1700,.12,.021*strength,side,.002,.058)
        hit(1249,711,.091,.026*strength,side,.002,.104,1.5)
        break;
      case 'hinge':
        for(let i=0;i<2;i++){
          hit(1100,820,.51,.027,side,.022,.84*i);
          hit(2128,1643,.21,.019,side,.084,.84*i+.093);
          hit(440,160,.25,.082,side,.01,.84*i+.46,2);
        }
        break;
      case 'smallstep':
        hit(172,88,.13,.083*strength,side,.007);
        hit(rnd(1950,2470),782,.13,.122*strength,side,.019,0,1.2);
        hit(912,501,.143,.06*strength,side,.024,.062,1.15);
        break;
      case 'glass':
        // A damp palm hitting the glass. The second slides down it.
        for(const [t,p] of [[.13,side-.22],[.74,side+.21]]){
          hit(203,97,.26,.162,p,.002,t)
          hit(1680,342,.11,.34,p,.003,t,1.7)
          hit(2803,2762,.41,.026,p,.003,t)
        }
        hit(1640,221,1.65,.16,side,.37,.87,3.8)
        hit(2200,500,2.52,.092,side,.17,.13,.8)
        break;
      case 'scree': {
        // Edge crumbling underfoot. Cracks, debris skipping over exposed
        // pipes, then a late impact and a darker return from the far wall.
        duckUntil=Math.max(duckUntil,ac.currentTime+2.35)
        hit(960,101,.65,.41,side,.005,0,1.2)
        hit(272,68,.87,.19,side,.012,0,1.26)
        hit(134,49,1.1,.092,side,.033)
        for(const t of [.032,.064,.11,.21,.34,.39,.61,.89,1.04,1.17]){
          const x=side*(1-t*.58)+rnd(-.19,.19),p=rnd(980,3320)/(1+t)
          hit(p*2.7,p,.17+t*.09,.26/(1+t),x,.002,t,1.39)
          hit(p*.51,p*.21,.19,.175/(1+t),x,.006,t+.033,1.4)
        }
        hit(1270,188,1.4,.15,side*.77,.11,.47,1.2)
        for(const [d,a,x] of [[1.63,1,side*.37],[1.94,.56,-side],[2.43,.23,side]]){
          hit(208,68,1.59,.41*a,x,.034,d,1.7)
          hit(635,194,1.19,.17*a,x,.02,d+.041,1.3)
          hit(86,45,2.29,.102*a,x,.047,d)
        }
        break;
      }
      case 'knock':
        for(const [t,p] of [[0,side],[2.28,-side]]){
          const ratio=t?.73:1
          for(const d of [0,.28,.84]){
            hit(154*ratio,119*ratio,.64,.162,p,.003,t+d);
            hit(972,254,.18,.213,p,.002,t+d,1.37);
            hit(2249*ratio,2007*ratio,.43,.024,p,.001,t+d);
            hit(380,114,.91,.08,-p*.41,.035,t+d+.116,1.42);
          }
        }
        hit(123,63,4.23,.068,0,.47,3.54,2.4);
        break;
      case 'servo':
        hit(772,1345,.42,.026,side,.072);
        hit(2134,2900,.49,.109,side,.084,0,2.4);
        for(const t of [.591,.673,.799]){
          hit(2237,764,.081,.197,side,.003,t,1.43);
          hit(511,193,.064,.089,side,.003,t);
        }
        break;
      case 'starter':
        for(let i=0;i<8;i++){
          const t=i*.141;
          hit(96,44,.183,.09,side,.009,t);
          hit(520,137,.16,.111,side,.008,t,1.88);
          hit(1785,1153,.19,.085,side,.013,t+.027,1.21);
        }
        for(const at of [1.035,3.54]){
          hit(72,35,at<2?1.514:3.24,.183,side,.166,at);
          hit(163,78,at<2?1.556:3.282,.088,side,.111,at);
          hit(376,125,at<2?1.48:3.29,.219,side,.211,at,2.53);
        }
        hit(961,75,.22,.134,side,.004,6.821,1.6);
        break;
      case 'duty':
        // Dry contact on one side of the desk. A delayed response from
        // the other end of the circuit, followed by the receiver lifting.
        hit(1931,347,.117,.197,-side,.004,0,1.29);
        hit(322,135,.155,.086,-side,.004,.046);
        if(side>0)for(let i=0;i<7;i++){
          const t=.39+i*.089,f=i%2?1092:1265;
          hit(f,f-14,.351,.061,side,.002,t);
          hit(f*2.39,f*2.38,.238,.021,side,.003,t);
          hit(2136,760,.076,.12,side,.002,t,1.7);
        }
        else for(const [t,hz] of [[.28,581],[.92,392]]){
          hit(1295,hz,.637,.179,side,.172,t,1.85);
          hit(2693,1704,.57,.051,side,.138,t,1.19);
        }
        hit(298,59,.201,.106,side,.003,1.362);
        hit(869,164,.18,.198,side,.006,1.386,1.14);
        break;
      case 'ring':
        // Alternating hammer strikes, then the return from the underside of the deck.
        for (let i=0;i<8;i++){
          const delay=i*.083, f=i%2?1241:1539;
          hit(f,f-8,.44,.038*strength,side,.002,delay);
          hit(f*1.72,f*1.69,.27,.018*strength,side,.002,delay);
          hit(3510,902,.1,.092*strength,side,.001,delay,1.3);
          if(i%2)hit(f*.998,f*.93,.54,.014*strength,-side*.54,.043,delay+.28);
        }
        break;
      case 'riverFoam':
        hit(285,74,1.22,.39*strength,side,.032,0,.76)
        hit(3200,497,1.63,.32*strength,side,.12,.04,.68)
        for(let i=0;i<17;i++){
          const pitch=rnd(530,1900)
          hit(pitch,pitch*1.72,.085,.025*strength,side+rnd(-.32,.32),.004,.17+i*.043)
        }
        break;
      case 'gulp':
        for(const [d,f] of [[0,340],[.09,221],[.23,465]]){
          hit(f,f*.34,.16,.17,side,.006,d,1.3)
          hit(f*1.6,f*2.7,.08,.043,side,.01,d+.054)
        }
        break;
      case 'brassStroke':
        for(const [f,n] of [[728,.087],[1105,.051],[1942,.062]])hit(f,f*.93,1.3,n,-.24,.006)
        break
      case 'hullReply':
        for(let i=0;i<strength;i++)hit(146,102,1.35,.17,.48,.06,.24+.63*i)
        break
      case 'ship':
        // First the small brass bell. A much larger one answers through the fog.
        for (const [f,n] of [[728,.087],[1105,.051],[1942,.062],[2778,.031]]) {
          hit(f,f*.93,2.1,n,-.24,.006);
          hit(f*.162,f*.145,4.76,n*.91,.72,.26,2.62);
          if(tone==='double')hit(f*.162,f*.145,3.8,n,.72,.12,3.28)
        }
        hit(340,76,1.3,.14,-.28,.003,0,1.65);
        hit(180,67,3.8,.12,.45,.69,2.46,2.4);
        break;
      case 'mobile':
        // Two bursts of a small piezo ringer over the motor's buzz.
        for(const start of [0,.48])for(let i=0;i<6;i++){
          const f=i%2?1750:1390;
          hit(f,f,.067,.067,.12,.003,start+i*.058);
          hit(2*f,2*f,.059,.012,.12,.002,start+i*.058);
        }
        // fall through
      case 'sms':
        // Two short, muffled spins of a vibration motor in a coat pocket.
        for (const delay of [0,.225]) {
          hit(163, 159, .198, .069, .13, .096, delay);
          hit(330, 317, .193, .023, .13, .087, delay);
          hit(437, 239, .197, .197, .12, .086, delay, 2.2);
          hit(1180, 596, .148, .049, .12, .042, delay, 1.5);
        }
        break;
      case 'key':
        hit(730, 286, .184, .218, -.14, .013, 0, 1.19);
        for (const delay of [.052,.089,.147,.289]) {
          const f = rnd(2020,3890);
          hit(f, f*.97, .173, .012, -.1, .003, delay);
          hit(3680, 1180, .097, .112, -.1, .003, delay, 2.46);
        }
        hit(908, 326, .18, .273, .09, .004, .315, .97);
        hit(157, 89, .23, .079, .12, .006, .318);
        break;
      case 'select':
        hit(930, 428, .083, .12, 0, .002, 0, 2);
        hit(198, 129, .067, .026);
        break;
      case 'click':
      case 'lamp':
        hit(2010, 760, .078, .22, .09, .002, 0, 1.6);
        hit(620, 193, .095, .24, .12, .002, .038, .83);
        hit(138, 86, .13, .054, 0, .003, .041);
        break;
      case 'satchel':
        // Two buckle tongues followed by the leather flap folding back.
        for(const [d,p] of [[0,-.32],[.077,.32]]){
          hit(2480,1540,.085,.208,p,.001,d,1.72)
          hit(1120,973,.114,.036,p,.002,d+.014)
          hit(473,201,.074,.115,p,.002,d+.017,1.32)
        }
        hit(326,862,.54,.146,0,.137,.085,1.1)
        hit(1886,530,.41,.162,.18,.07,.159,1.1)
        hit(105,65,.41,.069,.08,.019,.296)
        break;
      case 'ticket':
      case 'tram': {
        const close=name==='ticket'
        duckUntil=Math.max(duckUntil,ac.currentTime+(close?1.32:3.26))
        // Spring-loaded punch. Paper tears on feed, steel jaws snap shut,
        // the smaller return click rings at the pitch of the lever.
        punchUntil=ac.currentTime+(close?1.18:2.86)
        const strokes=close?[[.367,.43]]:[[.18,.67],[.94,.33],[2.36,-.56]]
        for(const [d,p] of strokes){
          const r=rnd(.95,1.07)
          hit(1045,5890,.21,.28,p,.076,d-.156,1.24)
          hit(840,191,.16,.41,p,.002,d,1.65)
          hit(3210,1280,.096,.52,p,.002,d,2.1)
          hit(384*r,315*r,.12,.121,p,.001,d+.009)
          hit(2137*r,2091*r,.19,.048,p,.001,d+.014)
          hit(4801,1864,.097,.45,p,.001,d+.142,1.51)
          hit(1150,651,.153,.257,p,.001,d+.149,1.8)
          hit(1270*r,1242*r,.242,.043,p,.001,d+.162)
        }
        if(close){
          for(let j=0;j<13;j++)hit(6100-j*101,1020,.061,.17,.37-.027*j,.006,.71+j*.017,1.3)
        }else{
          hit(396,784,3.8,.096,-.16,.91,.39,11)
          hit(820,521,1.74,.15,-.58,.08,2.15,7)
        }
        break;
      }
      case 'crash':
        hit(146, 33, 1.7, .34, -.1, .018);
        hit(670, 84, 1.5, .93, -.28, .03, 0, .69);
        hit(2550, 620, 1.2, .47, .47, .048, .067, .88);
        hit(870, 214, 1.8, .46, .37, .1, .094, 6);
        hit(120, 47, .74, .19, .15, .021, .32);
        for (let i = 0; i < 16; i++) {
          const f = rnd(1520, 5110);
          hit(f, f * .93, rnd(.07, .32), rnd(.007, .026), rnd(-.86, .86), .002, .14 + rnd(0, 1.15) ** 2);
        }
        break;
      case 'winch':
        hit(94,138,2.95,.112,-.21,.29,.02,3)
        hit(612,342,2.65,.066,.19,.41,.26,11)
        hit(192,53,2.52,.184,.21,.23,.38)
        for(let i=0;i<19;i++)hit(1191,202,.127,.16,-.28,.004,.15+i*.132,1.62)
        hit(123,36,.94,.33,-.18,.007,2.78)
        hit(410,187,.79,.146,-.18,.009,2.846,4)
        break
      case 'locked':
      case 'door': {
        const jam = name === 'locked';
        for (const t of jam ? [0, .091, .23, .343] : [0, .129]) {
          hit(1190, 290, .123, .34, .18, .002, t, 1.23);
          hit(130, 77, .22, .078, .12, .005, t);
        }
        if (jam) break;
        hit(329, 188, .89, .41, -.27, .112, .14, 8);
        hit(652, 386, .84, .038, -.26, .15, .14);
        hit(184, 45, .68, .18, .09, .011, .74);
        hit(728, 174, .37, .48, .06, .013, .73, .94);
        break;
      }
      case 'paper':
        hit(1550, 3730, .47, .122, -.24, .049, 0, .8);
        hit(4220, 790, .38, .14, .2, .034, .108, .94);
        hit(610, 313, .19, .27, .25, .012, .201, 1.24);
        break;
      case 'phone': {
        if (ac.currentTime < phoneReady) break;
        phoneReady = ac.currentTime + 3.5;
        // Bakelite receiver, line noise and a short local dial tone.
        hit(507, 168, .18, .35, -.27, .004, 0, 1.33);
        hit(1492, 580, .12, .18, -.21, .003, .064, 1.82);
        hit(182, 91, .21, .09, -.19, .005, .068);
        hit(760, 1440, .38, .141, -.14, .052, .073, .93);
        const receiver = gain(pan(props, -.13)), line = ac.createOscillator();
        const t = ac.currentTime + .215;
        line.frequency.value = 425;
        line.connect(receiver);
        receiver.gain.setValueAtTime(0, t);
        receiver.gain.linearRampToValueAtTime(.052, t + .009);
        receiver.gain.setValueAtTime(.052, t + .567);
        receiver.gain.linearRampToValueAtTime(0, t + .576);
        line.start(t);
        line.stop(t + .58);
        // A narrow handset opens into a much wider, echoing space.
        // The line opens .78 s into the animation. Voice arrives just
        // before recoil (2.13), travels down and away as the handset falls.
        duckUntil=ac.currentTime+3.75;
        const air = gain(props, scream?.29:.73);
        if(scream){
          const cry=ac.createBufferSource(), start=ac.currentTime+1.18;
          const line=filter('lowpass',4350,.3), hand=ac.createStereoPanner();
          cry.buffer=scream;
          cry.playbackRate.setValueAtTime(tone==='first'?1:.94,start);
          cry.playbackRate.linearRampToValueAtTime(.79,start+1.11);
          hand.pan.setValueAtTime(-.14,start);hand.pan.linearRampToValueAtTime(-.62,start+1.19);
          line.frequency.setValueAtTime(4350,start+.43);
          line.frequency.exponentialRampToValueAtTime(1520,start+1.21);
          const dry=gain(hand,.59);
          dry.gain.setValueAtTime(.59,start+.51);
          dry.gain.linearRampToValueAtTime(.14,start+1.12);
          cry.connect(line);line.connect(dry);hand.connect(props);
          const echo=ac.createDelay();
          echo.delayTime.value=.173;
          line.connect(echo);echo.connect(gain(pan(props,.54),.069));
          echo.connect(gain(reverb,.34));
          cry.start(start);
        }
        air.connect(gain(reverb, 2.05));
        for (const [offset, side, level] of [[.135,.49,.21],[.291,-.55,.14],[.468,.67,.085]]) {
          const tap = ac.createDelay();
          tap.delayTime.value = offset;
          air.connect(tap);
          tap.connect(gain(pan(props, side), level));
        }
        hit(2070, 570, .33, .124, -.13, .013, .81, 1.1, air);
        if(tone!=='first'){
          // Keep the receiver's click. The other end changes with the case.
          const send=(a,b,d,g,at,q=0,s=-.21,rise=.009)=>hit(a,b,d,g,s,rise,at,q,air);
          if(tone==='knock'){
            for(const t of [.86,1.22,1.74]){
              send(136,81,.32,.222,t,1.7)
              send(1430,238,.134,.15,t,1.3)
            }
          }else if(tone==='pulse'){
            for(const t of [.86,1.47,1.93,2.28]){
              send(919,915,.146,.069,t)
              send(113,64,.28,.14,t+.059,1.7)
            }
          }else if(tone==='shutter'||tone==='relay'){
            for(const t of tone==='shutter'?[.83,.94,1.81,1.92]:[.86,.97,1.08,1.19,1.41,1.6,1.68,1.76]){
              send(3902,817,.094,.15,t,2.2);send(647,183,.117,.127,t+.047,3.8)
            }
          }else if(tone==='whistle'){
            for(let j=0;j<13;j++)send(1331,1283,.189,.04,.79+j*.079,0,-.17)
            send(3040,2877,1.47,.051,.837,18)
          }else if(tone==='water'){
            send(527,121,2.14,.42,.78,1.35,-.3,.51)
            for(let j=0;j<17;j++)send(rnd(300,940),rnd(895,1408),.142,.022,.91+j*.098)
          }else if(tone==='wing'){
            for(let j=0;j<9;j++)send(1860,294,.27,.198,.817+j*.16,.69,j*.213-.89,.072)
          }else{
            for(const [t,s] of [[.78,-.47],[1.35,.49]]){
              send(712,965,1.38,.29,t,1.4,s,.43)
              send(2310,1480,1.07,.124,t+.34,2.1,s,.367)
            }
          }
          send(1167,133,1.434,.264,1.315,9.7,.28,.516)
          send(1404,271,.273,.197,1.73,1.35)
          break
        }
        if(scream)break;
        // A choked intake of air through two shifting resonances.
        hit(481, 1137, 1.85, .45, -.18, .79, 1.008, 1.23, air);
        hit(2090, 1380, 1.32, .19, -.19, .45, 1.338, 2.27, air);
        hit(948, 411, .78, .23, -.15, .12, 2.042, 2.44, air);
        // Metal tension as if something were being dragged down a hollow pipe.
        hit(1077, 386, 1.29, .42, -.14, .668, 1.942, 7.3, air);
        hit(1580, 548, 1.19, .23, -.17, .694, 2.162, 11, air);
        for (let i=0; i<15; i++) {
          const pitch = 592 - i * 18 + rnd(-20, 20);
          hit(pitch, pitch*.75, .136, rnd(.013,.026), -.12, .009, 2.46+i*.045, 0, air);
        }
        hit(1400, 3700, .161, .21, -.13, .12, 3.065, .91, air);
        hit(2370, 760, .078, .184, -.16, .002, 3.213, 1.05);
        hit(652, 159, .118, .343, -.27, .003, 3.374, .97);
        hit(179, 84, .132, .087, -.27, .004, 3.39);
        break;
      }
      case 'signal':
        hit(1040, 2740, .44, .19, -.22, .05, 0, 1.31);
        hit(1873, 680, .53, .018, .15, .076, .025);
        hit(110, 63, 1.4, .108, .08, .045, .12);
        break;
      case 'bell':
        duckUntil=ac.currentTime+3.1;
        bell(1.16,-.33);
        for(const [hz,vol] of [[491,.043],[494,.027],[741,.031],[1021,.017],[1327,.011]])
          hit(hz*1.003,hz,5.9,vol,-.32,.014,.026);
        break;
      case 'end':
        hit(1600, 72, 2.8, .24, .17, .23, 0, 1.81);
        hit(96, 37, 4, .19, -.14, .15, .16);
        bell(.64, -.6);
        break;
    }
  }
  function distant() {
    const side = (Math.random() < .5 ? -1 : 1) * rnd(.54, .93);
    const outdoor = ['street','quayside','exposed','gallery','tower','arch'].includes(scene);
    const pitch = rnd(.85,1.12);
    if (outdoor) {
      hit(365*pitch,117*pitch,5.4,.15,side,1.12,0,5,field);
      hit(552*pitch,274*pitch,4.7,.065,side,1.39,.09,9,field);
    } else {
      hit(258*pitch,131*pitch,3.9,.104,side,.95,0,2.1,field);
    }
  }
  function update(dt, next, radio, room) {
    if (scene !== next) {
      if(next==='menu'&&song){
        if(song.buffer)song.stop()
        song=upcoming=null
      }
      scene = next;
      far = rnd(7, 17);
      tick = 0;
      mix();
    }
    if (!ac || hidden || ac.state !== 'running') return;
    dt = Math.min(dt, .2);
    elapsed += dt;
    far -= dt;
    tick -= dt;
    if(room!==undefined||scene==='menu')scoreRoom(room||'')
    blend()
    duet.advance();
    if (tick > 0) return;
    tick = .065;
    const [, exposure, , hum] = spaces[scene] || spaces.street;
    const air = exposure;
    const gust = .46 + .25 * Math.sin(elapsed * .34) + .21 * Math.sin(elapsed * .79);
    target(windL.level, air * (.13 + .21 * gust), .31);
    target(windR.level, air * (.057 + .084 * gust), .24);
    target(windR.freq, 196 + 226 * gust, .39);
    target(vent.level, hum ? (.39 + .061 * Math.sin(elapsed * 1.37)) * Math.sqrt(136 / hum) : 0, .48);
    target(vent.freq, hum || 145, .33);
    const quiet = ['menu', 'pause', 'study', 'lock', 'intro'].includes(scene);
    const signal = quiet ? 0 : sat(radio);
    receiver(signal,.07+.93*sat((ac.currentTime-duckUntil)*1.3+1));
    if (!quiet && far <= 0) {
      if (!muted && signal < .53) distant();
      far = air > .5 ? rnd(18, 38) : rnd(10, 23);
    }
  }
  return { walkSong, prepareScore, found:n=>duet?.find(n), cue:(...args)=>duet?.cue(...args), story:(stage,d,k)=>duet?.story(stage,d,k), enabled, unlock, settings, update, step, fx, muteForTab, tapeTrial, playTape,eject,tapeTime };
})();
