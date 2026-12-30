// Moteur de course (sans affichage) : conduite, objets, adversaires, classement
import {PILOTES,VEHICULES,OBJETS,TIRAGE,TIRAGE_BATAILLE,POINTS} from './data.js';
import {borne,ecart} from './piste.js';
export const PMAX=10,PDEP=3; // pièces : maximum et départ
const PERTE={huile:2,feu:3,glace:2,croque:2,tornade:2,geyser:2,glisse:3,choc:3,explose:5,orage:2,neige:1};
const G=27,REAP=1.5; // REAP : secondes avant le retour d'une caisse
// objets multiples : ils tournent autour du kart et arrêtent les tirs
export const ORBITE={boule3:'boule',banane3:'banane',canard3:'canard'};
// objets que l'on peut tenir derrière soi en gardant le bouton appuyé
export const TENABLE=new Set(['banane','faux','boule','canard']);
export const VITESSES=[{nom:'Tranquille',f:.84,ia:-.075,desc:'50 cc'},{nom:'Normal',f:1,ia:-.035,desc:'100 cc'},{nom:'Rapide',f:1.14,ia:0,desc:'150 cc'},{nom:'Fou furieux',f:1.29,ia:.005,desc:'200 cc'},{nom:'Reverse',f:1.14,ia:0,desc:'Reverse',rev:true}];

export function stats(p,v){const P=PILOTES[p],V=VEHICULES[v],r={};for(const k of['v','a','m','p','t'])r[k]=borne(V.s[k]+P.b[k]*.75,.5,11);return r}

export class Kart{
  constructor(n,p,v,humain,classe){
    this.n=n;this.pil=p;this.veh=v;this.humain=humain;this.trait=VEHICULES[v].trait;const s=this.st=stats(p,v);
    this.vm=(25.6+.5*s.v)*classe.f;this.acc=(7.5+1.15*s.a)*(.7+.3*classe.f);this.man=1.16+.052*s.m;this.masse=.7+.11*s.p;this.hors=.42+.045*s.t;if(this.trait==='terrain')this.hors=.96;
    this.x=this.y=this.z=0;this.cap=0;this.m=0;this.v=0;this.vy=0;this.sol=true;this.i=0;this.d=0;this.s='route';this.gy=0;
    this.dir=0;this.der=0;this.ch=0;this.niv=0;this.boost=0;this.air=0;this.fig=0;this.rampe=0;this.spin=0;this.spinT=1;this.spinK='';this.inv=0;this.star=0;this.mini=0;this.bulle=0;this.fusee=0;this.tarte=0;
    this.kx=this.kz=0;this.obj=null;this.nb=0;this.res=[];this.tient=0;this.hop=0;this.arme=0;this.dw=0;this.sensT=0;this.aide=0;this.roul=0;this.tour=0;this.prog=0;this.fini=0;this.rang=n+1;this.best=0;this.temps=[];this.t0=0;this.asp=0;this.aspT=0;this.chute=0;this.surI=0;this.sens=0;this.pH=0;
    this.pc=PDEP;this.cape=0;this.geant=0;this.or=0;this.vies=3;this.touches=0;this.mort=0;this.taille=1;this.pv={};this.freq=0;
    this.ia={lat:0,tO:2,lx:0,sk:0,bl:0,der:0,cible:null,rec:0,tm:0};
  }
}
const ENT={ia:1,g:0,av:0,fr:0,dr:0,sa:0,ob:0,ar:0};

