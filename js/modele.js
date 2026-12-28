// Petit atelier 3D : on assemble des formes, on les fusionne en quelques maillages
import * as THREE from 'three';
import {mergeGeometries} from '../lib/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../lib/RoundedBoxGeometry.js';
const cache=new Map(),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color();
const geo=(k,f)=>{let g=cache.get(k);if(!g){g=f();if(g.index)g=g.toNonIndexed();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);cache.set(k,g)}return g};
export const MAT={
  mat:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0}),
  brillant:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.12}),
  metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.85}),
  lum:new THREE.MeshBasicMaterial({vertexColors:true}),
};
export class Atelier{
  constructor(){this.l={mat:[],brillant:[],metal:[],lum:[]};this.f='mat';this.pile=[];this.base=new THREE.Matrix4()}
  sur(f){this.f=f;return this}
  dans(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){this.pile.push(this.base.clone());this.base.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s)));return this}
  fin(){this.base=this.pile.pop();return this}
  put(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c2){
    const n=g.index?g.toNonIndexed():g.clone();for(const q of Object.keys(n.attributes))if(q!=='position'&&q!=='normal')n.deleteAttribute(q);n.clearGroups();M4.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(sx,sy,sz)).premultiply(this.base);
    const k=n.attributes.position.count,col=new Float32Array(k*3);C.set(c);let D=null;if(c2){D=new THREE.Color(c2);n.computeBoundingBox()}
    const p=n.attributes.position,bb=n.boundingBox;for(let i=0;i<k;i++){let r=C.r,gg=C.g,b=C.b;if(D){const u=(p.getY(i)-bb.min.y)/(bb.max.y-bb.min.y||1);r+=(D.r-r)*u;gg+=(D.g-gg)*u;b+=(D.b-b)*u}col[i*3]=r;col[i*3+1]=gg;col[i*3+2]=b}
    n.setAttribute('color',new THREE.BufferAttribute(col,3));n.applyMatrix4(M4);if(sx*sy*sz<0){const q=n.attributes.position.array,no=n.attributes.normal.array;for(let i=0;i<k;i+=3)for(const A of[q,no])for(let j=0;j<3;j++){const t=A[i*3+3+j];A[i*3+3+j]=A[i*3+6+j];A[i*3+6+j]=t}}
    this.l[this.f].push(n);return this}
  boite(w,h,d,c,x,y,z,rx,ry,rz,c2){return this.put(geo('b',()=>new THREE.BoxGeometry(1,1,1)),c,x,y,z,rx,ry,rz,w,h,d,c2)}
  rond(w,h,d,r,c,x,y,z,rx,ry,rz){return this.put(geo(`r${w},${h},${d},${r}`,()=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2))),c,x,y,z,rx,ry,rz)}
  boule(r,c,x,y,z,sx=1,sy=sx,sz=sx,rx,ry,rz,seg=0,c2){seg=seg||(r<.06?8:r<.13?11:16);return this.put(geo('s'+seg,()=>new THREE.SphereGeometry(1,seg,Math.max(6,seg*.7|0))),c,x,y,z,rx,ry,rz,r*sx,r*sy,r*sz,c2)}
  demi(r,c,x,y,z,sx=1,sy=sx,sz=sx,rx,ry,rz,ang=.5){return this.put(geo('d'+ang,()=>new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI*ang)),c,x,y,z,rx,ry,rz,r*sx,r*sy,r*sz)}
  cyl(r1,r2,h,c,x,y,z,rx,ry,rz,seg=16,c2){return this.put(geo(`c${r1},${r2},${h},${seg}`,()=>new THREE.CylinderGeometry(r1,r2,h,seg)),c,x,y,z,rx,ry,rz,1,1,1,c2)}
  cone(r,h,c,x,y,z,rx,ry,rz,seg=14,c2){return this.put(geo(`k${r},${h},${seg}`,()=>new THREE.ConeGeometry(r,h,seg)),c,x,y,z,rx,ry,rz,1,1,1,c2)}
  tore(R,r,c,x,y,z,rx,ry,rz,arc=Math.PI*2,sx=1,sy=1,sz=1,seg=20){return this.put(geo(`t${R},${r},${arc},${seg}`,()=>new THREE.TorusGeometry(R,r,8,seg,arc)),c,x,y,z,rx,ry,rz,sx,sy,sz)}
  caps(r,l,c,x,y,z,rx,ry,rz){return this.put(geo(`p${r},${l}`,()=>new THREE.CapsuleGeometry(r,l,5,12)),c,x,y,z,rx,ry,rz)}
  tube(a,b,r,c){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);return this.put(geo('cu',()=>new THREE.CylinderGeometry(1,1,1,10)),c,A.x,A.y,A.z,e.x,e.y,e.z,r,L,r)}
  tour(pts,c,x,y,z,rx,ry,rz,sx=1,sy=1,sz=1,seg=20){return this.put(geo('l'+pts.join()+seg,()=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg)),c,x,y,z,rx,ry,rz,sx,sy,sz)}
  // silhouette de côté [z,y], extrudée en largeur
  profil(pts,w,bev,c,x=0,y=0,z=0,lisse=true,ry=0){return this.put(geo('e'+pts.join()+w+bev+lisse,()=>{const s=new THREE.Shape();if(lisse){const v=pts.map(p=>new THREE.Vector2(p[0],p[1]));const cu=new THREE.CatmullRomCurve3(v.map(p=>new THREE.Vector3(p.x,p.y,0)),true,'catmullrom',.35).getPoints(pts.length*4);cu.forEach((p,i)=>i?s.lineTo(p.x,p.y):s.moveTo(p.x,p.y))}else pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));
      const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,w-2*bev),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:4});g.translate(0,0,-(w-2*bev)/2);g.rotateY(-Math.PI/2);return g}),c,x,y,z,0,ry,0)}
  geos(){const o={};for(const k in this.l)if(this.l[k].length)o[k]=mergeGeometries(this.l[k],false);return o}
  groupe(ombre=true){const g=new THREE.Group(),o=this.geos();for(const k in o){const m=new THREE.Mesh(o[k],MAT[k]);m.castShadow=ombre&&k!=='lum';m.receiveShadow=k!=='lum';g.add(m)}return g}
}
export function sombre(c,f=.7){const k=new THREE.Color(c).multiplyScalar(f);return'#'+k.getHexString()}
export function clair(c,f=.4){const k=new THREE.Color(c).lerp(new THREE.Color('#fff'),f);return'#'+k.getHexString()}
