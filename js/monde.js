// Construit la scène 3D d'un circuit ou d'une arène
import * as THREE from 'three';
import {MAT,Atelier,sombre,clair} from './modele.js';
import {THEMES} from './themes.js';
import {D,U,X,O,faire} from './objets3d.js';
import {alea,borne,PAS} from './piste.js';
const PI=Math.PI,col=c=>new THREE.Color(c);
const h2=(x,z)=>{let n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n)};
const vn=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h2(a,b)*(1-u)+h2(a+1,b)*u)*(1-v)+(h2(a,b+1)*(1-u)+h2(a+1,b+1)*u)*v};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+7,z*2.1)*.28+vn(x*4.3,z*4.3+3)*.17;
const liss=(a,b,x)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const temps={value:0};

function toile(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const grain=(g,w,h,n,cs,s0,s1,al)=>{const r=alea(n);for(let i=0;i<n;i++){g.globalAlpha=al*(.4+r()*.6);g.fillStyle=cs[r()*cs.length|0];const s=s0+r()*(s1-s0),x=r()*w,y=r()*h;for(const ox of[0,w])for(const oy of[0,h]){g.beginPath();g.ellipse(x-ox+(x<s?w:0)*0,y-oy,s,s*(.5+r()*.5),r()*3,0,7);g.fill()}}g.globalAlpha=1};
function texSol(type){return toile(512,512,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);grain(g,w,h,260,['#ffffff','#cfcfcf','#d8d8d8'],20,70,.22);
  if(type==='dur'){grain(g,w,h,2500,['#b5b5b5','#fff','#c4c4c4'],1,3,.5);g.strokeStyle='rgba(80,80,90,.35)';g.lineWidth=3;for(let i=0;i<=4;i++){g.strokeRect(i*128,0,0,h);g.strokeRect(0,i*128,w,0)}}
  else if(type==='sable'||type==='neige'){grain(g,w,h,2600,['#fff','#cbcbcb','#d9d9d9'],1,3,.5);g.lineWidth=4;for(let i=0;i<16;i++){g.strokeStyle=i%2?'rgba(255,255,255,.35)':'rgba(120,120,120,.12)';g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,i*32+Math.sin(x/w*PI*4+i)*9);g.stroke()}}
  else{const r=alea(9);for(let i=0;i<5200;i++){const x=r()*w,y=r()*h;g.strokeStyle=['rgba(255,255,255,.4)','rgba(90,110,60,.35)','rgba(200,210,160,.4)'][i%3];g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*8-4,y-5-r()*9);g.stroke()}}})}
function texRoute(type,c){return toile(512,512,(g,w,h)=>{const r=alea(77),k=(f)=>f>0?clair(c,f):sombre(c,1+f);g.fillStyle=c;g.fillRect(0,0,w,h);
  const bord=(cc,l=10)=>{g.fillStyle=cc;g.fillRect(16,0,l,h);g.fillRect(w-16-l,0,l,h)},tirets=(cc)=>{g.fillStyle=cc;for(let i=0;i<4;i++)g.fillRect(w/2-6,i*128+20,12,70)};
  if(type==='asphalte'||type==='beton'){grain(g,w,h,60,[k(.1),k(-.12)],30,90,.18);grain(g,w,h,5000,[k(.25),k(-.3),k(.1)],.6,2,.55);g.globalAlpha=.16;g.fillStyle='#101014';for(const x of[.3,.7])g.fillRect(w*x-30,0,60,h);g.globalAlpha=1;if(type==='beton'){g.strokeStyle=k(-.3);g.lineWidth=4;for(let i=0;i<2;i++){g.beginPath();g.moveTo(0,i*256);g.lineTo(w,i*256);g.stroke()}g.fillStyle='#ffc21f';for(let i=0;i<4;i++)g.fillRect(w/2-6,i*128+20,12,70);bord('#ffc21f')}else{bord('#ffffff');tirets('#ffffff')}}
  else if(type==='planches'){for(let i=0;i<8;i++){g.fillStyle=[k(.08),k(-.1),k(0),k(-.18),k(.14)][i%5];g.fillRect(0,i*64,w,64);g.fillStyle='rgba(30,15,5,.55)';g.fillRect(0,i*64,w,5);g.strokeStyle='rgba(60,30,10,.22)';g.lineWidth=2;for(let j=0;j<7;j++){g.beginPath();for(let x=0;x<=w;x+=32)g.lineTo(x,i*64+10+j*8+Math.sin(x*.02+i*2+j)*3);g.stroke()}g.fillStyle='rgba(40,40,50,.8)';for(const x of[30,w/2,w-30]){g.beginPath();g.arc(x,i*64+32,5,0,7);g.fill()}}}
  else if(type==='terre'){grain(g,w,h,130,[k(.18),k(-.14)],14,60,.3);grain(g,w,h,1600,[k(.35),k(-.32)],1,5,.5);g.globalAlpha=.22;g.fillStyle=k(-.45);for(const x of[.27,.73])g.fillRect(w*x-34,0,68,h);g.globalAlpha=1}
  else if(type==='pave'){for(let y=0;y<16;y++)for(let x=-1;x<12;x++){g.fillStyle=k((r()-.55)*.45);const X=x*46+(y%2)*23;g.beginPath();g.roundRect(X+2,y*32+2,42,28,8);g.fill()}}
  else if(type==='pierre'){for(let y=0;y<4;y++)for(let x=-1;x<4;x++){g.fillStyle=k((r()-.55)*.5);g.beginPath();g.roundRect(x*170+(y%2)*85+4,y*128+4,162,120,12);g.fill()}grain(g,w,h,1500,[k(.2),k(-.4)],1,4,.45);g.strokeStyle='#ff6a1f';g.lineWidth=3;for(let i=0;i<4;i++){g.globalAlpha=.8;g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let j=0;j<6;j++){x+=r()*50-25;y+=r()*40;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1}
  else if(type==='glace'){grain(g,w,h,70,['#ffffff',k(-.15)],20,90,.25);g.strokeStyle='rgba(255,255,255,.65)';for(let i=0;i<34;i++){g.lineWidth=1+r()*2;g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+r()*160-80,y+r()*160-80);g.stroke()}bord('#2f8fe0')}
  else if(type==='neon'){grain(g,w,h,2500,['#33355a','#15162a'],1,2,.6);g.strokeStyle='rgba(120,110,255,.28)';g.lineWidth=2;for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke()}g.shadowBlur=22;g.shadowColor='#ff2e93';g.fillStyle='#ff7bbd';g.fillRect(20,0,9,h);g.shadowColor='#14e0ff';g.fillStyle='#8ff3ff';g.fillRect(w-29,0,9,h);g.shadowColor='#ffe14d';g.fillStyle='#fff0a0';for(let i=0;i<4;i++)g.fillRect(w/2-5,i*128+24,10,64);g.shadowBlur=0}
  else if(type==='biscuit'){grain(g,w,h,900,[k(.25),k(-.2)],1,5,.4);g.strokeStyle=k(-.25);g.lineWidth=6;for(let i=0;i<4;i++){g.strokeRect(12+(i%2)*250,(i>>1)*256+10,236,236)}for(let i=0;i<60;i++){g.fillStyle=['#4a2614','#ff4f8b','#5ce1ff','#ffd21f','#ffffff'][i%5];g.save();g.translate(r()*w,r()*h);g.rotate(r()*3);g.fillRect(-9,-3,18,6);g.restore()}}
  else if(type==='marbre'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?k(.3):k(-.07);g.fillRect(x*128,y*128,128,128)}g.strokeStyle='rgba(150,140,190,.35)';g.lineWidth=2;for(let i=0;i<26;i++){g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);g.quadraticCurveTo(x+60,y+r()*80,x+r()*160-40,y+90);g.stroke()}bord('#ffcb3d',14)}
  else if(type==='etoiles'){const gr=g.createLinearGradient(0,0,w,0);['#ff5cae','#ff9b5c','#ffe95c','#5cf0a0','#5cc8ff','#a06bff'].forEach((q,i)=>gr.addColorStop(i/5,q));g.globalAlpha=.55;g.fillStyle=gr;g.fillRect(0,0,w,h);g.globalAlpha=1;for(let i=0;i<8;i++){g.fillStyle='rgba(30,15,90,.42)';g.fillRect(0,i*64,w,30)}for(let i=0;i<90;i++){const x=r()*w,y=r()*h,s=1+r()*4;g.fillStyle='#fff';g.globalAlpha=.5+r()*.5;g.fillRect(x-s,y-.7,s*2,1.4);g.fillRect(x-.7,y-s,1.4,s*2)}g.globalAlpha=1;bord('#ffffff',8)}
})}
function texDepart(){return toile(256,64,(g)=>{for(let y=0;y<4;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)%2?'#111':'#fff';g.fillRect(x*16,y*16,16,16)}})}
export function texChevron(c1,c2){return toile(128,128,(g)=>{g.fillStyle=c1;g.fillRect(0,0,128,128);g.strokeStyle=c2;g.lineWidth=20;g.lineJoin='round';for(const y of[-64,0,64,128]){g.beginPath();g.moveTo(14,y+50);g.lineTo(64,y+8);g.lineTo(114,y+50);g.stroke()}})}
const PUBS=[['PNEUS GOMMETTE','#ffd21f','#17151d'],['CAFÉ TURBO','#6b2f1a','#ffe9c9'],['BANANES & FILS','#1fa67a','#ffe95c'],['GARAGE GASTON','#2f6cf0','#ffffff'],['PIMENT EXPRESS','#e5342b','#fff3c0'],["JOJO'S KART",'#ff7a1a','#ffffff']];
let _pubs;const pubs=()=>_pubs||(_pubs=PUBS.map(([t,a,b])=>toile(512,160,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);g.font='64px Lilita, sans-serif';let s=64;while(g.measureText(t).width>w-50){s-=2;g.font=s+'px Lilita, sans-serif'}g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+4)})));

