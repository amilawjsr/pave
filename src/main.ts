import '@fontsource-variable/mona-sans/wdth.css'
import './style.css'
import Lenis from 'lenis'
import { themes } from './theme'
import * as K from './kit'
import { mount, frame, reduced, type Act, type Scene } from './scene'
import { music } from './audio'
import { World, preDawn, newDawn } from './world'
import { why } from './scenes/why'
import { what } from './scenes/what'
import { how } from './scenes/how'
import { flow } from './scenes/flow'
import { people } from './scenes/people'
import { agents } from './scenes/agents'
import { dawn, sourceList } from './scenes/dawn'

const app=document.getElementById('app')!
const el=(html:string)=>{ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild as HTMLElement }
const acts:{id:Act;word:string;line:string;hour:string;scenes:Scene[]}[]=[
  {id:'why',word:'Why',line:'How good intentions created a problem',hour:'Before dawn',scenes:why},
  {id:'what',word:'What',line:'The idea, from first principles',hour:'Daybreak',scenes:what},
  {id:'how',word:'How',line:'Inside an internal developer platform',hour:'Noon',scenes:how},
  {id:'flow',word:'Flow',line:'From commit to customer, safely',hour:'Golden hour',scenes:flow},
  {id:'people',word:'People',line:'The organisation is part of the design',hour:'Dusk',scenes:people},
  {id:'agents',word:'Agents',line:'The AI-native platform',hour:'Night',scenes:agents},
]
// theme variables per act
const css=document.createElement('style'); css.textContent=Object.entries(themes).map(([k,t])=>`[data-act="${k}"]{--bg:${t.bg};--ink:${t.ink};--mute:${t.mute};--line:${t.line};--road:${t.road};--panel:${t.panel};--pave:${t.pave};--dash:${t.dash};--good:${t.good};--on:${K.lum(t.pave)>.5?'#1b1206':'#ffffff'};color-scheme:${t.dark?'dark':'light'}}`).join('\n'); document.head.append(css)

const LOGO=`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 29V6h8.5a6.5 6.5 0 0 1 0 13H9" fill="none" stroke="currentColor" stroke-width="7.4" stroke-linejoin="round"/><path class="ld" d="M9 29V6h8.5a6.5 6.5 0 0 1 0 13H12" fill="none" stroke-width="1.3" stroke-dasharray="3 2.4" stroke-linejoin="round"/></svg>`

// ---------- chrome ----------
const bar=el(`<div class="bar" data-act="why"><a class="brand" href="#top" aria-label="Pave, back to the start">${LOGO}<b>Pave</b></a><span class="where" aria-live="polite"></span><button class="snd" aria-pressed="false" aria-label="Background music"><i></i><i></i><i></i><i></i><span>Music</span></button><button class="mnu" aria-expanded="false" aria-controls="map">Map</button></div>`)
const prog=el('<div class="prog" aria-hidden="true"><i></i></div>')
const map=el('<dialog id="map" class="map" data-act="why" aria-label="Route map"><div class="maphead"><h2>Route map</h2><button class="x">Close</button></div><div class="lines"></div><a class="by" href="https://amilawjsr.github.io/" target="_blank" rel="noopener">Made by <b>Amila Wijesooriya</b></a></dialog>') as HTMLDialogElement
acts.forEach(a=>{ const s=el(`<section data-act="${a.id}"><a class="mw" href="#act-${a.id}">${a.word}</a><ol></ol></section>`); a.scenes.forEach(q=>s.querySelector('ol')!.append(el(`<li><a href="#${q.id}">${q.title}</a></li>`))); map.querySelector('.lines')!.append(s) })
{ const s=el('<section data-act="dawn"><a class="mw" href="#standards">Sources</a><ol><li><a href="#standards">The map of standards</a></li><li><a href="#sources">Every source, in full</a></li></ol></section>'); map.querySelector('.lines')!.append(s) }

// ---------- opening ----------
const hero=el(`<header class="hero" id="top" data-act="why"><div class="pin"><canvas class="gl" role="img" aria-label="A road paves itself, stone by stone, through rough hills before dawn."></canvas>
<div class="title"><h1 aria-label="Pave"><span>P</span><span>a</span><span>v</span><span>e</span></h1><p>Platform engineering, from first principles to AI-native.</p></div>
<div class="go"><a class="btn primary" href="#act-why">Take the road</a><button class="btn hs">Play the music</button></div></div></header>`)
app.append(bar,prog,map,hero)

