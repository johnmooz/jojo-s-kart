// Géométrie des circuits (sans affichage) : échantillons tous les 2 m
import {placeEnnemis,etatEnnemi} from './ennemis.js';
export const PAS=2;
export function alea(g){let s=g>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const borne=(v,a,b)=>v<a?a:v>b?b:v;
export const ecart=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};

function spline(P,sub=40){
  const n=P.length,out=[];
  for(let i=0;i<n;i++){
    const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];
    const D=(u,v)=>Math.max(1e-3,Math.pow(Math.hypot(u[0]-v[0],u[1]-v[1]),.5));
    const t0=0,t1=t0+D(a,b),t2=t1+D(b,c),t3=t2+D(c,d);
    for(let k=0;k<sub;k++){
      const t=t1+(t2-t1)*k/sub,q=[0,0,0];
      for(let j=0;j<3;j++){
        const A1=(t1-t)/(t1-t0)*a[j]+(t-t0)/(t1-t0)*b[j],A2=(t2-t)/(t2-t1)*b[j]+(t-t1)/(t2-t1)*c[j],A3=(t3-t)/(t3-t2)*c[j]+(t-t2)/(t3-t2)*d[j];
        const B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2,B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;
        q[j]=(t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2;
      }
      out.push(q);
    }
  }
  return out;
}
function lisse(a,r,fois=1){const n=a.length;for(let f=0;f<fois;f++){const b=Float32Array.from(a);for(let i=0;i<n;i++){let s=0;for(let k=-r;k<=r;k++)s+=b[(i+k+n)%n];a[i]=s/(2*r+1)}}return a}

