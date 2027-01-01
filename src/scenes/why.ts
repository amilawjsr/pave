import * as K from '../kit'
import { type Scene } from '../scene'
import { sources } from '../sources'
import { Package, Ticket, Server, Code, Rocket, Waves, Radar, Blocks, Users, LayoutGrid, TrendingUp, ScrollText, TriangleAlert, Sparkles, Bot, Component } from 'lucide'
const { th:_t, ...k } = K; void _t
const { cl, lerp, seg, out, io, back, rnd, fr, damp, range, mix, al, alpha, at, rr, dot, ln, txt, icon, paver, node, pill, cross, tick, route, curve, road, car, person, TAU } = k

export const why: Scene[] = [
{ id:'wall', act:'why', title:'First, there was a wall', line:'Developers threw code over it. Operations caught whatever landed.', src:['vog'],
  alt:'Developers on the left throw packages over a brick wall to operations on the right. Packages crack and tickets fly back. Removing the wall lets work flow along one road.',
  make(ui){ let down=false, k0=0; const B=range(77).map(i=>({r:Math.floor(i/7),c:i%7,x:0,y:0,vx:0,vy:0,a:0,va:0}))
    const b=ui.btn('Tear down the wall',()=>{ down=!down; k0=0; b.textContent=down?'Rebuild it':'Tear down the wall'; B.forEach((q,i)=>{ q.x=q.y=q.a=0; q.vx=(rnd(i)-.5)*420; q.vy=-rnd(i+50)*420-60; q.va=(rnd(i+9)-.5)*9 }) },true)
    return c=>{ const {w,h,t,dt,m}=c, th=K.th; k0+=dt; const gy=h*.88, cx=w/2, bw=m?w*.026:cl(w*.021,20,34), bh=h*.047/(h>520?1.45:1.15), L=w*(m?.15:.2), R=w-L, o=down?seg(k0,.5,1.7):0
      ln(0,gy,w,gy,th.line,2)
      const rd=curve([[0,gy-4],[L,gy-4],[cx,gy-4],[R,gy-4],[w,gy-4]]); if(o) road(rd,{w:30,to:io(o)})
      ;[[L,'Dev',Code],[R,'Ops',Server]].forEach(([x,l,ic])=>{ const X=x as number; range(3).forEach(i=>person(X+(i-1)*(m?24:50),gy-(m?25:52),m?34:72,i===1?th.ink:th.mute)); node(X,gy-(m?108:172),m?46:76,ic as never,''); txt(l as string,X,gy-(m?152:236),{s:m?18:30,w:800}) })
      // flying packages
      if(!down) range(3).forEach(i=>{ const u=fr(t*.23+i/3), x=lerp(L+30,R-10,u), y=gy-50-Math.sin(u*Math.PI)*(h*.66), land=seg(u,.93,1); at(x,y+land*30,()=>{ paver(0,0,m?30:50,m?30:50,land>.1?th.bad:th.cool,4); icon(land>.1?TriangleAlert:Package,0,0,m?17:27,'#10132b') },u*7)
          const v=fr(t*.23+i/3+.42), X=lerp(R-30,L+10,v), Y=gy-44-Math.sin(v*Math.PI)*(h*.6); alpha(.9*Math.min(1,v*9,(1-v)*9),()=>at(X,Y,()=>{ rr(-15,-10,30,20,4,th.panel,th.bad); icon(Ticket,0,0,14,th.bad) },-v*5)) })
      else if(o>=1) { range(5).forEach(i=>car(rd,fr(t*.13+i/5),th.bg,m?1:1.2)); alpha(seg(k0,1.8,2.6),()=>{ txt('You build it,',cx,h*.28,{s:m?24:44,w:800,c:th.pave}); txt('you run it.',cx,h*.28+(m?30:54),{s:m?24:44,w:800,c:th.pave}); txt('Werner Vogels, 2006',cx,h*.28+(m?62:104),{s:13,c:th.mute}) }) }
      // wall
      B.forEach((q,i)=>{ const off=q.r%2?bw:0, hx=cx+(q.c-3)*bw*2+off-bw/2, hy=gy-bh/2-q.r*bh*(h>520?1.45:1.15), rise=down?1:back(seg(t,i*.012,i*.012+.5)); if(down){ q.vy+=1500*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.a+=q.va*dt } if(hy+q.y>h+50) return
        const bH=bh*(h>520?1.45:1.15); alpha(rise*(down?1-seg(k0,.9,1.5):1),()=>at(hx+q.x,hy+q.y-(1-rise)*40,()=>rr(-bw+1,-bH/2+1,bw*2-2,bH-2,3,mix(th.line,th.cool,rnd(i)*.34)),q.a)) })
      if(!down) alpha(out(t-1),()=>txt('Before 2006',cx,gy+24,{s:14,c:th.mute})) } } },

{ id:'origins', act:'why', title:'How the road got here', line:'Twenty years, twelve turns.', src:['story'], tall:620, layout:'wide',
  alt:'A road travels through twelve milestones from 2006 to 2026, changing from dirt track to paved road.',
  make(ui){ const M:[string,string,string,never,string][]=[
      ['2006','You build it, you run it','Amazon hands operations to the teams who write the code.',Rocket as never,'vog'],
      ['2009','DevOps gets its name','The first DevOpsDays meets in Ghent, Belgium.',Users as never,'dod'],
      ['2017','Platform teams are product teams','Thoughtworks puts the idea on its Technology Radar.',Radar as never,'radar'],
      ['2018','A platform is defined','Evan Bottcher calls it a compelling internal product.',ScrollText as never,'bott'],
      ['2019','The platform team gets a shape','Team Topologies names it, and limits it to the thinnest viable platform.',Blocks as never,'tt'],
      ['2020','Golden paths go public','Spotify opens Backstage and explains how it paves the way.',LayoutGrid as never,'spot'],
      ['2022','The field finds itself','PlatformCon launches. Gartner adds it to the Hype Cycle.',TrendingUp as never,'story'],
      ['2023','A shared standard','CNCF publishes the Platforms White Paper, then the Maturity Model.',Component as never,'cncf'],
      ['2024','A warning','DORA finds more productivity, but weaker stability, when platforms are built carelessly.',TriangleAlert as never,'d24'],
      ['2025','Nearly everyone has one','DORA: 90% of organisations use an internal developer platform.',Waves as never,'dpe'],
      ['2025','Agents get open standards','MCP and AGENTS.md move to the Linux Foundation.',Bot as never,'aaif'],
      ['2026','Platform Engineering 2.0','Agents become platform users, with their own access and limits.',Sparkles as never,'pe2']]
    const cap=document.createElement('div'); cap.className='cap'; cap.setAttribute('aria-live','polite'); ui.el.append(cap); let cur=-1
    return c=>{ const {w,h,p,t,m}=c, th=K.th, n=M.length, pos=p*(n-1), i=Math.round(pos), gap=m?w*.8:Math.min(w*.46,560), yb=h*.66
      if(i!==cur){ cur=i; const s=sources[M[i][4]]; cap.innerHTML=''; const b=document.createElement('b'); b.textContent=M[i][1]; const q=document.createElement('p'); q.textContent=M[i][2]+' '; const a=document.createElement('a'); a.href=s.url; a.target='_blank'; a.rel='noopener'; a.textContent=s.short; a.className='cite'; cap.append(b,q,a); cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop') }
      const X=(j:number)=>w/2+(j-pos)*gap, Y=(j:number)=>yb+Math.sin(j*1.35)*h*.1
      // giant year
      const f=Math.abs(pos-i); alpha(1-f*1.7,()=>txt(M[i][0],w/2-(pos-i)*gap*.5,h*.25,{s:Math.min(w*.3,h*.42,300),w:850,c:mix(th.bg,th.ink,.13)}))
      const pts=range(n+2).map(j=>[X(j-1),Y(j-1)]); const P=curve(pts,26), here=P.near(w/2,Y(pos)); road(P,{w:m?34:46,c:th.road,dash:th.line}); road(P,{w:m?34:46,to:here})
      // stones landing just behind the front
      range(16).forEach(j=>{ const u=here+.004+j*.0035, q=P.at(u), a=fr(t*.8+rnd(j)); at(q.x+(rnd(j)-.5)*40,q.y-(1-a)*70*rnd(j+4)-8,()=>rr(-5,-4,10,8,2,al(th.pave,a*.9)),a*6) })
      M.forEach((e,j)=>{ const x=X(j),y=Y(j); if(x<-120||x>w+120) return; const on=cl(1.15-Math.abs(pos-j)*1.3), done=j<=pos+.3?1:0, s=(m?54:72)*(1+on*.25); ln(x,y-24,x,y-58,done?th.pave:th.line,3); node(x,y-58-s/2,s,e[3],'',{on:done?Math.max(.0,on):0}); txt(e[0],x,y+(m?42:52),{s:15+on*4,w:750,c:done?th.ink:th.mute}) })
      const q=P.at(here); at(q.x,q.y,()=>{ const gr=K.g.createRadialGradient(0,0,2,0,0,90); gr.addColorStop(0,al(th.pave,.55)); gr.addColorStop(1,al(th.pave,0)); K.g.fillStyle=gr; K.g.fillRect(-90,-90,180,180) }); car(P,here,th.bg,m?1.9:2.3) } } },

{ id:'load', act:'why', title:'Then freedom got heavy', line:'Owning everything meant learning everything. Shift it down instead.', src:['cncf','down','devex'],
  alt:'Blocks named after tools pile onto a board held by one developer until it bends. Adding a platform moves the blocks underneath, so the developer stands on top of them.',
  make(ui){ const T='Kubernetes,Terraform,Helm,Docker,Prometheus,Grafana,Vault,Istio,Argo CD,Kafka,Redis,Postgres,Jenkins,Envoy,Trivy,OpenTelemetry,Falco,GitHub Actions,Cilium,Harbor,Keycloak,Snyk,Jaeger,Tekton'.split(',')
    let n=13, plat=false, sag=0, lift=0; const S=T.map(()=>({x:0,y:-200,i:false}))
    const set=ui.range('Tools one developer must know',1,24,13,v=>{n=v}); const b=ui.btn('Add a platform',()=>{ plat=!plat; if(plat&&n<16){n=24;set(24)} b.textContent=plat?'Take it away':'Add a platform' },true)
    return c=>{ const {w,h,dt,m,t}=c, th=K.th, cx=w/2, gy=h*.9, z=m?cl(w*.108,30,42):Math.min(66,h*.112), per=m?7:8; lift=damp(lift,plat?1:0,4,dt); sag=damp(sag,plat?0:n/24,5,dt)
      ln(w*.05,gy,w*.95,gy,th.line,2); const rows=Math.ceil(T.length/per), pw=per*(z+7)+26, ph=rows*(z+9)+22, py=gy-ph, dev=m?70:118, bw=(m?5:6)*(z+5)
      // platform deck
      alpha(lift,()=>{ rr(cx-pw/2,py+(1-lift)*120,pw,ph,18,al(th.pave,.14),th.pave,2.5); txt('The platform carries it',cx,gy+24,{s:14,w:650,c:th.pave}) })
      const fy=lerp(gy,py-4,io(lift)), press=sag*12*(1-lift), hy=fy-dev+press
      person(cx,fy-dev/2+press*.6,dev,mix(th.ink,th.bad,sag*(1-lift)*.8))
      const by=hy-16; if(lift<.95){ alpha(1-lift,()=>{ ln(cx-16,fy-dev*.3+press,cx-30,by+4,th.ink,7); ln(cx+16,fy-dev*.3+press,cx+30,by+4,th.ink,7); K.g.beginPath(); K.g.moveTo(cx-bw/2-14,by+sag*26); K.g.quadraticCurveTo(cx,by-sag*20,cx+bw/2+14,by+sag*26); K.g.strokeStyle=mix(th.pave,th.bad,sag); K.g.lineWidth=9; K.g.lineCap='round'; K.g.stroke() }) }
      else alpha(seg(lift,.95,1),()=>{ const y=fy-dev-34+Math.sin(t*2)*4; at(cx,y,()=>{ paver(0,0,m?96:120,m?40:46,th.good,5); txt('Product',0,0,{s:m?16:19,w:750,c:'#0c1b16'}) }) })
      const P=m?5:6
      S.forEach((q,i)=>{ const on=i<n, r=Math.floor(i/P), cc=i%P, wob=Math.sin(t*3+i)*sag*2.5*(1-lift); const sx=cx+(cc-(P-1)/2)*(z+5)+wob*(r+1), dd=Math.abs(cc-(P-1)/2)/P, sy=by-z/2-8-r*(z+6)+sag*36*dd*dd*4
        const fx=cx+(i%per-(per-1)/2)*(z+7), ff=py+14+z/2+Math.floor(i/per)*(z+9); const L=io(seg(lift,.05+i*.018,.55+i*.018)); if(!q.i){q.x=sx;q.i=true}
        const tx=lerp(sx,fx,L), ty=on?lerp(sy,ff,L)-Math.sin(L*Math.PI)*40:-90; q.x=damp(q.x,tx,plat?16:10,dt); q.y=damp(q.y,ty,plat?16:7,dt); if(q.y<-60) return; node(q.x,q.y,z,T[i],'',{on:lift*.9}) })
      if(sag>.72&&lift<.1) alpha(.6+.4*Math.sin(t*6),()=>txt('Overloaded',cx+bw/2+(m?0:70),by-20*(m?-3.2:1),{s:m?15:20,w:750,c:th.bad})) } } },

{ id:'maths', act:'why', title:'The maths of a platform', line:'Every team wiring every tool is teams × tools. A platform makes it teams + tools.', src:['cncf'], layout:'side',
  alt:'Lines connect every team to every tool. With a platform in the middle, the number of lines falls from a product to a sum.',
  make(ui){ let n=8, pl=false, e=0, shown=0; ui.range('Teams',2,12,8,v=>{n=v}); ui.seg(['Everyone for themselves','One platform'],i=>{pl=!!i},0,'Wiring'); const T=['Kubernetes','Terraform','Vault','Argo CD','Grafana','Kafka','Postgres','Trivy']
    return c=>{ const {w,h,t,dt,m}=c, th=K.th, M=T.length; e=damp(e,pl?1:0,4,dt); const top=h*(m?.12:.13), bot=h*(m?.66:.7), cx=w/2, cy=(top+bot)/2, z=m?cl(w/10.5,26,38):Math.min(54,w*.07), zt=Math.min(z,w*.84/12)
      const tx=(i:number)=>w*.06+(w*.88)*((i+.5)/n), ox=(j:number)=>w*.06+(w*.88)*((j+.5)/M), target=pl?n+M:n*M; shown=damp(shown,target,7,dt)
      if(e>.02) alpha(e,()=>{ rr(w*.06,cy-22*e,w*.88,44*e,14,th.pave); alpha(seg(e,.6,1),()=>txt('Platform',cx,cy,{s:18,w:800,c:'#1b1206'})) })
      for(let i=0;i<n;i++) for(let j=0;j<M;j++){ const a=seg(t,(i*M+j)*.006,(i*M+j)*.006+.6); if(!a) continue; const first=e>.5?(j===0?1:0):1, G=K.g; const ax=tx(i),bx=ox(j); G.beginPath(); G.moveTo(ax,top+z*.5); const mx=lerp(ax,bx,.5), px1=lerp(mx,ax,e), px2=lerp(mx,bx,e); G.bezierCurveTo(lerp(ax,px1,1),lerp(cy,cy-22,e),px1,cy-20*e,px1,cy); void first
          if(e<.98) G.bezierCurveTo(px2,cy,lerp(bx,px2,1),cy+20*e,bx,bot-z*.5); G.strokeStyle=mix(mix(th.line,th.bad,.55),th.pave,e); G.lineWidth=lerp(1.3,2.6,e); G.globalAlpha=a*lerp(.75,1,e); G.stroke()
          if(e>=.98){ G.beginPath(); G.moveTo(bx,cy+20); G.lineTo(bx,bot-z*.5); G.stroke() } G.globalAlpha=1 }
      range(e>.5?n:Math.min(28,n*3)).forEach(i=>{ const u=fr(t*.35+rnd(i)),a=i%n,b=Math.floor(rnd(i+Math.floor(t*.35+rnd(i)))*M); if(e>.9){ u<.5?dot(tx(a),lerp(top+z*.5,cy,u*2),4,th.ink):dot(ox(b),lerp(cy,bot-z*.5,u*2-1),4,th.ink) } else if(e<.1){ const s=u, q=1-s; const ax=tx(a),bx=ox(b); dot(lerp(ax,bx,s),q*(top+z*.5)+s*(bot-z*.5),3.2,th.ink) } })
      range(n).forEach(i=>{ const s=zt*back(seg(t,i*.04,i*.04+.5)); paver(tx(i),top,s,s,th.panel,4); person(tx(i),top+1,s*.62,th.ink) })
      T.forEach((q,j)=>node(ox(j),bot,z*back(seg(t,.3+j*.04,.8+j*.04)),q,'',{on:0})); txt('Teams',w*.06,top-z*.5-16,{a:'left',s:13,c:th.mute}); txt('Tools',w*.06,bot+z*.5+20,{a:'left',s:13,c:th.mute})
      const ny=h*(m?.86:.88); txt(String(Math.round(shown)),cx,ny,{s:m?62:92,w:850,c:mix(th.bad,th.good,e)}); txt(pl?`connections: ${n} + ${M}`:`connections: ${n} × ${M}`,cx,ny+(m?40:58),{s:15,w:600,c:th.mute}) } } },
]
void [cross,tick,pill,route,TAU]