// ---------- acts ----------
interface Inter { root:HTMLElement; cv:HTMLCanvasElement; from:Act; to:Act; i:number; vis:boolean; t:number }
const inters:Inter[]=[]
acts.forEach((a,i)=>{ const from=(i?acts[i-1].id:'why') as Act
  const s=el(`<section class="act" id="act-${a.id}" data-act="${a.id}" data-bar="${from}"><canvas aria-hidden="true"></canvas><div class="aw" data-act="${a.id}"><h2><span>${a.word}</span></h2><p>${a.line}</p></div></section>`); app.append(s); inters.push({root:s,cv:s.querySelector('canvas')!,from,to:a.id,i,vis:false,t:0})
  new IntersectionObserver(([e])=>{ if(e.isIntersecting) s.classList.add('in') },{threshold:.35}).observe(s)
  a.scenes.forEach(q=>mount(q,app)) })
dawn.forEach(q=>mount(q,app)); app.append(sourceList())
document.querySelectorAll('.scene.side').forEach((e,i)=>{ if(i%2) e.classList.add('flip') })
const fin=el(`<footer class="fin" data-act="dawn"><canvas class="gl" role="img" aria-label="The finished road at sunrise, busy with traffic."></canvas><div class="ft"><h2>Pave the way.</h2><p>Ask what slows people down. Build one good road. Keep it open.</p><a class="by" href="https://amilawjsr.github.io/" target="_blank" rel="noopener">Made by <b>Amila Wijesooriya</b></a><div class="go"><a class="btn primary" href="#top">Drive it again</a><a class="btn" href="https://github.com/amilawjsr/pave" target="_blank" rel="noopener">See the code</a></div></div><small>Diagrams are simplified to teach. Product names and logos belong to their owners and are shown as examples, not endorsements.</small></footer>`); app.append(fin)
inters.forEach(x=>new IntersectionObserver(([e])=>{x.vis=e.isIntersecting}).observe(x.root))

