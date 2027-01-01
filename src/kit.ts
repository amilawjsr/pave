import type { Theme } from './theme'
import logos from './logos.json'
import type { IconNode } from 'lucide'

export const FONT = "'Mona Sans Variable', system-ui, sans-serif"
export let g: CanvasRenderingContext2D
export let th: Theme
export const begin = (ctx: CanvasRenderingContext2D, t: Theme) => { g = ctx; th = t }

export interface C { w:number; h:number; t:number; dt:number; p:number; m:boolean; px:number; py:number
  hit:(x:number,y:number,w:number,h:number,fn:()=>void)=>void }

// ---------- maths ----------
export const TAU = Math.PI * 2
export const cl = (x:number,a=0,b=1) => x<a?a:x>b?b:x
export const lerp = (a:number,b:number,t:number) => a+(b-a)*t
export const seg = (x:number,a:number,b:number) => cl((x-a)/(b-a))
export const out = (x:number) => 1-(1-cl(x))**3
export const io = (x:number) => { x=cl(x); return x<.5?4*x**3:1-(-2*x+2)**3/2 }
export const back = (x:number) => { x=cl(x); return x===0?0:1+2.2*(x-1)**3+1.2*(x-1)**2 }
export const fr = (x:number) => x-Math.floor(x)
export const rnd = (i:number) => fr(Math.sin(i*127.1+11.7)*43758.5453)
export const damp = (a:number,b:number,k:number,dt:number) => lerp(a,b,1-Math.exp(-k*dt))
export const range = (n:number) => Array.from({length:n},(_,i)=>i)

// ---------- colour ----------
const hex = (c:string) => [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const mixC = new Map<string,string>()
export const mix = (a:string,b:string,t:number) => {
  t = Math.round(cl(t)*40)/40; const k=a+b+t; let v=mixC.get(k)
  if(!v){ const A=hex(a),B=hex(b); v='#'+A.map((x,i)=>Math.round(lerp(x,B[i],t)).toString(16).padStart(2,'0')).join(''); mixC.set(k,v) }
  return v
}
export const al = (c:string,a:number) => c+Math.round(cl(a)*255).toString(16).padStart(2,'0')

// ---------- primitives ----------
export const alpha = (a:number,fn:()=>void) => { if(a<=.01) return; const o=g.globalAlpha; g.globalAlpha=o*cl(a); fn(); g.globalAlpha=o }
export const at = (x:number,y:number,fn:()=>void,r=0,s=1) => { g.save(); g.translate(x,y); if(r)g.rotate(r); if(s!==1)g.scale(s,s); fn(); g.restore() }
export const rr = (x:number,y:number,w:number,h:number,r:number,fill?:string|null,stroke?:string|null,lw=1.5) => {
  if(w<=0||h<=0) return
  g.beginPath(); g.roundRect(x,y,w,h,Math.min(r,w/2,h/2)); if(fill){g.fillStyle=fill;g.fill()} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()} }
export const dot = (x:number,y:number,r:number,fill?:string|null,stroke?:string|null,lw=1.5) => {
  if(r<=0) return; g.beginPath(); g.arc(x,y,r,0,TAU); if(fill){g.fillStyle=fill;g.fill()} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()} }
export const ln = (x1:number,y1:number,x2:number,y2:number,c:string,w=1.5,dash?:number[],off=0) => {
  g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.strokeStyle=c; g.lineWidth=w; g.lineCap='round'
  if(dash){g.setLineDash(dash);g.lineDashOffset=off} g.stroke(); g.setLineDash([]) }
export const poly = (pts:number[][],fill?:string|null,stroke?:string|null,lw=1.5) => {
  g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.lineJoin='round'
  if(fill){g.fillStyle=fill;g.fill()} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()} }

