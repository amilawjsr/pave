import { themes } from './theme'
import { begin, type C } from './kit'
import { music } from './audio'
import { sources } from './sources'

export type Act = 'why'|'what'|'how'|'flow'|'people'|'agents'|'dawn'
export interface UI { seg:(o:string[],fn:(i:number)=>void,i?:number,label?:string)=>(i:number)=>void; btn:(l:string,fn:()=>void,primary?:boolean)=>HTMLButtonElement; range:(l:string,a:number,b:number,v:number,fn:(v:number)=>void,ends?:[string,string])=>(v:number)=>void; note:(s:string)=>void; el:HTMLElement }
export interface Scene { id:string; act:Act; title:string; line:string; src:string[]; alt:string; tall?:number; layout?:'side'|'wide'; make:(ui:UI)=>(c:C)=>void }

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const h = <K extends keyof HTMLElementTagNameMap>(t:K,c='',s='') => { const e=document.createElement(t); if(c)e.className=c; if(s)e.textContent=s; return e }

interface Live { root:HTMLElement; cv:HTMLCanvasElement; ctx:CanvasRenderingContext2D; draw:(c:C)=>void; s:Scene; vis:boolean; seen:boolean; c:C; hits:[number,number,number,number,()=>void][] }
const live:Live[] = []

export function mount(s:Scene, into:HTMLElement){
  const root=h('section','scene '+(s.layout??'')+(s.tall?' tall':'')); root.id=s.id; root.dataset.act=s.act; root.setAttribute('aria-labelledby',s.id+'-t'); if(s.tall) root.style.height=s.tall+'svh'
  const inn=h('div','inner'), head=h('header'), ttl=h('h3','',''), line=h('p','line',s.line); ttl.id=s.id+'-t'
  s.title.split(' ').forEach((w,i)=>{ const o=h('span','w'),n=h('span','',w); n.style.setProperty('--i',String(i)); o.append(n); ttl.append(o,' ') })
  head.append(ttl,line)
  const stage=h('div','stage'), cv=h('canvas'); cv.setAttribute('role','img'); cv.setAttribute('aria-label',s.alt); stage.append(cv)
  const foot=h('footer'), ctr=h('div','controls'), cites=h('div','cites'); foot.append(ctr,cites)
  if(s.src.length){ s.src.forEach(k=>{ const r=sources[k]; if(!r) throw Error('source '+k); const a=h('a','cite',r.short); a.href=r.url; a.target='_blank'; a.rel='noopener'; a.title=r.title; cites.append(a) }) }
  inn.append(head,stage,foot); root.append(inn); into.append(root)
  let gid=0
  const ui:UI = { el:ctr,
    seg:(o,fn,i=0,label='Choose')=>{ const b=h('div','seg'); b.setAttribute('role','radiogroup'); b.setAttribute('aria-label',label); const bs=o.map((l,k)=>{ const e=h('button','',l); e.setAttribute('role','radio'); e.onclick=()=>{set(k);fn(k);music.chime(k)}; e.onkeydown=ev=>{ const d=ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'?-1:0; if(d){ ev.preventDefault(); const n=(k+d+o.length)%o.length; bs[n].focus(); bs[n].click() } }; b.append(e); return e })
      const set=(k:number)=>bs.forEach((e,j)=>{ e.setAttribute('aria-checked',String(j===k)); e.tabIndex=j===k?0:-1; if(j===k&&b.scrollWidth>b.clientWidth) b.scrollTo({left:e.offsetLeft-b.clientWidth/2+e.offsetWidth/2,behavior:'smooth'}) }); set(i); ctr.append(b); return set },
    btn:(l,fn,primary)=>{ const e=h('button','btn'+(primary?' primary':''),l); e.onclick=()=>{fn();music.chime(3)}; ctr.append(e); return e },
    range:(l,a,b,v,fn,ends)=>{ const w=h('label','range'),n=h('span','',l),i=h('input'); i.type='range'; i.min=String(a); i.max=String(b); i.step=b-a>3?(b-a>20?'1':'1'):'0.01'; i.value=String(v); i.id=s.id+'-r'+gid++; const up=()=>i.style.setProperty('--v',String((+i.value-a)/(b-a))); i.oninput=()=>{up();fn(+i.value)}; up(); w.append(n); if(ends){ const r=h('span','ends'); r.append(h('i','',ends[0]),i,h('i','',ends[1])); w.append(r) } else w.append(i); ctr.append(w); return x=>{i.value=String(x);up()} },
    note:t=>{ ctr.append(h('small','note',t)) } }
  const L:Live={root,cv,ctx:cv.getContext('2d')!,draw:()=>{},s,vis:false,seen:false,hits:[],c:{w:0,h:0,t:0,dt:0,p:0,m:false,px:-1e4,py:-1e4,hit:(x,y,w,hh,fn)=>{L.hits.push([x,y,w,hh,fn])}}}
  L.draw=s.make(ui); if(!ctr.childNodes.length) ctr.remove()
  const pos=(e:PointerEvent)=>{ const r=cv.getBoundingClientRect(); L.c.px=e.clientX-r.left; L.c.py=e.clientY-r.top }
  const over=()=>L.hits.findLast(([x,y,w,hh])=>L.c.px>=x&&L.c.px<=x+w&&L.c.py>=y&&L.c.py<=y+hh)
  cv.onpointermove=e=>{ pos(e); cv.style.cursor=over()?'pointer':'' }; cv.onpointerleave=()=>{L.c.px=L.c.py=-1e4}; cv.onclick=e=>{ pos(e as PointerEvent); const k=over(); if(k){k[4]();music.chime(Math.floor(L.c.px/60))} }
  new IntersectionObserver(([e])=>{ L.vis=e.isIntersecting },{rootMargin:'12% 0px'}).observe(stage)
  new IntersectionObserver(([e],o)=>{ if(e.isIntersecting){ root.classList.add('in'); L.seen=true; o.disconnect() } },{threshold:.18}).observe(s.tall?inn:stage)
  live.push(L)
}

export function frame(dt:number){
  for(const L of live){ if(!L.vis) continue
    const c=L.c, w=L.cv.clientWidth, hh=L.cv.clientHeight, d=Math.min(devicePixelRatio,2); if(!w||!hh) continue
    if(L.cv.width!==Math.round(w*d)||L.cv.height!==Math.round(hh*d)){ L.cv.width=Math.round(w*d); L.cv.height=Math.round(hh*d) }
    const r=L.root.getBoundingClientRect(), vh=innerHeight
    c.w=w; c.h=hh; c.m=w<640; c.dt=dt*(reduced?.35:1); if(L.seen) c.t+=c.dt; if(reduced&&c.t<4&&L.seen) c.t=4
    c.p=L.s.tall?Math.min(1,Math.max(0,-r.top/(r.height-vh))):Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)))
    L.hits.length=0; L.ctx.setTransform(d,0,0,d,0,0); L.ctx.clearRect(0,0,w,hh); begin(L.ctx,themes[L.s.act]); L.draw(c) } }