// ---------- act skies ----------
function sky(x:Inter,dt:number){ x.t+=dt*(reduced?.3:1); const cv=x.cv,w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio,1.75); if(!w) return; if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const ctx=cv.getContext('2d')!, A=themes[x.from],B=themes[x.to]; ctx.setTransform(d,0,0,d,0,0); K.begin(ctx,B); const r=x.root.getBoundingClientRect(), p=K.cl((innerHeight-r.top)/(innerHeight+r.height)), t=x.t
  const warm=['#e0785a','#ffb28a','#ffffff','#ffe3a0','#ff8a5c','#1d5a66'][x.i]; const gr=ctx.createLinearGradient(0,0,0,h*.72); gr.addColorStop(0,A.bg); gr.addColorStop(.55,K.mix(A.bg,B.bg,.5)); gr.addColorStop(1,warm); ctx.fillStyle=gr; ctx.fillRect(0,0,w,h)
  if(x.i===0||x.i===5) K.range(90).forEach(i=>K.dot(K.rnd(i)*w,K.rnd(i+200)*h*.55,.7+K.rnd(i+9)*1.2,K.al('#ffffff',(x.i===5?K.rnd(i+200)*.9:.7)*(.5+.5*Math.sin(t*1.3+i)))))
  // the sun crosses the sky once over the six acts
  const sx=w*[.5,.24,.42,.68,.8,.3][x.i], sy=h*([.68,.52,.2,.4,.58,.22][x.i]+(.5-p)*.25*(x.i<3?1:-1)), sr=Math.min(w,h)*[.09,.11,.1,.13,.15,.07][x.i], sc=['#ffd08a','#fff0dc','#ffffff','#fff3cf','#ffc38a','#dff3ff'][x.i]; const gl=ctx.createRadialGradient(sx,sy,sr*.5,sx,sy,sr*6); gl.addColorStop(0,K.al(sc,.6)); gl.addColorStop(1,K.al(sc,0)); ctx.fillStyle=gl; ctx.fillRect(0,0,w,h); K.dot(sx,sy,sr,sc); if(x.i===5) K.dot(sx+sr*.42,sy-sr*.18,sr*.86,K.mix(A.bg,B.bg,.42))
  // ridges settle into the next act's ground colour
  const hz=h*.66; for(let l=0;l<5;l++){ const k=(l+1)/5, y0=K.lerp(hz-h*.1,h*.93,k*k), am=h*K.lerp(.13,.045,k); ctx.beginPath(); ctx.moveTo(0,h+2); for(let i=0;i<=80;i++){ const u=i/80,X=u*w,q=u*(3+l*.8)+l*4.7+x.i*2.1+(p-.5)*.16*l; ctx.lineTo(X,y0-am*(.5+.5*Math.sin(q*2.1)*Math.cos(q*.9+l))-am*.3*Math.sin(q*5.3)+(p-.5)*h*.12*(1-k)) } ctx.lineTo(w,h+2); ctx.fillStyle=K.mix(K.mix(warm,A.bg,.45),B.bg,k); ctx.fill() }
  // the road, seen from the driver's seat
  const vx=w*.5+Math.sin(t*.12)*w*.03, vy=hz+h*.035, W=(u:number)=>u*u*w*.3+1.5, cx=(u:number)=>K.lerp(vx,w*.5,u)+Math.sin(u*3.2+x.i*1.4)*w*.1*u*(1-u)*2, Y=(u:number)=>K.lerp(vy,h+4,u**1.7); const L:number[][]=[],R:number[][]=[]; K.range(41).forEach(i=>{const u=i/40; L.push([cx(u)-W(u),Y(u)]); R.unshift([cx(u)+W(u),Y(u)])}); const paved=x.i===0?'#2b305a':B.pave; K.poly([...L,...R],paved)
  for(let i=0;i<12;i++){ const u=K.fr(i/12+t*.16+p*.5), v=Math.min(1,u+.045*u+.004); K.poly([[cx(u)-W(u)*.035,Y(u)],[cx(u)+W(u)*.035,Y(u)],[cx(v)+W(v)*.035,Y(v)],[cx(v)-W(v)*.035,Y(v)]],K.al(x.i===0?'#8087c4':B.dash,K.cl(u*3))) }
  for(let i=0;i<7;i++){ const dir=i%2, u0=K.fr(i/7+t*.07*(1+K.rnd(i)*.4)), u=dir?u0:1-u0, q=cx(u)+W(u)*(dir?-.48:.48), z=2+u*w*.016; const W2=z*3.1,y=Y(u); K.alpha(K.cl(u*5)*K.cl((1-u)*6),()=>{ K.rr(q-W2*.36,y-W2*.78,W2*.72,W2*.4,W2*.14,'#171430'); K.rr(q-W2/2,y-W2*.5,W2,W2*.42,W2*.12,'#171430'); K.rr(q-W2*.42,y-W2*.4,W2*.24,W2*.13,W2*.05,dir?'#fff6dc':'#ff5a44'); K.rr(q+W2*.18,y-W2*.4,W2*.24,W2*.13,W2*.05,dir?'#fff6dc':'#ff5a44') }) } }

// ---------- 3D ----------
let w1:World|undefined,w2:World|undefined,v1=true,v2=false
const c1=hero.querySelector('canvas')!,c2=fin.querySelector('canvas')!
const mk=(c:HTMLCanvasElement,f:boolean)=>{ try{ const w=new World(c,f?newDawn:preDawn,f); w.size(); return w }catch(e){ c.classList.add('nogl'); console.warn('3D scene unavailable',e); return undefined } }
w1=mk(c1,false); let tried=false
new IntersectionObserver(([e])=>{v1=e.isIntersecting}).observe(hero)
new IntersectionObserver(([e])=>{ v2=e.isIntersecting; if(v2&&!tried){tried=true;w2=mk(c2,true)} },{rootMargin:'40% 0px'}).observe(fin)
addEventListener('resize',()=>{w1?.size();w2?.size()}); addEventListener('pointermove',e=>{ const x=e.clientX/innerWidth*2-1,y=e.clientY/innerHeight*2-1; if(w1){w1.mx=x;w1.my=y} if(w2){w2.mx=x;w2.my=y} },{passive:true})

