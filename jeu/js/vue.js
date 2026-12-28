// Affichage de la course : karts, effets, caméra
import * as THREE from 'three';
import {PILOTES,OBJETS} from './data.js';
import {faitPilote} from './pilotes.js';
import {faitVehicule} from './vehicules.js';
import {Atelier,finesse} from './modele.js';
import {O,faire} from './objets3d.js';
import {ecart,borne} from './piste.js';
import {ORBITE} from './sim.js';
const V3=THREE.Vector3,PI=Math.PI;
export const ETIN=['#ffffff','#ffe14d','#ff4fa3','#3df0d0'];

export function faitKart(p,v){const P=PILOTES[p],g=faitVehicule(v,P.c,P.a),u=g.userData,pl=faitPilote(p),s=u.siege;pl.position.set(s[2]||0,s[0],s[1]);pl.scale.setScalar(.92);u.caisse.add(pl);u.pilote=pl;u.tete=pl.userData.tete;return g}

class Parts{ // particules
  constructor(S,n){this.n=n;this.i=0;const g=this.g=new THREE.BufferGeometry();this.p=new Float32Array(n*3).fill(-999);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.v=new Float32Array(n*3);this.l=new Float32Array(n);this.L=new Float32Array(n);this.gr=new Float32Array(n);this.s0=new Float32Array(n);this.s1=new Float32Array(n);this.a0=new Float32Array(n);
    for(const[k,a,m]of[['position',this.p,3],['col',this.c,4],['t',this.s,1]]){const b=new THREE.BufferAttribute(a,m);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 col;attribute float t;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(t*h/-p.z,160.);c.a*=smoothstep(.8,3.6,-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.35,d);if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);\n#include <colorspace_fragment>\n}'});
    this.o=new THREE.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=5;S.add(this.o);this.k=new THREE.Color()}
  mets(x,y,z,vx,vy,vz,c,vie,s0,s1,al=1,gr=0){const i=this.i=(this.i+1)%this.n;this.p.set([x,y,z],i*3);this.v.set([vx,vy,vz],i*3);this.k.set(c);this.c.set([this.k.r,this.k.g,this.k.b,al],i*4);this.a0[i]=al;this.l[i]=this.L[i]=vie;this.s0[i]=s0;this.s1[i]=s1;this.gr[i]=gr}
  maj(dt){const{p,v,l,L,s,c}=this;for(let i=0;i<this.n;i++){if(l[i]<=0)continue;l[i]-=dt;if(l[i]<=0){p[i*3+1]=-999;s[i]=0;continue}const u=1-l[i]/L[i];v[i*3+1]-=this.gr[i]*dt;p[i*3]+=v[i*3]*dt;p[i*3+1]+=v[i*3+1]*dt;p[i*3+2]+=v[i*3+2]*dt;s[i]=this.s0[i]+(this.s1[i]-this.s0[i])*u;c[i*4+3]=this.a0[i]*(1-u*u)}for(const k of['position','col','t'])this.g.attributes[k].needsUpdate=true}
}
const AMB={petales:[90,['#ffd3e8','#ffffff','#ffb3c8'],.22,-.6,1.4],pollen:[70,['#fff3a8','#ffffff'],.13,-.15,.8],confettis:[90,['#ff5c5c','#5cd6ff','#ffe14d','#7bff8a'],.2,-1.2,1.5],sable:[110,['#ffe0b0','#f0c080'],.16,-.1,9],feuilles:[130,['#e0601c','#ffb02e','#b8431c'],.3,-1.3,2.4],neige:[320,['#ffffff'],.2,-2.4,2],lucioles:[90,['#ffe14d','#ffb84a'],.16,.05,.6],braisesV:[90,['#8dff6a','#b98aff'],.17,.25,.7],cendres:[120,['#ff8a3a','#6b5a50'],.16,-.5,1.5],pluie:[260,['#8fb8ff','#ff9be8'],.1,-26,3],sucre:[130,['#ffffff','#ffc2dd','#c9ecff'],.18,-1,1],braises:[190,['#ff8a1f','#ffd23f'],.18,1.6,1.4],etincelles:[150,['#ffffff','#ffe14d','#ff9be8','#5ce1ff'],.2,.05,.5]};

