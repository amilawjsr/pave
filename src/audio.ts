// "Long Way Paved": an endless generative piece, synthesised live. No audio files, no licences.
// The chords follow the hour of the day, and the arrangement fills in as the road gets built.
const n = (m:number) => 440*2**((m-69)/12)
type Song = { ch:number[][]; key:number[]; lp:number }
const songs:Song[] = [
  { ch:[[45,60,64,67,71],[41,57,60,64,69],[48,55,60,64,67],[43,59,62,67,69]], key:[69,72,74,76,79,81], lp:900 },
  { ch:[[48,55,64,67,74],[43,59,62,66,74],[45,60,64,67,76],[41,57,60,67,72]], key:[67,69,72,74,76,79], lp:1500 },
  { ch:[[41,57,60,64,67],[48,55,62,64,67],[43,59,62,67,71],[45,60,64,67,72]], key:[72,74,76,79,81,84], lp:2100 },
  { ch:[[38,57,60,65,69],[43,59,62,65,69],[48,55,60,64,71],[45,60,64,67,71]], key:[69,71,72,76,77,81], lp:2400 },
  { ch:[[41,56,60,63,67],[39,55,58,63,67],[44,56,60,63,70],[43,58,62,65,70]], key:[67,70,72,75,77,79], lp:1300 },
  { ch:[[45,60,64,71,74],[40,55,59,66,71],[41,57,60,64,71],[43,59,62,69,74]], key:[69,71,74,76,78,81], lp:1700 },
]
// the hook: eight notes that return in every key
const hook = [0,-1,2,-1,4,-1,3,2, -1,1,-1,2,0,-1,-1,-1], answer=[4,-1,5,-1,4,2,-1,3, -1,-1,2,-1,1,-1,0,-1]
export class Music {
  c?:AudioContext; out!:GainNode; wet!:GainNode; bus!:GainNode; on=false; act=0; step=0; next=0; id=0; nb!:AudioBuffer
  init(){ const c=this.c=new AudioContext(); this.out=c.createGain(); this.out.gain.value=0; const cp=c.createDynamicsCompressor(); cp.threshold.value=-16; this.out.connect(cp).connect(c.destination)
    this.bus=c.createGain(); this.bus.connect(this.out); const L=c.sampleRate*3.2, ir=c.createBuffer(2,L,c.sampleRate); for(let k=0;k<2;k++){const d=ir.getChannelData(k); for(let i=0;i<L;i++) d[i]=(Math.random()*2-1)*(1-i/L)**3.1}
    const cv=c.createConvolver(); cv.buffer=ir; this.wet=c.createGain(); this.wet.gain.value=.5; this.wet.connect(cv).connect(this.out)
    const dl=c.createDelay(2), fb=c.createGain(); dl.delayTime.value=60/88*.75; fb.gain.value=.36; this.echo=c.createGain(); this.echo.gain.value=.38; this.echo.connect(dl); dl.connect(fb).connect(dl); dl.connect(this.bus); dl.connect(this.wet)
    this.nb=c.createBuffer(1,c.sampleRate*.3,c.sampleRate); const d=this.nb.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1 }
  echo!:GainNode
  /** true once the browser lets sound play; resolves false if it is still blocked */
  async unlock(){ if(!this.c) this.init(); const c=this.c!; await Promise.race([c.resume().catch(()=>{}),new Promise(r=>setTimeout(r,600))]); return (c.state as string)==='running' }
  toggle(){ if(!this.c) this.init(); const c=this.c!; this.on=!this.on; if(this.on){ void c.resume(); this.next=c.currentTime+.1; this.step=0; this.id=window.setInterval(()=>this.tick(),40) } else { clearInterval(this.id); setTimeout(()=>{ if(!this.on) void c.suspend() },1200) }
    this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(this.on?.62:0,c.currentTime,this.on?.9:.25); return this.on }
  voice(f:number,t:number,o:{type?:OscillatorType;a?:number;d?:number;g?:number;lp?:number;wet?:number;echo?:boolean;det?:number}){ const c=this.c!,v=c.createOscillator(),e=c.createGain(),l=c.createBiquadFilter(); v.type=o.type??'triangle'; v.frequency.value=f; v.detune.value=o.det??0; l.type='lowpass'; l.frequency.value=o.lp??3000
    const a=o.a??.005,d=o.d??.6,G=o.g??.1; e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(G,t+a); e.gain.exponentialRampToValueAtTime(.0001,t+a+d); v.connect(l).connect(e); e.connect(this.bus); if(o.wet!==0){ const w=c.createGain(); w.gain.value=o.wet??.5; e.connect(w).connect(this.wet) } if(o.echo) e.connect(this.echo); v.start(t); v.stop(t+a+d+.05) }
  noise(t:number,g:number,hp:number,d:number){ const c=this.c!,s=c.createBufferSource(),e=c.createGain(),f=c.createBiquadFilter(); s.buffer=this.nb; f.type='highpass'; f.frequency.value=hp; e.gain.setValueAtTime(g,t); e.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(f).connect(e).connect(this.bus); s.start(t); s.stop(t+d+.02) }
  tick(){ const c=this.c!,S=60/88/4; if(this.next<c.currentTime-.5) this.next=c.currentTime+.05
    while(this.next<c.currentTime+.16){ const t=this.next,s=this.step,q=s%16,bar=Math.floor(s/16),so=songs[this.act%6],ch=so.ch[bar%4],A=this.act
      if(q===0){ ch.slice(1).forEach((m,i)=>[-6,7].forEach(d=>this.voice(n(m),t+i*.03,{type:'sawtooth',a:1.1,d:2.6,g:.019,lp:so.lp*.55,wet:.7,det:d}))); this.voice(n(ch[0]-12),t,{type:'sine',a:.02,d:1.5,g:.24,wet:0}) }
      if(q===10) this.voice(n(ch[0]-12+(bar%2?7:12)),t,{type:'sine',a:.02,d:.5,g:.15,wet:0})
      const h=(bar%4<2?hook:answer)[q]; if(h>=0&&(A>0||bar%8<4)) this.voice(n(so.key[h]),t,{type:'triangle',d:.9,g:.085,lp:so.lp*1.8,echo:true})
      if(A>0&&q%2===0) this.voice(n(ch[1+(s/2)%4]+12),t,{type:'sine',d:.34,g:.03,wet:.6,echo:A>3})
      if(A>0&&(q===0||q===8||(A>2&&q===11))){ const o=c.createOscillator(),e=c.createGain(); o.frequency.setValueAtTime(118,t); o.frequency.exponentialRampToValueAtTime(42,t+.11); e.gain.setValueAtTime(.3,t); e.gain.exponentialRampToValueAtTime(.001,t+.28); o.connect(e).connect(this.bus); o.start(t); o.stop(t+.3) }
      if(A>1&&(q===4||q===12)) this.noise(t,.05,1700,.13); if(A>1&&q%4===2) this.noise(t,.022,7600,.05); if(A>2&&q%2===1) this.noise(t,.009,9000,.03)
      this.step++; this.next+=S*(s%2?.9:1.1) } }
  /** interface sounds are played in key with the music */
  chime(i=0){ if(!this.on||!this.c) return; const k=songs[this.act%6].key,t=this.c.currentTime; this.voice(n(k[((i%6)+6)%6]+12),t,{type:'sine',d:.7,g:.09,echo:true}); this.voice(n(k[(i+2)%6]+12),t+.07,{type:'sine',d:.7,g:.05,echo:true}) }
}
export const music = new Music()
