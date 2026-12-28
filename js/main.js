import * as THREE from 'three';
import {PILOTES,VEHICULES,OBJETS,COUPES,CIRCUITS,ARENES,POINTS} from './data.js';
import {Piste,Arene,alea,borne,envers} from './piste.js';
import {Course,VITESSES,stats} from './sim.js';
import {Monde,temps} from './monde.js';
import {THEMES} from './themes.js';
import {Vue,faitKart,ETIN} from './vue.js';
import {MAT,Atelier} from './modele.js';
import {U,faire} from './objets3d.js';
import {faitPilote} from './pilotes.js';
import {E,ACTIONS,DEF,touches,lire,lireMenu,nomTouche,nomBouton,vibre,tactile} from './entree.js';
import {R,MAXJ,cree,rejoint,quitte as quitteR,envoie,envoieA,erreur} from './reseau.js';
import {reveille,son,vol,regle,musique,Moteur,Crisse,audio} from './son.js';
const $=s=>document.querySelector(s),ecran=$('#ecran'),hud=$('#hud'),tac=$('#tactile'),voile=$('#voile'),PI=Math.PI;
const PORTAIL='https://johnmooz.github.io/news/',params=new URLSearchParams(location.search);

// ---------- sauvegarde ----------
const S=Object.assign({nom:'Joueur',coupes:{},temps:{},pil:0,veh:0,classe:1,tours:3,adv:0,graph:'auto',gazAuto:1,vib:1,mus:6,eff:8,touches:null},(()=>{try{return JSON.parse(localStorage.getItem('jojoskart'))||{}}catch(e){return{}}})());
if(S.vt!==2){S.temps={};S.vt=2}
const sauve=()=>{try{localStorage.setItem('jojoskart',JSON.stringify(S))}catch(e){}};
if(S.touches){for(const k of['cl','ma'])Object.assign(touches[k],S.touches[k]||{})}
const TOUCH=matchMedia('(pointer:coarse)').matches&&!params.has('pc')||params.has('tactile');if(TOUCH)E.derniere='tactile';
// résultats des coupes rangés par vitesse
if(S.vc!==1){S.coupes=Object.keys(S.coupes).length?{[borne(S.classe,0,2)]:S.coupes}:{};S.vc=1}
const TEST=params.get('test')==='623',res=(i,v)=>(S.coupes[v]||{})[COUPES[i].id],reussie=(i,v=S.classe)=>{const c=res(i,v);return!!c&&c.rang<=3},nbR=v=>[0,1,2,3].filter(i=>reussie(i,v)).length;
const bonus=()=>TEST||[0,1,2].every(v=>nbR(v)===4),vitOuverte=v=>v<3||bonus();
if(!vitOuverte(S.classe))S.classe=1;
const ouverte=(i,v=S.classe)=>i<3||v>2||TEST||[0,1,2].every(q=>reussie(q,v));
const circOuvert=(n,v=S.classe)=>ouverte(COUPES.findIndex(c=>c.cir.includes(n)),v);
const fmt=t=>{if(t==null)return'–';const m=Math.floor(t/60),s=t-m*60;return m+"'"+(s<10?'0':'')+s.toFixed(2).replace('.','"')};
const ordn=n=>n===1?'1<sup>er</sup>':n+'<sup>e</sup>',ordt=n=>n===1?'1er':n+'e';
const ech=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- rendu ----------
const rendu=new THREE.WebGLRenderer({canvas:$('#vue'),antialias:true,powerPreference:'high-performance'});rendu.outputColorSpace=THREE.SRGBColorSpace;rendu.toneMapping=THREE.ACESFilmicToneMapping;rendu.toneMappingExposure=.9;rendu.shadowMap.enabled=true;rendu.shadowMap.type=THREE.PCFSoftShadowMap;rendu.autoClear=false;
MAT.mat.envMapIntensity=.35;MAT.brillant.envMapIntensity=.8;MAT.metal.envMapIntensity=1.25;
const qual=()=>S.graph==='haute'?1:S.graph==='basse'?0:(S.leger||TOUCH&&(navigator.hardwareConcurrency||4)<6?0:1);
let ratio=1,W=1,H=1;const rmax=()=>Math.min(devicePixelRatio||1,qual()?2:1.25);
function taille(){W=innerWidth;H=innerHeight;rendu.setPixelRatio(ratio);rendu.setSize(W,H,false);if(vue)vue.taille(W,H);poseU()}
function poseU(){document.documentElement.style.setProperty('--u',borne(Math.min(H>W?W*.0168:H*.0118,W*.0068*(H>W?9:1)),4.2,14)+'px')}
const pm=new THREE.PMREMGenerator(rendu);
function environ(T){const s=new THREE.Scene();s.background=new THREE.Color(T.ciel[1]).lerp(new THREE.Color(T.ciel[0]),.4);const m=(c,w,y)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,.1,w),new THREE.MeshBasicMaterial({color:c}));q.position.y=y;s.add(q);return q};m(T.nuit?'#c9b8ff':'#ffffff',7,6);m((T.sol||['#888'])[0],40,-3);const q=m(T.soleil[3],4,3);q.position.x=7;q.rotation.z=1;const r=pm.fromScene(s,.035);s.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});return r}

// ---------- scène en cours ----------
let monde=null,course=null,vue=null,envRT=null,mot=[],crisse=null,phase='menu',acc=0,pauseOn=false,etat=null,scene2=null,lent=0;
function detruire(){for(const m of mot)m.m.stop();mot=[];crisse&&crisse.stop();crisse=null;if(monde)monde.detruire();monde=course=vue=null;if(envRT)envRT.dispose();envRT=null;hud.hidden=true;tac.hidden=true;hud.innerHTML=''}
function charge(def,opts){detruire();const P=def.p?new Piste(def):new Arene(def);monde=new Monde(P,qual());envRT=environ(monde.T);monde.S.environment=envRT.texture;course=new Course({monde:P,...opts});vue=new Vue(monde,course,rendu,{q:qual()});ratio=rmax();taille();acc=0;lent=0;rendu.compile(monde.S,vue.cam)}
const attend=ms=>new Promise(r=>setTimeout(r,ms));
let occupe=false;
async function fondu(f){if(occupe)return;occupe=true;voile.classList.add('on');await attend(300);try{await f()}finally{await attend(60);voile.classList.remove('on');occupe=false}}