export class Course{
  constructor(o){// {monde, karts:[{p,v,humain}], tours, classe(0-2), mode:'course'|'chrono'|'bataille', rnd}
    Object.assign(this,{monde:o.monde,tours:o.tours||3,mode:o.mode||'course',rnd:o.rnd||Math.random});
    this.cl=VITESSES[o.classe??1];this.t=-4.2;this.dt0=0;this.ev=[];this.pieges=[];this.tirs=[];this.expl=[];this.ordre=[];this.finis=[];this.fin=false;this.id=1;this.der=false;this.duree=180;
    this.evx=[];this.net=!!o.net;this.karts=o.karts.map((k,n)=>{const q=new Kart(n,k.p,k.v,!!k.humain,this.cl);q.nom=k.nom||PILOTES[k.p].nom;q.loin=!!k.loin;q.hum=!!k.hum||!!k.humain;return q});
    this.moi=this.karts.find(k=>k.humain)||null;
    const N=this.karts.length;
    this.karts.forEach((k,n)=>{k.ia.sk=this.cl.ia+(o.forces?o.forces[n]:-(n/N)*.05);k.ia.perso=(this.rnd()-.5);if(k.humain)k.ia.sk=-.02;
      if(this.mode==='bataille'){let a=n/N*Math.PI*2+.3;const M=this.monde,T=M.T*.84;for(let q=0;q<30;q++){let ok=true;for(let r=-3;r<=8;r+=1.5)for(const w of[-2.5,0,2.5])if(M.h(Math.sin(a)*(T-r)+Math.cos(a)*w,Math.cos(a)*(T-r)-Math.sin(a)*w)>0)ok=false;if(ok)break;a+=.05}k.x=Math.sin(a)*T;k.z=Math.cos(a)*T;k.y=this.monde.h(k.x,k.z);k.cap=k.m=a+Math.PI}
      else{const P=this.monde,q=o.grille?o.grille[n]:n,i=P.N-5-q*2.6,p=P.pt(i,(q%2?1:-1)*P.hw*.42);Object.assign(k,{x:p.x,y:p.y,z:p.z,cap:p.cap,m:p.cap,i});k.tour=-1;k.rang=q+1}
      this.monde.sol_(k);k.y=k.gy;k.prog=(k.tour*(this.monde.N||0))+k.i;k.surI=k.i});
    this.classe_();
    this.choix=o.choix&&o.choix.length?o.choix:null;this.choixMoi=!!o.choixMoi;this.enn=o.ennemis!==false&&this.mode!=='bataille'?this.monde.ennemis:[];for(const g of this.enn)g.ko=0;this.EE=[];this.EP=[];
  }
  e(t,k,o){this.ev.push({...o,t,k})}
  classe_(){
    if(this.mode==='bataille'){this.ordre=[...this.karts].sort((a,b)=>(a.mort?a.mort:1e9)===(b.mort?b.mort:1e9)?(b.vies-a.vies)||(b.touches-a.touches)||(a.n-b.n):(b.mort||1e9)-(a.mort||1e9))}
    else this.ordre=[...this.karts].sort((a,b)=>a.fini&&b.fini?a.fini-b.fini:a.fini?-1:b.fini?1:b.prog-a.prog);
    this.ordre.forEach((k,i)=>k.rang=i+1);
  }
  pas(dt,ent){
    this.ev=this.evx;this.evx=[];const av=this.t;this.t+=dt;const t=this.t;this.vifs(t);
    for(const[c,n]of[[-3.2,1],[-1.2,2]])if(av<c&&t>=c)this.e('bip',null,{n});
    if(av<0&&t>=0){this.e('go');for(const k of this.karts){k.t0=0;if(k.loin)continue;const pr=k.pre||0;if(k.humain){if(pr>.05&&pr<=1.3){this.turbo(k,k.trait==='depart'?2.6:1.3,'depart')}else if(pr>1.9){k.spin=k.spinT=.9;k.spinK='cale';this.e('cale',k)}}else if(this.rnd()<.45+this.cl.ia*3)this.turbo(k,.9,'depart')}}
    for(const k of this.karts){
      if(k.mort)continue;if(k.loin){if(t>=0){this.suit(k,dt);if(k.star>0||k.geant>0)this.croise(k)}else k.freq=.4;continue}
      let e=k.humain&&!k.fini&&!k.auto?ent:this.pense(k,dt);
      if(t<0){if(k.humain){k.pre=ent.av&&!ent.auto?(k.pre||0)+dt:0;k.freq=ent.av?.6:0}else k.freq=.3+.3*Math.sin(t*9+k.n);continue}
      this.conduire(k,e,dt);
    }
    if(t>=0){this.chocs(dt);this.objets(dt)}
    if(this.mode==='bataille')this.finBataille();
    this.classe_();
  }
  // ennemis : état à cet instant (EE) et un peu plus tard, pour les ordinateurs qui les évitent (EP)
  vifs(t){const M=this.monde;this.enn.forEach((g,j)=>{const ko=g.ko>t;this.EE[j]=ko?null:M.ennemi(g,t);this.EP[j]=ko?null:M.ennemi(g,t+.55)})}
  assomme(j,par){const g=this.enn[j],o=this.EE[j];if(!o)return;g.ko=this.t+9;this.EE[j]=null;if(par&&!par.loin)par.pc=Math.min(PMAX,par.pc+2);this.e('ko',null,{g,par,x:o.x,y:o.y,z:o.z})}
  croise(k){if(k.fusee>0||k.cape>0)return;for(let j=0;j<this.enn.length;j++){const o=this.EE[j];if(!o)continue;let dx=k.x-o.x,dz=k.z-o.z;if(dx*dx+dz*dz>1600)continue;
      if((k.star>0||k.geant>0)&&this.enn[j].m!=='jet'&&dx*dx+dz*dz<7*k.taille){this.assomme(j,k);continue}
      if(k.loin)continue;for(const h of o.H){dx=k.x-h.x;dz=k.z-h.z;const r=h.r+.55*k.taille;if(dx*dx+dz*dz>r*r||k.y-h.y>h.h||k.y-h.y<-1.6||h.sol&&!k.sol)continue;const ob=k.obj;
        if(this.touche(k,h.ty)){if(h.ty==='tornade'||h.ty==='geyser'){k.vy=h.ty==='tornade'?12:10;k.sol=false;k.air=0;k.rampe=0}if(h.ty==='croque'){k.vy=8;k.sol=false;k.air=0;k.rampe=0;if(ob&&k.obj){k.obj=null;k.nb=0}}this.e('ennemi',k,{m:this.enn[j].m,ty:h.ty,perdu:h.ty==='croque'&&!!ob})}break}}}
  turbo(k,d,src){if(k.trait==='turbo')d*=1.35;k.boost=Math.max(k.boost,d);this.e('turbo',k,{src})}
  touche(k,type,par){// renvoie true si touché
    if(k.loin)return false;
    if(k.inv>0||k.star>0||k.geant>0||k.cape>0||k.fusee>0||k.chute>0||k.fini&&this.mode!=='bataille'&&k.humain||k.mort)return false;
    if(k.bulle>0){k.bulle=0;k.inv=.6;this.e('pop',k);return false}
    let d={huile:1,feu:1.15,glace:1.15,croque:1.35,tornade:1.35,geyser:1.2,glisse:1.05,choc:1.25,explose:1.7,orage:.8,neige:.6}[type]||1;if(k.trait==='savon')d*=.5;
    // assez de pièces pour payer : choc amorti ; poches vides : choc plus long
    const pr=PERTE[type]||3,perd=Math.min(pr,k.pc);d*=k.pc>=pr?.68:k.pc>0?.9:1.12;k.pc-=perd;if(perd)this.e('perte',k,{n:perd});
    k.spin=k.spinT=d;k.spinK=type;k.der=0;k.ch=0;k.boost=0;k.inv=d+1.4;if(type==='explose'){k.vy=9;k.sol=false}if(k.trait==='reprise')k.rep=1;
    if(type!=='orage'&&k.obj&&type==='explose'){k.obj=null;k.nb=0}
    if(k.tient)this.perd(k);k.arme=0;
    this.e('touche',k,{type,par,eid:this.eid});
    if(this.mode==='bataille'&&type!=='orage'){k.vies--;if(par&&par!==k){par.touches++}if(k.vies<=0){k.mort=this.t;this.e('elimine',k,{par})}}
    return true;
  }
  perd(k){k.tient=0;if(!k.obj)return;k.nb--;if(k.nb<=0){k.obj=null;k.nb=0}}
  conduire(k,e,dt){
    const M=this.monde,arene=M.genre==='arene',ox=k.x,oz=k.z,oy=k.y;
    for(const c of['inv','star','bulle','fusee','tarte','boost','mini','cape','geant','or'])if(k[c]>0){k[c]-=dt;if(k[c]<=0){k[c]=0;if(c==='cape'||c==='geant'){k.inv=Math.max(k.inv,.8);this.e('finobjet',k,{o:c})}if(c==='mini')this.e('grandit',k);if(c==='fusee'){this.e('fuseefin',k);k.inv=1;k.boost=.8}}}
    if(k.or>0&&k.spin<=0)k.boost=Math.max(k.boost,.15);
    k.taille+=((k.geant>0?1.95:k.mini>0?.5:k.star>0?1.12:1)-k.taille)*Math.min(1,dt*7);
    if(k.chute>0){k.chute-=dt;if(k.chute<=0)this.replace(k);return}
    let st=borne(e.g||0,-1,1),av=e.av,fr=e.fr;const dr_=!!e.dr;
    if(k.spin>0){k.spin-=dt;st=0;av=0;fr=0;k.v*=Math.exp(-2.6*dt);if(k.spin<=0){k.spin=0;if(k.rep){k.rep=0;this.turbo(k,.9,'mini')}}}
    if(k.fusee>0){this.autopilote(k,dt);}
    else{
    // conduite assistée : léger rappel vers la piste quand on va en sortir
    if(k.aide&&!e.ia&&!arene&&k.v>8){const T=.5,X=k.x+Math.sin(k.m)*k.v*T,Z=k.z+Math.cos(k.m)*k.v*T,j=k.i+k.v*T/M.pas,p=M.pt(j,0),q=Math.floor(j)%M.N,d2=-(X-p.x)*M.tz[q]+(Z-p.z)*M.tx[q],lim=M.hw-1.4,c=borne((Math.abs(d2)-lim)/3,0,1);if(c>0)st=borne(st*(1-.55*c)-Math.sign(d2)*c*.95,-1,1)}
    k.dir+=(st-k.dir)*Math.min(1,dt*(k.humain?10:12));
    const sa=e.sa&&!k.pv.sa,dr=e.dr;
    if(sa&&k.sol&&!k.spin&&k.v>-2){k.vy=7.2;k.sol=false;k.rampe=0;this.e('saut',k)}
    else if(sa&&!k.sol&&k.rampe>0&&k.air<.45&&!k.fig){k.fig=1;k.figT=0;this.e('figure',k)}
    // dérapage
    // on appuie : petit saut. On garde appuyé en tournant : le kart se cale dans le dérapage à la réception.
    const part=()=>{k.der=Math.sign(st);k.ch=0;k.niv=0;k.arme=0;k.dw=0;this.e('derape',k)};
    if(e.ia){if(dr&&!k.der&&k.sol&&Math.abs(st)>.25&&k.v>11&&!k.spin)part()}
    else{if(dr&&!k.pv.dr&&!k.der&&!k.spin){if(k.sol&&k.v>4){const el=k.vy>3.5;k.vy=Math.max(0,k.vy)+3.5;k.sol=false;k.air=0;k.rampe=el?1:0;k.hop=1;k.arme=1;if(el){k.fig=1;k.figT=0;this.e('figure',k)}else this.e('hop',k)}else if(!k.sol&&k.rampe>0&&k.air<.6&&!k.fig){k.fig=1;k.figT=0;k.arme=1;this.e('figure',k)}else k.arme=1}
      if(!dr)k.arme=0;if(k.arme&&k.sol&&!k.der&&!k.spin&&Math.abs(st)>.2&&k.v>9)part()}
    if(k.der){
      if(!dr||k.v<8||k.spin){const n=k.niv;k.der=0;k.ch=0;k.niv=0;if(n&&!k.spin)this.turbo(k,[0,.75,1.35,2.2][n],'mini')}
      else if(k.sol){k.ch+=dt*(k.trait==='derape'?1.4:1)*(.78+.5*Math.max(0,st*k.der));const n=k.ch>3.1?3:k.ch>1.9?2:k.ch>.85?1:0;if(n>k.niv){k.niv=n;this.e('etincelle',k,{n})}}
    }
    // vitesse
    const off=k.s==='herbe'&&k.sol,boue=k.s==='boue'&&k.sol&&k.trait!=='flotte';
    let vm=k.vm*(1+(k.humain?0:k.elast||0));vm*=1+.006*k.pc;if(k.fini)vm*=.8;
    if(k.trait==='ligne'&&Math.abs(k.dir)<.12)vm*=1.045;
    if(k.mini>0)vm*=.72;if(k.star>0)vm*=1.18;if(k.geant>0)vm*=1.08;
    if(k.boost>0)vm*=1.33;else if(!(k.star>0||k.geant>0)){if(off)vm*=k.hors;if(boue)vm*=Math.max(.5,k.hors)}
    if(av){if(k.v<vm){const a=k.boost>0?46:k.star>0?24:k.acc;k.v+=a*(k.boost>0?1:Math.max(.12,1.15-Math.max(0,k.v)/vm))*dt;if(k.v>vm)k.v=vm}else k.v-=(k.v-vm)*(off||boue?4:1.8)*dt}
    else if(k.boost>0){k.v+=(vm-k.v)*4*dt}
    else if(!fr)k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),7*dt);
    if(fr)k.v=k.v>0?Math.max(k.v-34*dt,av?3:-.1):Math.max(-9,k.v-14*dt);
    // direction
    const vabs=Math.abs(k.v),q=borne(vabs/9,0,1)*(1-.3*borne((vabs-18)/22,0,1));
    // dérapage : le virage continue tout seul. Vers l'intérieur il se serre, vers l'extérieur il s'élargit, sans à-coup.
    let w;if(k.der){const s=borne(k.dir*k.der,-1,1),f=s<0?.8+.52*s:.8+.55*s;k.dw+=(f-k.dw)*Math.min(1,dt*(k.dw<.4?14:8));w=k.der*k.dw*(k.trait==='serre'?1.18:1)*k.man*q}else w=k.dir*k.man*q;
    if(!k.sol)w*=k.trait==='air'||k.hop?.95:.35;if(k.v<-.5)w=-w;
    if(!k.spin){k.cap-=w*dt;k.v*=1-(k.der?.05:.09)*Math.abs(k.dir)*dt}
    const glace=k.s==='glace'&&k.trait!=='flotte';let gr=!k.sol?1.2:k.der?(glace?3.2:8.5):glace?3+k.st.t*.18:13;if(k.spin)gr=1;
    k.m+=ecart(k.cap,k.m)*Math.min(1,dt*gr);
    k.x+=Math.sin(k.m)*k.v*dt+k.kx*dt;k.z+=Math.cos(k.m)*k.v*dt+k.kz*dt;const f=Math.exp(-4*dt);k.kx*=f;k.kz*=f;
    }
    // murs
    let n=null;if(arene)n=M.deplace(k,ox,oz);else{M.loc(k);n=M.mur(k)}
    if(n&&!k.fusee){const vx=Math.sin(k.m)*k.v,vz=Math.cos(k.m)*k.v,vn=vx*n.nx+vz*n.nz;if(vn<0){const imp=-vn;let wx=vx-vn*n.nx*1.0,wz=vz-vn*n.nz*1.0;const nv=Math.hypot(wx,wz),sg=Math.sign(k.v)||1;
        if(nv>1.5){const na=Math.atan2(wx*sg,wz*sg);k.m=na;k.cap+=ecart(na,k.cap)*Math.min(1,(imp>6?.55:.25))}k.v=sg*nv*(1-Math.min(.35,imp*.022));k.kx+=n.nx*Math.min(6,imp*.4);k.kz+=n.nz*Math.min(6,imp*.4);
        if(imp>5&&!(k.mt>0)){this.e('mur',k,{imp});k.mt=.35;if(imp>12){k.der=0;k.niv=0}if(k.trait==='reprise'&&imp>8)this.turbo(k,.5,'mini')}k.ia.mur=(k.ia.mur||0)+dt}}
    if(k.mt>0)k.mt-=dt;
    // vertical
    const s=M.sol_(k);if(s==='vide'&&!k.fusee){k.sol=false}
    if(k.fusee>0){k.y+=(k.gy+1.1-k.y)*Math.min(1,dt*8);if(s==='vide')k.y=Math.max(k.y,(M.y?M.y[Math.floor(k.i)%M.N]:0)+1);k.sol=false;k.vy=0}
    else if(k.sol){const vyS=(k.gy-oy)/dt,pr=k.y+k.vy*dt-.5*G*dt*dt;if(k.gy>=pr-.12&&!(k.vy>3&&pr>k.gy+.02)){k.y=k.gy;k.vy=borne(vyS,-14,14)}else{k.sol=false;k.air=0;k.rampe=k.vy>3.5?1:0;k.y=pr}}
    if(!k.sol&&!(k.fusee>0)){k.air+=dt;k.vy-=G*dt;k.y+=k.vy*dt;if(s!=='vide'&&k.y<=k.gy){if(k.y<k.gy-2.2&&!arene){/* sous le tablier : on tombe */}else{const ch=-k.vy;k.y=k.gy;k.vy=0;k.sol=true;if(k.air>.18&&!k.hop)this.e('pose',k,{f:ch});k.hop=0;if(k.fig){this.turbo(k,k.trait==='figure'?1.6:.8,'figure')}k.fig=0;k.rampe=0;k.air=0}}}
    if(k.fig)k.figT+=dt;
    const bas=arene?-12:(M.y[Math.floor(k.i)%M.N]-11);if(k.y<bas){k.chute=1.1;k.v=0;k.vy=0;this.e('chute',k);{const n=Math.min(3,k.pc);k.pc-=n;if(n)this.e('perte',k,{n})}if(this.mode==='bataille'){k.vies--;if(k.vies<=0){k.mort=this.t;this.e('elimine',k,{})}}return}
    // turbos au sol
    if(k.sol){for(const b of M.turbos){let on;if(arene){const dx=k.x-b.x,dz=k.z-b.z;on=dx*dx+dz*dz<9}else{const N=M.N,e2=((k.i-b.i+N*1.5)%N)-N/2;on=e2>-1.2&&e2<b.n*2.2&&Math.abs(k.d-b.d)<b.w+.5}if(on&&k.boost<.75)this.turbo(k,.95,'sol')}
      if(!arene&&k.s!=='vide'&&!M.vide[Math.floor(k.i)%M.N])k.surI=k.i}
    // dangers
    if(!(k.fusee>0||k.cape>0))for(const g of M.dangers){const p=M.danger(g,this.t);if(!p.on)continue;const dx=k.x-p.x,dz=k.z-p.z;if(g.k==='bond'){if(k.sol&&dx*dx+dz*dz<5.5&&k.v>3){k.vy=11.5;k.sol=false;k.rampe=1;k.air=0;k.fig=0;k.hop=0;k.arme=0;k.der=0;this.e('bond',k,{g})}continue}const r=g.m==='taxi'||g.m==='wagonnet'?2.3:g.m==='pilon'||g.m==='vache'?2:1.6;if(dx*dx+dz*dz<r*r&&Math.abs(k.y-p.y)<2.2){if(this.touche(k,g.k==='traffic'||g.k==='hop'?'explose':'choc'))this.e('danger',k,{m:g.m})}}
    this.croise(k);
    // pièces
    if(k.pc<PMAX&&!k.fini)for(const b of M.pieces)if(b.t<=0){const dx=k.x-b.x;if(dx>2.2||dx<-2.2)continue;const dz=k.z-b.z;if(dx*dx+dz*dz<3.2*k.taille&&Math.abs(k.y-b.y)<2.2){b.t=6;k.pc++;this.e('piece',k,{b});if(k.pc>=PMAX)break}}
    // caisses
    for(const b of M.boites)if(b.t<=0){const dx=k.x-b.x,dz=k.z-b.z;if(dx*dx+dz*dz<4.6&&Math.abs(k.y-b.y)<2.6){b.t=REAP;this.e('caisse',k,{b});if(!k.fini){if(!k.obj&&!(k.roul>0)&&!k.res.length)k.roul=1.5;else if(!(k.roul2>0)&&k.res.length<(k.trait==='double'?2:1))k.roul2=1.5}}}
    if(k.roul>0){k.roul-=dt;if(e.ob&&!k.pv.ob&&k.roul<1)k.roul=0;if(k.roul<=0){k.obj=this.tire(k);k.nb=OBJETS[k.obj].n;this.e('objet',k,{o:k.obj})}}
    else if(k.obj&&!(k.fusee>0)){
      if(e.ia){if(e.ob&&!k.pv.ob&&!k.spin)this.utilise(k,e.ar)}
      else{// bouton gardé : l'objet est tenu derrière et protège ; relâché : il part, devant ou derrière selon la direction
        if(e.se)k.sensT=e.se;if(e.ob&&!k.pv.ob&&!k.spin){k.sensT=e.se||0;if(TENABLE.has(k.obj))k.tient=1;else this.utilise(k,this.vers(k))}
        else if(k.tient&&!e.ob&&!k.spin)this.utilise(k,this.vers(k))}}
    if(!k.obj)k.tient=0;
    if(k.roul2>0){k.roul2-=dt;if(k.roul2<=0){const o=this.tire(k);k.res.push([o,OBJETS[o].n]);this.e('objet',k,{o,res:1})}}
    if(!k.obj&&!(k.roul>0)){if(k.res.length)[k.obj,k.nb]=k.res.shift();else if(k.roul2>0){k.roul=k.roul2;k.roul2=0}}
    k.pv.sa=e.sa;k.pv.ob=e.ob;k.pv.dr=dr_;
    // progression
    if(!arene){const N=M.N,av2=k.pi??k.i;if(av2>N*.75&&k.i<N*.25){k.tour++;this.passe(k)}else if(av2<N*.25&&k.i>N*.75)k.tour--;k.pi=k.i;k.prog=k.tour*N+k.i;
      const a=Math.floor(k.i)%N,dd=Math.sin(k.cap)*M.tx[a]+Math.cos(k.cap)*M.tz[a];k.sens=dd<-.35&&k.v>3?k.sens+dt:0;
      // aspiration
      let as=0;if(k.v>16&&k.sol&&!k.boost)for(const o of this.karts){if(o===k||o.mort)continue;const dx=o.x-k.x,dz=o.z-k.z,L=Math.hypot(dx,dz);if(L<15&&L>2.5&&(dx*Math.sin(k.m)+dz*Math.cos(k.m))/L>.965&&o.v>14){as=1;break}}
      k.asp=as?k.asp+dt*(k.trait==='aspi'?2:1):Math.max(0,k.asp-dt*2);if(k.asp>1.7){k.asp=0;this.turbo(k,.8,'aspi')}}
    k.freq=borne(Math.abs(k.v)/38,0,1.3)*.8+(av?.2:0);
  }
  autopilote(k,dt){const M=this.monde;if(M.genre==='arene'){k.fusee=0;return}
    const p=M.pt(k.i+7,0),a=Math.atan2(p.x-k.x,p.z-k.z);k.cap+=ecart(a,k.cap)*Math.min(1,dt*9);k.m=k.cap;k.v+=(k.vm*1.75-k.v)*Math.min(1,dt*3);k.dir=0;k.der=0;k.x+=Math.sin(k.m)*k.v*dt;k.z+=Math.cos(k.m)*k.v*dt}
  replace(k){const M=this.monde;k.v=0;k.vy=0;k.kx=k.kz=0;k.der=0;k.spin=0;k.fig=0;k.inv=2.2;k.sol=false;
    if(M.genre==='arene'){let b=[0,0],bd=-1;for(let q=0;q<12;q++){const x=(this.rnd()-.5)*M.T*1.3,z=(this.rnd()-.5)*M.T*1.3;let d=1e9;if(M.h(x,z)>0)continue;for(const o of this.karts)if(o!==k)d=Math.min(d,Math.hypot(o.x-x,o.z-z));if(d>bd){bd=d;b=[x,z]}}k.x=b[0];k.z=b[1];k.y=4;k.cap=k.m=Math.atan2(-k.x,-k.z)}
    else{const N=M.N;let i=k.surI;for(let q=0;q<40;q++){let ok=true;for(let j=-1;j<9;j++)if(M.trou[(Math.floor(i)+j+N)%N])ok=false;for(const r of M.rampes)if(((i-r.i+N)%N)<r.len+1)ok=false;if(ok)break;i=(i-1+N)%N}
      const p=M.pt(i,0);k.x=p.x;k.z=p.z;k.y=p.y+3.5;k.cap=k.m=p.cap;if(k.i>N*.75&&i<N*.25){k.tour++}else if(k.i<N*.25&&i>N*.75)k.tour--;k.i=i;k.pi=i}
    M.sol_(k);this.e('retour',k)}
  passe(k){const t=this.t;if(k.fini)return;if(k.tour<=0){if(k.tour===0&&!k.dep){k.dep=1;k.t0=0}return}
    if((k.maxT||0)>=k.tour)return;k.maxT=k.tour;const d=t-k.t0;k.t0=t;k.temps.push(d);if(!k.best||d<k.best)k.best=d;
    if(k.tour>=this.tours){if(!k.fini){k.fini=t;k.der=0;this.finis.push(k);this.classe_();this.e('arrivee',k,{rang:k.rang,tps:t})}}else this.e('tour',k,{n:k.tour+1,tps:d,dernier:k.tour+1===this.tours})}
  terminer(){// temps estimés pour ceux qui roulent encore
    const M=this.monde;this.classe_();let av=Math.max(0,...this.finis.map(k=>k.fini));for(const k of this.ordre)if(!k.fini){const reste=this.tours*M.N-k.prog,tt=this.t+reste*M.pas/(k.vm*.86);k.est=Math.max(tt,av+.2);av=k.est}}
  // ---- réseau : karts pilotés par un autre appareil
  code(k){const a=v=>Math.round(v*100)/100;return[k.n,a(k.x),a(k.y),a(k.z),a(k.cap),a(k.m),a(k.v),a(k.dir),k.der,k.niv,a(k.boost),a(k.star),a(k.bulle),a(k.fusee),a(k.mini),a(k.tarte),a(k.inv),a(k.chute),k.vies,k.tour,a(k.vy),k.sol?1:0,a(k.i),k.fig,a(k.cape),a(k.geant),a(k.or),k.obj||0,k.nb,k.pc,k.tient?1:0]}
  decode(a,t){const k=this.karts[a[0]];if(!k||!k.loin)return;if(k.rt!=null&&t<k.rt)return;k.rt=t;const p=k.rec;k.rec={x:a[1],y:a[2],z:a[3],cap:a[4],m:a[5],v:a[6],vy:a[20],sol:a[21],i:a[22],tour:a[19],t,w:p&&t>p.t?borne(ecart(a[4],p.cap)/(t-p.t),-3,3):0};
    k.dir=a[7];k.der=a[8];k.niv=a[9];k.boost=a[10];k.star=a[11];k.bulle=a[12];k.fusee=a[13];k.mini=a[14];k.tarte=a[15];if(!(k.spin>0))k.inv=a[16];k.chute=a[17];k.vies=a[18];if(a[23]&&!k.fig)k.figT=0;k.fig=a[23];k.cape=a[24]||0;k.geant=a[25]||0;k.or=a[26]||0;k.obj=a[27]||null;k.nb=a[28]||0;k.pc=a[29]||0;k.tient=a[30]||0}
  suit(k,dt){const M=this.monde,r=k.rec;for(const c of['inv','star','bulle','fusee','tarte','boost','mini','spin','chute','cape','geant','or'])if(k[c]>0)k[c]=Math.max(0,k[c]-dt);
    k.taille+=((k.geant>0?1.95:k.mini>0?.5:k.star>0?1.12:1)-k.taille)*Math.min(1,dt*7);if(k.fig)k.figT+=dt;if(!r)return;
    const g=borne(this.t-r.t,0,.4),am=r.m+r.w*g*.5,x=r.x+Math.sin(am)*r.v*g,z=r.z+Math.cos(am)*r.v*g,L=Math.hypot(x-k.x,z-k.z),q=1-Math.exp(-13*dt);
    if(L>14){k.x=x;k.z=z;k.y=r.y;k.i=r.i}else{k.x+=Math.sin(am)*r.v*dt;k.z+=Math.cos(am)*r.v*dt;k.x+=(x-k.x)*q;k.z+=(z-k.z)*q}
    k.cap+=ecart(r.cap+r.w*g,k.cap)*q;k.m+=ecart(am,k.m)*q;k.v+=(r.v-k.v)*q;k.vy=r.vy;k.tour=r.tour;if(M.genre==='piste'&&Math.abs(((k.i-r.i+M.N*1.5)%M.N)-M.N/2)>25)k.i=r.i;
    M.sol_(k);k.sol=!!r.sol&&k.s!=='vide';if(k.sol)k.y+=(k.gy-k.y)*Math.min(1,dt*22);else{const y=r.y+r.vy*g-(k.fusee>0?0:.5*G*g*g);k.y+=((k.s==='vide'?y:Math.max(y,k.gy))-k.y)*q}
    if(M.genre==='piste'){let to=k.tour;if(r.i>M.N*.75&&k.i<M.N*.25)to++;else if(r.i<M.N*.25&&k.i>M.N*.75)to--;k.prog=to*M.N+k.i}k.freq=borne(Math.abs(k.v)/38,0,1.3)*.8+.15}
  distant(m){// évènement reçu d'un autre appareil
    const k=this.karts[m.n];if(!k||!k.loin)return;const ev=(t,o)=>this.evx.push({...o,t,k});
    if(m.e==='utilise'){if(k.mort)return;const sv=[k.x,k.z,k.cap,k.v,k.y];[k.x,k.z,k.cap,k.v,k.y]=m.p;this.monde.sol_(k);k.obj=m.o;k.nb=1;const n=this.ev.length;this.utilise(k,m.ar,m);this.evx.push(...this.ev.splice(n));k.obj=null;[k.x,k.z,k.cap,k.v,k.y]=sv;this.monde.sol_(k)}
    if(m.e==='touche'){k.spin=k.spinT=m.d;k.spinK=m.ty;k.der=0;k.boost=0;const par=m.par==null?null:this.karts[m.par];if(this.mode==='bataille'&&m.ty!=='orage'&&par&&par!==k)par.touches++;if(m.eid){this.tirs=this.tirs.filter(s=>s.id!==m.eid);this.pieges=this.pieges.filter(s=>s.id!==m.eid)}ev('touche',{type:m.ty,par})}
    if(m.e==='caisse'){const b=this.monde.boites[m.b];if(b){b.t=REAP;ev('caisse',{b})}}
    if(m.e==='piece'){const b=this.monde.pieces[m.b];if(b){b.t=6;ev('piece',{b})}}if(m.e==='perte')ev('perte',{n:m.nb});
    if(m.e==='elimine'&&!k.mort){k.mort=Math.max(.01,this.t);k.vies=0;ev('elimine',{})}
    if(m.e==='arrivee'&&!k.fini){k.fini=m.tps;k.best=m.best;this.finis.push(k);ev('arrivee',{})}
    if(m.e==='pop'){k.bulle=0;ev('pop',{})}if(m.e==='pose')ev('pose',{f:m.f});if(m.e==='chute')ev('chute',{})}
  // ---- chocs entre karts
  // renvoie 1 si l'objet doit partir dans l'autre sens que son sens habituel
  vers(k){const s=k.sensT,tra=k.obj==='banane'||k.obj==='banane3'||k.obj==='faux';k.sensT=0;return s===2?1:s?(tra?s>0:s<0)?1:0:0}
  chocs(dt){const K=this.karts;
    // un kart touche l'objet tenu derrière un autre
    for(const q of K)if(q.tient&&q.obj&&!q.mort)for(const p of K){if(p===q||p.mort||p.chute>0||p.cape>0||q.cape>0)continue;const dx=p.x-(q.x-Math.sin(q.cap)*2.3),dz=p.z-(q.z-Math.cos(q.cap)*2.3);if(dx*dx+dz*dz>2.2*p.taille||Math.abs(p.y-q.y)>1.6||p.inv>0)continue;if(!p.loin)this.touche(p,q.obj==='banane'?'glisse':'choc',q);if(!q.loin)this.perd(q);break}for(let a=0;a<K.length;a++)for(let b=a+1;b<K.length;b++){const p=K[a],q=K[b];if(p.mort||q.mort||p.chute>0||q.chute>0||p.loin&&q.loin||p.cape>0||q.cape>0)continue;const dx=q.x-p.x,dz=q.z-p.z,R=1.05*(p.taille+q.taille),d2=dx*dx+dz*dz;if(d2>R*R||Math.abs(p.y-q.y)>1.6)continue;
      const fo=k=>k.star>0||k.fusee>0||k.geant>0;if(fo(p)&&!fo(q)){this.touche(q,'choc',p);continue}if(fo(q)&&!fo(p)){this.touche(p,'choc',q);continue}
      if(p.mini>0&&!(q.mini>0)&&q.v>10){this.touche(p,'choc',q)}else if(q.mini>0&&!(p.mini>0)&&p.v>10)this.touche(q,'choc',p);
      const d=Math.sqrt(d2)||.01,nx=dx/d,nz=dz/d,ex=R-d,mt=p.masse+q.masse,fp=q.masse/mt,fq=p.masse/mt;if(!p.loin){p.x-=nx*ex*fp;p.z-=nz*ex*fp}if(!q.loin){q.x+=nx*ex*fq;q.z+=nz*ex*fq}
      const rv=(Math.sin(p.m)*p.v-Math.sin(q.m)*q.v)*nx+(Math.cos(p.m)*p.v-Math.cos(q.m)*q.v)*nz;if(rv>0){const j=Math.min(9,rv*.7+2.2);if(!p.loin){p.kx-=nx*j*fp*1.4;p.kz-=nz*j*fp*1.4}if(!q.loin){q.kx+=nx*j*fq*1.4;q.kz+=nz*j*fq*1.4}if(!(p.cc>this.t)){this.e('choc',p,{q,f:rv});p.cc=this.t+.3}}}}
  // ---- objets
  tire(k){let T;if(this.mode==='bataille'){T={...TIRAGE_BATAILLE}}else{const n=this.karts.length;let f=n>1?(k.rang-1)/(n-1):.4;if(k.trait==='chance')f=Math.min(1,f+.2);T={};for(const o in TIRAGE){const[a,b,c]=TIRAGE[o];T[o]=f<.5?a+(b-a)*f*2:b+(c-b)*(f-.5)*2}if(this.t<25){T.orage=0;T.frelon=0;T.baguette=0}if(n===1&&!this.choix)return'piment';if(this.tirs.some(s=>s.k==='frelon'))T.frelon=0}
    if(this.choix&&(!this.choixMoi||k.humain)){const Q={};for(const o of this.choix)if(o!=='frelon'||T.frelon!==0||this.choix.length===1)Q[o]=(T[o]||0)*.6+8;T=Q}
    let s=0;for(const o in T)s+=T[o];let r=this.rnd()*s;for(const o in T){r-=T[o];if(r<=0)return o}return'banane'}
  utilise(k,ar,f){k.tient=0;const o=k.obj,M=this.monde,idu=f?f.id:k.n*100000+(k.cpt=(k.cpt||0)+1);let cib=null;const vise=q=>cib=f?(f.cib==null?null:this.karts[f.cib]):q;const sx=Math.sin(k.cap),sz=Math.cos(k.cap);
    const arr=ar;if((o==='banane'||o==='banane3'||o==='faux')&&ar)ar=2;const tir=(t,o2)=>this.tirs.push({id:idu,k:t,par:k,x:k.x+sx*(arr?-2.4:2.4),z:k.z+sz*(arr?-2.4:2.4),y:k.y+.5,i:k.i,d:k.d,cap:k.cap+(arr?Math.PI:0),t:0,...o2});
    if(o==='banane'||o==='banane3'||o==='faux'){if(ar===2){tir('lob',{vy:9,v:k.v+14,pose:o==='faux'?'faux':'banane',cap:k.cap,x:k.x,z:k.z})}else this.pieges.push({id:idu,k:o==='faux'?'faux':'banane',x:k.x-sx*2.3,z:k.z-sz*2.3,y:k.gy>-50?k.gy:k.y,par:k,t:0})}
    if(o==='boule'||o==='boule3')tir('boule',{v:Math.max(34,k.v+16),vie:7,reb:5});
    if(o==='neige')tir('neige',{v:Math.max(38,k.v+20),vie:3,reb:3});
    if(o==='frisbee')tir('frisbee',{v:Math.max(40,k.v+24)});
    if(o==='canard'||o==='canard3'){tir('canard',{v:arr?30:Math.max(36,k.vm*1.32),vie:arr?6:11,cible:arr?null:vise(this.devant(k))})}
    if(o==='bombe')tir('bombe',{v:arr?6:k.v+17,vy:arr?4:9,vie:2.4});
    if(o==='frelon'){tir('frelon',{v:58,vie:25,cible:vise(this.ordre.find(q=>!q.fini)||this.ordre[0])})}
    if(o==='piment'||o==='piment3')this.turbo(k,1.25,'piment');
    if(o==='pimentor'){k.or=6;this.turbo(k,.6,'piment')}if(o==='geant'){k.geant=7;k.mini=0;k.spin=0}if(o==='cape')k.cape=6;
    if(o==='ressort'){k.vy=14.5;k.sol=false;k.air=0;k.rampe=1;k.y+=.05}
    if(o==='klaxon'){for(const q of this.karts)if(q!==k&&!q.mort&&Math.hypot(q.x-k.x,q.z-k.z)<11&&Math.abs(q.y-k.y)<5)this.touche(q,'choc',k);for(const s of this.tirs)if(s.par!==k&&Math.hypot(s.x-k.x,s.z-k.z)<16)s.mort=1;for(const p of this.pieges)if(Math.hypot(p.x-k.x,p.z-k.z)<11)p.mort=1;this.e('onde',k)}
    let gain=null;if(o==='pie'){const L=this.karts.filter(q=>q!==k&&!q.mort&&q.obj&&!q.fini&&!(q.cape>0)),v=vise(L.length?L[this.rnd()*L.length|0]:null);if(v&&!k.loin)gain=[v.obj,v.nb];else if(!k.loin)gain=['piment',1];if(v&&!v.loin){v.obj=null;v.nb=0;v.tient=0;this.e('vole',v,{par:k})}}
    if(o==='bulle')k.bulle=11;if(o==='disco'){k.star=7.5;k.spin=0;k.mini=0}
    if(o==='baguette'){k.fusee=3.6+Math.min(1.6,k.rang*.15);k.spin=0;k.mini=0}
    if(o==='orage')for(const q of this.karts)if(q!==k&&!q.mort&&!q.fini){if(this.touche(q,'orage',k)){q.mini=3+4*(1-(q.rang-1)/this.karts.length)}}
    if(o==='tarte')for(const q of this.karts)if(q!==k&&!q.loin&&q.rang<k.rang&&!q.fini&&!(q.star>0)){if(q.bulle>0){q.bulle=0;this.e('pop',q)}else q.tarte=5.5}
    this.e('utilise',k,{o,ar,id:idu,cib:cib?cib.n:null});k.nb--;if(k.nb<=0){k.obj=null;k.nb=0}if(gain){[k.obj,k.nb]=gain;this.e('objet',k,{o:k.obj})}}
  devant(k){if(this.mode==='bataille'){let b=null,bd=1e9;for(const q of this.karts)if(q!==k&&!q.mort){const d=Math.hypot(q.x-k.x,q.z-k.z);if(d<bd){bd=d;b=q}}return b}return this.ordre[k.rang-2]||null}
  explose(x,y,z,r,par){this.e('boum',null,{x,y,z,r});for(const q of this.karts)if(Math.hypot(q.x-x,q.z-z)<r&&Math.abs(q.y-y)<4)this.touche(q,'explose',par)}
  objets(dt){const M=this.monde,ar=M.genre==='arene';
    for(const b of M.boites)if(b.t>0)b.t-=dt;for(const b of M.pieces)if(b.t>0)b.t-=dt;
    for(const p of this.pieges){p.t+=dt;for(const k of this.karts){if(k===p.par&&p.t<.8||k.mort||k.fusee>0||k.cape>0)continue;const dx=k.x-p.x,dz=k.z-p.z;if(dx*dx+dz*dz<(p.k==='faux'?4:2.6)*k.taille&&Math.abs(k.y-p.y)<1.4){p.mort=1;if(k.trait==='ecrase'&&p.k!=='faux'){this.e('ecrase',k);break}this.eid=p.id;this.touche(k,p.k==='faux'?'choc':'glisse',p.par);this.eid=0;break}}}
    for(const s of this.tirs){s.t+=dt;
      // un tir bien placé assomme un ennemi
      if(this.enn.length&&s.k!=='lob'&&s.k!=='frelon')for(let j=0;j<this.enn.length;j++){const o=this.EE[j];if(!o||this.enn[j].m==='jet'||this.enn[j].m==='tornade')continue;const c=[[o.x,o.z]];if(o.e>.5)c.push([o.cx,o.cz]);if(c.some(([x,z])=>(s.x-x)**2+(s.z-z)**2<4.4)){this.assomme(j,s.par);if(s.k==='bombe')s.t=99;else if(s.k!=='frisbee')s.mort=1;break}}
      if(s.mort)continue;
      if(s.k==='lob'){s.x+=Math.sin(s.cap)*s.v*dt;s.z+=Math.cos(s.cap)*s.v*dt;s.vy-=G*dt;s.y+=s.vy*dt;M.sol_(s);if(s.s==='vide'?s.y<-40:s.y<=s.gy){s.mort=1;if(s.s!=='vide')this.pieges.push({id:s.id,k:s.pose||'banane',x:s.x,z:s.z,y:s.gy,par:s.par,t:0})}continue}
      if(s.k==='bombe'){s.x+=Math.sin(s.cap)*s.v*dt;s.z+=Math.cos(s.cap)*s.v*dt;s.vy-=G*dt;s.y+=s.vy*dt;M.sol_(s);if(!ar)M.mur(s);if(s.s!=='vide'&&s.y<=s.gy+.5){s.y=s.gy+.5;s.vy=0;s.v*=Math.exp(-4*dt)}let b=s.t>s.vie;if(s.t>.35)for(const k of this.karts)if(k!==s.par&&!k.mort&&Math.hypot(k.x-s.x,k.z-s.z)<2.4&&Math.abs(k.y-s.y)<2)b=true;if(b){s.mort=1;this.explose(s.x,s.y,s.z,7.5,s.par)}if(s.y<-60)s.mort=1;continue}
      if(s.k==='frelon'){const c=s.cible;if(!c||c.mort){s.mort=1;continue}const dx=c.x-s.x,dz=c.z-s.z,L=Math.hypot(dx,dz);if(L<26||s.proche){s.proche=(s.proche||0)+dt;const sp=Math.max(s.v*.6,c.v+18);if(L<2.5||s.proche>3){s.mort=1;this.explose(c.x,c.y,c.z,6.5,s.par);continue}s.x+=dx/L*sp*dt;s.z+=dz/L*sp*dt;s.y+=(c.y+1+Math.min(7,L*.4)-s.y)*Math.min(1,dt*6);s.cap=Math.atan2(dx,dz);if(c===this.moi)this.alerte=.2}else{const p=M.pt(M.loc(s)+6,0);const a=Math.atan2(p.x-s.x,p.z-s.z);s.cap=a;s.x+=Math.sin(a)*s.v*dt;s.z+=Math.cos(a)*s.v*dt;s.y+=(p.y+6-s.y)*Math.min(1,dt*4)}M.loc(s);if(s.t>s.vie)s.mort=1;continue}
      if(s.k==='frisbee'){const p=s.par,x0=s.x,z0=s.z;if(s.t>.9||p.mort)s.ret=1;if(s.ret){const L=Math.hypot(p.x-s.x,p.z-s.z);if(L<2.4||s.t>5||p.mort){s.mort=1;continue}s.cap=Math.atan2(p.x-s.x,p.z-s.z);s.v=Math.max(34,p.v+20)}
        s.x+=Math.sin(s.cap)*s.v*dt;s.z+=Math.cos(s.cap)*s.v*dt;let n;if(ar)n=M.deplace(s,x0,z0,.4);else{M.loc(s);n=M.mur(s,.4)}if(n&&!s.ret){s.ret=1;this.e('rebond',null,{x:s.x,y:s.y,z:s.z})}M.sol_(s);s.y+=((s.s==='vide'||s.ret?Math.max(p.y,s.s==='vide'?-99:s.gy):s.gy)+.8-s.y)*Math.min(1,dt*14);
        for(const k of this.karts)if(k!==p&&!k.mort&&!(k.cape>0)&&!(s.vu||(s.vu={}))[k.n+(s.ret?'r':'a')]&&(k.x-s.x)**2+(k.z-s.z)**2<3.4*k.taille&&Math.abs(k.y-s.y)<2){s.vu[k.n+(s.ret?'r':'a')]=1;this.touche(k,'choc',p)}continue}
      // boule, neige et canard
      const ox=s.x,oz=s.z;
      if(s.k==='canard'){let c=s.cible;if(c&&(c.mort||c.fini&&c.humain))c=null;let a=s.cap;const L=c?Math.hypot(c.x-s.x,c.z-s.z):1e9;if(c&&(L<22||ar))a=Math.atan2(c.x-s.x,c.z-s.z);else if(!ar&&s.cible!==null){const p=M.pt(M.loc(s)+5,borne(s.d,-M.hw*.5,M.hw*.5));a=Math.atan2(p.x-s.x,p.z-s.z)}s.cap+=borne(ecart(a,s.cap),-3.6*dt,3.6*dt)*(L<22?1.3:2);if(c===this.moi&&L<60)this.alerte=.2}
      s.x+=Math.sin(s.cap)*s.v*dt;s.z+=Math.cos(s.cap)*s.v*dt;let n;if(ar){n=M.deplace(s,ox,oz,.4)}else{M.loc(s);n=M.mur(s,.4)}
      if(n){if(s.k==='canard'&&s.t>.3){s.mort=1;this.e('plouf',null,s);continue}const vx=Math.sin(s.cap),vz=Math.cos(s.cap),vn=vx*n.nx+vz*n.nz;if(vn<0){s.cap=Math.atan2(vx-2*vn*n.nx,vz-2*vn*n.nz);s.reb--;this.e('rebond',null,{x:s.x,y:s.y,z:s.z})}if(s.reb<0){s.mort=1;this.e('plouf',null,s)}}
      M.sol_(s);if(s.s==='vide'){s.vy=(s.vy||0)-(s.k==='canard'?0:G*dt);s.y+=s.vy*dt;if(s.y<-60)s.mort=1}else{if(s.vy&&s.y>s.gy+.6){s.vy-=G*dt;s.y+=s.vy*dt}else{s.y+=(s.gy+.45-s.y)*Math.min(1,dt*20);s.vy=0}}
      if(s.t>s.vie){s.mort=1;this.e('plouf',null,s)}
      for(const k of this.karts){if(k.mort||k.cape>0||k===s.par&&s.t<.45)continue;const dx=k.x-s.x,dz=k.z-s.z;if(dx*dx+dz*dz<2.9*k.taille&&Math.abs(k.y-s.y)<1.9){s.mort=1;if(!k.loin&&k!==s.par&&ORBITE[k.obj]&&!(k.inv>0)){k.nb--;if(k.nb<=0){k.obj=null;k.nb=0}k.inv=.35;this.e('bloque',k);break}if(!k.loin&&k!==s.par&&k.tient&&!(k.inv>0)&&dx*Math.sin(k.cap)+dz*Math.cos(k.cap)>-.4){this.perd(k);k.inv=.35;this.e('bloque',k);break}this.eid=s.id;this.touche(k,s.k==='neige'?'neige':'choc',s.par);this.eid=0;break}}
      if(!s.mort)for(const p of this.pieges)if(!p.mort&&(p.x-s.x)**2+(p.z-s.z)**2<1.6){p.mort=1;s.mort=1;this.e('plouf',null,s)}
    }
    if(this.alerte>0)this.alerte-=dt;
    this.tirs=this.tirs.filter(s=>!s.mort);this.pieges=this.pieges.filter(p=>!p.mort);if(this.pieges.length>40)this.pieges.shift()}
  finBataille(){if(this.fin)return;const v=this.karts.filter(k=>!k.mort);if(v.length<=1||this.t>=this.duree){this.fin=true;this.classe_();this.e('finbataille')}}
  // ---- pilotage automatique
  pense(k,dt){
    const a=k.ia,M=this.monde,e=k.en||(k.en={...ENT});e.sa=0;e.ob=0;e.ar=0;e.fr=0;e.av=1;
    if(M.genre==='arene')return this.penseArene(k,e,dt);
    const N=M.N,hw=M.hw,i=k.i,vi=Math.max(6,k.v);
    a.tm-=dt;if(a.tm<=0){a.tm=1+this.rnd()*2.5;a.lx=(this.rnd()-.5)*hw*.55+a.perso*hw*.35}
    // élastique
    let ref=this.moi;if(this.net){ref=null;for(const q of this.karts)if(q.hum&&!q.fini&&q!==k&&(!ref||Math.abs(q.prog-k.prog)<Math.abs(ref.prog-k.prog)))ref=q}if(ref&&!ref.fini&&this.mode==='course'){const ec=(ref.prog-k.prog)/N;k.elast=a.sk+borne(ec*.55,-.055,.075)}else k.elast=a.sk;
    if(k.fini)k.elast=-.05;
    const la=(3.2+vi*.23),cu=(j)=>M.cu[(Math.floor(i+j)+N*2)%N];let c1=0,c2=0;for(let j=0;j<8;j++){c1+=cu(j*1.3)/8;c2+=cu(6+j*2.2)/8}
    let lat=a.lx*.6+borne(c2*34,-1,1)*hw*.5,ur=0;
    // pièces
    if(k.pc<PMAX&&!k.fini)for(const b of M.pieces)if(b.t<=0){const dx=k.x-b.x;if(dx>2.2||dx<-2.2)continue;const dz=k.z-b.z;if(dx*dx+dz*dz<3.2*k.taille&&Math.abs(k.y-b.y)<2.2){b.t=6;k.pc++;this.e('piece',k,{b});if(k.pc>=PMAX)break}}
    // caisses
    if(!k.obj&&!(k.roul>0))for(const b of M.boites){const ec=(b.i-i+N)%N;if(ec>2&&ec<18&&b.t<=0&&Math.abs(b.d-k.d)<hw*.7){if(!ur||Math.abs(b.d-k.d)<Math.abs(lat-k.d)){lat=b.d;ur=1}}}
    if(!ur&&k.pc<PMAX)for(const b of M.pieces){const ec=(b.i-i+N)%N;if(ec>2&&ec<11&&b.t<=0&&Math.abs(b.d-k.d)<hw*.35){lat=b.d;break}}
    for(const b of M.turbos){const ec=(b.i-i+N)%N;if(ec>2&&ec<16&&!ur&&Math.abs(b.d-k.d)<hw*.6)lat=b.d}
    // évitement
    const evite=(x,z,r)=>{const dx=x-k.x,dz=z-k.z,av=dx*Math.sin(k.m)+dz*Math.cos(k.m);if(av<1||av>vi*1.05)return;const co=-dx*Math.cos(k.m)+dz*Math.sin(k.m);if(Math.abs(co)<r+1.1){const q={x,z,y:k.y,i:i+av/M.pas};const pp=M.pt(q.i,0),od=-(x-pp.x)*M.tz[Math.floor(q.i+N)%N]+(z-pp.z)*M.tx[Math.floor(q.i+N)%N];const s=od>k.d?-1:1;let l=od+s*(r+2.3);if(Math.abs(l)>hw*.9)l=od-s*(r+2.3);lat=borne(l,-hw*.92,hw*.92)}};
    if(a.vigil===undefined)a.vigil=.55+this.rnd()*.4+this.cl.ia*2;
    for(const p of this.pieges)if((p.id*7+k.n*3)%10<a.vigil*10)evite(p.x,p.z,1.2);
    for(const g of M.dangers){const p=M.danger(g,this.t+.4);if(g.k!=='bond'&&(g.k==='stomp'||g.k==='static'||p.on))evite(p.x,p.z,1.8)}
    if(this.enn.length){const na=Math.floor(this.t/6);for(let j=0;j<this.enn.length;j++){const o=this.EP[j];if(!o||((j*5+k.n*3+na)%10)>=a.vigil*10)continue;const dx=o.x-k.x,dz=o.z-k.z;if(dx*dx+dz*dz<2500)for(const h of o.H)evite(h.x,h.z,h.r*.8)}}
    // trou devant : on se recentre
    for(let j=2;j<18;j++)if(M.trou[Math.floor(i+j)%N]){lat=borne(k.d*.5,-hw*.5,hw*.5);break}
    const lim=Math.min(hw-1.2,hw);lat=borne(lat,-lim,lim);a.lat+=(lat-a.lat)*Math.min(1,dt*3.2);if(k.tarte>0)a.lat+=Math.sin(this.t*5+k.n)*dt*9;
    const p=M.pt(i+la,a.lat),but=Math.atan2(p.x-k.x,p.z-k.z),df=-ecart(but,k.cap);
    e.g=borne(df*2.9,-1,1);
    const reqi=Math.max(Math.abs(c1),Math.abs(c2))*vi,cap=k.man*(1-.3*borne((vi-18)/22,0,1));
    if(!k.der){e.dr=0;if(Math.abs(c2)>.017&&vi>18&&k.sol&&Math.sign(c2)===Math.sign(df)&&Math.abs(df)>.06&&k.s!=='glace'&&this.rnd()<dt*(5+this.cl.ia*30))e.dr=1}
    else{e.dr=1;const dd=df*k.der;if(dd<-.32||(k.niv>0&&Math.abs(c2)<.009)||(Math.abs(c1)<.006&&Math.abs(c2)<.006))e.dr=0;e.g=borne(k.der*(-.55)+df*3.4,-1,1)}
    if(reqi>cap*1.22&&!k.der)e.av=0;if(reqi>cap*1.6)e.fr=1;if(Math.abs(df)>1&&k.v>12)e.av=0;
    // figure sur tremplin
    if(!k.sol&&k.rampe&&k.air>.06&&!k.fig&&k.n%3!==0&&this.rnd()<dt*8)e.sa=1;
    // coincé
    if(this.t>2&&Math.abs(k.v)<2.5&&!k.spin&&!(k.chute>0)&&!k.fini){a.bl+=dt}else a.bl=Math.max(0,a.bl-dt*2);
    if(a.rec>0){a.rec-=dt;e.av=0;e.fr=1;e.g=-Math.sign(df)||1;e.dr=0}else if(a.bl>1.1){a.bl=0;a.rec=.9;a.nrec=(a.nrec||0)+1;if(a.nrec>2){a.nrec=0;a.rec=0;k.chute=.3}}
    this.iaObjet(k,e,dt,c2);return e}
  iaObjet(k,e,dt,c){const a=k.ia;if(!k.obj||k.fini){a.tO=1+this.rnd()*3;a.tt=null;return}if(a.tt!==k.obj){a.tt=k.obj;if(TENABLE.has(k.obj)&&this.rnd()<.55)k.tient=1}a.tO-=dt;if(a.tO>0)return;const o=k.obj,dv=this.ordre[k.rang-2],dr=this.ordre[k.rang],N=this.monde.N;const ed=dv?(dv.prog-k.prog)*2:999,er=dr?(k.prog-dr.prog)*2:999;let u=false,ar=0;
    const pres=()=>this.karts.some(q=>q!==k&&!q.mort&&Math.hypot(q.x-k.x,q.z-k.z)<8);if(o==='banane'||o==='banane3'||o==='faux')u=er<22||a.tO<-6;else if(o==='neige'||o==='frisbee')u=ed<30&&dv&&Math.abs(dv.d-k.d)<3.5||a.tO<-8;else if(o==='klaxon')u=pres()||a.tO<-14;else if(o==='ressort')u=a.tO<-2&&Math.abs(c)<.006&&k.sol&&!this.monde.vide[Math.floor(k.i)%N];else if(o==='boule'||o==='boule3'){u=ed<34&&Math.abs(c)<.012&&dv&&Math.abs(dv.d-k.d)<3;if(!u&&er<14&&a.tO<-3){u=true;ar=1}if(a.tO<-9)u=true}
    else if(o==='canard'||o==='canard3')u=k.rang>1&&ed<120||a.tO<-8;else if(o==='piment'||o==='piment3'||o==='pimentor')u=Math.abs(c)<.012&&k.s!=='vide'&&k.sol;else if(o==='bulle')u=a.tO<-1.5;else if(o==='bombe'){u=ed<40&&ed>10;if(a.tO<-7){u=true;ar=1}}else if(o==='frelon'){u=k.rang>1}else u=true;
    if(u){if(this.moi&&dv===this.moi&&(o==='canard'||o==='boule')&&this.rnd()<.25-this.cl.ia){a.tO=2;return}e.ob=k.pv.ob?0:1;e.ar=ar;a.tO=o==='neige'?.35:.6+this.rnd()*(OBJETS[o].n>1?1.6:3)}}
  penseArene(k,e,dt){const a=k.ia,M=this.monde;k.elast=-.12+this.cl.ia;a.tm-=dt;e.dr=0;
    if(a.tm<=0){a.tm=.5+this.rnd()*.8;let b=null,bd=1e9;if(k.obj||k.star>0){for(const q of this.karts)if(q!==k&&!q.mort&&!(q.inv>0)){const d=Math.hypot(q.x-k.x,q.z-k.z)*(q===this.moi?1.1:1)+this.rnd()*14;if(d<bd){bd=d;b=q}}}
      if(!b)for(const q of M.boites)if(q.t<=0){const d=Math.hypot(q.x-k.x,q.z-k.z)+this.rnd()*18;if(d<bd){bd=d;b=q}}a.cible=b}
    const c=a.cible||{x:0,z:0};let but=Math.atan2(c.x-k.x,c.z-k.z);const L=Math.hypot(c.x-k.x,c.z-k.z);
    // capteurs d'obstacles
    const libre=(an,D)=>{for(let q=2;q<=D;q+=1.5){const x=k.x+Math.sin(an)*q,z=k.z+Math.cos(an)*q;if(M.dehors(x,z))return q;const h=M.h(x,z),h0=M.h(k.x+Math.sin(an)*(q-1.5),k.z+Math.cos(an)*(q-1.5));if(h>Math.max(h0,k.y)+1)return q}return D};
    const D=9+k.v*.45;let mb=-1e9,mc=but;for(let q=-8;q<=8;q++){const an=k.cap+q*.26;const l=libre(an,D);const n=l/D*3-Math.abs(ecart(an,but))*1.0-Math.abs(q)*.03;if(n>mb){mb=n;mc=an}}
    const df=-ecart(mc,k.cap);e.g=borne(df*2.4,-1,1);if(Math.abs(df)>.9&&k.v>13)e.av=0;if(libre(k.cap,D)<4+k.v*.12){e.av=0;e.fr=k.v>5?1:0}
    if(this.t>2&&Math.abs(k.v)<2)a.bl+=dt;else a.bl=0;if(a.rec>0){a.rec-=dt;e.av=0;e.fr=1;e.g=-(Math.sign(df)||1)}else if(a.bl>.8){a.bl=0;a.rec=1}
    if(k.obj){a.tO-=dt;if(a.tO<0){const o=k.obj,al=Math.abs(ecart(but,k.cap));let u=false;if(o==='boule'||o==='boule3')u=al<.16&&L<34;else if(o==='bombe')u=al<.25&&L<26&&L>9;else if(o==='canard'||o==='canard3')u=L<45;else if(o==='neige')u=al<.18&&L<28;else if(o==='frisbee')u=al<.25&&L<26;else if(o==='klaxon')u=L<8;else if(o==='banane'||o==='banane3'||o==='faux')u=a.tO<-2;else if(o==='piment'||o==='piment3')u=al<.3&&libre(k.cap,24)>20;else u=true;if(a.tO<-9)u=true;if(u){e.ob=k.pv.ob?0:1;a.tO=.8+this.rnd()*2}}}else a.tO=.6+this.rnd()*1.5;
    return e}
}
export {POINTS};