interface T { s?:number; w?:number; c?:string; a?:CanvasTextAlign; b?:CanvasTextBaseline; max?:number; lh?:number }
export const txt = (s:string,x:number,y:number,o:T={}) => {
  const z=o.s??14; g.font=`${o.w??550} ${z}px ${FONT}`; g.textAlign=o.a??'center'; g.textBaseline=o.b??'middle'; g.fillStyle=o.c??th.ink
  if(!o.max||g.measureText(s).width<=o.max){ g.fillText(s,x,y); return z*1.2 }
  const L:string[]=[]; let cur=''
  for(const w of s.split(' ')){ const n=cur?cur+' '+w:w; if(g.measureText(n).width>o.max&&cur){L.push(cur);cur=w}else cur=n } L.push(cur)
  const lh=z*(o.lh??1.18); const y0=(o.b==='top')?y:y-(L.length-1)*lh/2
  L.forEach((l,i)=>g.fillText(l,x,y0+i*lh)); return L.length*lh }
export const tw = (s:string,z:number,w=550) => { g.font=`${w} ${z}px ${FONT}`; return g.measureText(s).width }

// ---------- icons & logos ----------
const P2 = new Map<unknown,Path2D>()
const num=(v:unknown)=>Number(v)
export const icon = (n:IconNode,x:number,y:number,s:number,c=th.ink,lw=2) => {
  let p=P2.get(n)
  if(!p){ p=new Path2D()
    for(const [tag,a] of n as unknown as [string,Record<string,string>][]){ const q=new Path2D(tag==='path'?a.d:undefined)
      if(tag==='circle') q.arc(num(a.cx),num(a.cy),num(a.r),0,TAU)
      else if(tag==='ellipse') q.ellipse(num(a.cx),num(a.cy),num(a.rx),num(a.ry),0,0,TAU)
      else if(tag==='rect') q.roundRect(num(a.x??0),num(a.y??0),num(a.width),num(a.height),num(a.rx??0))
      else if(tag==='line'){ q.moveTo(num(a.x1),num(a.y1)); q.lineTo(num(a.x2),num(a.y2)) }
      else if(tag==='polyline'||tag==='polygon'){ const v=a.points.trim().split(/[\s,]+/).map(Number); for(let i=0;i<v.length;i+=2) i?q.lineTo(v[i],v[i+1]):q.moveTo(v[0],v[1]); if(tag==='polygon')q.closePath() }
      p.addPath(q) }
    P2.set(n,p) }
  g.save(); g.translate(x-s/2,y-s/2); g.scale(s/24,s/24); g.strokeStyle=c; g.lineWidth=lw; g.lineCap='round'; g.lineJoin='round'; g.stroke(p); g.restore() }

const SI = logos as Record<string,string>
const slug:Record<string,string> = { 'GitHub Actions':'Githubactions','GitLab CI':'Gitlab','Argo CD':'Argo','Argo Rollouts':'Argo','OpenTelemetry':'Opentelemetry','Cosign':'Sigstore','Kafka':'Apachekafka','NATS':'Natsdotio','Postgres':'Postgresql','MCP':'Modelcontextprotocol','SonarQube':'Sonarqubeserver','cert-manager':'Certmanager','Envoy':'Envoyproxy','GitLab':'Gitlab','Artifactory':'Jfrog','Hugging Face':'Huggingface','GitHub':'Github','OpenTofu':'Opentofu','CircleCI':'Circleci','vLLM':'Vllm','MLflow':'Mlflow','NVIDIA GPU':'Nvidia' }
export const logoPath = (name:string) => SI[slug[name]??name[0].toUpperCase()+name.slice(1).toLowerCase().replace(/[^a-z0-9]/g,'')]
export const logo = (name:string,x:number,y:number,s:number,c=th.ink) => {
  let p=P2.get(name); const d=logoPath(name)
  if(d){ if(!p){p=new Path2D(d);P2.set(name,p)} g.save(); g.translate(x-s/2,y-s/2); g.scale(s/24,s/24); g.fillStyle=c; g.fill(p); g.restore() }
  else { rr(x-s/2,y-s/2,s,s,s*.28,c); txt(name[0].toUpperCase(),x,y+s*.03,{s:s*.62,w:800,c:th.bg}) } }