// ---------- movement ----------
const lenis=reduced?undefined:new Lenis({lerp:.11,wheelMultiplier:.95})
const goTo=(h:string)=>{ const e=document.querySelector(h) as HTMLElement|null; if(!e) return; if(lenis) lenis.scrollTo(e,{duration:1.5,force:true}); else e.scrollIntoView(); history.replaceState(null,'',h==='#top'?location.pathname:h) }
document.addEventListener('click',e=>{ const a=(e.target as HTMLElement).closest('a'); const h=a?.getAttribute('href'); if(h?.startsWith('#')){ e.preventDefault(); if(map.open) closeMap(); requestAnimationFrame(()=>goTo(h)) } })
const mnu=bar.querySelector('.mnu') as HTMLButtonElement; const closeMap=()=>{ map.close() }
map.addEventListener('close',()=>{ mnu.setAttribute('aria-expanded','false'); lenis?.start() })
mnu.onclick=()=>{ map.showModal(); mnu.setAttribute('aria-expanded','true'); lenis?.stop(); music.chime(1) }; (map.querySelector('.x') as HTMLElement).onclick=closeMap
map.setAttribute('data-lenis-prevent','')
const snd=bar.querySelector('.snd') as HTMLButtonElement, hs=hero.querySelector('.hs') as HTMLButtonElement
const tog=()=>{ const on=music.toggle(); snd.setAttribute('aria-pressed',String(on)); hs.textContent=on?'Music is on':'Play the music' }; 
// Music starts by itself. Browsers hold sound back until the visitor's first click, tap or key, so if it is blocked, that first gesture starts it. Turning it off is remembered.
const PREF='pave-music', store=(v:string)=>{ try{ localStorage.setItem(PREF,v) }catch{} }, prefOff=()=>{ try{ return localStorage.getItem(PREF)==='off' }catch{ return false } }
const evs=['pointerup','click','keydown'] as const; let waiting=!prefOff()
const armed=()=>{ waiting=false; evs.forEach(e=>removeEventListener(e,begin,true)) }
const begin=(e?:Event)=>{ if(!waiting||document.hidden||(e?.target as Element|undefined)?.closest?.('.snd,.hs')) return; void music.unlock().then(ok=>{ if(ok&&waiting&&!document.hidden){ armed(); if(!music.on) tog() } }) }
const press=()=>{ armed(); tog(); store(music.on?'on':'off') }; snd.onclick=press; hs.onclick=press
if(waiting){ evs.forEach(e=>addEventListener(e,begin,true)); begin() }
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&music.on){ tog(); resume=true } else if(!document.hidden&&resume){ resume=false; tog() } else begin() }); let resume=false

// ---------- loop ----------
const marks=[...document.querySelectorAll<HTMLElement>('.hero,.act,.scene,.sourcelist,.fin')], where=bar.querySelector('.where')!, fill=prog.firstElementChild as HTMLElement, tc=document.querySelector('meta[name=theme-color]')!
let last=performance.now(), cur='', curS=''
function loop(now:number){ const dt=Math.min(.05,(now-last)/1000); last=now; lenis?.raf(now)
  if(v1&&w1){ const r=hero.getBoundingClientRect(); w1.draw(reduced?dt*.3:dt,K.cl(-r.top/(r.height-innerHeight))) } if(v2&&w2) w2.draw(reduced?dt*.3:dt,K.cl(1-fin.getBoundingClientRect().top/innerHeight))
  inters.forEach(x=>{ if(x.vis) sky(x,dt) }); frame(dt)
  const y=scrollY, H=document.documentElement.scrollHeight-innerHeight; fill.style.transform=`scaleX(${H?y/H:0})`
  let m=marks[0]; for(const e of marks){ if(e.getBoundingClientRect().top<=70) m=e; else break }
  const a=m.dataset.act!; if(a!==cur){ cur=a; prog.dataset.act=a; map.dataset.act=a; tc.setAttribute('content',themes[a].bg); const i=acts.findIndex(q=>q.id===a); music.act=m.classList.contains('hero')?0:i<0?1:i }
  const k=m.id; if(k!==curS){ curS=k; bar.dataset.act=m.dataset.bar??a; const i=acts.find(q=>q.id===a); where.textContent=m.classList.contains('scene')&&i?i.word:''; bar.classList.toggle('clear',!m.classList.contains('scene')&&!m.classList.contains('sourcelist')) }
  hero.style.setProperty('--p',String(K.cl(y/(innerHeight*1.1)))); requestAnimationFrame(loop) }
const ready=()=>{ document.body.classList.add('ready'); requestAnimationFrame(loop); if(location.hash.length>1&&document.querySelector(location.hash)) setTimeout(()=>document.querySelector(location.hash)!.scrollIntoView(),60) }
Promise.race([Promise.all([600,800].map(w=>document.fonts.load(`${w} 20px 'Mona Sans Variable'`))),new Promise(r=>setTimeout(r,1800))]).then(ready,ready)
