// Ennemis du bord de piste (sans affichage). Leur position ne dépend que du temps de course : en ligne, tout le monde voit la même chose.
import {borne,alea} from './piste.js';
export const ENNEMIS={
 plante:{nom:'Plante carnivore',txt:"Elle se penche sur la route et croque. Prise, elle te recrache et avale ton objet.",ast:"Elle se redresse avant d'attaquer : passe de l'autre côté."},
 feu:{nom:'Crache-feu',txt:"Ses boules de feu traversent la route en rebondissant.",ast:"Sa gueule s'éclaire juste avant le tir."},
 glace:{nom:'Crache-glace',txt:"Ses boules de glace t'enferment dans un glaçon qui glisse tout droit.",ast:"Sa gueule bleuit juste avant le tir."},
 huile:{nom:'Bidon fuyard',txt:"Il se promène sur la route et sème des flaques d'huile : tu pars en glissade.",ast:"Les flaques finissent par sécher."},
 glu:{nom:'Gloupi',txt:"Une grosse goutte qui bondit d'un bord à l'autre et t'écrase en retombant.",ast:"Tu peux passer dessous quand il est en l'air."},
 tornade:{nom:'Tornade',txt:"Elle erre sur la route, te soulève et te fait tournoyer.",ast:"Elle va lentement : contourne-la."},
 jet:{nom:'Geysers',txt:"Trois trous qui crachent chacun leur tour, du feu ou de l'eau.",ast:"Ça fume avant de jaillir : vise le trou calme."},
 tentacule:{nom:'Tentacule',txt:"Il se dresse au bord de la route, puis s'abat en travers.",ast:"Son ombre montre où il va tomber."},
};
// qui habite où
const LIEU={prairie:'plante glu',plage:'tentacule glu huile',ferme:'huile plante',stade:'huile feu glu',desert:'tornade plante feu',automne:'plante glu',port:'tentacule huile',mine:'feu huile jet',
 glacier:'glace tornade',manoir:'plante glu feu',jungle:'plante tentacule feu',neon:'huile feu glu',bonbons:'glu plante glace',lave:'feu jet',nuages:'tornade glace',voielactee:'feu glace tornade',
 ballons:'tornade glace',jardins:'plante tornade',zephyr:'tornade huile glu',arcenciel:'glu glace tornade',sousbois:'plante glu',spores:'glu plante jet',champilumes:'plante glace glu',lutins:'huile plante glu',
 cratere:'feu jet',forge:'huile feu jet',fleuve:'jet feu tentacule',dragon:'feu jet tornade',recif:'tentacule jet',epave:'tentacule huile',tortues:'tentacule glu',abysses:'tentacule jet glace',
 ski:'glace glu',noel:'glace huile glu',aurore:'glace tornade',toundra:'glace tentacule jet',pyramides:'tornade feu',savane:'plante tornade huile',tombeau:'feu glu jet',oasis:'plante tentacule jet',
 citrouilles:'plante feu',hurlante:'plante glu tornade',vampire:'feu tentacule glu',cirque:'glu huile feu',jouets:'huile glu',gouter:'glu plante jet',flipper:'huile feu glu jet',foraine:'huile glu tornade'};
const COTE=new Set(['plante','feu','glace','tentacule']);
const h1=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)},lis=(a,b,x)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// place les ennemis d'un circuit ; pris : zones déjà occupées
export function placeEnnemis(P,def,libre,courb){const L=[],T=(LIEU[def.id]||'plante huile glu').split(' '),N=P.N,rnd=alea(def.id.length*331+def.nom.length*53+N*7),nb=Math.round(borne(P.L/185,5,9)),but=[];
  for(let v=0;v<nb;v++){const m=T[v%T.length],c0=((v+.62)/nb)*N;let bi=-1,bn=1e9;for(let e=0;e<90;e++){const c=Math.floor(c0+(rnd()-.5)*N/nb*1.05+N)%N;if(c<26||c>N-34||!libre(c,5))continue;let ok=true;for(let q=-9;q<=9;q++){const j=(c+q+N)%N;if(P.trou[j]||P.vide[j]&&(COTE.has(m)||m==='huile')&&Math.abs(q)<5||P.pont[j]&&COTE.has(m))ok=false}if(!ok)continue;const n=courb(c,-8,6)*60+Math.abs(c-c0)*.02;if(n<bn){bn=n;bi=c}}
    if(bi<0)continue;but.push(bi);let s=rnd()<.5?-1:1;L.push({m,i:bi,s,n:L.length,ph:rnd(),bd:P.hw+Math.min(s>0?P.mgD[bi]:P.mgG[bi],1.5)-.1,ko:0})}
  return L}