export class Vue{
  constructor(monde,course,rendu,o){
    this.M=monde;this.C=course;this.S=monde.S;this.o=o;this.t=0;this.r=rendu;this.cam=new THREE.PerspectiveCamera(62,1,.25,3000);this.parts=new Parts(this.S,o.vr?450:o.q>1?2600:o.q?1400:700);this.secou=0;this.K=[];this.tirs=new Map();this.pieges=new Map();
    const bg=new THREE.SphereGeometry(1,24,16);this.mb=new THREE.MeshStandardMaterial({color:'#bff0ff',transparent:true,opacity:.32,roughness:.05,metalness:.2,depthWrite:false});this.md=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending});this.mf=new THREE.MeshBasicMaterial({color:'#ffb52e',transparent:true,opacity:.9});
    const om=new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:o.q?.18:.38,depthWrite:false}),og=new THREE.CircleGeometry(1.25,20).rotateX(-PI/2),fl=new THREE.ConeGeometry(.16,.9,8,1).translate(0,.45,0).rotateX(-PI/2);
    finesse(o.vr?.6:o.q>1?1.35:1);
    for(const k of course.karts){const g=faitKart(k.pil,k.veh),x=new THREE.Group();const it=new THREE.Group();it.add(g);x.add(it);this.S.add(x);const b=new THREE.Mesh(bg,this.mb);b.scale.setScalar(1.95);b.position.y=.95;b.visible=false;x.add(b);const d=new THREE.Mesh(bg,this.md);d.scale.setScalar(1.8);d.position.y=.9;d.visible=false;x.add(d);const om1=new THREE.Mesh(og,om);om1.position.y=.05;om1.scale.z=1.25;this.S.add(om1);const F=g.userData.ech.map(e=>{const f=new THREE.Mesh(fl,this.mf);f.position.set(...e);f.visible=false;g.add(f);return f});
      const kv={k,x,it,g,b,d,om:om1,F,u:g.userData,ro:0,ta:0,ro2:0,an:0,y:k.y,sm:0};if(course.mode==='bataille'){kv.bal=[0,1,2].map(i=>{const t=new Atelier();t.sur('brillant').boule(.42,PILOTES[k.pil].c,0,0,0,1,1.15,1);t.cone(.1,.14,PILOTES[k.pil].c,0,-.52,0);t.sur('mat').tube([0,-.55,0],[0,-1.5,.0],.015,'#ffffff');const m=t.groupe();m.position.set((i-1)*.62,2.75+(i===1?.25:0),-.7);x.add(m);return m})}if(k.loin&&k.hum){const c=document.createElement('canvas');c.width=384;c.height=96;const q=c.getContext('2d');q.font='54px Lilita, sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineWidth=12;q.lineJoin='round';q.strokeStyle='#16142b';q.strokeText(k.nom,192,48,360);q.fillStyle='#ffd21f';q.fillText(k.nom,192,48,360);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false}));s.scale.set(3.6,.9,1);s.position.y=course.mode==='bataille'?4.3:3.1;s.renderOrder=9;x.add(s);kv.et=s}
      this.K.push(kv)}
    this.moi=this.K.find(q=>q.k===course.moi)||this.K[0];this.fus=null;this.pos=new V3();this.reg=new V3();this.camInit=false;this.fov=62;this.amb();this.mode='jeu';
  }
  amb(){const a=AMB[this.M.T.part];if(!a)return;const n=Math.round(a[0]*(this.o.vr?.35:this.o.q>1?1.8:this.o.q?1:.5)),p=new Float32Array(n*3),c=new Float32Array(n*3),k=new THREE.Color();for(let i=0;i<n;i++){p.set([(Math.random()-.5)*80,Math.random()*28,(Math.random()-.5)*80],i*3);k.set(a[1][i%a[1].length]);c.set([k.r,k.g,k.b],i*3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const pl=this.M.T.part==='pluie';this.A=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600},s:{value:a[2]*(pl?5:1)}},vertexShader:'attribute vec3 color;varying vec3 c;uniform float h,s;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(s*h/-p.z,1.,60.);gl_Position=projectionMatrix*p;}',fragmentShader:pl?'varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.05,.0,abs(q.x))*smoothstep(.5,.1,abs(q.y));if(a<.02)discard;gl_FragColor=vec4(c,a*.55);}':'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.5,d);if(a<.02)discard;gl_FragColor=vec4(c,a*.85);}'}));this.A.frustumCulled=false;this.Av=a;this.S.add(this.A)}
  taille(w,h){this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.parts.m.uniforms.h.value=h*.9;if(this.A)this.A.material.uniforms.h.value=h*.9}
  evt(e){const P=this.parts,k=e.k,R=()=>Math.random()-.5;const mien=k&&k===this.C.moi;
    if(e.t==='caisse'){for(let i=0;i<16;i++)P.mets(e.b.x,e.b.y+1.2,e.b.z,R()*9,2+Math.random()*5,R()*9,['#7b3ff2','#ffe14d','#ffffff'][i%3],.6,.32,.05,1,12)}
    if(e.t==='touche'){for(let i=0;i<14;i++)P.mets(k.x,k.y+1,k.z,R()*10,3+Math.random()*5,R()*10,i%2?'#ffffff':'#ffe14d',.6,.3,.05,1,14);if(mien)this.secou=.5}
    if(e.t==='mur'&&e.imp>6){for(let i=0;i<8;i++)P.mets(k.x,k.y+.5,k.z,R()*7,2+Math.random()*3,R()*7,'#ffd98a',.4,.18,.03,1,14);if(mien)this.secou=Math.min(.4,e.imp*.02)}
    if(e.t==='choc'){for(let i=0;i<8;i++)P.mets((k.x+e.q.x)/2,k.y+.7,(k.z+e.q.z)/2,R()*7,2+Math.random()*3,R()*7,'#fff3a8',.35,.2,.03,1,10)}
    if(e.t==='boum'){for(let i=0;i<70;i++)P.mets(e.x,e.y+.6,e.z,R()*22,2+Math.random()*13,R()*22,['#ff4f8b','#5ce1ff','#ffd21f','#7bff8a','#ffffff'][i%5],1.3,.38,.12,1,15);for(let i=0;i<14;i++)P.mets(e.x,e.y+1,e.z,R()*10,Math.random()*5,R()*10,'#fff0d8',.6,1.4,3.4,.6);const m=this.C.moi;if(m&&Math.hypot(m.x-e.x,m.z-e.z)<30)this.secou=.5}
    if(e.t==='turbo'){const c=e.src==='mini'?'#ffe14d':'#ff8a1f';for(let i=0;i<12;i++)P.mets(k.x-Math.sin(k.cap)*1.4,k.y+.5,k.z-Math.cos(k.cap)*1.4,R()*6,Math.random()*3,R()*6,c,.4,.4,.05,1)}
    if(e.t==='pose'){for(let i=0;i<9;i++)P.mets(k.x+R()*1.6,k.y+.1,k.z+R()*1.6,R()*5,.6+Math.random(),R()*5,this.poussiere(k),.6,.4,1.1,.5);if(mien&&e.f>7)this.secou=.16;const q=this.K.find(q=>q.k===k);if(q)q.sq=.3}
    if(e.t==='chute'&&this.M.T.eau){for(let i=0;i<30;i++)P.mets(k.x+R()*2,Math.max(k.y,this.M.T.eau[0]),k.z+R()*2,R()*7,5+Math.random()*9,R()*7,this.M.T.lave?'#ff8a1f':'#dff6ff',1,.45,.1,1,16)}
    if(e.t==='pop'){for(let i=0;i<20;i++)P.mets(k.x+R()*2,k.y+1+R()*2,k.z+R()*2,R()*8,R()*8,R()*8,'#bff0ff',.5,.25,.05,1)}
    if(e.t==='plouf'||e.t==='rebond'){for(let i=0;i<8;i++)P.mets(e.x,e.y,e.z,R()*7,Math.random()*4,R()*7,'#ffffff',.4,.25,.05,1,10)}
    if(e.t==='piece'){for(let i=0;i<5;i++)P.mets(e.b.x+R(),e.b.y+1,e.b.z+R(),R()*4,2+Math.random()*3,R()*4,i%2?'#ffd21f':'#fff6c0',.4,.22,.04,1,6)}
    if(e.t==='perte'){for(let i=0;i<e.n*5;i++)P.mets(k.x,k.y+1.2,k.z,R()*11,4+Math.random()*5,R()*11,i%3?'#ffc21f':'#fff0a0',.9,.34,.2,1,15)}
    if(e.t==='onde'){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.12,8,40).rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#8ff3ff',transparent:true,depthWrite:false}));m.position.set(k.x,k.y+.8,k.z);this.S.add(m);(this.on=this.on||[]).push({m,u:0});if(mien)this.secou=.3}
    if(e.t==='vole'||e.t==='bloque'){for(let i=0;i<16;i++)P.mets(k.x+R()*2,k.y+1+R(),k.z+R()*2,R()*7,2+Math.random()*3,R()*7,e.t==='vole'?(i%2?'#1c1f3a':'#ffffff'):'#ffe14d',.7,.3,.05,1,8)}
    if(e.t==='utilise'&&(e.o==='cape'||e.o==='geant'||e.o==='pie')||e.t==='finobjet'){for(let i=0;i<22;i++)P.mets(k.x+R()*2.4,k.y+.5+Math.random()*1.6,k.z+R()*2.4,R()*5,1+Math.random()*2,R()*5,(e.o==='geant'?['#ff5fa8','#ffffff']:['#a98bff','#ffffff'])[i%2],.7,.5,.1,.9)}
    if(e.t==='utilise'&&e.o==='ressort'){for(let i=0;i<14;i++)P.mets(k.x+R(),k.y,k.z+R(),R()*9,1,R()*9,'#1fb98a',.5,.35,.1,1)}
    if(e.t==='elimine'){for(let i=0;i<40;i++)P.mets(k.x,k.y+1,k.z,R()*12,Math.random()*9,R()*12,PILOTES[k.pil].c,1,.5,.1,1,10)}
    if(e.t==='arrivee'){const p=this.M.P.pt(1);for(const s of[-1,1])for(let i=0;i<50;i++)P.mets(p.x+R()*3-Math.cos(p.cap)*s*8,p.y+5,p.z+R()*3+Math.sin(p.cap)*s*8,R()*9,6+Math.random()*7,R()*9,['#ff4f8b','#5ce1ff','#ffd21f','#7bff8a'][i%4],2.2,.34,.2,1,7)}
  }
  modele(n){this.mods=this.mods||{};if(!this.mods[n])this.mods[n]=faire(O[n]).groupe();return this.mods[n].clone()}
  voile(q,op){if(q.op===op)return;q.op=op;if(!this.mg){this.mg={}}let m=null;if(op<1)m=this.mg[op]||(this.mg[op]=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:false,emissive:'#6f45e8',emissiveIntensity:.35}));q.it.traverse(o=>{if(!o.isMesh||q.F.includes(o))return;if(m){if(!o.userData.m0){o.userData.m0=o.material;o.userData.cs=o.castShadow}o.material=m;o.castShadow=false}else if(o.userData.m0){o.material=o.userData.m0;o.castShadow=o.userData.cs;o.userData.m0=null}})}
  poussiere(k){return k.s==='glace'?'#ffffff':k.s==='boue'?'#5b3a20':k.s==='herbe'?this.M.T.sol[0]:'#d8d4cc'}
  maj(dt,pause){const C=this.C,t=this.t+=dt,P=this.parts,R=()=>Math.random()-.5;
    for(const q of this.K){const k=q.k,u=q.u;q.x.visible=!k.mort&&!(k.chute>0&&k.chute<.4);q.om.visible=q.x.visible&&k.s!=='vide';
      q.x.position.set(k.x,k.y,k.z);q.om.position.set(k.x,k.gy+.06,k.z);q.om.rotation.y=k.cap;const s=k.taille;q.x.scale.setScalar(s);q.om.scale.set(s,1,s*1.25);
      let pente=0,dev=0;if(k.sol){const M=this.M.P;if(M.genre==='piste'){const i=Math.floor(k.i)%M.N;pente=M.pe[i]*Math.cos(k.cap-M.cap[i]);dev=M.pe[i]*Math.sin(k.cap-M.cap[i]);for(const r of M.rampes){const e=(k.i-r.i+M.N)%M.N;if(e<=r.len)pente+=r.h/(r.len*M.pas)*Math.cos(k.cap-M.cap[i])}}else{const f=1.2;pente=(M.h(k.x+Math.sin(k.cap)*f,k.z+Math.cos(k.cap)*f)-M.h(k.x-Math.sin(k.cap)*f,k.z-Math.cos(k.cap)*f))/(2*f);if(Math.abs(pente)>.5)pente=0}}else pente=borne(k.vy/22,-.5,.4);
      q.ta+=(Math.atan(pente)-q.ta)*Math.min(1,dt*(k.sol?12:4));
      const moto=u.moto;const inc=k.dir*borne(k.v/22,0,1)*(moto?.42:.0)+(k.der?k.der*(moto?.22:-.1):0)-(moto?0:k.dir*.06);q.ro+=(inc-q.ro)*Math.min(1,dt*8);
      q.an+=((k.der?-k.der*(.34+.16*k.dir*k.der):0)-q.an)*Math.min(1,dt*8);let ry=q.an;if(k.spin>0){const f=1-k.spin/k.spinT;ry+=(k.spinK==='explose'?2:k.spinK==='cale'?0:k.spinK==='neige'?1.5:3)*PI*2*(1-(1-f)*(1-f))*(k.spinK==='glisse'?1:.67)}
      let rx=-q.ta,rz=q.ro+Math.atan(dev)*.8;if(k.spinK==='explose'&&k.spin>0)rx-=(1-k.spin/k.spinT)*PI*2;if(k.fig){const f=borne(k.figT/.5,0,1);if(k.n%2)rz+=f*PI*2;else ry+=f*PI*2}
      q.x.rotation.y=k.cap;q.it.rotation.set(rx,ry,rz,'YXZ');q.sq=(q.sq||0)*Math.exp(-dt*9);const vib=k.sol&&Math.abs(k.v)>3?(k.s==='herbe'?.05:.012)*Math.sin(t*47+k.n*3):k.freq>.2&&C.t<0?.012*Math.sin(t*60):0;q.it.position.y=(u.flotte?u.flotte+Math.sin(t*3+k.n)*.07:0)+vib+(k.boost>0?0:0);q.it.scale.set(1+q.sq*.35,1-q.sq,1+q.sq*.35);
      if(k.boost>0)q.it.rotation.x-=.07*Math.min(1,k.boost*3);
      q.sm+=(k.dir-q.sm)*Math.min(1,dt*10);const rot=k.v*dt;for(const w of u.roues){w.m.rotation.x+=rot/w.r*(k.spin>0?.3:1);if(w.dir)w.p.rotation.y=-q.sm*.42*(k.v<-.5?1:1)}
      u.tete.rotation.y=-q.sm*.45+(k===C.moi&&this.arr?PI*.8:0);u.tete.rotation.z=q.sm*.12;u.pilote.rotation.z=-q.sm*.09;u.pilote.position.y=u.siege[0]+(k.v>3?Math.abs(Math.sin(t*9+k.n))*.012:0);
      if(k.fini&&k.rang<4||C.joie===k)u.tete.position.y=(u.tete.userData.y??(u.tete.userData.y=u.tete.position.y))+Math.abs(Math.sin(t*8))*.06;
      const bo=k.boost>0||k.star>0;q.F.forEach((f,i)=>{f.visible=bo&&k.spin<=0;if(bo){const z=.9+Math.random()*.7+(k.star>0?.3:0);f.scale.set(1.2,1.2,z)}});
      q.b.visible=k.bulle>0&&(k.bulle>2||Math.sin(t*20)>0);q.d.visible=k.star>0;
      const clig=k.inv>0&&!(k.cape>0)&&k.spin<=0&&!(k.star>0)&&k.chute<=0&&C.t>0;if(clig)q.it.visible=Math.sin(t*38)>-.3;else q.it.visible=true;
      if(q.bal)q.bal.forEach((b,i)=>{b.visible=i<k.vies;b.rotation.z=-q.sm*.3+Math.sin(t*2+i)*.08;b.rotation.x=-borne(k.v/40,-.3,.6)});
      this.voile(q,k.cape>0?(k===C.moi?.38:.1):1);if(k.cape>0){q.om.visible=k===C.moi;if(q.et)q.et.visible=false}else if(q.et)q.et.visible=true;
      // objets multiples en orbite
      const ob=ORBITE[k.obj]&&!k.mort?k.obj+k.nb:'';if(q.obk!==ob){q.obk=ob;if(q.orb)q.x.remove(q.orb);q.orb=null;if(ob){q.orb=new THREE.Group();for(let i=0;i<k.nb;i++){const a=i/k.nb*PI*2,m=this.modele(ORBITE[k.obj]);m.scale.setScalar(.95);m.position.set(Math.sin(a)*2,.5,Math.cos(a)*2);m.rotation.y=a+PI/2;q.orb.add(m)}q.x.add(q.orb)}}if(q.orb){q.orb.rotation.y=t*3.2-k.cap;q.orb.visible=!(k.cape>0)||k===C.moi}
      if(k.fusee>0){if(!q.fu){q.fu=faire(O.baguette).groupe();q.fu.scale.setScalar(2.1);q.fu.position.y=.55;q.x.add(q.fu)}q.fu.visible=true;u.caisse.children.forEach(c=>{if(c!==u.pilote)c.visible=false});u.roues.forEach(w=>w.p.visible=false);q.fu.rotation.z=Math.sin(t*8)*.1;for(let i=0;i<2;i++)P.mets(k.x-Math.sin(k.cap)*3+R(),k.y+.6,k.z-Math.cos(k.cap)*3+R(),R()*2,R(),R()*2,i?'#ffb52e':'#fff3c0',.5,.7,.1,.9)}else if(q.fu&&q.fu.visible){q.fu.visible=false;u.caisse.children.forEach(c=>c.visible=true);u.roues.forEach(w=>w.p.visible=true)}
      if(pause||!q.x.visible)continue;
      const der=(d,l)=>[k.x-Math.sin(k.cap+q.an)*d-Math.cos(k.cap+q.an)*l,k.z-Math.cos(k.cap+q.an)*d+Math.sin(k.cap+q.an)*l];
      if(k.der&&k.sol){for(const l of[-.7,.7]){const[x,z]=der(1,l);if(k.niv)P.mets(x,k.y+.12,z,R()*4,1.5+Math.random()*2.5,R()*4,ETIN[k.niv],.32,.26,.04,1,9);if(Math.random()<.5)P.mets(x,k.y+.15,z,R(),.7,R(),this.poussiere(k),.6,.35,1.1,.35)}}
      else if(k.sol&&k.v>7&&k.s!=='route'&&Math.random()<.6){const[x,z]=der(1,R()*1.4);P.mets(x,k.y+.1,z,R()*2,1+Math.random()*(k.s==='boue'?3:1),R()*2,this.poussiere(k),.6,.3,1,.55,k.s==='boue'?9:0)}
      if(k.boost>0&&Math.random()<.8){const[x,z]=der(1.7,R()*.8);P.mets(x,k.y+.5,z,R(),.5,R(),'#ffb52e',.35,.4,.05,.9)}
      if(k.star>0){P.mets(k.x+R()*2.4,k.y+.3+Math.random()*2,k.z+R()*2.4,R(),1,R(),'#'+new THREE.Color().setHSL(Math.random(),1,.65).getHexString(),.6,.34,.04,1)}
      if(k.tarte>0&&k!==C.moi&&Math.random()<.3)P.mets(k.x+R(),k.y+1.7,k.z+R(),R(),0,R(),'#fffaf0',.5,.3,.1,1,8);
      if(k.asp>.4&&k===C.moi){for(const l of[-1.4,1.4]){const[x,z]=der(-2,l);P.mets(x,k.y+.6+Math.random(),z,-Math.sin(k.cap)*14,0,-Math.cos(k.cap)*14,'#ffffff',.3,.14,.05,.7)}}
    }
    this.md.color.setHSL(t*1.5%1,1,.6);
    // objets au sol et lancés
    const suit=(map,L,f)=>{const v=new Set();for(const s of L){v.add(s.id);let m=map.get(s.id);if(!m){m=f(s);map.set(s.id,m);this.S.add(m)}m.position.set(s.x,s.y,s.z);m.userData.maj&&m.userData.maj(s)}for(const[i,m]of map)if(!v.has(i)){this.S.remove(m);map.delete(i)}};
    const mod=n=>{this.mods=this.mods||{};if(!this.mods[n])this.mods[n]=faire(O[n]).groupe();return this.mods[n].clone()};
    suit(this.pieges,C.pieges,s=>{const m=mod(s.k);if(s.k==='faux')m.userData.maj=q=>{m.position.y+=1.2+Math.sin(t*2.4+q.id)*.14;m.rotation.set(.25,t*1.6+q.id,0)};else m.scale.setScalar(1.35);return m});
    if(this.on)for(const o of this.on)o.u+=dt;if(this.on)this.on=this.on.filter(o=>{const f=o.u/.55;if(f>=1){this.S.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();return false}o.m.scale.setScalar(1+f*11);o.m.material.opacity=.8*(1-f);return true});
    suit(this.tirs,C.tirs,s=>{const n=s.k==='lob'?s.pose:s.k,m=mod(n);m.scale.setScalar({boule:1.25,canard:1.35,bombe:1.35,frelon:1.5,banane:1.3,neige:1.05,frisbee:1.35}[n]||1);m.userData.maj=q=>{m.rotation.y=q.cap;if(n==='boule')m.rotation.x+=q.v*dt*1.2;if(n==='canard')m.rotation.z=Math.sin(t*22)*.18;if(n==='frelon'){m.position.y+=Math.sin(t*12)*.2;P.mets(q.x,q.y,q.z,R()*3,R()*3,R()*3,'#ffd21f',.5,.35,.05,1)}if(n==='bombe'){m.scale.setScalar(1.35*(1+.12*Math.sin(t*18*(1+q.t))));P.mets(q.x+.2,q.y+1.2,q.z,R(),1,R(),'#ffb52e',.3,.2,.04,1)}if(n==='banane'||n==='faux'||n==='neige')m.rotation.x+=dt*9;if(n==='frisbee'){m.rotation.y=t*22;P.mets(q.x,q.y,q.z,0,.3,0,'#ff9be8',.3,.4,.05,.7)}if(n==='neige')P.mets(q.x,q.y,q.z,R(),.4,R(),'#ffffff',.4,.25,.05,.8)};return m});
    this.traces(dt);P.maj(dt);if(this.A){const p=this.A.geometry.attributes.position,a=this.Av,c=this.cam.position;for(let i=0;i<p.count;i++){let x=p.getX(i)+Math.sin(t*.7+i)*a[4]*dt+(a[4]>5?a[4]*dt:0),y=p.getY(i)+a[3]*dt,z=p.getZ(i)+Math.cos(t*.6+i*1.3)*a[4]*dt;x=c.x+((x-c.x+120)%80)-40;z=c.z+((z-c.z+120)%80)-40;y=c.y-8+((y-c.y+8+56)%28);p.setXYZ(i,x,y,z)}p.needsUpdate=true}
    this.camera(dt);this.M.maj(t,C,this.moi.x.position,this.cam);
  }
  // traces de pneus
  traces(dt){const n=this.vr?0:this.o.q>1?700:this.o.q?360:120;if(!n)return;if(!this.tr){const g=new THREE.PlaneGeometry(.3,1).rotateX(-PI/2);this.tr=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#08080c',transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),n);this.tr.frustumCulled=false;this.tr.count=0;this.tn=0;this.S.add(this.tr)}
    const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),up=new V3();for(const v of this.K){const k=v.k;const gl=(k.der||k.spin>0||k.sol&&k.v>12&&k.boost>1.1)&&k.sol&&!k.mort&&!(k.fusee>0)&&!v.u.flotte&&Math.abs(k.v)>5&&k.s!=='glace'&&k.s!=='vide';const c=k.cap+v.an;for(const l of v.u.moto?[0]:[-.72,.72]){const x=k.x-Math.sin(c)*.85-Math.cos(c)*l,z=k.z-Math.cos(c)*.85+Math.sin(c)*l,id=l>0?'t1':'t0',p=v[id];if(gl&&p){const dx=x-p[0],dz=z-p[1],L=Math.hypot(dx,dz);if(L>.55){if(L<4){const i=this.tn++%n;e.set(-Math.atan2(k.gy-p[2],L),Math.atan2(dx,dz),0);M.compose(up.set((x+p[0])/2,(k.gy+p[2])/2+.035,(z+p[1])/2),q.setFromEuler(e),new V3(1,1,L+.004));this.tr.setMatrixAt(i,M);this.tr.count=Math.min(n,this.tn);this.tr.instanceMatrix.needsUpdate=true}v[id]=[x,z,k.gy]}}else v[id]=gl?[x,z,k.gy]:null}}}
  camera(dt){const cam=this.cam,k=this.moi.k,C=this.C;if(this.mode==='libre')return;
    if(this.vr===2&&!k.mort&&this.mode!=='fin'&&this.mode!=='survol'){const u=this.moi.u,q=new V3((u.siege[2]||0),u.siege[0]+1.02,u.siege[1]+.02).applyAxisAngle(new V3(0,1,0),k.cap);if(!this.camInit){this.ca=k.cap;this.camInit=true}this.ca+=ecart(k.spin>0?this.ca:k.cap,this.ca)*Math.min(1,dt*9);cam.position.set(k.x+q.x,k.y+q.y,k.z+q.z);cam.lookAt(cam.position.x+Math.sin(this.ca+(this.arr?PI:0)),cam.position.y,cam.position.z+Math.cos(this.ca+(this.arr?PI:0)));u.tete.visible=false;return}
    if(this.vr)this.moi.u.tete.visible=true;
    if(this.mode==='survol'&&!this.vr){const M=this.M.P;this.sv=(this.sv||0)+dt;const u=this.sv;let p,q;if(M.genre==='piste'){const seg=Math.floor(u/2.2)%3,f=(u%2.2)/2.2,i=[M.N*.18,M.N*.52,M.N*.86][seg]+f*16;const s=seg%2?1:-1;p=M.pt(i,s*M.hw*.5);q=M.pt(i+16,-s*2);cam.position.set(p.x,p.y+6+seg*2,p.z);cam.lookAt(q.x,q.y+1.5,q.z)}else{const a=u*.35;cam.position.set(Math.sin(a)*60,30,Math.cos(a)*60);cam.lookAt(0,0,0)}cam.fov=58;cam.updateProjectionMatrix();this.camInit=false;return}
    if((this.mode==='fin'||k.mort)&&!this.vr){this.fa=(this.fa||0)+dt*.45;const a=k.cap+PI+this.fa+2.2,c=k.mort?(C.ordre.find(q=>!q.mort)||k):k;const p=new V3(c.x+Math.sin(a)*6.4,c.y+2.6,c.z+Math.cos(a)*6.4);cam.position.lerp(p,Math.min(1,dt*3));cam.lookAt(c.x,c.y+1.1,c.z);cam.fov+=(55-cam.fov)*dt*3;cam.updateProjectionMatrix();return}
    const arr=this.arr;const dep=ecart(k.m,k.cap),but=k.cap+(k.der||k.s==='glace'?dep*.55:dep*.2)+(k.spin>0?0:0);if(this.vr&&this.camInit)0;if(!this.camInit){this.ca=but;this.cy=k.y;this.camInit=true;this.cd=6}
    if(!(k.chute>0)){this.ca+=ecart(but,this.ca)*Math.min(1,dt*(k.fusee>0?6:5.2));this.cy+=(k.y-this.cy)*Math.min(1,dt*(k.sol?11:5))}
    const dv=borne(k.v/34,0,1.5),D=5.3+dv*.9+(k.boost>0?.7:0)+Math.max(0,k.taille-1.15)*3;this.cd+=(D-this.cd)*Math.min(1,dt*4);const a=arr?this.ca+PI:this.ca,d=arr?5.2:this.cd;
    const h=2.75+Math.max(0,k.taille-1.15)*2.1;let x=k.x-Math.sin(a)*d,z=k.z-Math.cos(a)*d,y=this.cy+h;const M=this.M.P;if(M.genre==='arene'){const g=M.h(x,z);if(g>k.y+1.2&&!M.dehors(x,z)){let f=1;for(let q=0;q<8&&M.h(x,z)>k.y+1.2;q++){f-=.1;x=k.x-Math.sin(a)*d*f;z=k.z-Math.cos(a)*d*f}y+=(1-f)*1.6}}else{const pe=M.pe[Math.floor(k.i)%M.N];y-=borne(pe,-.2,.2)*(arr?-1:1)*2.2}
    if(k.chute>0){cam.lookAt(k.x,k.y,k.z)}else{cam.position.set(x,y,z);cam.lookAt(k.x+Math.sin(a)*4.6,this.cy+1.35,k.z+Math.cos(a)*4.6)}
    if(this.vr)this.secou=0;if(this.secou>0){this.secou=Math.max(0,this.secou-dt);const s=this.secou*.5;cam.position.x+=(Math.random()-.5)*s;cam.position.y+=(Math.random()-.5)*s;cam.position.z+=(Math.random()-.5)*s}
    const f=61+dv*8+(k.boost>0?12:0);this.fov+=(f-this.fov)*Math.min(1,dt*5);const asp=cam.aspect;cam.fov=asp<1?this.fov+16:this.fov;cam.updateProjectionMatrix()}
}