// ---------- navigation des menus ----------
let foc=null,retourF=null,gdF=null;
const navs=()=>[...ecran.querySelectorAll('[data-n]')].filter(e=>!e.disabled&&e.offsetParent!==null);
function focus(e,muet){if(!e||e===foc)return;foc&&foc.classList.remove('foc');foc=e;e.classList.add('foc');e.scrollIntoView&&e.closest('.reg')&&e.scrollIntoView({block:'nearest'});if(!muet)son('nav');e._f&&e._f()}
function page(html,{retour,premier,gd}={}){ecran.innerHTML=html;foc=null;retourF=retour||null;gdF=gd||null;for(const e of navs()){e.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse')focus(e)});e.addEventListener('click',v=>{reveille();focus(e,true);e._a&&e._a()})}ecran.querySelectorAll('[data-r]').forEach(b=>b.addEventListener('click',()=>{son('retour');retourF&&retourF()}));const p=premier&&ecran.querySelector(premier)||navs()[0];focus(p,true)}
const act=(sel,a,f)=>ecran.querySelectorAll(sel).forEach(e=>{e._a=()=>a(e);if(f)e._f=()=>f(e)});
E.menu=(d)=>{reveille();demarreMus();if(ecran.innerHTML===''||occupe)return;
  if(d==='ok'){if(document.activeElement&&document.activeElement.tagName==='INPUT')return;foc&&foc._a&&foc._a();return}
  if(d==='retour'){if(retourF){son('retour');retourF();return true}return}
  if((d==='gauche'||d==='droite')&&gdF&&gdF(d==='droite'?1:-1,foc))return;
  if(!foc)return;const r=foc.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let b=null,bd=1e9;for(const e of navs()){if(e===foc)continue;const q=e.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;const[a,l]=d==='haut'?[-dy,dx]:d==='bas'?[dy,dx]:d==='gauche'?[-dx,dy]:[dx,dy];if(a<6)continue;const n=a+Math.abs(l)*2.4;if(n<bd){bd=n;b=e}}if(b)focus(b)};
addEventListener('pointerdown',()=>{reveille();demarreMus()},{capture:true});
let musVoulue='menu';const chante=n=>{musVoulue=n;if(audio()&&audio().state==='running'){n?musique.joue(n):musique.stop()}};
function demarreMus(){setTimeout(()=>{if(musVoulue&&audio()&&audio().state==='running'&&!musique.T)musique.joue(musVoulue)},60)}

// ---------- accueil ----------
const tete=(t,extra='')=>`<div class="tete"><button class="bt" data-r>‹ Retour</button><h2>${t}</h2>${extra}</div>`;
function demo(){const n=[0,1,2,3,5,8][Math.random()*6|0];const d=CIRCUITS[n];charge(d,{karts:melange(10).map((p,i)=>({p,v:(p*3+i*4)%15})),tours:99,classe:1});course.moi=null;for(let i=0;i<60*9;i++)course.pas(1/60,{});vue.moi=vue.K[4];phase='demo';vue.demo=1}
const melange=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function accueil(){if(R.on)quitteR();NT=null;chante('menu');if(phase!=='demo'){fondu(async()=>{scene2=null;demo();accueilP()})}else accueilP()}
function accueilP(){etat=null;E.pause=null;const t=nbR(0)+nbR(1)+nbR(2);
  page(`<div class="accueil"><h1 class="logo">Jojo’s<b>Kart</b></h1><div class="plaques">
  <button class="plaque" data-n data-a="gp">Grand Prix</button><button class="plaque" data-n data-a="entr">Entraînement</button><button class="plaque" data-n data-a="bat">Bataille</button><button class="plaque" data-n data-a="net">En ligne</button><button class="plaque" data-n data-a="opt">Options</button><button class="plaque" data-n data-a="quit">Quitter</button></div>
  <p class="coin">${t?`Coupes réussies : ${t} / 12<br>`:''}${E.manette?'Manette prête':TOUCH?'Jeu tactile, clavier ou manette':'Clavier ou manette'}</p></div>`);
  act('[data-a]',e=>{son('ok');({gp:()=>choixVitesse('gp'),entr:()=>choixVitesse('entr'),bat:()=>choixVitesse('bat'),net:enligne,opt:()=>options(accueil),quit:quitter})[e.dataset.a]()})}
function quitter(){page(`<div class="centre"><div class="pan col"><h2>Quitter le jeu ?</h2><div class="barre"><button class="bt" data-n data-a="0">Rester</button><button class="bt" data-n data-a="1">Quitter</button></div></div></div>`,{retour:accueilP});act('[data-a]',e=>{if(e.dataset.a==='1'){son('retour');musique.stop();if(window.opener)window.close();location.href=PORTAIL}else{son('retour');accueilP()}})}
const VT=['Tranquille, pour apprendre','La vitesse normale','Rapide, adversaires coriaces','Encore plus vite que tout','Les circuits à l’envers, en 150 cc'];
const vlab=()=>`<span class="deb vl">${VITESSES[S.classe].desc}</span>`;
function choixVitesse(m){const suite={gp:choixCoupe,entr:choixCircuit,bat:choixArene}[m],L=m==='bat'?[0,1,2,3]:[0,1,2,3,4];if(!L.includes(S.classe))S.classe=1;
  page(`<div class="page fond">${tete('Quelle vitesse ?')}<div class="vits" style="--n:${L.length}">${L.map(v=>{const o=vitOuverte(v);return`<button class="vit ${o?'':'verr'}" data-n data-w="${v}"><b>${v===4?'Reverse':VITESSES[v].desc.replace(' ','<small> ')+'</small>'}</b><span>${VT[v]}</span><i>${o?`Coupes réussies : ${nbR(v)} / 4`:'🔒 À débloquer'}</i></button>`}).join('')}</div><p style="color:#fff;text-align:center;font-size:calc(var(--u)*2.1)">${bonus()?'Toutes les vitesses sont ouvertes.':`Termine sur le podium des 4 coupes en 50, 100 et 150 cc pour débloquer 200 cc et Reverse : ${nbR(0)+nbR(1)+nbR(2)} / 12`}</p></div>`,{retour:accueil,premier:`[data-w="${S.classe}"]`});
  act('[data-w]',e=>{const v=+e.dataset.w;if(!vitOuverte(v)){son('non');return}S.classe=v;sauve();son('ok');suite()})}

function choixCoupe(){const med=['','🥇','🥈','🥉'];
  page(`<div class="page fond">${tete('Grand Prix',vlab())}<div class="coupes">${COUPES.map((c,i)=>{const s=res(i,S.classe),o=ouverte(i);return`<button class="coupe ${o?'':'verr'}" data-n data-c="${i}" style="--k:${c.c}"><header>${c.nom}<small>${c.niv}</small></header><ol>${c.cir.map(n=>`<li style="background-image:url(img/c-${n}.webp)">${o||i<3?CIRCUITS[n].nom:'?'}</li>`).join('')}</ol><footer>${s?`${med[s.rang]||''} ${ordt(s.rang)} · ${s.pts} points`:o?'Pas encore courue':'Verrouillée'}</footer>${o?'':`<div class="cadenas">🔒 Termine sur le podium des 3 autres coupes pour l'ouvrir<br>${[0,1,2].filter(q=>reussie(q)).length} / 3</div>`}</button>`}).join('')}</div></div>`,{retour:()=>choixVitesse('gp'),premier:'[data-c="0"]'});
  act('[data-c]',e=>{const i=+e.dataset.c;if(!ouverte(i)){son('non');return}son('ok');etat={mode:'gp',coupe:i};choixPilote(choixCoupe)})}
function choixCircuit(){const re=()=>{};
  page(`<div class="page fond">${tete('Entraînement',`<button class="bt" data-n data-adv>${S.adv?'9 adversaires':'Contre la montre'}</button><button class="bt" data-n data-t>${S.tours} tours</button>${vlab()}`)}<div class="grille circ">${CIRCUITS.map((c,n)=>{const o=circOuvert(n),t=S.temps[n+'-'+S.classe];return`<button class="carte ${o?'':'verr'}" data-n data-c="${n}" style="background-image:url(img/c-${n}.webp)"><span>${c.nom}<small>${o?(t?'Record : '+fmt(t.total):COUPES[n>>2].niv):'🔒 Coupe Cosmos'}</small></span></button>`}).join('')}</div></div>`,{retour:()=>choixVitesse('entr'),premier:'[data-c="0"]'});
  act('[data-adv]',e=>{S.adv=S.adv?0:1;sauve();son('ok');e.textContent=S.adv?'9 adversaires':'Contre la montre'});act('[data-t]',e=>{S.tours=S.tours%5+1;sauve();son('ok');e.textContent=S.tours+(S.tours>1?' tours':' tour')});
  act('[data-c]',e=>{const n=+e.dataset.c;if(!circOuvert(n)){son('non');return}son('ok');etat={mode:'entr',circ:n};choixPilote(choixCircuit)})}
function choixArene(){page(`<div class="page fond">${tete('Bataille',vlab())}<p style="color:#fff;font-size:calc(var(--u)*2.3)">Trois ballons chacun. Chaque coup reçu en crève un. Le dernier pilote en piste gagne, avec 3 minutes au maximum.</p><div class="grille circ trois">${ARENES.map((a,n)=>`<button class="carte" data-n data-c="${n}" style="background-image:url(img/a-${n}.webp)"><span>${a.nom}<small>${a.txt}</small></span></button>`).join('')}</div></div>`,{retour:()=>choixVitesse('bat'),premier:'[data-c="0"]'});act('[data-c]',e=>{son('ok');etat={mode:'bataille',arene:+e.dataset.c};choixPilote(choixArene)})}

// ---------- garage ----------
let gar=null;
function garage(){if(scene2&&scene2.gar)return;detruire();phase='garage';const s=new THREE.Scene();const T=THEMES.prairie;envRT=environ({...T,ciel:['#6f8cff','#e8edff'],sol:['#1b3fd6']});s.environment=envRT.texture;s.add(new THREE.HemisphereLight('#ffffff','#5a6fe0',1.7));const d=new THREE.DirectionalLight('#fff3dc',2.8);d.position.set(4,8,6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);const c=d.shadow.camera;c.left=c.bottom=-4;c.right=c.top=4;d.shadow.normalBias=.03;s.add(d);const t=new Atelier();t.sur('brillant').cyl(2.7,2.9,.3,'#fff6df',0,-.16,0,0,0,0,48);t.cyl(2.92,2.92,.12,'#ffd21f',0,-.2,0,0,0,0,48);const p=t.groupe();s.add(p);const cam=new THREE.PerspectiveCamera(30,1,.1,60);gar=scene2={gar:1,s,cam,p,k:null};ratio=rmax();taille()}
function montre(p,v){garage();if(gar.k)gar.s.remove(gar.k);gar.k=p!=null&&v!=null?faitKart(p,v):p!=null?faitPilote(p):null;gar.solo=v==null;if(gar.k){if(gar.solo){gar.k.position.y=.55;gar.k.scale.setScalar(1.35)}gar.s.add(gar.k)}}
const NS={v:'Vitesse',a:'Accélération',m:'Maniabilité',p:'Poids',t:'Tout-terrain'};
const jauges=s=>`<div class="stats">${Object.keys(NS).map(k=>`<span>${NS[k]}</span><div class="jauge"><i style="width:${s[k]*9.1}%"></i></div>`).join('')}</div>`;
function choixPilote(ret){garage();page(`<div class="page">${tete('Ton pilote')}<div class="corps"><div class="grille choix">${PILOTES.map((p,i)=>`<button class="carte" data-n data-p="${i}"><img src="img/p-${i}.webp" alt=""><span>${p.nom}</span></button>`).join('')}</div><div class="apercu"><div class="nom"></div><div class="txt"></div><div id="zone3d"></div><div class="trait"></div></div></div></div>`,{retour:()=>{ret()},premier:`[data-p="${S.pil}"]`});
  act('[data-p]',e=>{S.pil=+e.dataset.p;sauve();son('ok');choixVehicule(()=>choixPilote(ret))},e=>{const i=+e.dataset.p,p=PILOTES[i];ecran.querySelector('.nom').textContent=p.nom;ecran.querySelector('.txt').textContent=p.txt;const b=Object.entries(p.b).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${NS[k]} ${v>0?'+':'−'}${Math.abs(v)}`);ecran.querySelector('.trait').textContent=b.join(' · ')||'Équilibré';montre(i,null)});const f=foc;foc=null;focus(f,true)}
function choixVehicule(ret){garage();page(`<div class="page">${tete('Ton véhicule')}<div class="corps"><div class="grille choix">${VEHICULES.map((v,i)=>`<button class="carte" data-n data-p="${i}"><img src="img/v-${i}.webp" alt=""><span>${v.nom}</span></button>`).join('')}</div><div class="apercu"><div class="nom"></div><div class="txt"></div><div id="zone3d"></div><div class="jz"></div><div class="trait" style="margin-top:calc(var(--u)*1)"></div></div></div></div>`,{retour:ret,premier:`[data-p="${S.veh}"]`});
  act('[data-p]',e=>{S.veh=+e.dataset.p;sauve();son('go');partir()},e=>{const i=+e.dataset.p,v=VEHICULES[i];ecran.querySelector('.nom').textContent=v.nom;ecran.querySelector('.txt').textContent=v.type+' de '+PILOTES[S.pil].nom;ecran.querySelector('.trait').textContent=v.txt;ecran.querySelector('.jz').innerHTML=jauges(stats(S.pil,i));montre(S.pil,i)});const f=foc;foc=null;focus(f,true)}

// ---------- options ----------
const G={auto:'Automatique',haute:'Haute',basse:'Légère'};
function options(ret){const l=(k,n,v)=>`<button class="ligne" data-n data-o="${k}"><span>${n}</span><span class="val">${v}</span></button>`,b=v=>v?'●'.repeat(v)+'○'.repeat(10-v):'Coupé';
  const VAL={mus:()=>b(S.mus),eff:()=>b(S.eff),graph:()=>G[S.graph],vib:()=>S.vib?'Oui':'Non',gaz:()=>S.gazAuto?'Automatique':'Bouton GAZ'};
  page(`<div class="page fond">${tete('Options')}<div class="reg"><label class="ligne"><span>Ton nom (records)</span><input maxlength="16" value="${ech(S.nom)}" autocomplete="off"></label>${l('mus','Musique',VAL.mus())}${l('eff','Bruitages',VAL.eff())}${l('graph','Graphismes',VAL.graph())}${l('vib','Vibrations',VAL.vib())}${l('gaz','Accélérateur tactile',VAL.gaz())}${l('cmd','Commandes clavier et manette','Voir / changer')}${l('plein','Plein écran',document.fullscreenElement?'Oui':'Non')}${l('raz','Effacer ma progression','')}</div></div>`,{retour:()=>{sauve();ret()},premier:'[data-o]',gd:(d,e)=>{const k=e&&e.dataset.o;if(!['mus','eff'].includes(k))return false;ch(k,d);return true}});
  ecran.querySelector('input').onchange=e=>{S.nom=e.target.value.trim()||'Joueur';sauve()};let sur=0;
  const maj=k=>{const e=ecran.querySelector(`[data-o="${k}"] .val`);if(e&&VAL[k])e.textContent=VAL[k]()};
  const ch=(k,d)=>{S[k]=d?borne(S[k]+d,0,10):(S[k]+1)%11;vol.m=S.mus/10;vol.e=S.eff/10;regle();son('caisse');maj(k);sauve()};
  act('[data-o]',e=>{const k=e.dataset.o;if(k==='mus'||k==='eff')return ch(k);son('ok');if(k==='graph')S.leger=0,S.graph={auto:'haute',haute:'basse',basse:'auto'}[S.graph];if(k==='vib'){S.vib=S.vib?0:1;S.vib&&vibre(.6,150)}if(k==='gaz')S.gazAuto=S.gazAuto?0:1;if(k==='cmd')return commandes(()=>options(ret));if(k==='plein'){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(x){}setTimeout(()=>{const v=ecran.querySelector('[data-o="plein"] .val');if(v)v.textContent=document.fullscreenElement?'Oui':document.documentElement.requestFullscreen?'Non':'Non disponible'},300)}if(k==='raz'){const v=e.querySelector('.val');if(!sur){sur=1;v.textContent='Appuie encore pour confirmer'}else{S.coupes={};S.temps={};sur=0;v.textContent='Effacée'}}sauve();maj(k)})}
function commandes(ret){const nt=a=>touches.cl[a].map(nomTouche).join(' ou '),nm=a=>touches.ma[a].map(nomBouton).join(' ou ')+(a==='ga'||a==='dr'?' / stick':'');
  page(`<div class="page fond">${tete('Commandes','<button class="bt" data-n data-raz>Par défaut</button>')}<p style="color:#fff">Choisis une ligne puis appuie sur la nouvelle touche ou le nouveau bouton.</p><div class="reg">${ACTIONS.map(([k,n])=>`<button class="ligne" data-n data-cl="${k}"><span>${n}<br><small>Clavier</small></span><span class="val">${ech(nt(k))}</span></button><button class="ligne" data-n data-ma="${k}"><span>${n}<br><small>Manette</small></span><span class="val">${nm(k)}</span></button>`).join('')}</div></div>`,{retour:()=>{E.capture=null;ret()}});
  const cap=(t,e)=>{const k=e.dataset[t];if(t==='ma'&&!E.manette){son('non');e.querySelector('.val').textContent='Aucune manette détectée';return}son('ok');e.classList.add('attend');e.querySelector('.val').textContent='Appuie…';setTimeout(()=>{E.capture={t,f:c=>{for(const[a]of ACTIONS)if(a!==k){touches[t][a]=touches[t][a].filter(q=>q!==c)}touches[t][k]=[c];for(const[a]of ACTIONS)if(!touches[t][a].length)touches[t][a]=DEF[t][a].filter(q=>!ACTIONS.some(([b])=>b!==a&&touches[t][b].includes(q)));S.touches=touches;sauve();son('objet');const y=ecran.querySelector('.reg').scrollTop;commandes(ret);ecran.querySelector('.reg').scrollTop=y;focus(ecran.querySelector(`[data-${t}="${k}"]`),true)}}},120)};
  act('[data-cl]',e=>cap('cl',e));act('[data-ma]',e=>cap('ma',e));act('[data-raz]',()=>{for(const t of['cl','ma'])for(const k in DEF[t])touches[t][k]=[...DEF[t][k]];S.touches=null;sauve();son('ok');commandes(ret)})}

// ---------- déroulement ----------
function partir(){if(etat.mode==='net'){moiNet();salon();return}const autres=melange(10).filter(p=>p!==S.pil),vs=melange(15);const e=etat;
  const nb=e.mode==='bataille'?8:e.mode==='entr'&&!S.adv?1:10;
  e.k=[{p:S.pil,v:S.veh,humain:true},...autres.slice(0,nb-1).map((p,i)=>({p,v:vs[i]}))];const f=melange(9).map(i=>-i*.0062);e.forces=[0,...f.slice(0,nb-1)];e.classe=S.classe;e.pts=e.k.map(()=>0);e.manche=0;e.grille=null;lancer()}
function lancer(){const e=etat;fondu(async()=>{scene2=null;ecran.innerHTML='';let def,titre,sous;const o={karts:e.k,classe:S.classe,forces:e.forces};
    if(e.mode==='gp'){const n=COUPES[e.coupe].cir[e.manche];e.circ=n;def=CIRCUITS[n];titre=def.nom;sous=`${COUPES[e.coupe].nom} · course ${e.manche+1} sur 4`;if(!e.grille)e.grille=e.k.map((_,i)=>i===0?7:i<=7?i-1:i);o.grille=e.grille;o.tours=3}
    else if(e.mode==='course'){}
    else if(e.mode==='entr'){def=CIRCUITS[e.circ];titre=def.nom;sous=S.adv?'Entraînement avec adversaires':'Contre la montre';o.tours=S.tours;if(S.adv)o.grille=e.k.map((_,i)=>i===0?7:i<=7?i-1:i);else o.mode='chrono'}
    else{def=ARENES[e.arene];titre=def.nom;sous='Bataille';o.mode='bataille'}
    if(e.net){o.net=true;o.grille=e.grille;if(e.mode==='course'){def=CIRCUITS[e.circ];titre=def.nom;sous='Course en ligne';o.tours=e.tours;o.mode='course'}o.classe=e.classe}
    const vi=VITESSES[e.classe];sous+=' · '+vi.desc;if(vi.rev&&def.p)def=envers(def);
    await attend(30);charge(def,o);vue.mode='survol';phase='survol';e.ts=0;chante(def.id);musique.baisse(.75);
    page(`<div class="entree"><p>${sous}</p><h2>${titre}</h2></div><button class="bt v passe" data-n>En piste !</button>`);act('[data-n]',()=>{if(phase==='survol'){son('ok');enPiste()}});E.pause=null;if(e.net)netCharge()})}
function enPiste(){ecran.innerHTML='';phase='course';vue.mode='jeu';vue.camInit=false;pauseOn=false;musique.baisse(1);const mk=course.moi;mot=vue.K.filter((q,i)=>q.k===mk||qual()).map(q=>({q,m:new Moteur(q.u.son)}));crisse=new Crisse();faireHud();if(TOUCH){tac.hidden=false;tactile(tac,S.gazAuto,()=>pause())}E.pause=()=>pause()}
function pause(){if(etat&&etat.net){pauseNet();return}if(phase!=='course'&&phase!=='pause')return;if(phase==='pause'){reprendre();return}phase='pause';for(const m of mot)m.m.maj(0,0);crisse&&crisse.maj(0,1000);musique.baisse(.25);son('retour');tac.hidden=true;
  page(`<div class="centre"><div class="pan col"><h2>Pause</h2><button class="bt" data-n data-a="r">Reprendre</button><button class="bt" data-n data-a="n">Recommencer</button><button class="bt" data-n data-a="o">Options</button><button class="bt" data-n data-a="q">Quitter la partie</button></div></div>`,{retour:reprendre});
  act('[data-a]',e=>{const a=e.dataset.a;son('ok');if(a==='r')reprendre();if(a==='n')lancer();if(a==='o')options(()=>{phase='course';pause()});if(a==='q'){phase='menu';accueil()}})}
function reprendre(){ecran.innerHTML='';foc=null;retourF=null;phase='course';musique.baisse(1);if(TOUCH)tac.hidden=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(phase==='course'&&course&&!course.moi.fini&&!R.on)pause();const a=audio();a&&a.suspend&&a.suspend()}else{const a=audio();a&&a.resume&&a.resume()}});

// ---------- HUD ----------
let h={};
function faireHud(){hud.hidden=false;const b=etat.mode==='bataille',c=etat.mode==='entr'&&!S.adv;hud.className=TOUCH?'tac':'';
  hud.innerHTML=`<div class="hlig"></div><div class="htarte"></div><div class="hflash"></div><div class="hobj"></div><div class="hobj2" hidden></div>${b?`<div class="hbal" style="--b:${PILOTES[S.pil].c}"><i></i><i></i><i></i></div>`:c?'':'<div class="hpos"></div>'}${c?'':'<div class="hclas"></div>'}<div class="htour"><b></b><span></span></div><canvas class="hcarte"></canvas>${b?'':'<div class="hvit"><span>0</span><small>km/h</small></div>'}<div class="hsens" hidden>Demi-tour !</div><div class="haler" hidden>⚠ Attention !</div><div class="hmsg"></div><div class="hdec"></div><div class="haide"></div>`;
  h={};for(const k of['hlig','htarte','hflash','hobj','hobj2','hbal','hpos','hclas','htour','hcarte','hvit','hsens','haler','hmsg','hdec','haide'])h[k]=hud.querySelector('.'+k);h.v={};
  const m=E.derniere==='manette'&&E.manette,n=a=>m?nomBouton(touches.ma[a][0]):nomTouche(touches.cl[a][0]);h.haide.innerHTML=[['av','Accélérer'],['fr','Freiner'],['de','Déraper'],['sa','Sauter'],['ob','Objet'],['ar','Vue arrière'],['pa','Pause']].map(([a,t])=>`<span><kbd>${ech(n(a))}</kbd>${t}</span>`).join('');
  const cv=h.hcarte,d=cv.width=cv.height=300,P=monde.P,[a,b2,c2,e]=P.bb,sc=(d-40)/Math.max(b2-a,e-c2);h.X=x=>d/2-(x-(a+b2)/2)*sc;h.Z=z=>d/2-(z-(c2+e)/2)*sc;const g=(h.fond=document.createElement('canvas')).getContext('2d');h.fond.width=h.fond.height=d;g.lineJoin=g.lineCap='round';
  if(P.genre==='piste'){for(const[w,s]of[[18,'#16142bcc'],[11,'#ffffff']]){g.lineWidth=w;g.strokeStyle=s;g.beginPath();for(let i=0;i<=P.N;i+=2)g.lineTo(h.X(P.x[i%P.N]),h.Z(P.z[i%P.N]));g.closePath();g.stroke()}g.strokeStyle='#f0442e';g.lineWidth=6;const u=P.pt(0,-P.hw*1.5),v=P.pt(0,P.hw*1.5);g.beginPath();g.moveTo(h.X(u.x),h.Z(u.z));g.lineTo(h.X(v.x),h.Z(v.z));g.stroke()}
  else{g.fillStyle='#16142b99';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.roundRect(h.X(P.T),h.Z(P.T),2*P.T*sc,2*P.T*sc,14);g.fill();g.stroke();g.fillStyle='#ffffff66';for(const q of P.blocs)g.fillRect(h.X(q.x+q.w/2),h.Z(q.z+q.d/2),q.w*sc,q.d*sc)}}
const T_=(k,e,v)=>{if(h.v[k]!==v){h.v[k]=v;e.innerHTML=v}};
function msg(t,long){const e=h.hmsg;if(!e)return;e.textContent=t;e.className='hmsg';void e.offsetWidth;e.className='hmsg on'+(long?' long':'')}
const NOBJ=Object.keys(OBJETS);let rImg=0;
function majHud(dt){const k=course.moi,b=etat.mode==='bataille';if(!k)return;
  if(h.hpos){T_('pos',h.hpos,ordn(k.rang));const c='hpos p'+(k.rang<4?k.rang:'x');if(h.hpos.className!==c)h.hpos.className=c}
  let ic='';if(k.roul>0){rImg+=dt;if(rImg>.08){rImg=0;h.ri=NOBJ[Math.random()*NOBJ.length|0];son('roule')}ic=`<img src="img/o-${h.ri||'banane'}.webp">`}else if(k.obj)ic=`<img src="img/o-${k.obj}.webp">${k.nb>1?`<b>${k.nb}</b>`:''}`;T_('obj',h.hobj,ic);h.hobj.classList.toggle('plein',!!k.obj&&!(k.roul>0));h.hobj2.hidden=k.trait!=='double';if(k.trait==='double')T_('obj2',h.hobj2,k.obj2?`<img src="img/o-${k.obj2}.webp">`:'');
  const t=Math.max(0,course.t);if(b){const r=Math.max(0,course.duree-t);T_('tour',h.htour,`<b>${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')}</b><span>Touchés : ${k.touches}</span>`);[...h.hbal.children].forEach((e,i)=>e.classList.toggle('x',i>=k.vies))}
  else{const n=borne(k.tour+1,1,course.tours),tt=k.fini||t;T_('tour',h.htour,`<b>Tour ${n}/${course.tours}</b><span>${fmt(tt)}${k.best?`<br>Meilleur ${fmt(k.best)}`:''}</span>`)}
  if(h.hvit)T_('vit',h.hvit.firstChild,String(Math.round(Math.abs(k.v)*3.4)));
  if(h.hclas&&!TOUCH)T_('clas',h.hclas,course.ordre.slice(0,b?8:6).map((q,i)=>`<div class="${q===k?'moi':''}"><i>${i+1}</i><img src="img/p-${q.pil}.webp">${b?(q.mort?'–':'● '.repeat(Math.max(0,q.vies))):ech(q.nom)}</div>`).join(''));
  h.hsens.hidden=!(k.sens>1.1&&!k.fini);h.haler.hidden=!(course.alerte>0&&!k.fini);if(course.alerte>0){h.al=(h.al||0)-dt;if(h.al<=0){h.al=.45;son('alerte')}}
  h.hlig.style.opacity=k.boost>0||k.star>0||k.fusee>0?1:0;
  if(k.tarte>0){if(!h.htarte.childElementCount){let s='';for(let i=0;i<8;i++){const w=9+Math.random()*11;s+=`<i style="width:${w}vmax;height:${w*(.7+Math.random()*.4)}vmax;left:${Math.random()*92-8}%;top:${Math.random()*78-8}%"></i>`}h.htarte.innerHTML=s;son('splotch')}h.htarte.style.opacity=Math.min(1,k.tarte/1.6);h.htarte.style.transform=`translateY(${(5.5-k.tarte)*2.2}%)`}else if(h.htarte.childElementCount)h.htarte.innerHTML='';
  if(h.fl>0){h.fl-=dt;h.hflash.style.opacity=Math.max(0,h.fl)*1.3}
  if(course.t>5&&h.haide.style.display!=='none')h.haide.style.display='none';
  const g=h.hcarte.getContext('2d');g.clearRect(0,0,300,300);g.drawImage(h.fond,0,0);for(const q of[...course.karts].reverse()){if(q.mort)continue;const x=h.X(q.x),z=h.Z(q.z);g.beginPath();g.arc(x,z,q===k?13:9,0,7);g.fillStyle=PILOTES[q.pil].c;g.fill();g.lineWidth=q===k?5:3;g.strokeStyle=q===k?'#ffd21f':'#16142b';g.stroke()}for(const s of course.tirs)if(s.k==='frelon'){g.beginPath();g.arc(h.X(s.x),h.Z(s.z),8,0,7);g.fillStyle='#ffd21f';g.fill()}}

// ---------- évènements de course ----------
function traite(){const m=course.moi,pres=(x,z,R=45)=>{const o=m||vue.moi.k;return borne(1-Math.hypot(x-o.x,z-o.z)/R,0,1)};
  for(const e of course.ev){vue.evt(e);if(R.on)diffuse(e);if(phase==='demo')continue;const k=e.k,mien=k&&k===m,v=k?mien?1:pres(k.x,k.z)*.55:e.x!=null?pres(e.x,e.z):1;if(v<=.02)continue;
    switch(e.t){case'bip':son('bip');h.hdec.innerHTML=`<span>${e.n}</span>`;break;case'go':son('go');h.hdec.innerHTML='<span>Partez !</span>';setTimeout(()=>{if(h.hdec)h.hdec.innerHTML=''},950);break;
      case'caisse':if(mien)son('caisse');break;case'objet':if(mien){son('objet');h.hobj.classList.remove('saute');void h.hobj.offsetWidth;h.hobj.classList.add('saute')}break;
      case'utilise':if(mien||v>.25||['orage','frelon'].includes(e.o)){son(e.o)}if(e.o==='orage'){h.fl=.7}if(e.o==='tarte'&&!mien&&m.tarte>0)0;break;
      case'turbo':if(mien){if(e.src==='mini'||e.src==='aspi')son('mini');else if(e.src!=='piment')son('piment');S.vib&&vibre(.4,160);if(e.src==='depart')msg('Départ turbo !')}break;
      case'touche':if(mien||v>.3)son(e.type==='glisse'?'glisse':e.type==='explose'?'boum':'touche',v);if(mien&&S.vib)vibre(1,380);break;
      case'boum':son('boum',v);break;case'mur':son('mur',v*borne(e.imp/14,.3,1));if(mien&&S.vib)vibre(.5,120);break;case'choc':son('choc',v*borne(e.f/12,.25,1));if(mien&&S.vib)vibre(.4,90);break;
      case'pop':son('pop');break;case'rebond':son('rebond',v);break;case'plouf':son('rebond',v*.5);break;case'saut':if(mien)son('saut');break;case'pose':if(mien)son('pose');break;case'figure':if(mien)son('figure');break;case'etincelle':if(mien)son('etincelle',e.n);break;
      case'chute':if(mien){son('chute');if(monde.T.eau)setTimeout(()=>son('plouf'),260)}break;case'retour':if(mien)son('retour_');break;case'cale':if(mien){son('cale');msg('Moteur noyé !')}break;
      case'elimine':son('elimine');if(mien){msg('Éliminé !',1);setTimeout(()=>{if(phase==='course'&&course&&course.moi===k&&!R.on)finBat()},2600)}else msg(k.nom+' est éliminé');break;
      case'tour':if(mien){if(e.dernier){son('dernier');msg('Dernier tour !');musique.tempo=1.14}else{son('tour');msg('Tour '+e.n)}}break;
      case'arrivee':if(mien){arrivee()}break;case'finbataille':if(phase==='course'&&!R.on)finBat();break}}}
function arrivee(){const k=course.moi,r=course.ordre.indexOf(k)+1;const seul=course.karts.length===1;const ok=seul||r<=3;son(ok?'arrivee':'perdu');if(ok)son('applaud');musique.baisse(.4);msg(seul?'Arrivée !':r===1?'Victoire !':ordt(r)+' !',1);vue.mode='fin';vue.fa=0;tac.hidden=true;phase='arrivee';E.pause=null;if(R.on){setTimeout(()=>{if(phase==='arrivee')msgNet('En attente des autres joueurs…')},3600);return}setTimeout(()=>{if(phase==='arrivee')resultats()},4200)}
function finBat(){phase='arrivee';E.pause=null;tac.hidden=true;let g=0;while(!course.fin&&g++<60*200){course.pas(1/60,{})}course.ev.length=0;course.classe_();const r=course.ordre.indexOf(course.moi)+1;son(r<=3?'arrivee':'perdu');musique.baisse(.4);vue.mode='fin';msg(r===1?'Victoire !':'Fin de la bataille',1);setTimeout(()=>{if(phase==='arrivee')resultats()},2600)}

// ---------- résultats ----------
const lig=(q,i,c3,c4,moi)=>`<div class="rl ${moi?'moi':''}"><span class="pl">${i+1}</span><img src="img/p-${q.pil}.webp"><span>${ech(q.nom||PILOTES[q.pil].nom)}</span><span class="n">${c3}</span><span class="n">${c4}</span></div>`;
function resultats(){const e=etat,m=course.moi;for(const x of mot)x.m.stop();mot=[];crisse&&crisse.stop();crisse=null;phase='resultats';hud.hidden=true;
  if(e.mode==='bataille'){const L=course.ordre;page(`<div class="centre"><div class="pan"><h2>Bataille</h2><div class="res">${L.map((q,i)=>lig(q,i,q.touches+' touché'+(q.touches>1?'s':''),q.mort?'éliminé':q.vies+' 🎈',q===m)).join('')}</div></div>${bts([['n','Rejouer'],['c','Autre arène'],['q','Menu']])}</div>`,{retour:accueil});actB({n:lancer,c:()=>fondu(async()=>{demo();choixArene()}),q:accueil});return}
  course.terminer();const L=course.ordre;
  if(e.mode==='entr'){const seul=L.length===1,cl=e.circ+'-'+S.classe,anc=S.temps[cl];let rec=false;if(m.fini&&seul&&S.tours===3&&(!anc||m.fini<anc.total)){S.temps[cl]={total:m.fini,tour:m.best};sauve();rec=true}
    page(`<div class="centre"><div class="pan"><h2>${CIRCUITS[e.circ].nom}</h2>${seul?`<div class="res" style="grid-template-columns:1fr auto;min-width:calc(var(--u)*44)">${m.temps.map((t,i)=>`<span>Tour ${i+1}${t===m.best?' · meilleur':''}</span><b style="font-variant-numeric:tabular-nums">${fmt(t)}</b>`).join('')}<span class="gros" style="font-size:1.5em;margin-top:.3em">Total</span><span class="gros" style="font-size:1.5em;margin-top:.3em">${fmt(m.fini)}</span></div>${rec?'<p style="margin-top:.6em"><span class="deb">Nouveau record personnel !</span></p>':anc?`<p style="margin-top:.6em">Ton record : ${fmt(anc.total)}</p>`:''}<div class="col" id="enligne" style="margin-top:.6em;gap:.1em"></div>`:`<div class="res">${L.map((q,i)=>lig(q,i,'',fmt(q.fini||q.est),q===m)).join('')}</div>`}</div>${bts([['n','Rejouer'],['c','Autre circuit'],['q','Menu']])}</div>`,{retour:accueil});
    actB({n:lancer,c:()=>fondu(async()=>{demo();choixCircuit()}),q:accueil});if(seul&&S.tours===3&&m.fini)enLigne(e.circ,m);return}
  // Grand Prix
  const gain=L.map((q,i)=>POINTS[i]||0);L.forEach((q,i)=>e.pts[q.n]+=gain[i]);
  page(`<div class="centre"><div class="pan"><h2>${CIRCUITS[e.circ].nom}</h2><div class="res">${L.map((q,i)=>lig(q,i,fmt(q.fini||q.est),`<span class="plus">+${gain[i]}</span>`,q===m)).join('')}</div></div>${bts([['s','Classement']])}</div>`);
  actB({s:()=>{const o=e.k.map((k,n)=>({pil:k.p,n,g:gain[L.findIndex(q=>q.n===n)]})).sort((a,b)=>e.pts[b.n]-e.pts[a.n]||b.g-a.g);e.ordre=o;const fin=e.manche===3;page(`<div class="centre"><div class="pan"><h2>${COUPES[e.coupe].nom} · ${fin?'classement final':`après ${e.manche+1} course${e.manche?'s':''}`}</h2><div class="res">${o.map((q,i)=>lig(q,i,`<span class="plus">+${q.g}</span>`,e.pts[q.n]+' pts',q.n===0)).join('')}</div></div>${bts([['s',fin?'Podium':'Course suivante'],['q','Abandonner']])}</div>`,{});actB({s:()=>{if(fin)podium();else{e.manche++;e.grille=[];o.forEach((q,i)=>e.grille[q.n]=i);lancer()}},q:accueil})}})}
const bts=L=>`<div class="barre">${L.map(([k,t],i)=>`<button class="bt ${i?'':'v'}" data-n data-b="${k}">${t}</button>`).join('')}</div>`;
const actB=o=>act('[data-b]',e=>{son('ok');o[e.dataset.b]()});
function podium(){const e=etat,moiN=e.moiN||0,c=COUPES[e.coupe],rang=e.ordre.findIndex(q=>q.n===moiN)+1,pts=e.pts[moiN],an=res(e.coupe,S.classe),avant=ouverte(3),avB=bonus(),SC=S.coupes[S.classe]||(S.coupes[S.classe]={});if(!e.net&&(!an||rang<an.rang||rang===an.rang&&pts>an.pts))SC[c.id]={rang,pts};sauve();const debB=!avB&&bonus(),debl=!avant&&ouverte(3);
  fondu(async()=>{detruire();chante('podium');phase='podium';const s=new THREE.Scene(),T=THEMES.stade;const M=new Monde(new Arene({id:'podium',th:'village',nom:'podium'}),qual());monde=M;envRT=environ(M.T);M.S.environment=envRT.texture;const t=new Atelier();for(const[x,y,k,n]of[[0,2.4,'#ffd21f'],[-3.6,1.6,'#dfe6ee'],[3.6,1,'#e08a4a']]){t.sur('brillant').rond(3.4,y,3.4,.15,'#fff6df',x,y/2,0);t.sur('metal').rond(3.5,.25,3.5,.1,k,x,y,0)}t.sur('mat').cyl(8,8.4,.3,'#1b3fd6',0,.1,0,0,0,0,40);const g=t.groupe();M.S.add(g);const nm=[1,2,3].map(n=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d');q.font='110px Lilita';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#16142b';q.fillText(n,64,70);const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));m.position.set([0,-3.6,3.6][n-1],[1.2,.8,.52][n-1],1.72);M.S.add(m)});
    const K=e.ordre.slice(0,3).map((q,i)=>{const k=faitKart(e.k[q.n].p,e.k[q.n].v);k.position.set([0,-3.6,3.6][i],[2.52,1.72,1.12][i],0);k.rotation.y=[0,.2,-.2][i];k.scale.setScalar(1.05);M.S.add(k);return k});if(rang>3){const k=faitKart(e.k[moiN].p,e.k[moiN].v);k.position.set(-5.6,.25,4.4);k.rotation.y=.35;M.S.add(k)}
    const tr=faire(U.trophee[1]).groupe();tr.scale.setScalar(.2);tr.position.set([0,-3.6,3.6][Math.min(rang,3)-1]*1+1.15*(rang<=3?1:0),[2.55,1.75,1.15][Math.min(rang,3)-1],1.15);if(rang<=3)M.S.add(tr);
    const cam=new THREE.PerspectiveCamera(42,W/H,.2,2000);const faux={cam,taille(w,h2){cam.aspect=w/h2;cam.updateProjectionMatrix()}};const conf=[];const cg=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.14),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),240),co=new THREE.Color();for(let i=0;i<240;i++){conf.push([(Math.random()-.5)*22,Math.random()*14,(Math.random()-.5)*14,Math.random()*6,1+Math.random()*2]);cg.setColorAt(i,co.set(['#f0442e','#ffd21f','#1fb98a','#5cd6ff','#ff7be5'][i%5]))}cg.frustumCulled=false;M.S.add(cg);
    scene2={pod:1,M,cam,K,conf,cg,t:0};vue=faux;ratio=rmax();taille();if(rang<=3){setTimeout(()=>{son('arrivee');son('applaud')},350)}
    page(`<div class="podium">${debB?'<span class="deb">200 cc et Reverse débloqués !</span>':debl?`<span class="deb">Coupe Cosmos débloquée en ${VITESSES[S.classe].desc} !</span>`:''}<h2>${rang===1?'Champion !':rang<=3?ordt(rang)+' sur le podium !':'Tu finis '+ordt(rang)}</h2><p>${c.nom} · ${pts} points${rang>3?' · il faut être dans les 3 premiers pour réussir la coupe':''}</p>${e.net?bts([['l','Retour au salon']]):bts([['q','Continuer'],['r','Rejouer cette coupe']])}</div>`,{retour:e.net?retourSalon:accueil});actB({l:retourSalon,q:accueil,r:()=>{e.pts=e.k.map(()=>0);e.manche=0;e.grille=null;lancer()}})})}