// ---------- pavers: every object in Pave is a paving stone ----------
export const paver = (x:number,y:number,w:number,h:number,fill:string,d=5,stroke?:string) => {
  const r=Math.min(12,h*.26,w*.26); rr(x-w/2,y-h/2+d,w,h,r,mix(fill,th.dark?'#000000':th.ink,th.dark?.45:.32)); rr(x-w/2,y-h/2,w,h,r,fill,stroke) }
export const node = (x:number,y:number,s:number,ic:IconNode|string|null,label='',o:{on?:number;c?:string;ls?:number;side?:boolean;max?:number;lc?:string;up?:boolean}={}) => {
  const on=o.on??0, c=o.c??th.pave, f=mix(th.panel,c,on)
  paver(x,y-on*3,s,s,f,Math.max(3,s*.08)+on*3)
  const fg=on>.5?(lum(c)>.42?'#1b1206':'#ffffff'):th.ink
  if(typeof ic==='string') logo(ic,x,y-on*3,s*.48,fg); else if(ic) icon(ic,x,y-on*3,s*.5,fg,1.9)
  if(label){ const z=o.ls??13; if(o.side) txt(label,x+s/2+10,y,{a:'left',s:z,w:600,max:o.max,c:o.lc}); else txt(label,x,o.up?y-s/2-z:y+s/2+z*1.25+3,{s:z,w:600,max:o.max??s*2.1,c:o.lc,b:o.up?'middle':'top'}) } }
export const lum = (c:string) => { const [r,gg,b]=hex(c); return (r*.299+gg*.587+b*.114)/255 }
export const pill = (s:string,x:number,y:number,o:{c?:string;f?:string;s?:number;a?:'center'|'left'}={}) => {
  const z=o.s??13,f=o.f??th.ink,w=tw(s,z,650)+z*1.5,h=z*2, X=o.a==='left'?x:x-w/2; rr(X,y-h/2,w,h,h/2,f); txt(s,X+w/2,y+.5,{s:z,w:650,c:o.c??(lum(f)>.5?'#16101f':'#ffffff')}); return w }
export const tick = (x:number,y:number,r:number,c=th.good) => { dot(x,y,r,c); g.beginPath(); g.moveTo(x-r*.42,y+r*.02); g.lineTo(x-r*.1,y+r*.34); g.lineTo(x+r*.45,y-r*.32); g.strokeStyle=lum(c)>.5?'#0c1410':'#fff'; g.lineWidth=r*.24; g.lineCap='round'; g.lineJoin='round'; g.stroke() }
export const cross = (x:number,y:number,r:number,c=th.bad) => { dot(x,y,r,c); const k=r*.36,s=lum(c)>.5?'#1c0806':'#fff'; ln(x-k,y-k,x+k,y+k,s,r*.24); ln(x+k,y-k,x-k,y+k,s,r*.24) }

// ---------- roads ----------
export interface Pt { x:number; y:number; a:number }
export class Path { p:number[][]; l:number[]=[0]; len=0
  constructor(p:number[][]){ this.p=p; for(let i=1;i<p.length;i++){ this.len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]); this.l.push(this.len) } }
  at(u:number):Pt { const d=cl(u)*this.len; let a=0,b=this.l.length-1; while(b-a>1){const m=(a+b)>>1; this.l[m]<=d?a=m:b=m}
    const A=this.p[a],B=this.p[b]??A,s=(d-this.l[a])/((this.l[b]-this.l[a])||1); return {x:lerp(A[0],B[0],s),y:lerp(A[1],B[1],s),a:Math.atan2(B[1]-A[1],B[0]-A[0])} }
  trace(to=1){ const d=cl(to)*this.len; g.beginPath(); g.moveTo(this.p[0][0],this.p[0][1]); for(let i=1;i<this.p.length;i++){ if(this.l[i]>d){const q=this.at(to);g.lineTo(q.x,q.y);break} g.lineTo(this.p[i][0],this.p[i][1]) } }
  /** nearest u of a given point */
  near(x:number,y:number){ let b=1e9,k=0; this.p.forEach((q,i)=>{const d=(q[0]-x)**2+(q[1]-y)**2; if(d<b){b=d;k=i}}); return this.l[k]/this.len } }
