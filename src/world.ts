import * as THREE from 'three'
// The opening and closing landscape. ~2,000 paving stones are animated individually in the vertex shader:
// each waits, scattered over rough terrain, until the paving front reaches it.
const CURVE = `
float bend(float z){ return sin(z*.045)*5.5 + sin(z*.017+1.3)*9.; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
float ground(vec2 p){ float d=abs(p.x-bend(p.y)); float hill=fbm(p*.055)*15.-4.2; return mix(-.35, hill, smoothstep(3.6,26.,d)) + (fbm(p*.5)-.5)*.5*smoothstep(3.,7.,d); }`
const bend = (z:number) => Math.sin(z*.045)*5.5+Math.sin(z*.017+1.3)*9

export interface Palette { top:string; mid:string; hor:string; sun:string; land:string; line:string; stone:string; sunY:number; stars:number }
export const preDawn:Palette = { top:'#0a0d24', mid:'#2a2c62', hor:'#f08a5d', sun:'#ffd9a0', land:'#0f1230', line:'#5560a8', stone:'#ffc24b', sunY:.0, stars:1 }
export const newDawn:Palette = { top:'#4b62b8', mid:'#c79ac4', hor:'#ffd2a1', sun:'#fff3d6', land:'#4a3f77', line:'#e9b7c0', stone:'#ffb02e', sunY:.1, stars:0 }