// ---------- partie en ligne ----------
// NT : {cfg, js:[{id,nom,pil,veh}], jeu:bool}
let NT=null,nsn=0;const HAS=['Turbo','Biscotte','Éclair','Pistache','Dérapix','Moustique','Caramel','Zigzag','Pépin','Tornade','Brioche','Klaxon'];
const hasard=()=>HAS[Math.random()*HAS.length|0]+' '+(1+Math.random()*98|0);
const nomNet=()=>S.nom==='Joueur'?(S.nom=hasard(),sauve(),S.nom):S.nom;
const champ=`<label class="ligne"><span>Ton nom</span><input id="nn" maxlength="14" autocomplete="off"></label>`;
function lieNom(f){const i=$('#nn');i.value=nomNet();i.onchange=()=>{S.nom=i.value.trim()||hasard();i.value=S.nom;sauve();f&&f()};act('[data-h]',()=>{S.nom=hasard();i.value=S.nom;sauve();son('caisse');f&&f()})}
function enligne(code){page(`<div class="page fond">${tete('En ligne')}<div class="reg" style="grid-template-columns:1fr;max-width:calc(var(--u)*74);width:100%;margin:auto"><p style="color:#fff">Gratuit et sans compte. Un joueur crée la partie et donne son code, les autres le tapent ici. ${MAXJ} joueurs au maximum.</p>${champ}<button class="ligne" data-n data-h><span>Choisir un nom au hasard</span></button><button class="ligne" data-n data-cr><span>Créer une partie</span><span class="val">Obtenir un code</span></button><label class="ligne"><span>Code de la partie</span><input id="cc" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="4 lettres" style="text-transform:uppercase;width:7em"></label><button class="ligne" data-n data-rj><span>Rejoindre avec ce code</span></button><p id="ne" style="color:var(--citron);min-height:1.4em" role="status"></p></div></div>`,{retour:accueil,premier:'[data-cr]'});lieNom();
  const c=$('#cc'),dit=t=>{const e=$('#ne');if(e)e.textContent=t};if(typeof code==='string')c.value=code;c.oninput=()=>c.value=c.value.toUpperCase().replace(/[^A-Z]/g,'');let en=0;
  const essai=async(t,f)=>{if(en)return;en=1;son('ok');dit(t);const p=c;try{await f();if(!p.isConnected){quitteR();return}branche()}catch(e){console.warn(e);dit(erreur(e));son('non')}en=0};
  act('[data-cr]',()=>essai('Création de la partie…',async()=>{await cree();NT={cfg:{mode:'gp',coupe:0,circ:0,arene:0,tours:3,ordis:4,classe:S.classe},js:[{id:0,nom:nomNet(),pil:S.pil,veh:S.veh}],jeu:false}}));
  act('[data-rj]',()=>{if(c.value.length!==4){dit('Le code fait 4 lettres.');son('non');return}essai('Connexion à la partie '+c.value+'…',async()=>{await rejoint(c.value);NT={cfg:null,js:[],jeu:false};moiNet()})})}