// même circuit parcouru en sens inverse (même ligne de départ)
export const envers=d=>({...d,rev:1,p:[d.p[0],...d.p.slice(1).reverse()]});
export class Piste{
  constructor(def){
    this.def=def;this.hw=def.hw;this.genre='piste';
    const D=spline(def.p.map(q=>[q[0]*(def.ech||1),q[1]*(def.ech||1),q[2]])),m=D.length;let L=0;const cum=[0];
    for(let i=0;i<m;i++){const a=D[i],b=D[(i+1)%m];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(L)}
    const N=this.N=Math.round(L/PAS);this.L=L;this.pas=L/N;
    const x=this.x=new Float32Array(N),y=this.y=new Float32Array(N),z=this.z=new Float32Array(N);
    for(let i=0,j=0;i<N;i++){const s=i*L/N;while(cum[j+1]<s)j++;const u=(s-cum[j])/(cum[j+1]-cum[j]),a=D[j],b=D[(j+1)%m];x[i]=a[0]+(b[0]-a[0])*u;z[i]=a[1]+(b[1]-a[1])*u;y[i]=a[2]+(b[2]-a[2])*u}
    lisse(x,3,2);lisse(z,3,2);lisse(y,6,3);
    const tx=this.tx=new Float32Array(N),tz=this.tz=new Float32Array(N),cap=this.cap=new Float32Array(N),cu=this.cu=new Float32Array(N),pe=this.pe=new Float32Array(N);
    for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,dx=x[b]-x[a],dz=z[b]-z[a],l=Math.hypot(dx,dz);tx[i]=dx/l;tz[i]=dz/l;cap[i]=Math.atan2(dx,dz);pe[i]=(y[b]-y[a])/l}
    // courbure positive = virage à droite
    for(let i=0;i<N;i++)cu[i]=-ecart(cap[(i+1)%N],cap[(i+N-1)%N])/(2*this.pas);
    lisse(cu,2);
    // ponts : un autre morceau de piste passe dessous
    const pont=this.pont=new Uint8Array(N),hw=def.hw;
    const mg=def.mg,G=this.mgG=new Float32Array(N).fill(mg),R=this.mgD=new Float32Array(N).fill(mg);
    for(let i=0;i<N;i++)for(let j=0;j<N;j+=1){
      const e=Math.min((i-j+N)%N,(j-i+N)%N);if(e<16)continue;
      const dx=x[j]-x[i],dz=z[j]-z[i],d=Math.hypot(dx,dz);if(d>2*hw+2*mg+4)continue;
      const dy=y[i]-y[j];
      if(Math.abs(dy)>4){if(dy>0&&d<2*hw+6)pont[i]=1;continue}
      const dr=-dx*tz[i]+dz*tx[i],lim=Math.max(.3,d/2-hw-.6);
      if(dr>0)R[i]=Math.min(R[i],lim);else G[i]=Math.min(G[i],lim);
    }
    const elarg=(src,r)=>{const b=Uint8Array.from(src);for(let i=0;i<N;i++)if(b[i])for(let k=-r;k<=r;k++)src[(i+k+N)%N]=1};
    elarg(pont,9);
    for(let i=0;i<N;i++){const r=1/Math.max(1e-4,Math.abs(cu[i]));const lim=Math.max(.3,r-hw-2.5);if(cu[i]>0)R[i]=Math.min(R[i],lim);else G[i]=Math.min(G[i],lim);if(pont[i])G[i]=R[i]=.3}
    for(const M of[G,R]){const b=Float32Array.from(M);for(let i=0;i<N;i++){let v=9e9;for(let k=-4;k<=4;k++)v=Math.min(v,b[(i+k+N)%N]);M[i]=v}lisse(M,3)}
    this.vide=new Uint8Array(N);this.trou=new Uint8Array(N);this.sol=new Uint8Array(N); // sol 1 glace 2 boue
    this.placer(def);
    let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<N;i++){a=Math.min(a,x[i]);b=Math.max(b,x[i]);c=Math.min(c,z[i]);d=Math.max(d,z[i])}this.bb=[a,b,c,d];
  }
  pt(i,d=0){const N=this.N;i=((i%N)+N)%N;const a=i|0,b=(a+1)%N,u=i-a,X=this.x[a]+(this.x[b]-this.x[a])*u,Z=this.z[a]+(this.z[b]-this.z[a])*u;
    return{x:X-this.tz[a]*d,z:Z+this.tx[a]*d,y:this.y[a]+(this.y[b]-this.y[a])*u,cap:this.cap[a]}}
  placer(def){
    const N=this.N,rnd=alea(def.id.length*977+N*13+def.nom.length*7),pris=[];
    pris.push([N-4,30]);// grille de départ
    const loinDe=(L,i,d)=>L.reduce((a,r)=>{const e=Math.min((i-r.i+N)%N,(r.i-i+N)%N);return a+(e<d?.02*(1-e/d):0)},0);
    const libre=(i,r)=>pris.every(([p,q])=>{const e=Math.min((i-p+N)%N,(p-i+N)%N);return e>r+q});
    const courb=(i,a,b)=>{let s=0;for(let k=a;k<=b;k++)s=Math.max(s,Math.abs(this.cu[(i+k+N)%N]));return s};
    const meilleur=(r,a,b,note)=>{let bi=-1,bn=1e9;for(let i=8;i<N-8;i++){if(!libre(i,r))continue;const n=courb(i,a,b)*(1)+(note?note(i):0);if(n<bn){bn=n;bi=i}}return[bi,bn]};
    this.rampes=[];this.turbos=[];this.boites=[];this.dangers=[];
    // tremplins (avec trou éventuel)
    for(const g of def.rampes){
      const[i,n]=meilleur(13,-7,22,i=>(this.pont[i]||this.pont[(i+12)%N]?1:0)+Math.max(0,this.pe[(i+8)%N])*.15+loinDe(this.rampes,i,N*.2));
      if(i<0||n>.5)continue;const h=g?2.3:2;
      this.rampes.push({i,len:4,h,trou:g});pris.push([i+7,12]);
      if(g){for(let k=0;k<Math.ceil(g/this.pas);k++)this.trou[(i+4+k)%N]=1;this.turbos.push({i:(i-7+N)%N,d:0,w:def.hw*.75,n:2})}
    }
    // portions sans barrière
    for(let v=0;v<(def.vide||0);v++){const[i]=meilleur(4,-9,9,i=>this.pont[i]?1:0);if(i<0)break;const q=Math.round(N*.028)+3;pris.push([i,q-6]);for(let k=-q;k<=q;k++){const j=(i+k+N)%N;if(!this.pont[j]&&!this.rampes.some(r=>(j-r.i+N)%N<46))this.vide[j]=1}}// barrières à la réception des tremplins
    for(let v=0;v<(def.boost||0)+(this.L>1150?1:0);v++){const[i]=meilleur(9,-3,14,i=>loinDe(this.turbos,i,N*.12));if(i<0)break;pris.push([i,5]);const c=(v%3-1)*def.hw*.45;this.turbos.push({i,d:c,w:def.hw*.28,n:1})}
    // caisses à objets réparties
    const nl=Math.max(def.lignes||4,Math.round(this.L/215));
    for(let l=0;l<nl;l++){const but=(l+.55)/nl*N;let bi=-1,bn=9e9;for(let i=20;i<N-24;i++){const e=Math.abs(i-but);if(e>N/nl*.45||!libre(i,4))continue;const n=e*.02+courb(i,-3,3)*30+(this.trou[i]?99:0);if(n<bn){bn=n;bi=i}}
      if(bi<0)continue;pris.push([bi,4]);for(let k=0;k<5;k++)this.boites.push({i:bi,d:(k-2)*def.hw*.36,t:0})}
    const zone=(type,n,q)=>{for(let v=0;v<n;v++){let i=-1;for(let e=0;e<80;e++){const c=10+Math.floor(rnd()*(N-40));if(libre(c,q)&&!this.trou[c]){i=c;break}}if(i<0)return;pris.push([i,2]);this.flaques.push({i,q,type,d:type===2?(rnd()-.5)*def.hw:0,r:type===2?def.hw*.42:0});if(type===1)for(let k=-q;k<=q;k++)this.sol[(i+k+N)%N]=1}};
    this.flaques=[];zone(1,def.glace||0,10);zone(2,def.boue||0,3);
    for(const[k,m,n]of def.dang||[])for(let v=0;v<n;v++){
      if(k==='traffic'){this.dangers.push({k,m,i:N*(v+.6)/n,d:(v%2?1:-1)*def.hw*.45,w:0,ph:0});continue}
      let i=-1;for(let e=0;e<120;e++){const c=24+Math.floor(rnd()*(N-60));if(libre(c,4)&&!this.trou[c]&&!this.pont[c]&&!this.vide[c]&&(k!=='static'||courb(c,-6,8)<.03)&&(k!=='bond'||courb(c,-6,20)<.022&&[6,12,18,24].every(q=>!this.vide[(c+q)%N]&&!this.trou[(c+q)%N])&&!this.rampes.some(r=>(r.i-c+N)%N<30))){i=c;break}}
      if(i<0)continue;pris.push([i,5]);
      this.dangers.push({k,m,i,d:k==='bond'?(rnd()-.5)*def.hw*.9:k==='static'?(rnd()<.5?-1:1)*def.hw*(.25+rnd()*.35):k==='stomp'?(v%2?1:-1)*def.hw*.42:0,w:.5+rnd()*.35,ph:rnd()*6.28,amp:def.hw+(def.mg>3?2:-1)});
    }
    for(const b of this.boites){const p=this.pt(b.i,b.d);b.x=p.x;b.z=p.z;b.y=p.y}
    // pièces : petites files de 5, parfois en diagonale
    this.pieces=[];const ng=Math.round(this.L/105);for(let g=0;g<ng;g++){const i0=Math.round((g+.5)/ng*N+(rnd()-.5)*12),d0=(rnd()*2-1)*def.hw*.6,pe=(rnd()-.5)*def.hw*.22;for(let k=0;k<5;k++){const i=((i0+k*2)%N+N)%N;let ok=!this.trou[i]&&!this.trou[(i+N-3)%N]&&i>3&&i<N-36;for(const r of this.rampes)if((i-r.i+N+2)%N<r.len+14)ok=false;for(const b of this.boites)if(Math.min((i-b.i+N)%N,(b.i-i+N)%N)<4)ok=false;if(!ok)continue;const d=borne(d0+pe*k,-def.hw+1.5,def.hw-1.5),p=this.pt(i,d);this.pieces.push({i,d,x:p.x,y:p.y,z:p.z,t:0})}}
    this.ennemis=placeEnnemis(this,def,libre,courb);for(const g of this.ennemis)g.eau=!['lave','cratere','forge','fleuve','dragon','mine','tombeau','flipper'].includes(def.id);
  }
  // position d'un danger à l'instant t
  ennemi(g,t){return etatEnnemi(this,g,t)}
  danger(g,t){
    const N=this.N;
    if(g.k==='traffic'){const i=(g.i+t*4.2)%N,p=this.pt(i,g.d);return{x:p.x,y:p.y,z:p.z,cap:p.cap,on:!this.trou[i|0]&&true}}
    if(g.k==='cross'){const s=Math.sin(t*g.w+g.ph),p=this.pt(g.i,s*g.amp),c=Math.cos(t*g.w+g.ph);return{x:p.x,y:p.y,z:p.z,cap:p.cap+(c>0?-1:1)*Math.PI/2,on:true}}
    if(g.k==='hop'){const u=Math.sin(t*(g.w+.6)+g.ph),p=this.pt(g.i,g.d+Math.sin(g.ph*7)*this.hw*.6);const h=u*9;return{x:p.x,y:p.y+Math.max(-3,h),z:p.z,cap:t*3,on:h>-1&&h<2.2}}
    if(g.k==='stomp'){const u=(t*(g.w*.5)+g.ph)%1,h=u<.15?(1-u/.15)*6:u<.4?0:u<.7?(u-.4)/.3*6:6,p=this.pt(g.i,g.d);return{x:p.x,y:p.y+h,z:p.z,cap:p.cap,on:h<1.5}}
    const p=this.pt(g.i,g.d);return{x:p.x,y:p.y,z:p.z,cap:p.cap+g.ph,on:true}
  }
  cherche(o){// recherche globale
    let b=0,bd=1e18;for(let i=0;i<this.N;i++){const d=(this.x[i]-o.x)**2+(this.z[i]-o.z)**2+((this.y[i]-o.y)*3)**2;if(d<bd){bd=d;b=i}}o.i=b;return b}
  loc(o){// met à jour o.i (réel) et o.d
    const N=this.N;if(o.i===undefined||o.i!==o.i)this.cherche(o);
    let b=Math.round(o.i)%N,bd=1e18;const c=b;
    for(let k=-7;k<=7;k++){const i=(c+k+N)%N,d=(this.x[i]-o.x)**2+(this.z[i]-o.z)**2;if(d<bd){bd=d;b=i}}
    const dx=o.x-this.x[b],dz=o.z-this.z[b],al=borne((dx*this.tx[b]+dz*this.tz[b])/this.pas,-1,1);
    o.i=((b+al)%N+N)%N;o.d=-dx*this.tz[b]+dz*this.tx[b];return b;
  }
  sol_(o){// hauteur et nature du sol
    const b=this.loc(o),N=this.N,a=Math.floor(o.i)%N,c=(a+1)%N,u=o.i-Math.floor(o.i);
    let y=this.y[a]+(this.y[c]-this.y[a])*u,s='route';const ad=Math.abs(o.d),hw=this.hw,mg=o.d>0?this.mgD[a]:this.mgG[a];
    if(this.trou[a])s='vide';
    else if(ad>hw){if(this.vide[a]){if(ad>hw+.7)s='vide'}else{s=mg>1?'herbe':'route';y-=.05}}
    if(s!=='vide'){
      for(const r of this.rampes){const e=(o.i-r.i+N)%N;if(e<=r.len&&ad<hw)y+=r.h*(e/r.len)}
      if(s==='route'){if(this.sol[a]===1)s='glace';for(const f of this.flaques)if(f.type===2){const e=((o.i-f.i+N*1.5)%N-N/2)*this.pas,g=o.d-f.d;if((e*e)/(f.r*f.r*1.8)+(g*g)/(f.r*f.r)<1)s='boue'}}
    }
    o.s=s;o.gy=y;o.mg=mg;return s;
  }
  mur(o,r=.9){// renvoie la normale (dx,dz) si contact avec la barrière
    const a=Math.floor(o.i)%this.N;if(this.vide[a]||this.trou[a])return null;
    const lim=this.hw+(o.d>0?this.mgD[a]:this.mgG[a])-r+.4,ex=Math.abs(o.d)-lim;if(ex<=0)return null;
    const s=o.d>0?-1:1;const nx=-this.tz[a]*s,nz=this.tx[a]*s;o.x+=nx*ex;o.z+=nz*ex;o.d+=s*ex;return{nx,nz}
  }
}

