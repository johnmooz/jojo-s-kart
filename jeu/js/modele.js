// Petit atelier 3D : on assemble des formes, on les fusionne en quelques maillages
import * as THREE from 'three';
import {mergeGeometries,toCreasedNormals} from '../lib/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../lib/RoundedBoxGeometry.js';
const cache=new Map(),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color();
const geo=(k,f)=>{let g=cache.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);cache.set(k,g)}return g};
// feuillages : une planche de 4 dessins (feuilles, aiguilles, palme, fougère) découpée par transparence
const planche=()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const feuille=(x,y,a,l,w,v)=>{g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(0,0,l,0);q.addColorStop(0,`rgb(${v*.72|0},${v*.72|0},${v*.72|0})`);q.addColorStop(1,`rgb(${v},${v},${v})`);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.4;g.beginPath();g.moveTo(l*.1,0);g.lineTo(l*.9,0);g.stroke();g.restore()};
  for(let i=0;i<120;i++){const a=r()*6.283,d=Math.sqrt(r())*82,v=150+i*.85;feuille(128+Math.cos(a)*d,128+Math.sin(a)*d,a+(r()-.5)*1.5,30+r()*18,10+r()*5,v)}
  g.save();g.translate(256,0);g.beginPath();g.rect(0,0,256,256);g.clip();for(let b=0;b<7;b++){const x0=128,y0=246,a=-Math.PI/2+(b-3)*.36,L=215-Math.abs(b-3)*22;for(let i=0;i<46;i++){const u=i/46,x=x0+Math.cos(a)*L*u,y=y0+Math.sin(a)*L*u,q=(1-u)*24+8;for(const k of[-1,1])feuille(x,y,a+k*.75,q,2.6,165+u*85)}}g.restore();
  g.save();g.translate(0,256);for(let i=0;i<64;i++){const u=i/63,y=250-u*244,q=(Math.sin(Math.min(1,u*1.25)*Math.PI*.86+.25))*112+6;for(const k of[-1,1])feuille(128,y,-Math.PI/2+k*(1.12-u*.55),q,5.4,150+u*70+(i%2)*28)}g.fillStyle='#dcdcdc';g.fillRect(125,6,6,246);g.restore();
  g.save();g.translate(256,256);for(let b=0;b<9;b++){const a=-Math.PI/2+(b-4)*.27,L=236-Math.abs(b-4)*20;for(let i=0;i<20;i++){const u=i/20,x=128+Math.cos(a)*L*u,y=252+Math.sin(a)*L*u*(1-.12*u*Math.abs(b-4)*.5);for(const k of[-1,1])feuille(x,y,a+k*1.05,(1-u)*30+7,4.6,150+u*90)}}g.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const FEU=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide,alphaTest:.42});