function branche(){R.msg=recu;R.part=parti;R.fin=()=>{NT=null;if(phase==='course'||phase==='survol')ecran.innerHTML='';fondu2(async()=>{demo();E.pause=null;page(`<div class="centre"><div class="pan col"><h2>Partie terminée</h2><p>L'hôte a quitté ou la connexion est coupée.</p><button class="bt v" data-n data-a>Revenir à l'accueil</button></div></div>`,{retour:accueil});act('[data-a]',()=>accueil())})};salon()}
const fondu2=async f=>{while(occupe)await attend(60);return fondu(f)};
function moiNet(){const m={t:'moi',nom:nomNet(),pil:S.pil,veh:S.veh};if(R.hote){Object.assign(NT.js[0],{nom:m.nom,pil:m.pil,veh:m.veh});diffSalon()}else envoie(m)}
const diffSalon=()=>{envoie({t:'salon',cfg:NT.cfg,js:NT.js,jeu:NT.jeu});if(ecran.querySelector('#salon'))salon()};
const maxi=()=>NT.cfg.mode==='bataille'?8:10;
function salon(){etat=null;const h=R.hote,c=NT.cfg,ou=!c?'':c.mode==='gp'?COUPES[c.coupe].nom:c.mode==='course'?CIRCUITS[c.circ].nom:ARENES[c.arene].nom,MO={gp:'Grand Prix',course:'Course simple',bataille:'Bataille'};if(c&&h){if(c.mode==='bataille'&&c.classe===4)c.classe=3;if(c.mode==='gp'&&!ouverte(c.coupe,c.classe))c.coupe=0;if(c.mode==='course'&&!circOuvert(c.circ,c.classe))c.circ=0}if(c&&h)c.ordis=borne(c.ordis,0,maxi()-NT.js.length);
  const f=foc&&foc.dataset?Object.keys(foc.dataset).find(k=>k.length===3&&k!=='n'):null,l=(k,a,b)=>h?`<button class="ligne" data-n data-${k}><span>${a}</span><span class="val">${b}</span></button>`:`<div class="ligne"><span>${a}</span><span class="val">${b}</span></div>`;
  page(`<div class="page fond" id="salon">${tete('Partie en ligne')}<div class="corps salon"><div class="col" style="flex:1;min-width:0"><div class="pan code"><span>Code à partager</span><b>${R.code}</b><button class="bt" data-n data-par>Partager</button></div><div class="joueurs">${NT.js.map(j=>`<div class="${j.id===R.id?'moi':''}"><img src="img/p-${j.pil}.webp" alt=""><img src="img/v-${j.veh}.webp" alt=""><span>${ech(j.nom)}${j.id===0?' <small>hôte</small>':''}</span></div>`).join('')}</div></div><div class="col reg" style="flex:1;display:flex;min-width:0">${c?l('mod','Mode',MO[c.mode])+l('cho',c.mode==='gp'?'Coupe':c.mode==='course'?'Circuit':'Arène',ou)+l('vit','Vitesse',VITESSES[c.classe].desc)+(c.mode==='course'?l('tou','Tours',c.tours):'')+l('ord','Ordinateurs ajoutés',c.ordis||'Aucun'):''}<button class="ligne" data-n data-per><span>Mon pilote et mon véhicule</span><span class="val">Changer</span></button>${h?`<button class="bt v" data-n data-lan>Lancer la partie</button>`:`<p style="color:#fff;text-align:center" role="status">${NT.jeu?'Une course est en cours. Tu joueras à la suivante.':"L'hôte va lancer la partie."}</p>`}<p id="ne" style="color:var(--citron);text-align:center"></p></div></div></div>`,{retour:accueil,premier:f?`[data-${f}]`:h?'[data-lan]':'[data-per]'});
  const lien=location.origin+location.pathname+'?code='+R.code;act('[data-par]',async()=>{son('ok');const d=t=>{const e=$('#ne');if(e)e.textContent=t};if(navigator.share&&TOUCH){try{await navigator.share({title:"Jojo's Kart",text:`Rejoins ma partie de Jojo's Kart avec le code ${R.code}`,url:lien});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(lien);d('Lien copié. Envoie-le à tes amis.')}catch(e){d('Donne ce code à tes amis : '+R.code)}});
  act('[data-per]',()=>{son('ok');etat={mode:'net'};choixPilote(()=>fondu2(async()=>{demo();salon()}))});if(!h)return;const ch=g=>()=>{son('ok');g();diffSalon()};
  act('[data-mod]',ch(()=>c.mode={gp:'course',course:'bataille',bataille:'gp'}[c.mode]));act('[data-vit]',ch(()=>{const N=c.mode==='bataille'?4:5;do c.classe=(c.classe+1)%N;while(!vitOuverte(c.classe))}));act('[data-tou]',ch(()=>c.tours=c.tours%5+1));act('[data-ord]',ch(()=>c.ordis=(c.ordis+1)%(maxi()-NT.js.length+1)));act('[data-cho]',()=>{son('ok');choixNet()});
  act('[data-lan]',()=>{if(NT.js.length+c.ordis<2){son('non');$('#ne').textContent='Attends un ami ou ajoute un ordinateur.';return}son('go');lanceNet()})}
function choixNet(){const c=NT.cfg,k={gp:'coupe',course:'circ',bataille:'arene'}[c.mode],L=c.mode==='gp'?COUPES.map((q,i)=>[q.nom,q.niv,`c-${q.cir[0]}`,ouverte(i,c.classe)]):c.mode==='course'?CIRCUITS.map((q,i)=>[q.nom,COUPES[i>>2].nom,`c-${i}`,circOuvert(i,c.classe)]):ARENES.map((q,i)=>[q.nom,q.txt,`a-${i}`,true]);const r=()=>{salon();diffSalon()};
  page(`<div class="page fond">${tete(c.mode==='gp'?'Quelle coupe ?':c.mode==='course'?'Quel circuit ?':'Quelle arène ?')}<div class="grille circ ${c.mode==='bataille'?'trois':''}">${L.map(([n,t,im,o],i)=>`<button class="carte ${o?'':'verr'}" data-n data-c="${i}" style="background-image:url(img/${im}.webp)"><span>${n}<small>${o?t:'🔒 Podium dans les 3 autres coupes'}</small></span></button>`).join('')}</div></div>`,{retour:r,premier:`[data-c="${c[k]}"]`});act('[data-c]',e=>{const i=+e.dataset.c;if(!L[i][3]){son('non');return}son('ok');c[k]=i;r()})}
// l'hôte prépare la course et l'envoie à tous
function lanceNet(){const c=NT.cfg,pris=NT.js.map(j=>j.pil),lib=melange(10).filter(p=>!pris.includes(p)),vs=melange(15);while(lib.length<c.ordis)lib.push(Math.random()*10|0);
  const k=NT.js.map(j=>({p:j.pil,v:j.veh,nom:j.nom,id:j.id,hum:true}));for(let i=0;i<c.ordis;i++)k.push({p:lib[i],v:vs[i],id:0});const n=k.length;
  NT.jeu=true;NT.e={mode:c.mode,coupe:c.coupe,circ:c.circ,arene:c.arene,tours:c.tours,classe:c.classe,k,manche:0,pts:k.map(()=>0),forces:melange(n).map(i=>-i*.0062),grille:c.mode==='bataille'?null:melange(n)};departNet()}
function departNet(){NT.pretes=new Set();NT.go=false;NT.att=0;NT.fin=0;NT.premier=0;envoie({t:'course',e:NT.e});joueNet(NT.e)}
function joueNet(x){const e=JSON.parse(JSON.stringify(x));e.net=true;e.moiN=e.k.findIndex(q=>q.hum&&q.id===R.id);if(e.moiN<0)return;e.k.forEach((q,n)=>{q.humain=n===e.moiN;q.loin=q.id!==R.id});if(e.mode==='gp')e.circ=COUPES[e.coupe].cir[e.manche];(async()=>{while(occupe)await attend(60);etat=e;S.classeSav=undefined;lancer()})()}
function netCharge(){const b=$('.passe');if(b){b.disabled=true;b.removeAttribute('data-n');b.textContent='En attente des joueurs…'}if(R.hote){NT.pretes.add(0);NT.att=performance.now();essaiGo()}else envoie({t:'pret'})}
function essaiGo(){if(!NT||!NT.e||NT.go||phase!=='survol')return;const at=new Set(NT.e.k.filter(q=>q.hum).map(q=>q.id));if([...at].some(i=>!NT.pretes.has(i))&&performance.now()-NT.att<25000)return;NT.go=true;setTimeout(()=>{if(!R.on||phase!=='survol')return;envoie({t:'go',h:course.t});enPiste()},1800)}
function pauseNet(){if(phase!=='course')return;if(ecran.innerHTML){fermeNet();return}tac.hidden=true;son('ok');page(`<div class="centre"><div class="pan col"><h2>Menu</h2><p>La course continue pour tout le monde.</p><button class="bt" data-n data-a="r">Reprendre</button><button class="bt" data-n data-a="o">Options</button><button class="bt" data-n data-a="q">Quitter la partie</button></div></div>`,{retour:fermeNet});act('[data-a]',e=>{const a=e.dataset.a;son('ok');if(a==='r')fermeNet();if(a==='o')options(()=>{ecran.innerHTML='';pauseNet()});if(a==='q'){phase='menu';accueil()}})}
function fermeNet(){ecran.innerHTML='';foc=null;retourF=null;if(TOUCH&&phase==='course')tac.hidden=false}
function msgNet(t){page(`<div class="podium"><p class="gros" style="font-size:calc(var(--u)*3.4)">${t}</p></div>`)}
// évènements de mes karts vers les autres
function diffuse(e){const k=e.k;if(!k||k.loin||!course.net||!etat||!etat.net)return;const o={t:'ev',relais:1,n:k.n,e:e.t};
  if(e.t==='utilise')Object.assign(o,{o:e.o,ar:e.ar||0,id:e.id,cib:e.cib,p:[k.x,k.z,k.cap,k.v,k.y].map(v=>Math.round(v*1000)/1000)});else if(e.t==='touche')Object.assign(o,{ty:e.type,d:k.spinT,par:e.par?e.par.n:null,eid:e.eid||0});else if(e.t==='caisse')o.b=course.monde.boites.indexOf(e.b);else if(e.t==='arrivee')Object.assign(o,{tps:k.fini,best:k.best});else if(e.t==='pose'){if(e.f<7)return;o.f=e.f}else if(!['elimine','pop','chute'].includes(e.t))return;envoie(o)}
function netImage(dt){nsn+=dt;const C=course;if(nsn>.062){nsn=0;const m={t:'k',h:Math.round(C.t*1000)/1000,l:[]};if(R.hote){m.l=C.karts.filter(k=>!k.loin&&!k.mort).map(k=>C.code(k));envoie(m)}else if(C.moi&&!C.moi.mort){m.relais=1;m.l=[C.code(C.moi)];envoie(m)}}
  if(!R.hote||NT.fin)return;const H=C.karts.filter(k=>k.hum);
  if(C.mode==='bataille'){if(C.fin||H.every(k=>k.mort)){NT.fin=1;setTimeout(finNet,2200)}}
  else{const n=H.filter(k=>k.fini).length;if(n&&!NT.premier)NT.premier=C.t;if(H.every(k=>k.fini)){NT.fin=1;setTimeout(finNet,4000)}else if(NT.premier&&C.t-NT.premier>45){NT.fin=1;finNet()}}}
// l'hôte fait foi pour le classement
function finNet(){if(!R.on||!course||!NT)return;const e=NT.e,b=course.mode==='bataille';if(b){let g=0;while(!course.fin&&g++<60*200){course.pas(1/60,{})}course.ev=[];course.classe_()}else course.terminer();const L=course.ordre.map((q,i)=>({n:q.n,pil:q.pil,nom:q.nom,tps:q.fini||q.est||0,to:q.touches,vi:q.vies,mo:!!q.mort,g:b||e.mode!=='gp'?0:POINTS[i]||0}));for(const q of L)e.pts[q.n]+=q.g;
  const m={t:'fin',L,pts:e.pts,manche:e.manche};envoie(m);afficheNet(m)}
async function afficheNet(m){while(occupe)await attend(60);const e=etat;if(!e||!e.net)return;for(const x of mot)x.m.stop();mot=[];crisse&&crisse.stop();crisse=null;musique.baisse(.4);E.pause=null;tac.hidden=true;hud.hidden=true;vue&&(vue.mode='fin');if(phase!=='arrivee')son(m.L.findIndex(q=>q.n===e.moiN)<3?'arrivee':'perdu');phase='resultats';e.pts=m.pts;const gp=e.mode==='gp',der=e.manche===3,b=e.mode==='bataille',h=R.hote;
  if(gp)e.ordre=[...m.L].sort((a,c)=>m.pts[c.n]-m.pts[a.n]||c.g-a.g);
  page(`<div class="centre"><div class="pan"><h2>${b?'Bataille':CIRCUITS[e.circ].nom+(gp?` · ${e.manche+1} / 4`:'')}</h2><div class="res">${m.L.map((q,i)=>lig(q,i,b?q.to+' touché'+(q.to>1?'s':''):fmt(q.tps),b?(q.mo?'éliminé':q.vi+' 🎈'):gp?`<span class="plus">+${q.g}</span>&nbsp;${m.pts[q.n]} pts`:'',q.n===e.moiN)).join('')}</div></div>${h?bts(gp?[['s',der?'Podium':'Course suivante'],['l','Retour au salon']]:[['s','Rejouer'],['l','Retour au salon']]):`<p style="color:#fff;font-weight:600" role="status">L'hôte choisit la suite…</p>`+bts([['q','Quitter la partie']])}</div>`,{});
  actB({q:accueil,l:retourSalon,s:()=>{const x=NT.e;if(gp&&der){envoie({t:'podium',pts:x.pts});podium();return}if(gp){x.manche++;x.grille=[];e.ordre.forEach((q,i)=>x.grille[q.n]=i)}else if(!b)x.grille=melange(x.k.length);departNet()}})}
function retourSalon(){if(!R.on)return accueil();if(R.hote){NT.jeu=false;NT.e=null;envoie({t:'retour'});diffSalon()}phase='menu';fondu2(async()=>{scene2=null;demo();chante('menu');salon()})}
function recu(m,de){if(!NT)return;const jeu=course&&course.net&&etat&&etat.net;
  if(m.t==='k'){if(jeu){for(const a of m.l){const k=course.karts[a[0]];if(k&&k.loin&&(R.hote?etat.k[a[0]].id===de:true))course.decode(a,m.h)}if(!R.hote&&!m.relais&&course.t>-4){const d=m.h+R.rtt/2-course.t;if(Math.abs(d)>.35)course.t+=d;else course.t+=d*.02}}return}
  if(m.t==='ev'){if(jeu&&(!R.hote||etat.k[m.n]&&etat.k[m.n].id===de))course.distant(m);return}
  if(R.hote){if(m.t==='moi'){let j=NT.js.find(q=>q.id===de);if(!j){j={id:de};NT.js.push(j);son('objet')}j.nom=String(m.nom||'Joueur').slice(0,14);j.pil=borne(m.pil|0,0,9);j.veh=borne(m.veh|0,0,14);diffSalon()}if(m.t==='pret'&&NT.pretes){NT.pretes.add(de);if(NT.go)envoieA(de,{t:'go',h:course?course.t:-4.2});else essaiGo()}return}
  if(m.t==='salon'){NT.cfg=m.cfg;NT.js=m.js;NT.jeu=m.jeu;if(ecran.querySelector('#salon'))salon()}
  if(m.t==='course')joueNet(m.e);if(m.t==='go'){const f=()=>{if(!etat||!etat.net)return;if(phase!=='survol'||!course||!course.net){setTimeout(f,60);return}course.t=m.h+R.rtt/2;enPiste()};f()}
  if(m.t==='fin'&&jeu)afficheNet(m);if(m.t==='podium'&&etat&&etat.net&&etat.ordre){etat.pts=m.pts;podium()}if(m.t==='retour'&&etat&&etat.net&&phase!=='garage')retourSalon();if(m.t==='part')dire(m)}
function dire(m){if(phase==='course')msg(m.nom+' a quitté')}
function parti(i){if(!NT)return;const j=NT.js.find(q=>q.id===i);NT.js=NT.js.filter(q=>q.id!==i);if(NT.e){NT.e.k.forEach(q=>{if(q.id===i&&q.hum){q.id=0;q.hum=false}});if(etat&&etat.net){etat.k.forEach((q,n)=>{if(q.id===i&&q.hum){q.id=0;q.hum=false;q.loin=false;const k=course&&course.karts[n];if(k){k.loin=false;k.hum=false;k.pi=k.i;k.maxT=Math.max(0,k.tour)}}})}essaiGo()}if(j){envoie({t:'part',nom:j.nom});dire(j)}diffSalon()}
setInterval(()=>{if(R.on&&R.hote&&NT&&NT.pretes&&!NT.go)essaiGo()},1000);

// ---------- records en ligne (tableau commun des jeux) ----------
let hsOk=null;const enProd=location.hostname==='johnmooz.github.io';
function hs(){if(!enProd)return Promise.resolve(null);return hsOk||(hsOk=new Promise(r=>{const s=document.createElement('script');s.src='https://johnmooz.github.io/news/scores.js';s.onload=()=>{try{HighScore.init({jeu:'jojos-kart',titre:"Jojo's Kart",page:'https://johnmooz.github.io/jojo-s-kart/',plusGrandEstMieux:false,unite:' s',decimales:2,position:'aucun',mode:'accueil'});r(HighScore)}catch(e){r(null)}};s.onerror=()=>r(null);document.head.append(s)}))}
async function enLigne(n,m){const el=$('#enligne');const H=await hs();if(!H||!el)return;try{await H.setMode(CIRCUITS[n].nom+' · '+VITESSES[S.classe].nom);const r=await H.envoyer(S.nom,Math.round(m.fini*100)/100,undefined,PILOTES[S.pil].nom+' – '+VEHICULES[S.veh].nom);const L=H.top5();if(!el.isConnected)return;el.innerHTML=(r?`<span class="deb" style="align-self:flex-start">${r===1?'Record du circuit !':ordt(r)+' du top 5'}</span>`:'')+L.map((q,i)=>`<span>${i+1}. ${ech(q.joueur)} — ${fmt(+q.score)}</span>`).join('')}catch(e){}}

// ---------- boucle ----------
let av=performance.now();const DT=1/60;
function boucle(now){requestAnimationFrame(boucle);if(params.has("fige")){if(!window.unefois){window.unefois=1;image(.016)}return}const dt=Math.min(.1,(now-av)/1000);av=now;image(dt)}
function image(dt){lireMenu(dt);
  if(scene2&&scene2.gar&&phase==='garage'){dessineGarage(dt);return}
  if(scene2&&scene2.pod&&phase==='podium'){const p=scene2;p.t+=dt;const a=Math.sin(p.t*.25)*.4,q=W<H?1.65:1;p.cam.position.set(Math.sin(a)*13.5*q,5.2,Math.cos(a)*13.5*q);p.cam.lookAt(0,W<H?1:.9,0);p.K.forEach((k,i)=>{k.userData.caisse.position.y=Math.abs(Math.sin(p.t*5+i))*.12;k.userData.tete.rotation.z=Math.sin(p.t*5+i)*.15});const m=new THREE.Matrix4(),e=new THREE.Euler(),qq=new THREE.Quaternion(),v=new THREE.Vector3(),o=new THREE.Vector3(1,1,1);p.conf.forEach((c,i)=>{c[1]-=c[4]*dt;if(c[1]<0)c[1]=14;c[3]+=dt*4;e.set(c[3],c[3]*.7,0);m.compose(v.set(c[0]+Math.sin(c[3])*.4,c[1],c[2]),qq.setFromEuler(e),o);p.cg.setMatrixAt(i,m)});p.cg.instanceMatrix.needsUpdate=true;p.M.maj(p.t,null,new THREE.Vector3(),p.cam);rendu.clear();rendu.render(p.M.S,p.cam);return}
  if(!course||!vue)return;
  const bouge=phase!=='pause';if(phase==='survol'){etat.ts+=dt;vue.maj(dt,true);if(etat.ts>6.2&&!etat.net)enPiste()}
  else if(bouge){acc=Math.min(acc+dt,.1);const ent=phase==='course'&&!(R.on&&ecran.innerHTML)?lire(TOUCH&&S.gazAuto&&E.derniere==='tactile'):{g:0};if(phase==='course'&&course.moi)vue.arr=ent.ar&&!course.moi.fini;while(acc>=DT){acc-=DT;course.pas(DT,ent);traite();if(!course)return}
    if(R.on&&etat&&etat.net&&course.net)netImage(dt);
    if(phase==='demo'){vue.dt=(vue.dt||0)+dt;if(vue.dt>7){vue.dt=0;vue.moi=vue.K[Math.random()*vue.K.length|0];vue.camInit=false}}
    vue.maj(dt,false);if(phase==='course'||phase==='arrivee'){majHud(dt);sons();const m=course.moi;if(!R.on&&phase==='course'&&course.mode!=='bataille'&&m&&!m.fini&&course.karts.length>1&&course.finis.length===course.karts.length-1){etat.at=(etat.at||0)+dt;if(etat.at>25){etat.at=0;m.fini=course.t;course.finis.push(m);course.classe_();arrivee()}}else if(etat)etat.at=0}}
  rendu.clear();rendu.render(monde.S,vue.cam);
  if(S.graph==='auto'&&bouge){lent=lent*.97+dt*.03;vue.ag=(vue.ag||0)+dt;if(vue.ag>2.5){vue.ag=0;const m=rmax();if(lent>.03&&ratio<=.63&&!S.leger){S.leger=1;sauve();monde.soleil.castShadow=false}else if(lent>.026&&ratio>.62){ratio=Math.max(.62,ratio*.85);taille()}else if(lent<.0172&&ratio<m){ratio=Math.min(m,ratio*1.07);taille()}}}}
function sons(){const m=course.moi;if(!m)return;const L=mot.filter(x=>x.q.k!==m).map(x=>[Math.hypot(x.q.k.x-m.x,x.q.k.z-m.z),x]).sort((a,b)=>a[0]-b[0]);L.forEach(([d,x],i)=>{const k=x.q.k;x.m.maj(k.freq,i<3&&!k.mort&&d<34?.026*(1-d/34):0)});const k=mot.find(x=>x.q.k===m);if(k)k.m.maj(borne(m.freq+(m.boost>0?.25:0)+(m.sol?0:.12),0,1.4),m.mort||m.chute>0?0:.046);if(crisse)crisse.maj(m.der&&m.sol&&m.s!=='herbe'?.065:m.spin>0?.08:0,1250+Math.abs(m.v)*16+m.niv*160)}
function dessineGarage(dt){const g=scene2;g.t=(g.t||0)+dt;g.p.rotation.y+=dt*.6;if(g.k){g.k.rotation.y=g.p.rotation.y+(g.solo?0:.4);if(g.solo)g.k.rotation.y=Math.sin(g.t*.9)*.6;const u=g.k.userData;if(u.roues)for(const w of u.roues)if(w.dir)w.p.rotation.y=Math.sin(g.t*1.4)*.35}
  rendu.setScissorTest(false);rendu.setViewport(0,0,W,H);rendu.setClearColor('#1b3fd6',1);rendu.clear();const z=$('#zone3d');if(z){const r=z.getBoundingClientRect();const c=g.cam,a=Math.max(.2,r.width/Math.max(1,r.height));c.aspect=a;const d=(g.solo?8.2:11.5)*Math.max(1,1.18/a);c.position.set(0,2.4+d*.2,d);c.lookAt(0,g.solo?1.25:.95,0);c.updateProjectionMatrix();rendu.setViewport(r.left,H-r.bottom,r.width,r.height);rendu.render(g.s,c)}rendu.setViewport(0,0,W,H)}

addEventListener('resize',taille);addEventListener('orientationchange',()=>setTimeout(taille,250));document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
vol.m=S.mus/10;vol.e=S.eff/10;poseU();
window.JK={S,podium,R,get NT(){return NT},get course(){return course},get vue(){return vue},get monde(){return monde},get phase(){return phase},get etat(){return etat},set etat(v){etat=v},image,lancer,partir,enPiste,charge,rendu,arrivee,resultats,accueil,THREE};
voile.classList.add('on');
Promise.all([document.fonts.load('40px Lilita'),document.fonts.load('20px Fredoka')]).catch(()=>{}).then(()=>{taille();if(!params.has('outil')){demo();accueilP();chante('menu');const cd=(params.get('code')||'').toUpperCase().replace(/[^A-Z]/g,'');if(cd.length===4){history.replaceState(null,'',location.pathname);enligne(cd)}}voile.classList.remove('on');requestAnimationFrame(boucle)});