// ---------- Arènes ----------
export class Arene{
  constructor(def){
    this.def=def;this.genre='arene';const T=this.T=def.id==='banquise'?52:def.id==='toits'?46:48;this.ouvert=def.id==='toits';
    this.blocs=[];this.pentes=[];this.turbos=[];this.dangers=[];this.ennemis=[];this.boites=[];this.hw=T;
    const bloc=(x,z,w,d,h,m)=>this.blocs.push({x,z,w,d,h,m});
    const plate=(x,z,w,d,h,L,cotes)=>{bloc(x,z,w,d,h,'plate');for(const c of cotes){// pente vers le bloc
      const v={n:[0,1],s:[0,-1],e:[1,0],o:[-1,0]}[c];this.pentes.push({x:x+v[0]*(w/2+L/2)*(v[0]?1:0),z:z+v[1]*(d/2+L/2)*(v[1]?1:0),vx:v[0],vz:v[1],L,l:9,h})}};
    if(def.id==='village'){plate(0,0,20,20,3,12,'nseo');bloc(0,0,5,5,8,'fontaine');for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){bloc(a*27,b*27,9,9,6,'maison');bloc(a*36,b*10,3,7,2.6,'etal');bloc(a*10,b*36,7,3,2.6,'etal')}}
    if(def.id==='banquise'){plate(-24,0,14,30,3,12,'eo');plate(24,0,14,30,3,12,'eo');for(const[a,b]of[[0,18],[0,-18],[-30,34],[30,-34],[30,34],[-30,-34]])bloc(a,b,6,6,5,'glacon');bloc(0,0,8,8,5,'igloo')}
    if(def.id==='toits'){plate(0,22,30,10,3,11,'s');plate(0,-22,30,10,3,11,'n');for(const[a,b]of[[-24,0],[24,0]])bloc(a,b,6,12,3.4,'clim');for(const[a,b]of[[-34,-30],[34,30],[-34,30],[34,-30]])bloc(a,b,5,5,7,'pub')}
    const bt=def.id==='podium'?[]:def.id==='village'?[[0,20],[0,-20],[20,0],[-20,0],[36,24],[-36,24],[36,-24],[-36,-24],[24,38],[-24,38],[24,-38],[-24,-38],[6,6],[-6,-6]]:def.id==='banquise'?[[-24,8],[-24,-8],[24,8],[24,-8],[0,30],[0,-30],[10,10],[-10,-10],[40,20],[-40,20],[40,-20],[-40,-20],[14,40],[-14,-40]]:[[0,22],[0,-22],[10,22],[-10,-22],[0,0],[14,0],[-14,0],[36,12],[-36,12],[36,-12],[-36,-12],[20,38],[-20,38],[20,-38],[-20,-38]];
    for(const[x,z]of bt)this.boites.push({x,z,y:this.h(x,z),t:0});
    for(const[x,z,c]of def.id==='podium'?[]:def.id==='toits'?[[-40,0,0],[40,0,Math.PI]]:[[-42,0,0],[42,0,Math.PI],[0,42,-Math.PI/2],[0,-42,Math.PI/2]])this.turbos.push({x,z,cap:c,w:2.6,n:1});
    this.pieces=[];if(def.id!=='podium')for(let i=0;i<20;i++){const a=i/20*Math.PI*2,r=T*(i%2?.62:.9),x=Math.sin(a)*r,z=Math.cos(a)*r;if(this.h(x,z)===0)this.pieces.push({x,z,y:0,i:0,d:0,t:0})}
    this.bb=[-T,T,-T,T];
  }
  h(x,z){let y=0;for(const b of this.blocs)if(Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)y=Math.max(y,b.h);
    if(y===0)for(const p of this.pentes){const u=(x-p.x)*p.vx+(z-p.z)*p.vz,l=(x-p.x)*p.vz-(z-p.z)*p.vx;if(Math.abs(u)<=p.L/2&&Math.abs(l)<p.l/2)y=Math.max(y,p.h*(.5-u/p.L))}return y}
  dehors(x,z){return Math.abs(x)>this.T||Math.abs(z)>this.T}
  sol_(o){o.i=0;o.d=0;if(this.ouvert&&this.dehors(o.x,o.z)){o.s='vide';o.gy=-99;return'vide'}o.gy=this.h(o.x,o.z);o.s=this.def.id==='banquise'?'glace':'route';return o.s}
  loc(o){o.i=0;o.d=0;return 0}
  deplace(o,ox,oz,r=.9){// glissement contre les blocs
    let n=null;const y=o.y,ob=(x,z)=>{for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]])if(this.h(x+a,z+b)>y+1)return true;return false};
    if(ob(o.x,oz)){n={nx:Math.sign(ox-o.x)||1,nz:0};o.x=ox}
    if(ob(o.x,o.z)){n=n||{nx:0,nz:Math.sign(oz-o.z)||1};o.z=oz}
    if(!this.ouvert){const T=this.T-r;if(o.x>T){o.x=T;n={nx:-1,nz:0}}if(o.x<-T){o.x=-T;n={nx:1,nz:0}}if(o.z>T){o.z=T;n={nx:0,nz:-1}}if(o.z<-T){o.z=-T;n={nx:0,nz:1}}}
    return n;
  }
  danger(){return{on:false}}
}