// état d'un ennemi à l'instant t : {x,y,z,cap, … pour l'image, H:[zones qui frappent {x,y,z,r,h,ty}]}
export function etatEnnemi(P,g,t){const hw=P.hw,H=[],o={H};
  if(g.m==='plante'){const u0=t/4.1+g.ph,n=Math.floor(u0),u=u0-n,b=P.pt(g.i,g.s*g.bd),po=g.s*hw*(.62-.75*h1(n+g.i)),ii=g.i+(h1(n*3+g.i)-.5)*3,c=P.pt(ii,po);
    const arme=lis(.36,.5,u)*(1-lis(.56,.62,u)),e=lis(.56,.63,u)*(1-lis(.84,1,u));Object.assign(o,{x:b.x,y:b.y,z:b.z,cap:b.cap,u,arme,e,cx:c.x,cy:c.y,cz:c.z,mord:u>.62&&u<.86?1:0,cible:lis(.4,.52,u)*(1-lis(.62,.66,u))});
    if(u>.6&&u<.85)H.push({x:c.x,y:c.y,z:c.z,r:1.75,h:2.4,ty:'croque'})}
  else if(g.m==='feu'||g.m==='glace'){const T=2.3,u0=t/T+g.ph,n=Math.floor(u0),u=u0-n,b=P.pt(g.i,g.s*(g.bd+.1)),ta=(u-.3)*T,D=1.5,k=ta/D;Object.assign(o,{x:b.x,y:b.y,z:b.z,cap:b.cap-g.s*Math.PI/2*-1,u,arme:lis(.05,.28,u)*(1-lis(.3,.36,u)),tir:u>.3&&u<.42?1-(u-.3)/.12:0,n});
    if(k>0&&k<1){const d=g.s*(g.bd-1.2-(2*hw+1)*k),i=g.i-1+(h1(n+g.i*3)-.62)*13*k,q=P.pt(i,d),r=(k*2.6)%1,y=q.y+.9+(k<.385?1.5*(1-k/.385)+Math.sin(k/.385*Math.PI)*1:Math.sin(r*Math.PI)*1.9);o.b={x:q.x,y,z:q.z,k,sol:q.y,id:n};H.push({x:q.x,y:y-.9,z:q.z,r:1.35,h:1.7,ty:g.m})}}
  else if(g.m==='huile'){const f=s=>P.pt(g.i+7*Math.sin(s*.31+g.ph*6),hw*.72*Math.sin(s*.62+g.ph*9)),p=f(t),q=f(t+.1),T=2.4,n=Math.floor(t/T);Object.assign(o,{x:p.x,y:p.y,z:p.z,cap:Math.atan2(q.x-p.x,q.z-p.z),F:[]});H.push({x:p.x,y:p.y,z:p.z,r:1.45,h:1.8,ty:'choc'});
    for(let j=0;j<3;j++){const t0=(n-j)*T,a=t-t0,r=1.6*lis(0,.5,a)*(1-lis(5.6,6.9,a)),c=f(t0);o.F.push({x:c.x,y:c.y,z:c.z,r,id:n-j});if(a>.35&&r>.6)H.push({x:c.x,y:c.y,z:c.z,r:r*.9,h:.5,ty:'huile',sol:1})}}
  else if(g.m==='glu'){const T=1.5,u0=t/T+g.ph*5,n=Math.floor(u0),u=u0-n,D=k=>{const a=((k*.31+g.ph)%2+2)%2;return hw*.8*(a<1?a*2-1:3-a*2)},I=k=>g.i+(h1(k+g.i)-.5)*7,s=lis(.3,.92,u),k=borne((u-.3)/.62,0,1),d=D(n)+(D(n+1)-D(n))*s,p=P.pt(I(n)+(I(n+1)-I(n))*s,d),q=P.pt(I(n+1),D(n+1)),y=Math.sin(k*Math.PI)*4.2;
    Object.assign(o,{x:p.x,y:p.y,z:p.z,h:y,cap:Math.atan2(q.x-p.x,q.z-p.z),ecr:u<.3?Math.sin(u/.3*Math.PI):u>.92?.6:0,vol:k>0&&k<1?1:0,cx:q.x,cy:q.y,cz:q.z,cible:k>0&&k<1?k:0,n});if(y<1.9)H.push({x:p.x,y:p.y+y,z:p.z,r:1.55,h:1.9,ty:'choc'})}
  else if(g.m==='tornade'){const p=P.pt(g.i+7*Math.sin(t*.23+g.ph*6),hw*.8*Math.sin(t*.55+g.ph*8));Object.assign(o,{x:p.x,y:p.y,z:p.z,cap:0});H.push({x:p.x,y:p.y,z:p.z,r:1.8,h:5,ty:'tornade'})}
  else if(g.m==='jet'){const b=P.pt(g.i,0);Object.assign(o,{x:b.x,y:b.y,z:b.z,cap:b.cap,V:[]});for(let j=0;j<3;j++){const p=P.pt(g.i+(j-1)*1.2,(j-1)*hw*.62),u=(((t/3.6+g.ph+j/3)%1)+1)%1,f=lis(.42,.5,u)*(1-lis(.74,.82,u));o.V.push({x:p.x,y:p.y,z:p.z,fume:lis(.2,.3,u)*(1-lis(.5,.55,u)),f});if(f>.5)H.push({x:p.x,y:p.y,z:p.z,r:1.45,h:4.5,ty:g.eau?'geyser':'feu'})}}
  else if(g.m==='tentacule'){const u0=t/4.6+g.ph,n=Math.floor(u0),u=u0-n,b=P.pt(g.i,g.s*(g.bd+.2)),lo=hw*1.35,ii=g.i+(h1(n+g.i)-.5)*3,c=P.pt(ii,g.s*(g.bd-lo));const e=lis(.52,.6,u)*(1-lis(.76,.95,u));Object.assign(o,{x:b.x,y:b.y,z:b.z,cap:b.cap,u,e,arme:lis(.2,.45,u)*(1-e),cx:c.x,cy:c.y,cz:c.z,cible:lis(.3,.48,u)*(1-lis(.6,.64,u))});
    if(u>.57&&u<.8)for(let j=1;j<=5;j++){const f=j/5;H.push({x:b.x+(c.x-b.x)*f,y:b.y+(c.y-b.y)*f,z:b.z+(c.z-b.z)*f,r:1.35,h:1.5,ty:'choc'})}}
  return o}
