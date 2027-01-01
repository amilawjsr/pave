import * as K from '../kit'
import { type Scene } from '../scene'
import { sources, type Source } from '../sources'
const { back, seg, mix, al, at, dot, ln, txt, route, road, range, fr, cl } = K
const kinds:[Source['kind'],string][] = [['standard','Standards'],['research','Research'],['paper','Papers'],['practice','Practice']]
export const dawn: Scene[] = [
{ id:'standards', act:'dawn', title:'No single standard. A map of good ones.', line:'Platform engineering has no ISO number. These are the documents the field actually leans on. Tap one to read it.', src:[], layout:'wide',
  alt:'A transit map with lines for standards, research and practice. Every station is a source document and opens when tapped. The same list follows below as text.',
  make(){ const K1=(['standard','research','practice'] as const).map(k=>Object.values(sources).filter(s=>s.kind===k||(k==='standard'&&s.kind==='paper')).sort((a,b)=>a.year.localeCompare(b.year))); const N=['Standards','Research','Practice']
    return c=>{ const {w,h,t,m}=c, th=K.th, col=[th.pave,th.cool,th.good]
      if(m){ K1.forEach((L,i)=>{ const x=w*(.07+i*.32), P=route([[x,h*.07],[x,h*.985]]); road(P,{w:10,c:col[i],to:seg(t,i*.2,1.4+i*.2)}); txt(N[i],x-8,h*.03,{a:'left',s:15,w:850,c:col[i]}); L.forEach((s,j)=>{ const y=h*(.1+.87*j/(Math.max(1,L.length-1))), e=back(seg(t,.3+j*.07,.8+j*.07)); dot(x,y,7*e,th.bg,th.ink,3); txt(s.short.replace('CNCF ',''),x+13,y,{a:'left',s:10.5,w:600,max:w*.24}); c.hit(x-10,y-16,w*.31,32,()=>open(s.url,'_blank','noopener')) }); const q=P.at(fr(t*.06+i*.3)); dot(q.x,q.y,4,th.ink) }); return }
      K1.forEach((L,i)=>{ const y=h*(.2+i*.3), P=route([[w*.02,y],[w*.3,y],[w*.36,y+(i-1)*-h*.03],[w*.98,y+(i-1)*-h*.03]],50); road(P,{w:20,c:col[i],to:seg(t,i*.25,1.6+i*.25)}); txt(N[i],w*.02,y-34,{a:'left',s:25,w:850,c:col[i]})
        L.forEach((s,j)=>{ const u=.17+.79*(j/(L.length-1)), q=P.at(u), e=back(seg(t,.4+j*.1,1+j*.1)), up=j%2===0, hov=Math.abs(c.px-q.x)<w*.045&&Math.abs(c.py-q.y-(up?-30:30))<48; dot(q.x,q.y,(hov?15:11)*e,hov?col[i]:th.bg,th.ink,4); const yy=q.y+(up?-46:46); txt(s.short,q.x,yy,{s:13.5,w:hov?800:650,max:w*.115}); c.hit(q.x-w*.045,Math.min(yy,q.y)-24,w*.09,80,()=>open(s.url,'_blank','noopener')) })
        range(3).forEach(k=>{ const q=P.at(fr(t*.05+k/3+i*.1)); dot(q.x,q.y,5,th.ink) }) }) } } },
]
export const sourceList = () => { const d=document.createElement('section'); d.className='sourcelist'; d.dataset.act='dawn'; d.id='sources'; d.innerHTML='<h3>Every source, in full</h3>'; const g=document.createElement('div'); g.className='cols'; kinds.forEach(([k,l])=>{ const L=Object.values(sources).filter(s=>s.kind===k); const b=document.createElement('div'); b.innerHTML=`<h4>${l}</h4>`; const u=document.createElement('ul'); L.sort((a,b)=>a.year.localeCompare(b.year)).forEach(s=>{ const li=document.createElement('li'); const a=document.createElement('a'); a.href=s.url; a.target='_blank'; a.rel='noopener'; a.textContent=s.title; const p=document.createElement('p'); p.textContent=`${s.org}, ${s.year}. ${s.use}.`; li.append(a,p); u.append(li) }); b.append(u); g.append(b) }); d.append(g); return d }
void [mix,al,at,ln,cl]