export const garnitFeuilles=()=>{if(!FEU.map){FEU.map=planche();FEU.needsUpdate=true}};
// les cartes de feuillage gardent l'éclairage de la boule d'origine, des deux côtés ; un peu de lumière traverse
export const doux=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')};
FEU.onBeforeCompile=doux;FEU.customProgramCacheKey=()=>'feu';
export const MAT={
  mat:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0}),
  brillant:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.34,metalness:.05,clearcoat:0,clearcoatRoughness:.06}),
  metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.85}),
  lum:new THREE.MeshBasicMaterial({vertexColors:true}),
  feuille:FEU,
};
// matières des karts et pilotes : liseré de lumière du ciel sur les bords, pour les détacher du décor
export const LISERE={value:new THREE.Color('#bfe0ff')},LISF={value:.35};
const lis=m=>{const k=m.clone();k.onBeforeCompile=s=>{s.uniforms.liC=LISERE;s.uniforms.liF=LISF;s.fragmentShader='uniform vec3 liC;uniform float liF;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);totalEmissiveRadiance+=liC*pow(fr,3.2)*liF*(.35+diffuseColor.rgb);}')};k.customProgramCacheKey=()=>'lis'+m.type;return k};
export const MATK={mat:lis(MAT.mat),brillant:lis(MAT.brillant),metal:lis(MAT.metal)};
export const enKart=g=>{g.traverse(o=>{if(o.isMesh)for(const k in MATK)if(o.material===MAT[k])o.material=MATK[k]});return g};
// finesse : 1 normal, plus haut = formes plus rondes (Ultra), plus bas = plus léger (VR)
let FI=1;export const finesse=v=>{if(v!==FI){FI=v;cache.clear()}};const sg=(n,m=5)=>n<7?n:Math.max(m,Math.round(n*FI));
export class Atelier{
  constructor(){this.l={mat:[],brillant:[],metal:[],lum:[],feuille:[]};this.f='mat';this.pile=[];this.base=new THREE.Matrix4()}
  sur(f){this.f=f;return this}
  dans(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){this.pile.push(this.base.clone());this.base.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s)));return this}
  fin(){this.base=this.pile.pop();return this}
  put(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c2){
    const n=g.index?g.toNonIndexed():g.clone();for(const q of Object.keys(n.attributes))if(q!=='position'&&q!=='normal')n.deleteAttribute(q);n.clearGroups();M4.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(sx,sy,sz)).premultiply(this.base);
    const k=n.attributes.position.count,col=new Float32Array(k*3);C.set(c);let D=null;if(c2){D=new THREE.Color(c2);n.computeBoundingBox()}
    const p=n.attributes.position,bb=n.boundingBox;for(let i=0;i<k;i++){let r=C.r,gg=C.g,b=C.b;if(D){const u=(p.getY(i)-bb.min.y)/(bb.max.y-bb.min.y||1);r+=(D.r-r)*u;gg+=(D.g-gg)*u;b+=(D.b-b)*u}col[i*3]=r;col[i*3+1]=gg;col[i*3+2]=b}
    n.setAttribute('color',new THREE.BufferAttribute(col,3));n.applyMatrix4(M4);{const q=n.attributes.normal.array;for(let i=0;i<q.length;i+=3){const l=q[i]*q[i]+q[i+1]*q[i+1]+q[i+2]*q[i+2];if(!(l>.01)){q[i]=0;q[i+1]=1;q[i+2]=0}}}if(sx*sy*sz<0){const q=n.attributes.position.array,no=n.attributes.normal.array;for(let i=0;i<k;i+=3)for(const A of[q,no])for(let j=0;j<3;j++){const t=A[i*3+3+j];A[i*3+3+j]=A[i*3+6+j];A[i*3+6+j]=t}}
    this.l[this.f].push(n);return this}
  boite(w,h,d,c,x,y,z,rx,ry,rz,c2){return this.put(geo('b',()=>new THREE.BoxGeometry(1,1,1)),c,x,y,z,rx,ry,rz,w,h,d,c2)}
  rond(w,h,d,r,c,x,y,z,rx,ry,rz){return this.put(geo(`r${w},${h},${d},${r}`,()=>new RoundedBoxGeometry(w,h,d,FI<.8?1:FI>1.2?3:2,Math.min(r,w/2,h/2,d/2))),c,x,y,z,rx,ry,rz)}
  boule(r,c,x,y,z,sx=1,sy=sx,sz=sx,rx,ry,rz,seg=0,c2){seg=sg(seg||(r<.06?8:r<.13?11:16));return this.put(geo('s'+seg,()=>new THREE.SphereGeometry(1,seg,Math.max(6,seg*.7|0))),c,x,y,z,rx,ry,rz,r*sx,r*sy,r*sz,c2)}
  demi(r,c,x,y,z,sx=1,sy=sx,sz=sx,rx,ry,rz,ang=.5){return this.put(geo('d'+ang,()=>new THREE.SphereGeometry(1,sg(20),sg(10),0,Math.PI*2,0,Math.PI*ang)),c,x,y,z,rx,ry,rz,r*sx,r*sy,r*sz)}
  cyl(r1,r2,h,c,x,y,z,rx,ry,rz,seg=16,c2){seg=sg(seg);return this.put(geo(`c${r1},${r2},${h},${seg}`,()=>new THREE.CylinderGeometry(r1,r2,h,seg)),c,x,y,z,rx,ry,rz,1,1,1,c2)}
  cone(r,h,c,x,y,z,rx,ry,rz,seg=14,c2){seg=sg(seg);return this.put(geo(`k${r},${h},${seg}`,()=>new THREE.ConeGeometry(r,h,seg)),c,x,y,z,rx,ry,rz,1,1,1,c2)}
  tore(R,r,c,x,y,z,rx,ry,rz,arc=Math.PI*2,sx=1,sy=1,sz=1,seg=20){seg=sg(seg,8);return this.put(geo(`t${R},${r},${arc},${seg}`,()=>new THREE.TorusGeometry(R,r,FI<.8?5:FI>1.2?11:8,seg,arc)),c,x,y,z,rx,ry,rz,sx,sy,sz)}
  caps(r,l,c,x,y,z,rx,ry,rz){return this.put(geo(`p${r},${l}`,()=>new THREE.CapsuleGeometry(r,l,FI<.8?3:5,sg(12))),c,x,y,z,rx,ry,rz)}
  tube(a,b,r,c){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);return this.put(geo('cu',()=>new THREE.CylinderGeometry(1,1,1,sg(10))),c,A.x,A.y,A.z,e.x,e.y,e.z,r,L,r)}
  tour(pts,c,x,y,z,rx,ry,rz,sx=1,sy=1,sz=1,seg=20){return this.put(geo('l'+pts.join()+seg,()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),sg(seg))),c,x,y,z,rx,ry,rz,sx,sy,sz)}
  // silhouette de côté [z,y], extrudée en largeur
  profil(pts,w,bev,c,x=0,y=0,z=0,lisse=true,ry=0){return this.put(geo('e'+pts.join()+w+bev+lisse,()=>{const s=new THREE.Shape();if(lisse){const v=pts.map(p=>new THREE.Vector2(p[0],p[1]));const cu=new THREE.CatmullRomCurve3(v.map(p=>new THREE.Vector3(p.x,p.y,0)),true,'catmullrom',.35).getPoints(pts.length*4);cu.forEach((p,i)=>i?s.lineTo(p.x,p.y):s.moveTo(p.x,p.y))}else pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));
      const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,w-2*bev),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:FI<.8?1:3,curveSegments:4});g.translate(0,0,-(w-2*bev)/2);g.rotateY(-Math.PI/2);g.deleteAttribute('uv');return bev>0&&w>.05?toCreasedNormals(g,.62):g}),c,x,y,z,0,ry,0)}
  // boule de feuillage : cartes de feuilles posées sur une enveloppe, éclairées comme une boule. cel : 0 feuilles, 1 aiguilles, 2 palme, 3 fougère
  touffe(r,c,x,y,z,sx=1,sy=1,sz=1,c2,n=22,cel=0,ta=.95){n=Math.max(8,Math.round(n*(FI<.8?.62:FI)));const P=new Float32Array(n*18),N=new Float32Array(n*18),U=new Float32Array(n*12),K=new Float32Array(n*18),A=new THREE.Color(c),B=new THREE.Color(c2||c),T=new THREE.Color(),d=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),q=new THREE.Vector3(),h=(i,k)=>{const f=Math.sin(i*127.1+k*311.7+x*13.7+z*7.3)*43758.5453;return f-Math.floor(f)};
    for(let i=0;i<n;i++){const y1=1-(i+.5)/n*1.82,a=i*2.39996+h(i,1),s=Math.sqrt(Math.max(0,1-y1*y1));d.set(Math.cos(a)*s,y1,Math.sin(a)*s);u.set(h(i,2)-.5,h(i,3)-.5,h(i,4)-.5).cross(d).normalize();v.crossVectors(d,u).normalize();const ti=(h(i,5)-.5)*1.1;v.applyAxisAngle(u,ti);const e=r*ta*(.72+.45*h(i,6)),an=h(i,7)*6.283,ca=Math.cos(an)*e,sa=Math.sin(an)*e;
      T.copy(A).lerp(B,Math.min(1,Math.max(0,.5+.5*y1+(h(i,8)-.5)*.35)));const co=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];co.forEach(([p,w],j)=>{const m=p*ca-w*sa,o=p*sa+w*ca;q.copy(d).multiplyScalar(r*.86).addScaledVector(u,m*.62).addScaledVector(v,o*.62);const k=(i*6+j)*3;P.set([q.x,q.y,q.z],k);const l=q.length()||1;N.set([q.x/l*.8+d.x*.2,q.y/l*.8+d.y*.2+.12,q.z/l*.8+d.z*.2],k);const om=.72+.28*Math.min(1,l/r);K.set([T.r*om,T.g*om,T.b*om],k);U.set([((p+1)*.5*.96+.02+cel%2)*.5,((w+1)*.5*.96+.02+(cel<2?1:0))*.5],(i*6+j)*2)})}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(K,3));M4.compose(V.set(x,y,z),Q.identity(),S.set(sx,sy,sz)).premultiply(this.base);g.applyMatrix4(M4);this.l.feuille.push(g);return this}
  // bande texturée suivant des points (palme, fougère, branche) : pts [[x,y,z,largeur],…]
  palme(pts,c,c2,cel=2,cx=0,cz=1){const n=pts.length-1,P=[],N=[],U=[],K=[],A=new THREE.Color(c),B=new THREE.Color(c2||c),T=new THREE.Color(),u0=(cel%2)*.5+.01,v0=(cel<2?.5:0)+.01;for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],q=(p,s,k)=>{P.push(p[0]+cx*p[3]*s,p[1]-Math.abs(s)*p[3]*.18,p[2]+cz*p[3]*s);N.push(cx*s*.35,.95,cz*s*.35);U.push(u0+(s+1)*.24,v0+k/n*.48);T.copy(A).lerp(B,k/n);K.push(T.r,T.g,T.b)};for(const[s,t]of[[-1,0],[0,1]]){q(a,s,i);q(a,t,i);q(b,t,i+1);q(a,s,i);q(b,t,i+1);q(b,s,i+1)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.applyMatrix4(this.base);this.l.feuille.push(g);return this}
  geos(){const o={};for(const k in this.l)if(this.l[k].length)o[k]=mergeGeometries(this.l[k],false);return o}
  groupe(ombre=true){const g=new THREE.Group(),o=this.geos();for(const k in o){const m=new THREE.Mesh(o[k],MAT[k]);m.castShadow=ombre&&k!=='lum';m.receiveShadow=k!=='lum';g.add(m)}return g}
}
export function sombre(c,f=.7){const k=new THREE.Color(c).multiplyScalar(f);return'#'+k.getHexString()}
export function clair(c,f=.4){const k=new THREE.Color(c).lerp(new THREE.Color('#fff'),f);return'#'+k.getHexString()}