/** rounded polyline */
export const route = (v:number[][],r=40) => { const o:number[][]=[v[0]]
  for(let i=1;i<v.length-1;i++){ const [a,b,c]=[v[i-1],v[i],v[i+1]]; const d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]); const R=Math.min(r,d1/2,d2/2)
    const s=[b[0]+(a[0]-b[0])/(d1||1)*R,b[1]+(a[1]-b[1])/(d1||1)*R],e=[b[0]+(c[0]-b[0])/(d2||1)*R,b[1]+(c[1]-b[1])/(d2||1)*R]
    for(let k=0;k<=12;k++){const t=k/12,q=1-t; o.push([q*q*s[0]+2*q*t*b[0]+t*t*e[0],q*q*s[1]+2*q*t*b[1]+t*t*e[1]])} }
  o.push(v[v.length-1]); return new Path(o) }
/** smooth curve through points */
export const curve = (v:number[][],n=18) => { const o:number[][]=[]; for(let i=0;i<v.length-1;i++){ const a=v[i-1]??v[i],b=v[i],c=v[i+1],d=v[i+2]??c
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t; o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))} } o.push(v[v.length-1]); return new Path(o) }
export const road = (p:Path,o:{w?:number;c?:string;dash?:string|null;to?:number;off?:number}={}) => { const w=o.w??22; g.lineCap='round'; g.lineJoin='round'
  p.trace(o.to); g.strokeStyle=o.c??th.pave; g.lineWidth=w; g.stroke()
  if(o.dash!==null){ g.setLineDash([w*.42,w*.5]); g.lineDashOffset=o.off??0; g.strokeStyle=o.dash??th.dash; g.lineWidth=Math.max(1.4,w*.09); g.lineCap='butt'; g.stroke(); g.setLineDash([]) } }
export const car = (p:Path,u:number,c=th.ink,s=1,ic?:IconNode) => { const q=p.at(u); at(q.x,q.y,()=>{ rr(-8,-5,16,10,4,c); rr(1,-3.2,4,6.4,1.5,al(th.bg,.75)) },q.a,s); if(ic)icon(ic,q.x,q.y-16*s,15*s,c); return q }
export const person = (x:number,y:number,s:number,c=th.ink) => { dot(x,y-s*.34,s*.2,c); g.beginPath(); g.arc(x,y+s*.34,s*.36,Math.PI,0); g.closePath(); g.fillStyle=c; g.fill() }
/** an agent is always a diamond, a person is always a round figure */
export const agent = (x:number,y:number,s:number,c=th.cool,t=0) => { const k=s*.5*(1+.05*Math.sin(t*3)); poly([[x,y-k],[x+k,y],[x,y+k],[x-k,y]],c); dot(x-k*.28,y,k*.13,th.bg); dot(x+k*.28,y,k*.13,th.bg) }

// ---------- isometric ----------
export const iso = (x:number,y:number,z:number) => [(x-y)*.866,(x+y)*.5-z]
export const isoBox = (x:number,y:number,z:number,w:number,d:number,h:number,c:string,edge?:string) => {
  const A=iso(x,y,z+h),B=iso(x+w,y,z+h),Cc=iso(x+w,y+d,z+h),D=iso(x,y+d,z+h),b=iso(x+w,y,z),cc=iso(x+w,y+d,z),dd=iso(x,y+d,z)
  const k=th.dark?'#000000':th.ink
  poly([D,Cc,cc,dd],mix(c,k,.18),edge); poly([B,Cc,cc,b],mix(c,k,.34),edge); poly([A,B,Cc,D],c,edge) }