export class World {
  r:THREE.WebGLRenderer; s=new THREE.Scene(); cam=new THREE.PerspectiveCamera(52,1,.1,420); u:Record<string,THREE.IUniform>; mx=0; my=0; cx=0; cy=0; time=0
  constructor(public cv:HTMLCanvasElement, pal:Palette, public finale=false){
    const small=innerWidth<700
    this.r=new THREE.WebGLRenderer({canvas:cv,antialias:!small,powerPreference:'high-performance'}); this.r.setPixelRatio(Math.min(devicePixelRatio,small?1.6:1.75))
    const c=(h:string)=>({value:new THREE.Color(h).convertLinearToSRGB()})
    this.r.outputColorSpace=THREE.LinearSRGBColorSpace
    this.u={ t:{value:0}, front:{value:0}, camZ:{value:0}, top:c(pal.top), mid:c(pal.mid), hor:c(pal.hor), sun:c(pal.sun), land:c(pal.land), line:c(pal.line), stone:c(pal.stone), sunY:{value:pal.sunY}, stars:{value:pal.stars}, asp:{value:1} }
    const u=this.u, SKY=`uniform vec3 top,mid,hor,sun; uniform float sunY;
      vec3 sky(vec3 d){ float h=max(d.y,0.); vec3 c=mix(hor,mid,smoothstep(0.,.22,h)); c=mix(c,top,smoothstep(.16,.62,h)); float g=max(dot(normalize(d),normalize(vec3(.0,sunY,1.))),0.); return c+sun*(pow(g,90.)*.42+pow(g,9.)*.2)*mix(1.,.45,step(.05,sunY)); }`
    // sky
    const sky=new THREE.Mesh(new THREE.SphereGeometry(380,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,
      vertexShader:`varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:SKY+CURVE+`varying vec3 d; uniform float t,stars; void main(){ vec3 n=normalize(d); vec3 c=sky(n);
        float disc=smoothstep(.9985,.9989,dot(n,normalize(vec3(.0,sunY,1.)))); c=max(c,sun*disc*1.15);
        vec2 g=vec2(atan(n.x,n.z)*70.,n.y*95.); vec2 id=floor(g); float r=hash(id); vec2 o=fract(g)-.5-(vec2(hash(id+3.),hash(id+9.))-.5)*.6;
        c+=stars*step(.93,r)*smoothstep(.09,.0,length(o))*smoothstep(.12,.5,n.y)*(.55+.45*sin(t*1.5+r*90.)); gl_FragColor=vec4(c,1.); }`}))
    this.s.add(sky); this.sky=sky
    // land with survey contours
    const geo=new THREE.PlaneGeometry(190,320,small?110:180,small?180:280); geo.rotateX(-Math.PI/2)
    this.land=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,
      vertexShader:CURVE+`varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); p.y=ground(p.xz); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader:SKY+CURVE+`varying vec3 w; uniform vec3 land,line; uniform float front; void main(){
        float e=.35; vec3 n=normalize(vec3(ground(w.xz-vec2(e,0.))-ground(w.xz+vec2(e,0.)),2.*e,ground(w.xz-vec2(0.,e))-ground(w.xz+vec2(0.,e))));
        float l=max(dot(n,normalize(vec3(.35,.45,.8))),0.); float h=w.y*1.1; float f=fwidth(h); float k=1.-smoothstep(f*.6,f*1.7,abs(fract(h-.5)-.5)); k*=1.-smoothstep(.25,.7,f);
        vec3 c=land*(.55+l*.9)+hor*pow(l,3.)*.16; c=mix(c,line,k*.55);
        float dr=abs(w.x-bend(w.z)); c+=vec3(1.,.66,.25)*.3*exp(-dr*.38)*smoothstep(8.,-4.,w.z-front);
        float d=length(w-cameraPosition); c=mix(c,sky(normalize(w-cameraPosition)*vec3(1.,0.,1.)),smoothstep(25.,165.,d)); gl_FragColor=vec4(c,1.); }`}))
    this.s.add(this.land)
    // paving stones
    const across=small?6:8, rows=small?230:270, N=across*rows, b=new THREE.BoxGeometry(1,1,1), ig=new THREE.InstancedBufferGeometry(); ig.index=b.index; ig.attributes=b.attributes as never
    const slot=new Float32Array(N*2), rand=new Float32Array(N*4)
    for(let i=0;i<N;i++){ slot[i*2]=i%across-(across-1)/2; slot[i*2+1]=Math.floor(i/across); for(let k=0;k<4;k++) rand[i*4+k]=Math.random() }
    ig.setAttribute('slot',new THREE.InstancedBufferAttribute(slot,2)); ig.setAttribute('rnd',new THREE.InstancedBufferAttribute(rand,4)); ig.instanceCount=N
    const stones=new THREE.Mesh(ig,new THREE.ShaderMaterial({uniforms:u,
      vertexShader:CURVE+`attribute vec2 slot; attribute vec4 rnd; uniform float front,camZ,t; varying vec3 n,w; varying float k,gl,ed; varying vec3 lp;
        mat3 rot(vec3 a,float s){ a=normalize(a); float c=cos(s),i=1.-c,q=sin(s); return mat3(a.x*a.x*i+c,a.x*a.y*i+a.z*q,a.x*a.z*i-a.y*q,a.x*a.y*i-a.z*q,a.y*a.y*i+c,a.y*a.z*i+a.x*q,a.x*a.z*i+a.y*q,a.y*a.z*i-a.x*q,a.z*a.z*i+c); }
        void main(){ float R=${rows.toFixed(1)}; float base=floor((camZ-8.)/1.0); float row=mod(slot.y-base,R)+base; float z=row; float W=${(5.2/across).toFixed(4)};
          float s=clamp((front-z-rnd.x*7.)/11.,0.,1.); float e=1.-pow(1.-s,3.);
          float stag=mod(row,2.)*.5-.25; float dx=bend(z+.5)-bend(z-.5); vec3 home=vec3(bend(z)+(slot.x+stag)*W,.02+rnd.w*.05,z);
          float gx=bend(z)+(rnd.y-.5)*46.; vec3 away=vec3(gx,0.,z+(rnd.z-.5)*16.); away.y=max(ground(away.xz),-.3)+.35+rnd.w*.8;
          vec3 P=mix(away,home,e); P.y+=sin(e*3.14159)*(4.+rnd.y*7.);
          mat3 m=rot(rnd.xyz-.5,(1.-e)*(7.+t*.25*(rnd.x-.5))); vec3 sz=vec3(W*.93,.34,.93)*mix(.62,1.,e);
          vec3 v=m*(position*sz); float yaw=atan(dx); v.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*v.xz; n=m*normal; lp=position;
          vec3 q=P+v; w=q; k=e; gl=rnd.y; ed=s*(1.-s)*4.; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
      fragmentShader:SKY+`uniform vec3 stone,land; uniform float t; varying vec3 n,w; varying float k,gl,ed; varying vec3 lp; void main(){ vec3 N=normalize(n);
        float l=max(dot(N,normalize(vec3(.3,.62,.72))),0.); vec3 c=mix(land*2.3+.07,stone*(.72+gl*.4),smoothstep(.15,.9,k)); c*=.34+l*.9;
        vec3 v=normalize(cameraPosition-w); float sp=pow(max(dot(reflect(-normalize(vec3(.05,.2,1.)),N),v),0.),14.); c+=hor*sp*.9*k; c+=vec3(1.,.72,.34)*ed*.5;
        float d=length(w-cameraPosition); c=mix(c,sky(-v*vec3(1.,0.,1.)),smoothstep(40.,165.,d)); gl_FragColor=vec4(c,1.); }`})); stones.frustumCulled=false; this.s.add(stones)
    // lights travelling on the finished road
    const M=finale?90:46, lg=new THREE.BufferGeometry(), la=new Float32Array(M*3); for(let i=0;i<M;i++){la[i*3]=i/M;la[i*3+1]=Math.random();la[i*3+2]=i%2}
    lg.setAttribute('position',new THREE.BufferAttribute(la,3))
    const lights=new THREE.Points(lg,new THREE.ShaderMaterial({uniforms:{...u,px:{value:this.r.getPixelRatio()}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:CURVE+`uniform float t,camZ,front,px; varying float a,b; void main(){ float dir=position.z>.5?1.:-1.; float z=camZ+mod(position.x*130.+t*(7.+position.y*6.)*dir,130.)+2.; b=position.z;
        vec4 p=viewMatrix*vec4(bend(z)+(b-.5)*-2.5,.5,z,1.); gl_Position=projectionMatrix*p; a=smoothstep(front-6.,front-16.,z)*smoothstep(2.,12.,z-camZ); gl_PointSize=px*190./-p.z; }`,
      fragmentShader:`varying float a,b; void main(){ float d=length(gl_PointCoord-.5); float g=exp(-d*d*42.)+exp(-d*d*420.)*1.6; gl_FragColor=vec4(mix(vec3(1.,.93,.78),vec3(1.,.42,.28),b)*g*a,1.); }`})); lights.frustumCulled=false; this.s.add(lights)
  }
  sky:THREE.Mesh; land:THREE.Mesh
  size(){ const w=this.cv.clientWidth,h=this.cv.clientHeight; if(!w||!h)return; this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.fov=w<h?66:50; this.cam.updateProjectionMatrix() }
  draw(dt:number,p:number){
    this.time+=dt; const z=this.time*(this.finale?3.2:1.3)+p*(this.finale?20:95); this.u.t.value=this.time; this.u.camZ.value=z
    this.u.front.value=z+(this.finale?400:Math.min(1,this.time/3.2)*34+9+p*26+Math.sin(this.time*.6)*1.5)
    this.cx+=(this.mx-this.cx)*.04; this.cy+=(this.my-this.cy)*.04
    const up=this.finale?7.5:4.1+p*2.2; this.cam.position.set(bend(z)*.82+this.cx*2.4,up-this.cy*.9,z)
    this.cam.lookAt(bend(z+24)*.9+this.cx*3,this.finale?4.6:4.7-p*1.2,z+26); this.sky.position.copy(this.cam.position); this.land.position.set(0,0,Math.round((z+120)/1.15)*1.15)
    this.r.render(this.s,this.cam) }
}