function ciel(T,q){return new THREE.Mesh(new THREE.SphereGeometry(1400,32,18),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:col(T.ciel[0])},b:{value:col(T.ciel[1])},s:{value:new THREE.Vector3(T.soleil[0],T.soleil[1]*.7,T.soleil[2]).normalize()},sc:{value:col(T.lune?'#e9ecff':T.soleil[3])},n:{value:q?T.nuages||0:(T.nuages||0)*.0},e:{value:T.etoiles||0},ne:{value:T.nebuleuse||0},tn:{value:T.lave?new THREE.Vector3(.3,.1,.08):T.etoiles?new THREE.Vector3(.42,.36,.6):new THREE.Vector3(1,1,1)},sol:{value:T.nuit&&!T.lune?0:1},t:temps},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 a,b,s,sc;uniform float n,e,ne,t,sol;uniform vec3 tn;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return v(p)*.5+v(p*2.03+3.)*.27+v(p*4.1+9.)*.15+v(p*8.3)*.08;}
  void main(){vec3 D=normalize(d);float y=D.y;vec3 c=mix(b,a,pow(clamp(y*1.25,0.,1.),.55));if(y<0.)c=mix(b,b*.8,clamp(-y*3.,0.,1.));
  float m=max(dot(D,s),0.);c+=sc*(pow(m,9.)*.16+pow(m,60.)*.25)*sol;c=mix(c,sc*1.25,smoothstep(.9986,.9991,m)*sol);
  if(ne>0.){vec2 q=D.xz/(abs(y)+.45)*1.6;float f=fb(q+vec2(3.,t*.004)),g=fb(q*1.7+7.);c+=vec3(.75,.2,.75)*pow(f,2.6)*1.0+vec3(.1,.45,.85)*pow(g,3.)*.9;}
  if(e>0.){vec2 q=vec2(atan(D.x,D.z)*42.,asin(D.y)*62.);vec2 i=floor(q);float r=h(i);if(r>.93){vec2 f=fract(q)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6;c+=vec3(1.)*e*smoothstep(.13*h(i+1.)+.03,0.,length(f))*(.6+.4*sin(t*2.+r*600.));}}
  if(n>0.&&y>.015){vec2 q=D.xz/(y+.12)*1.15+t*.006;float f=fb(q);float k=smoothstep(.62-n*.32,.92-n*.2,f)*smoothstep(.015,.2,y);float o=fb(q+s.xz*.18);vec3 cc=mix(vec3(1.02,1.,.98),b*.78,clamp((o-.3)*1.5,0.,1.));cc*=tn;c=mix(c,cc,k*.92);}
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`}))}
function liquide(T,taille){const[y,c1,c2]=T.eau;const m=new THREE.Mesh(new THREE.PlaneGeometry(taille,taille,1,1).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:{a:{value:col(c1)},b:{value:col(c2)},f:{value:col(T.brume[0])},fn:{value:T.brume[1]},ff:{value:T.brume[2]},l:{value:T.lave||0},s:{value:new THREE.Vector3(...T.soleil.slice(0,3)).normalize()},ci:{value:col(T.ciel[0])},t:temps},
  vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 w;uniform vec3 a,b,f,s,ci;uniform float fn,ff,l,t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 c;float d=distance(w,cameraPosition);
  if(l>.5){vec2 q=w.xz*.07;float n=v(q+t*.12)+.5*v(q*2.3-t*.1)+.25*v(q*5.);float k=smoothstep(.75,1.05,n);c=mix(b*1.25,a,k);c=mix(c,vec3(.13,.03,.02),smoothstep(1.0,1.35,n));}
  else{vec2 q=w.xz*.16;float e=.12;float n0=v(q+t*.35)+v(q*1.9-t*.28),nx=v(q+vec2(e,0.)+t*.35)+v((q+vec2(e,0.))*1.9-t*.28),nz=v(q+vec2(0.,e)+t*.35)+v((q+vec2(0.,e))*1.9-t*.28);vec3 N=normalize(vec3(n0-nx,.42,n0-nz));vec3 V=normalize(cameraPosition-w);float F=pow(1.-max(dot(N,V),0.),3.);c=mix(mix(b,a,.45+.35*n0*.6),ci*.9+.1,F*.6);vec3 H=normalize(V+s);c+=vec3(1.,.95,.85)*pow(max(dot(N,H),0.),140.)*.9;c+=smoothstep(1.62,1.75,n0)*.25;}
  c=mix(c,f,smoothstep(fn,ff,d));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`}));m.position.y=y;return m}

export class Monde{
  constructor(P,qual){
    this.P=P;this.q=qual;const id=P.def.th;const T=this.T=THEMES[id],S=this.S=new THREE.Scene();this.anim=[];this.jeter=[];this.haut=null;
    S.fog=new THREE.Fog(col(T.brume[0]),T.brume[1],T.brume[2]*(qual?1:.8));this.ciel=ciel(T,1);S.add(this.ciel);
    S.add(new THREE.HemisphereLight(T.amb[0],T.amb[1],T.amb[2]*(T.nuit?1.7:1.05)));
    const s=this.soleil=new THREE.DirectionalLight(T.soleil[3],T.soleil[4]);this.dirS=new THREE.Vector3(...T.soleil.slice(0,3)).normalize();s.position.copy(this.dirS).multiplyScalar(90);S.add(s,s.target);
    if(qual){s.castShadow=true;s.shadow.mapSize.set(2048,2048);const k=s.shadow.camera;k.left=k.bottom=-46;k.right=k.top=46;k.near=10;k.far=220;s.shadow.bias=-.0006;s.shadow.normalBias=.05}
    this.rnd=alea(P.def.nom.length*131+7);
    if(P.genre==='piste')this.piste();else this.arene();
    if(T.eau)S.add(this.eau=liquide(T,2600));
    this.boites();
  }
  mat(o){const m=new THREE.MeshStandardMaterial({roughness:.92,...o});this.jeter.push(m);return m}
  maille(pos,nor,uv,idx,colr,mat,ombre){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(nor)g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(colr)g.setAttribute('color',new THREE.Float32BufferAttribute(colr,3));if(idx)g.setIndex(idx);if(!nor)g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=!!ombre;this.S.add(m);return m}
  // bande suivant la piste ; prof(i) => liste de [d, dy], coul(i,k)
  bande(prof,mat,{uv=0,coul=null,garde=null,seg=false,ombre=false,bout=false}={}){
    const P=this.P,N=P.N,pos=[],u=[],c=[],idx=[];let L=0;
    const rang=(i,k,cv)=>{const j=i%N,q=prof(j);q.forEach(([d,dy],m)=>{pos.push(P.x[j]-P.tz[j]*d,P.y[j]+dy,P.z[j]+P.tx[j]*d);if(uv===1)u.push((d+P.hw)/(2*P.hw),i*P.pas/(P.hw*2));else if(uv===2)u.push((P.x[j]-P.tz[j]*d)/9,(P.z[j]+P.tx[j]*d)/9);else u.push(m,i);if(coul){const w=coul(cv,m,d);c.push(w.r,w.g,w.b)}});return q.length};
    if(seg){for(let i=0;i<N;i++){if(garde&&!garde(i))continue;const b=pos.length/3,n=rang(i,0,i);rang(i+1,0,i);for(let m=0;m<n-1;m++){const a=b+m;idx.push(a,a+1,a+n,a+1,a+n+1,a+n)}}}
    else{let n=0;for(let i=0;i<=N;i++)n=rang(i,0,i);for(let i=0;i<N;i++){if(garde&&!garde(i))continue;for(let m=0;m<n-1;m++){const a=i*n+m;idx.push(a,a+1,a+n,a+1,a+n+1,a+n)}}}
    return this.maille(pos,null,u,idx,coul?c:null,mat,ombre)}
  piste(){
    const P=this.P,T=this.T,N=P.N,hw=P.hw,def=P.def,vide=!!T.vide;
    const plein=i=>!P.trou[i];
    // route
    const rt=texRoute(T.route,T.rc);this.jeter.push(rt);
    const mr=this.mat({map:rt,roughness:T.route==='glace'?.25:T.route==='neon'||T.route==='etoiles'?.4:.88});if(T.route==='etoiles'||T.route==='neon'){mr.emissiveMap=rt;mr.emissive=col('#ffffff');mr.emissiveIntensity=T.route==='etoiles'?.5:.75}
    this.bande(()=>[[-hw,0],[-hw/3,0],[hw/3,0],[hw,0]],mr,{uv:1,garde:plein});
    // vibreurs
    const k1=col(T.kerb[0]),k2=col(T.kerb[1]),mk=this.mat({vertexColors:true,roughness:.6});if(T.nuit){mk.emissive=col('#ffffff');mk.emissiveIntensity=.0}
    for(const s of[-1,1])this.bande(()=>s<0?[[-hw-.55,.0],[-hw-.45,.09],[-hw+.45,.09],[-hw+.6,.01]]:[[hw-.6,.01],[hw-.45,.09],[hw+.45,.09],[hw+.55,.0]],mk,{seg:true,garde:plein,coul:i=>(i>>1)%2?k1:k2});
    // tablier des ponts et pistes suspendues
    const mt=this.mat({vertexColors:true,roughness:.8}),ct=col(vide?T.lave?'#3a2f38':id2(T):T.mc).multiplyScalar(vide?1:.7),cb=ct.clone().multiplyScalar(.6);function id2(T){return T.route==='marbre'?'#d9d0ea':'#4a35a0'}
    const tab=i=>(vide||P.pont[i])&&plein(i);
    this.bande(()=>[[hw+.55,0],[hw+.55,-.9],[hw*.6,-1.7],[-hw*.6,-1.7],[-hw-.55,-.9],[-hw-.55,0]],mt,{seg:true,garde:tab,coul:(i,m)=>m===2||m===3?cb:ct,ombre:true});
    // accotement
    const c1=col(T.sol[0]),c2=col(T.sol[1]),mel=(x,z)=>c1.clone().lerp(c2,borne((fbm(x*.045,z*.045)-.25)*1.7,0,1));
    const ts=texSol(T.route==='beton'||T.route==='neon'?'dur':['plage','desert','glacier'].includes(def.th)?'sable':'herbe');this.jeter.push(ts);const ms=this.mat({map:ts,vertexColors:true});
    if(!vide){for(const s of[-1,1]){const M=s>0?P.mgD:P.mgG;this.bande(i=>{const m=M[i];return s>0?[[hw+.4,-.05],[hw+m+.7,-.05],[hw+m+3.4,-1.9]]:[[-hw-m-3.4,-1.9],[-hw-m-.7,-.05],[-hw-.4,-.05]]},ms,{uv:2,garde:i=>!P.pont[i],coul:(i,m,d)=>{const j=i%N;return mel(P.x[j]-P.tz[j]*d,P.z[j]+P.tx[j]*d)}})}
      // fond des trous
      this.bande(()=>[[-hw-1,-3.4],[hw+1,-3.4]],T.eau||def.th==='glacier'?this.mat({color:'#2f8fc0',roughness:.15}):this.mat({color:sombre(T.sol[0],.35)}),{garde:i=>P.trou[i]});this.terrain(mel,ms)}
    this.ligne();this.murs();this.garnir();this.dangers();this.decorer(vide)}
  hauteur(x,z){// relief
    const P=this.P,T=this.T;let sw=0,sy=0,dm=1e9,mg=0;for(let i=0;i<P.N;i+=2){if(P.pont[i])continue;const dx=P.x[i]-x,dz=P.z[i]-z,d=dx*dx+dz*dz;if(d<dm){dm=d;mg=Math.max(P.mgD[i],P.mgG[i])}const w=1/((d+2)*(d+2)*(d+2));sw+=w;sy+=w*P.y[i]}
    dm=Math.sqrt(dm);const y0=sy/sw,R=P.hw+mg+2.6;const n=fbm(x*.012+3,z*.012);const col=T.haut+(n-.32)*T.amp*2+ (T.haut<-2?0:Math.max(0,(dm-R-60)/90)*T.amp*.5*n);
    const k=liss(R+1,R+(T.haut<-2?16:58),dm);return[y0-.7+(T.haut<-2?(col-y0+.7)*k:col*k+(0-y0*.35)*k*.6),dm]}
  terrain(mel,ms){const P=this.P,[a,b,c,d]=P.bb,m=190,n=this.q?144:104,W=b-a+2*m,H=d-c+2*m,pos=[],cl=[],uv=[],idx=[];this.G={a:a-m,c:c-m,W,H,n,h:new Float32Array((n+1)*(n+1))};
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=a-m+W*i/n,z=c-m+H*j/n,[y]=this.hauteur(x,z);this.G.h[j*(n+1)+i]=y;pos.push(x,y,z);uv.push(x/9,z/9);const k=mel(x,z);if(this.T.haut<-2&&y<.2)k.lerp(col(this.T.route==='beton'?'#5b6b70':'#e2c78a'),borne(.6-y*.2,0,1)*.7);cl.push(k.r,k.g,k.b)}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;idx.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}this.maille(pos,null,uv,idx,cl,ms)}
  sol(x,z){const G=this.G;if(!G)return 0;const u=borne((x-G.a)/G.W*G.n,0,G.n-.001),v=borne((z-G.c)/G.H*G.n,0,G.n-.001),i=u|0,j=v|0,f=u-i,g=v-j,n=G.n+1,h=G.h;return(h[j*n+i]*(1-f)+h[j*n+i+1]*f)*(1-g)+(h[(j+1)*n+i]*(1-f)+h[(j+1)*n+i+1]*f)*g}
  distPiste(x,z){const P=this.P;let m=1e9;for(let i=0;i<P.N;i+=2){const d=(P.x[i]-x)**2+(P.z[i]-z)**2-(P.pont[i]?0:0);if(d<m)m=d}return Math.sqrt(m)}
  inst(at,L,ombre=true){// L : [x,y,z,ry,s,(sy)]
    if(!L.length)return[];const o=at.geos(),r=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
    for(const k in o){const I=new THREE.InstancedMesh(o[k],MAT[k],L.length);L.forEach((p,i)=>{e.set(p[6]||0,p[3],p[7]||0);m.compose(new THREE.Vector3(p[0],p[1],p[2]),q.setFromEuler(e),new THREE.Vector3(p[4],p[5]||p[4],p[8]||p[4]));I.setMatrixAt(i,m)});I.castShadow=ombre&&k!=='lum'&&this.q>0;I.receiveShadow=k!=='lum';I.computeBoundingSphere();this.S.add(I);r.push(I)}return r}
  ligne(){const P=this.P,hw=P.hw,T=this.T;const td=texDepart();this.jeter.push(td);td.repeat.set(1,1);
    const m=this.maille([],null,null,null,null,this.mat({map:td,roughness:.7}));const pos=[],uv=[],idx=[];for(const[i,v]of[[-1,0],[1,1]])for(const s of[-1,1]){const p=P.pt(i,s*hw);pos.push(p.x,p.y+.03,p.z);uv.push(s>0?1:0,v)}idx.push(0,1,2,1,3,2);m.geometry.dispose();const g=m.geometry=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    // portique
    const t=new Atelier(),W=hw+1.2,a=T.kerb[0],b=T.nuit?'#22203a':'#ffffff';for(const s of[-1,1]){t.sur('mat');for(let i=0;i<5;i++)t.cyl(.42,.42,1.5,i%2?a:b,s*W,.75+i*1.5-(T.vide?.5:0),0);t.sur('metal').boule(.6,'#ffcf3a',s*W,7.9,0)}t.sur('brillant').rond(W*2+1,2.1,.5,.12,a,0,6.5,0);t.sur('lum');for(let i=0;i<9;i++)t.boule(.16,'#fff3b0',-W+i*W/4,7.65,.1);
    const G=t.groupe();const tx=toile(1024,170,(g,w,h)=>{g.fillStyle='#17151d';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(const X of[0,1])for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#fff':'#17151d';g.fillRect((X?w-170:0)+x*42.5,y*42.5,42.5,42.5)}g.font='118px Lilita, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd21f';g.fillText("JOJO'S KART",w/2,h/2+6)});this.jeter.push(tx);
    for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(W*2-.4,1.75),new THREE.MeshBasicMaterial({map:tx}));p.position.set(0,6.5,s*.27);if(s<0)p.rotation.y=PI;G.add(p)}
    const p=P.pt(1);G.position.set(p.x,p.y,p.z);G.rotation.y=p.cap;this.S.add(G)}
  murs(){const P=this.P,T=this.T,N=P.N,hw=P.hw;const L=[],E=[];const pas=2;
    const t=new Atelier(),c=T.mc,lon=P.pas*pas;const m=T.mur;
    if(m==='bois'||m==='boisr'){t.sur('mat').boite(.2,1.25,.2,sombre(c,.8),0,.6,0);t.boite(.1,.2,lon+.1,c,0,.95,lon/2);t.boite(.1,.2,lon+.1,c,0,.5,lon/2)}
    else if(m==='bambou'){t.sur('mat');for(const z of[0,lon/2])t.cyl(.1,.1,1.5,c,0,.7,z,0,0,0,7);t.cyl(.07,.07,lon+.2,clair(c,.2),0,1.1,lon/2,PI/2,0,0,7);t.cyl(.07,.07,lon+.2,clair(c,.2),0,.6,lon/2,PI/2,0,0,7)}
    else if(m==='pneus'){t.sur('mat');for(let j=0;j<3;j++)for(let i=0;i<3;i++)t.put(new THREE.TorusGeometry(.4,.19,5,9),(i+j)%3===0?c:i%2?'#f4f4f4':'#1c1a22',0,.2+i*.36,.65+j*1.32,PI/2)}
    else if(m==='rail'){t.sur('metal').boite(.12,.9,.16,'#5b6470',0,.45,0);t.boite(.08,.16,lon+.05,c,0,.85,lon/2);t.boite(.14,.12,lon+.05,c,0,.7,lon/2);t.boite(.08,.16,lon+.05,c,0,.55,lon/2)}
    else if(m==='pierre'){t.sur('mat');for(let i=0;i<3;i++)t.boule(.75,c,0,.3,.7+i*1.3,.8,.85,1,i,i*2,0,6,clair(c,.35))}
    else if(m==='glace'){t.sur('brillant').rond(.7,.95,lon*.48,.12,c,0,.45,lon*.25);t.rond(.7,1.15,lon*.48,.12,clair(c,.5),0,.5,lon*.75)}
    else if(m==='grille'){t.sur('metal');for(let i=0;i<5;i++){t.cyl(.035,.035,1.8,c,0,.9,i*lon/5,0,0,0,5);t.cone(.09,.24,c,0,1.9,i*lon/5,0,0,0,5)}t.boite(.07,.07,lon,c,0,1.55,lon/2);t.boite(.07,.07,lon,c,0,.3,lon/2);t.sur('mat').boite(.45,.3,lon+.05,'#5d596b',0,.1,lon/2)}
    else if(m==='neon'){t.sur('mat').boite(.3,.75,lon+.05,'#14142a',0,.37,lon/2);t.sur('lum').boite(.36,.12,lon+.05,c,0,.78,lon/2);t.boite(.34,.05,lon+.05,'#ff2e93',0,.4,lon/2)}
    else if(m==='sucre'){t.sur('brillant');for(let i=0;i<6;i++)t.boule(.42,['#ff4f8b','#ffffff','#5ce1ff','#ffd21f'][i%4],0,.36,(i+.5)*lon/6,1,1,1,0,0,0,7)}
    else if(m==='creneau'){t.sur('mat').boite(.8,.9,lon+.05,c,0,.45,lon/2);t.boite(.8,.6,lon*.45,clair(c,.12),0,1.15,lon*.3);t.sur('lum').boite(.84,.1,lon*.4,'#ff6a1f',0,.6,lon*.3)}
    else if(m==='or'){t.sur('metal').cyl(.08,.08,lon+.1,c,0,.95,lon/2,PI/2,0,0,7);t.sur('mat').cyl(.16,.22,.95,'#ffffff',0,.45,0,0,0,0,8);t.cyl(.16,.22,.95,'#ffffff',0,.45,lon/2,0,0,0,8);t.sur('metal').boule(.2,c,0,1.05,0)}
    else if(m==='lumiere'){t.sur('lum').boite(.18,.14,lon+.05,c,0,.7,lon/2);t.boite(.12,.08,lon+.05,'#5ce1ff',0,.35,lon/2);t.boule(.2,'#ffe14d',0,.75,0)}
    for(let i=0;i<N-1;i+=pas)for(const s of[-1,1]){if(P.vide[i]||P.trou[i]||P.trou[(i+1)%N])continue;const M=s>0?P.mgD:P.mgG,d=s*(hw+M[i]+.62),d2=s*(hw+M[(i+pas)%N]+.62),a=P.pt(i,d),b=P.pt(i+pas,d2),l=Math.hypot(b.x-a.x,b.z-a.z);if(l<lon*.3)continue;L.push([a.x,a.y-.05,a.z,Math.atan2(b.x-a.x,b.z-a.z),1,1,Math.atan2(a.y-b.y,l),0,l/lon])}
    this.inst(t,L,true);
    // plots lumineux le long du vide
    const v=new Atelier();v.sur('lum').boule(.22,'#ff5c5c',0,.2,0);const Q=[];for(let i=0;i<N;i+=2)if(P.vide[i]&&!P.trou[i])for(const s of[-1,1]){const a=P.pt(i,s*(hw+.4));Q.push([a.x,a.y,a.z,0,1])}this.inst(v,Q,false);
    // chevrons dans les virages serrés
    const f=new Atelier();f.sur('mat').cyl(.09,.09,1.6,'#4a4a55',-1,.8,0);f.cyl(.09,.09,1.6,'#4a4a55',1,.8,0);f.rond(3,1.25,.16,.08,'#17151d',0,1.85,0);f.sur('lum');for(let i=0;i<3;i++){f.boite(.2,.62,.05,'#ffd21f',-.9+i*.85,2.07,.1,0,0,.75);f.boite(.2,.62,.05,'#ffd21f',-.9+i*.85,1.63,.1,0,0,-.75)}const F=[],Gx=[];let der=-99;for(let i=0;i<N;i++){if(Math.abs(P.cu[i])<.024||i-der<6||P.vide[i]||P.trou[i]||P.pont[i])continue;der=i;const s=P.cu[i]>0?-1:1,M=s>0?P.mgD:P.mgG,a=P.pt(i,s*(hw+M[i]+1.7));(s<0?F:Gx).push([a.x,a.y-(T.vide?-.5:.1),a.z,P.cap[i]+PI+(s<0?.5:-.5),1])}
    // sens des flèches : miroir pour les virages à gauche
    this.inst(f,F,false);const g=new Atelier();g.sur('mat').cyl(.09,.09,1.6,'#4a4a55',-1,.8,0);g.cyl(.09,.09,1.6,'#4a4a55',1,.8,0);g.rond(3,1.25,.16,.08,'#17151d',0,1.85,0);g.sur('lum');for(let i=0;i<3;i++){g.boite(.2,.62,.05,'#ffd21f',-.8+i*.85,2.07,.1,0,0,-.75);g.boite(.2,.62,.05,'#ffd21f',-.8+i*.85,1.63,.1,0,0,.75)}this.inst(g,Gx,false);
    // piles des ponts
    const p=new Atelier();p.sur('mat').cyl(.7,.9,1,T.vide?T.lave?'#3a2f38':'#cfc4e6':sombre(c,.7),0,-.5,0,0,0,0,10);const H=[];for(let i=0;i<N;i++){if(!(P.pont[i]&&!T.vide||T.lave&&!P.pont[i])||i%9||P.trou[i])continue;for(const s of[-1,1]){const a=P.pt(i,s*hw*.75);if(!T.vide){let ok=true;for(let j=0;j<N;j+=1){if(Math.min((i-j+N)%N,(j-i+N)%N)<25)continue;if(Math.hypot(P.x[j]-a.x,P.z[j]-a.z)<hw+2)ok=false}if(!ok)continue}H.push([a.x,a.y-1.5,a.z,0,1,a.y+12])}}this.inst(p,H,true)}
  garnir(){const P=this.P,T=this.T,hw=P.hw,N=P.N;
    // turbos
    const tc=this.tc=texChevron('#ff5a00','#ffe95c');this.jeter.push(tc);const mt=new THREE.MeshBasicMaterial({map:tc});this.anim.push(t=>{tc.offset.y=-t*1.6%1});
    const plaque=(i0,i1,d,w,dy,mat,pas=.5,rep=1)=>{const pos=[],uv=[],idx=[];let n=0;for(let i=i0;i<=i1+1e-6;i+=pas){for(const s of[-1,1]){const p=P.pt(i,d+s*w);pos.push(p.x,p.y+(typeof dy==='function'?dy(i):dy),p.z);uv.push(s>0?1:0,(i-i0)*rep)}n++}for(let k=0;k<n-1;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}return this.maille(pos,null,uv,idx,null,mat)};
    for(const b of P.turbos){plaque(b.i,b.i+b.n*2,b.d,b.w,.05,mt,.5,.5);const p=P.pt(b.i+b.n,b.d)}
    // tremplins
    const tr=texChevron('#2f6cf0','#ffffff');this.jeter.push(tr);const mr=this.mat({map:tr,roughness:.5});for(const r of P.rampes){plaque(r.i,r.i+r.len,0,hw-.6,i=>.04+r.h*(i-r.i)/r.len,mr,.5,.5);const pos=[],idx=[];const A=P.pt(r.i,-hw+.6),B=P.pt(r.i,hw-.6),C=P.pt(r.i+r.len,-hw+.6),E=P.pt(r.i+r.len,hw-.6);for(const[p,y]of[[A,0],[C,0],[C,r.h],[B,0],[E,0],[E,r.h]])pos.push(p.x,p.y+y,p.z);idx.push(0,1,2,3,5,4,1,4,2,2,4,5,0,2,1,3,4,5);this.maille(pos,null,null,idx,null,this.mat({color:'#ffd21f',side:THREE.DoubleSide}),true)}
    // bandes de danger au bord des trous
    // flaques
    const mb=this.mat({color:'#5b3a20',roughness:.18}),mg=this.mat({color:'#c5ecff',roughness:.08,metalness:.15,transparent:true,opacity:.85});for(const f of P.flaques){if(f.type===1)plaque(f.i-f.q,f.i+f.q,0,hw-.5,.025,mg,1);else{const pos=[],idx=[];const c=P.pt(f.i,f.d);pos.push(c.x,c.y+.04,c.z);for(let k=0;k<=26;k++){const a=k/26*PI*2,r=f.r*(1+.12*Math.sin(a*3)+.08*Math.sin(a*5+1)),p=P.pt(f.i+Math.cos(a)*r*1.34/P.pas,f.d+Math.sin(a)*r);pos.push(p.x,p.y+.04,p.z);if(k)idx.push(0,k+1,k)}const m=this.maille(pos,null,null,idx,null,T===THEMES.bonbons?this.mat({color:'#7a3a1c',roughness:.12}):mb);m.material.side=THREE.DoubleSide}}}
  dangers(){this.dang=this.P.dangers.map(g=>{const m=faire(X[g.m]).groupe();const s={vache:1.15,crabe:1.05,poule:1.3,herisson:1.2,fantome:1.15,buisson:.85,cactus:.9,feu:1.1,comete:1.1}[g.m]||1;m.scale.setScalar(s);this.S.add(m);if(g.m==='sucette'||g.m==='pilon'){const o=new THREE.Mesh(new THREE.CircleGeometry(1.9,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.35,depthWrite:false}));const p=this.P.pt(g.i,g.d);o.position.set(p.x,p.y+.04,p.z);this.S.add(o)}return{g,m}})}
  libre(R,dmin,dmax,essais=400){const P=this.P,[a,b,c,d]=P.bb;let bst=null,bd=1e9;for(let e=0;e<essais;e++){const x=a-dmax+this.rnd()*(b-a+2*dmax),z=c-dmax+this.rnd()*(d-c+2*dmax),q=this.distPiste(x,z);if(q<dmin||q>dmax)continue;if((this.pris||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+R))continue;if(q<bd){bd=q;bst=[x,z]}if(e>60&&bst)break}if(bst)(this.pris||(this.pris=[])).push([bst[0],bst[1],R]);return bst}
  decorer(vide){const P=this.P,T=this.T,hw=P.hw,r=this.rnd,ql=this.q?1:.5,mgm=P.def.mg;
    // grands éléments
    const tourne=(x,z)=>{let bi=0,bd=1e9;for(let i=0;i<P.N;i+=3){const d=(P.x[i]-x)**2+(P.z[i]-z)**2;if(d<bd){bd=d;bi=i}}return Math.atan2(P.x[bi]-x,P.z[bi]-z)};
    const pris=this.pris=[];(T.unique||[]).forEach((n,k)=>{const[R,f,sp]=U[n],m=faire(f,k).groupe(this.q>0);let x,y,z,ry;const[a,b,c,d]=P.bb,cx=(a+b)/2,cz=(c+d)/2;
      if(n==='tribune'&&k<2){const i=k?P.N-16:P.N-30,s=k?1:-1,M=(s>0?P.mgD:P.mgG)[i],p=P.pt(i,s*(hw+M+8.5));x=p.x;z=p.z;y=p.y-.2;ry=Math.atan2(P.x[i]-x,P.z[i]-z);pris.push([x,z,R])}
      else if(sp==='flotte'){for(let e=0;e<200;e++){const A=r()*6.28,q=80+r()*150;x=cx+Math.cos(A)*((b-a)/2+q*.6);z=cz+Math.sin(A)*((d-c)/2+q*.6);if(this.distPiste(x,z)>hw+(n==='cargo'?38:22)&&this.sol(x,z)<T.eau[0]-1)break}y=T.eau[0]-.3;ry=r()*6;const y0=y;this.anim.push(t=>{m.position.y=y0+Math.sin(t*.9+k)*.25;m.rotation.z=Math.sin(t*.7+k)*.03})}
      else if(vide||n==='montgolfiere'){const A=k*2.1+.6,q=n.startsWith('planete')?190+k*40:n==='volcan2'?170:n==='forteresse'?60:n==='arcenciel'?120:n==='montgolfiere'?20+k*18:75;x=cx+Math.cos(A)*((b-a)/2+q);z=cz+Math.sin(A)*((d-c)/2+q);if(n==='montgolfiere'){x=cx+Math.cos(A)*((b-a)*.35+q);z=cz+Math.sin(A)*((d-c)*.35+q)}y=n==='forteresse'||n==='volcan2'?-8:n==='montgolfiere'?4+k*3:n==='templeC'?6:n==='arcenciel'?-10:n==='station'?30:20+k*14;ry=n==='forteresse'||n==='arcenciel'?Math.atan2(cx-x,cz-z):r()*6;if(n==='forteresse'){let best=0;for(let e=0;e<300;e++){const X=a+r()*(b-a),Z=c+r()*(d-c),D2=this.distPiste(X,Z);if(D2>best){best=D2;x=X;z=Z}}if(best<30){m.scale.setScalar(Math.max(.45,best/34))}}if(n==='montgolfiere'){const x0=x,y0=y;this.anim.push(t=>{m.position.y=y0+Math.sin(t*.3+k)*2.5;m.position.x=x0+Math.sin(t*.07+k*2)*10})}if(n.startsWith('planete')||n==='station')this.anim.push(t=>{m.rotation.y=t*.03})}
      else{const p=this.libre(R,hw+mgm+R+2,hw+mgm+R+(R>20?70:26),900);if(!p)return;[x,z]=p;y=this.sol(x,z)-.3;ry=tourne(x,z);if(R>20)y-=3}
      if(sp==='pales'){const t=new Atelier();for(let i=0;i<4;i++){const A=i*PI/2;t.sur('mat').dans(0,0,0,0,0,A);t.boite(.25,6,.18,'#7a4a26',0,3.2,0);t.boite(1.5,4.6,.06,'#fffaf0',.7,3.7,.05);for(let j=0;j<5;j++)t.boite(1.5,.09,.1,'#7a4a26',.7,1.6+j*1.05,.1);t.fin()}t.boule(.5,'#c2483a',0,0,.15);const pa=t.groupe();pa.position.set(0,9.6,2.7);m.add(pa);this.anim.push(t=>{pa.rotation.z=t*.7})}
      if(n==='roueeau')0;
      m.position.set(x,y,z);m.rotation.y=ry;this.S.add(m)});
    // éléments répétés
    const[a,b,c,d]=P.bb;for(const[n,nb,s0,s1,ex=0]of T.props){const L=[],but=Math.round(nb*(nb>60?ql:1)*borne(P.L/1000,1,1.45)),R=n==='mesa'?10:n==='immeuble'?4.5:1.2;const pres=ex<0;for(let e=0;e<but*14&&L.length<but;e++){let x,z;if(pres){const i=r()*P.N,s=r()<.5?-1:1,j=i|0;if(P.pont[j]||P.vide[j])continue;const M=(s>0?P.mgD:P.mgG)[j];const p=P.pt(i,s*(hw+M+1.4+Math.pow(r(),1.5)*(26+ex)));x=p.x;z=p.z;if(this.distPiste(x,z)<hw+Math.min(M,mgm)+1.2)continue}else{const m=n==='immeuble'?45:120;x=a-m+r()*(b-a+2*m);z=c-m+r()*(d-c+2*m);const q=this.distPiste(x,z);if(q<hw+mgm+1.5+R*s1+ex*.5||q>hw+95+(n==='mesa'?60:0))continue;if(q>45&&r()<.45)continue}
        if(pris.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]))continue;const y=this.sol(x,z);if(T.eau&&y<T.eau[0]+.5&&!(n==='rocher'&&r()<.3))continue;const s=s0+r()*(s1-s0);if(n==='immeuble'||n==='container'||n==='mesa')pris.push([x,z,R*s*(n==='mesa'?.9:1.1)]);L.push([x,y-(n==='mesa'?3.5*s:.12),z,n==='container'?Math.round(r()*2)*PI/2:n==='immeuble'?Math.round(r()*4)*PI/2:r()*6.28,s,n==='immeuble'?s*(.6+r()*1.3):0])}
      this.inst(faire(D[n]),L,!['coquelicot','ble','fougere','coquillage','tournesol'].includes(n))}
    for(const[n,nb,s0,s1]of T.flot||[]){const L=[];for(let e=0;e<nb*8&&L.length<nb*ql;e++){const m=130,x=a-m+r()*(b-a+2*m),z=c-m+r()*(d-c+2*m),q=this.distPiste(x,z),s=s0+Math.pow(r(),1.6)*(s1-s0);let y=n==='roche'?-7.3:n==='nuage'?-9+r()*8:-14+r()*40;if(n!=='roche'&&n!=='nuage'&&q<hw+8+s*2)continue;if(n==='nuage'&&q<hw+3+s*3)y=-13-r()*6;if(n==='nuage'&&r()<.12&&q>45)y=14+r()*18;if(n==='ile'){if(q<hw+14)continue;y=-2+r()*12}L.push([x,y,z,r()*6.28,s,0,n==='asteroide'?r()*6:0,0])}this.inst(faire(D[n]),L,false)}
    // panneaux publicitaires
    if(!vide){const pb=new Atelier();pb.sur('metal').cyl(.12,.12,3,'#5b6470',-3,1.5,-.1);pb.cyl(.12,.12,3,'#5b6470',3,1.5,-.1);pb.sur('mat').rond(8,2.8,.2,.08,'#2b2a35',0,3.2,-.12);const L=[];let k=0;for(let e=0;e<60&&k<6;e++){const i=30+Math.floor(r()*(P.N-60)),s=r()<.5?-1:1,M=(s>0?P.mgD:P.mgG)[i];if(P.pont[i]||Math.abs(P.cu[i])>.018)continue;const p=P.pt(i,s*(hw+M+3));if(this.distPiste(p.x,p.z)<hw+Math.min(M,mgm)+2.4)continue;if(pris.some(q=>Math.hypot(q[0]-p.x,q[1]-p.z)<q[2]+4))continue;pris.push([p.x,p.z,5]);const ry=P.cap[i]+PI-s*.6;const g=new THREE.Mesh(new THREE.PlaneGeometry(7.6,2.4),new THREE.MeshLambertMaterial({map:pubs()[k%6],emissive:'#ffffff',emissiveMap:pubs()[k%6],emissiveIntensity:T.nuit?.7:.15}));const y=p.y-.8;const fx=Math.sin(ry+PI*0),fz=Math.cos(ry);g.position.set(p.x+fx*0,y+3.2,p.z);g.rotation.y=ry;g.translateZ(.02);this.S.add(g);L.push([p.x,y,p.z,ry,1]);k++}this.inst(pb,L,true)}
  }
  arene(){const P=this.P,T=this.T,Tt=P.T,id=P.def.id==='podium'?'village':P.def.id;const rt=texRoute(T.route,T.rc);this.jeter.push(rt);rt.repeat.set(Tt/7,Tt/7);const mr=this.mat({map:rt,roughness:id==='banquise'?.22:.85});if(id==='toits'){mr.emissiveMap=rt;mr.emissive=col('#fff');mr.emissiveIntensity=.35}
    const g=new THREE.Mesh(new THREE.PlaneGeometry(Tt*2,Tt*2).rotateX(-PI/2),mr);g.receiveShadow=true;this.S.add(g);
    const bl=new Atelier();const c=id==='village'?'#b99a6b':id==='banquise'?'#8fc9ea':'#3a3c66';
    for(const b of P.blocs)if(b.m==='plate'){bl.sur('mat').boite(b.w,b.h,b.d,c,b.x,b.h/2-.01,b.z);bl.boite(b.w-.6,.04,b.d-.6,clair(c,.35),b.x,b.h,b.z);if(id==='toits'){bl.sur('lum').boite(b.w+.1,.15,.1,'#14e0ff',b.x,b.h-.1,b.z+b.d/2);bl.boite(b.w+.1,.15,.1,'#14e0ff',b.x,b.h-.1,b.z-b.d/2)}}
    this.S.add(bl.groupe());
    const tr=texChevron(id==='village'?'#c2483a':id==='banquise'?'#2f8fe0':'#ff2e93','#ffffff');this.jeter.push(tr);const mp=this.mat({map:tr,roughness:.6});for(const p of P.pentes){const X=(u,l)=>[p.x+p.vx*u+p.vz*l,p.z+p.vz*u-p.vx*l],A=X(p.L/2,-p.l/2),B=X(p.L/2,p.l/2),C=X(-p.L/2,-p.l/2),E=X(-p.L/2,p.l/2);const y=p.h;const m=this.maille([A[0],.02,A[1],B[0],.02,B[1],C[0],y,C[1],E[0],y,E[1]],null,[0,0,1,0,0,3,1,3],[0,1,2,1,3,2,0,2,1,1,2,3],null,mp);m.geometry.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));this.maille([A[0],0,A[1],C[0],0,C[1],C[0],y,C[1],B[0],0,B[1],E[0],0,E[1],E[0],y,E[1]],null,null,[0,1,2,0,2,1,3,4,5,3,5,4],null,this.mat({color:c}),true)}
    const pose=(f,x,z,ry=0,s=1,y=0,sy)=>{const m=faire(f).groupe();m.position.set(x,y,z);m.rotation.y=ry;m.scale.set(s,sy||s,s);this.S.add(m);return m};
    for(const b of P.blocs){if(b.m==='fontaine')pose(t=>{t.sur('mat').cyl(2.7,3,1.1,'#d9cdb4',0,.5,0,0,0,0,20);t.cyl(.5,.7,4,'#e8dfcb',0,2.5,0);t.cyl(1.5,.5,.6,'#d9cdb4',0,4,0,0,0,0,16);t.sur('brillant').cyl(2.4,2.4,.1,'#3fc0e0',0,1.06,0,0,0,0,20);t.cyl(1.3,1.3,.1,'#3fc0e0',0,4.3,0);t.sur('metal').boule(.5,'#ffcf3a',0,5,0)},b.x,b.z,0,1,3);
      if(b.m==='maison')pose(t=>{const k=b.x*b.z>0?'#f2c89a':'#a9c7e0';t.sur('mat').boite(9,6,9,k,0,3,0);t.cone(7.4,4,'#b8442f',0,8,0,0,PI/4,0,4);for(let a=0;a<4;a++){const S=Math.sin(a*PI/2),C=Math.cos(a*PI/2);t.boite(1.5,2.5,.12,'#6b3d22',S*4.52,1.25,C*4.52,0,a*PI/2);for(const u of[-2.6,2.6]){t.boite(1.4,1.4,.12,'#8fd3f5',S*4.52+C*u,3.6,C*4.52-S*u,0,a*PI/2);t.boite(1.7,.3,.4,'#e5342b',S*4.6+C*u,2.75,C*4.6-S*u,0,a*PI/2)}}},b.x,b.z);
      if(b.m==='etal')pose(t=>{t.sur('mat').boite(3,1.2,7,'#a5713f',0,.6,0);const r=alea(4),c=['#e5342b','#ff9d2e','#7ac74f','#ffd21f'];for(let i=0;i<30;i++)t.boule(.3,c[(i/8)|0],r()*2.2-1.1,1.35,((i/8)|0)*1.7-2.6+r()*1.2,1,1,1,0,0,0,8);for(let i=0;i<7;i++)t.boite(3.6,.12,1,i%2?'#fff':'#e5342b',0,3.4,-3+i,0,0,.16);for(const x of[-1.4,1.4])for(const z of[-3.3,3.3])t.cyl(.08,.08,3.4,'#7a4a26',x,1.7,z)},b.x,b.z,b.w>b.d?PI/2:0);
      if(b.m==='glacon')pose(t=>{t.sur('brillant').rond(6,5,6,.6,'#9fdcf7',0,2.5,0);t.rond(4,2,4,.5,'#d9f4ff',.4,5.6,.2,0,.4)},b.x,b.z);if(b.m==='igloo')pose(U.igloo[1],b.x,b.z,0,1.15);
      if(b.m==='clim')pose(t=>{t.sur('metal').rond(6,3.4,12,.2,'#6b6f92',0,1.7,0);t.sur('mat');for(const z of[-3.5,0,3.5])t.cyl(1.3,1.3,.1,'#17172e',0,3.45,z,0,0,0,18);t.sur('lum').boite(6.1,.15,12.1,'#ff2e93',0,.5,0)},b.x,b.z);if(b.m==='pub')pose(t=>{t.sur('mat').boite(5,7,5,'#1b1b34',0,3.5,0);t.sur('lum');for(let a=0;a<4;a++){const S=Math.sin(a*PI/2),C=Math.cos(a*PI/2);t.boite(4,1,.1,['#ff2e93','#14e0ff','#ffe14d','#8a6bff'][a],S*2.55,5,C*2.55,0,a*PI/2);t.boite(3,.5,.1,'#ffffff',S*2.55,3.6,C*2.55,0,a*PI/2)}},b.x,b.z)}
    // bordure
    if(!P.ouvert){const t=new Atelier();if(id==='village'){t.sur('mat').boite(.6,1.2,4,'#d9cdb4',0,.6,2);t.boite(.8,.2,4,'#c2483a',0,1.3,2)}else{t.sur('brillant').rond(1,1.4,3.9,.2,'#bfe8ff',0,.6,2)}const L=[];for(let i=0;i<Tt*2/4;i++){const u=-Tt+i*4;L.push([Tt+.4,0,u,0,1],[-Tt-.4,0,u,0,1],[u,0,Tt+.4,PI/2,1],[u,0,-Tt-.4,PI/2,1])}this.inst(t,L);
      const r=this.rnd,Q=[];const n=id==='village'?'arbre':'sapinN';for(let i=0;i<90;i++){const a=r()*6.28,q=Tt*1.5+r()*60;Q.push([Math.cos(a)*q,-.2,Math.sin(a)*q,r()*6,1+r()*.9])}const f=new THREE.Mesh(new THREE.CircleGeometry(id==='village'?700:118,48).rotateX(-PI/2),this.mat({color:id==='village'?'#7fbf4a':'#f4fbff'}));f.position.y=-.12;f.receiveShadow=true;this.S.add(f);this.inst(faire(D[n]),Q);if(id==='village')for(let i=0;i<4;i++){const s=pose(U.tribune[1],Math.sin(i*PI/2)*(Tt+9),Math.cos(i*PI/2)*(Tt+9),i*PI/2+PI)}}
    else{const t=new Atelier();t.sur('mat').boite(Tt*2+2,40,Tt*2+2,'#1b1b34',0,-20.1,0);t.sur('lum');for(const s of[-1,1]){t.boite(Tt*2+2.2,.25,.3,'#ff2e93',0,-.05,s*(Tt+1));t.boite(.3,.25,Tt*2+2.2,'#14e0ff',s*(Tt+1),-.05,0)}this.S.add(t.groupe(false));const r=this.rnd,L=[];for(let i=0;i<110;i++){const a=r()*6.28,q=Tt*1.9+r()*150;L.push([Math.cos(a)*q,-40,Math.sin(a)*q,Math.round(r()*4)*PI/2,1.2+r(),2+r()*1.6])}this.inst(faire(D.immeuble),L,false)}
    const tc=texChevron('#ff5a00','#ffe95c');this.jeter.push(tc);const mt=new THREE.MeshBasicMaterial({map:tc});this.anim.push(t=>{tc.offset.y=-t*1.6%1});for(const b of P.turbos){const m=new THREE.Mesh(new THREE.PlaneGeometry(5,6).rotateX(-PI/2).rotateY(PI),mt);m.position.set(b.x,.05,b.z);m.rotation.y=b.cap;this.S.add(m)}this.dang=[]}
  boites(){this.IB=[];this.IP=this.P.pieces&&this.P.pieces.length?this.inst(faire(O.piece),this.P.pieces.map(b=>[b.x,b.y+.8,b.z,0,1.15]),true):[];for(const i of this.IP)i.frustumCulled=false;if(!this.P.boites.length)return;const t=new Atelier();t.sur('brillant').rond(1.25,1.25,1.25,.16,'#7b3ff2',0,0,0);t.sur('lum').boite(1.3,1.3,.26,'#ffe14d',0,0,0);t.boite(.26,1.3,1.3,'#ffe14d',0,0,0);for(const s of[-1,1])t.tore(.24,.075,'#ffe14d',s*.24,.78,0,0,0,s*.6);t.boule(.12,'#ffffff',0,.7,0);
    this.IB=this.inst(t,this.P.boites.map(b=>[b.x,b.y+1.15,b.z,0,1]),true);for(const i of this.IB){i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);i.frustumCulled=false}
    const o=new THREE.InstancedMesh(new THREE.CircleGeometry(.75,16).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.28,depthWrite:false}),this.P.boites.length);const m=new THREE.Matrix4();this.P.boites.forEach((b,i)=>o.setMatrixAt(i,m.makeTranslation(b.x,b.y+.03,b.z)));this.S.add(o)}
  maj(t,course,cible,cam){temps.value=t;for(const f of this.anim)f(t);this.ciel.position.copy(cam.position);if(this.eau){this.eau.position.x=cam.position.x;this.eau.position.z=cam.position.z}
    if(cible){this.soleil.target.position.copy(cible);this.soleil.position.copy(cible).addScaledVector(this.dirS,95)}
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();this.P.boites.forEach((b,i)=>{const k=b.t>0?(b.t<.4?1-b.t/.4:0.0001):1;e.set(.25,t*1.6+i*.5,0);m.compose(v.set(b.x,b.y+1.2+Math.sin(t*2.4+i)*.14,b.z),q.setFromEuler(e),s.setScalar(k));for(const I of this.IB)I.setMatrixAt(i,m)});for(const I of this.IB)I.instanceMatrix.needsUpdate=true;
    if(this.IP.length){this.P.pieces.forEach((b,i)=>{e.set(0,t*2.6+b.i*.35+b.d,0);m.compose(v.set(b.x,b.y+.85,b.z),q.setFromEuler(e),s.setScalar(b.t>0?.0001:1.15));for(const I of this.IP)I.setMatrixAt(i,m)});for(const I of this.IP)I.instanceMatrix.needsUpdate=true}
    const ct=course?course.t:t;for(const{g,m}of this.dang){const p=this.P.danger(g,ct);m.position.set(p.x,p.y,p.z);m.rotation.y=p.cap;if(g.m==='gomme'||g.m==='rocher'||g.m==='meteore'||g.m==='buisson'){m.rotation.z=0;m.children.forEach(c=>{c.position.y=0});m.rotation.x=0;m.position.y+=Math.abs(Math.sin(ct*4+g.ph))*(g.m==='gomme'?1:.25)}else if(g.k==='cross')m.position.y+=Math.abs(Math.sin(ct*7+g.ph))*.16+(g.m==='fantome'||g.m==='montgolfiere'?.4+Math.sin(ct*2)*.2:0);if(g.k==='traffic')m.visible=!this.P.trou[Math.floor((g.i+ct*4.2)%this.P.N)]}}
  detruire(){this.S.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();if(o.material&&!Object.values(MAT).includes(o.material))o.material.dispose()});for(const j of this.jeter)j.dispose()}
}
