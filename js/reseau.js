// Réseau pair-à-pair par code (PeerJS : gratuit, sans compte). L'hôte relaie les messages.
const PREF='jojos-kart-jeu-',AL='ABCDEFGHJKLMNPQRSTUVWXYZ';
const conf=()=>window.PEER_CONF||{debug:0};
let lib=null;const charge=()=>window.Peer?Promise.resolve():lib||(lib=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=ok;s.onerror=()=>{lib=null;s.remove();ko({type:'script'})};document.head.append(s)}));
export const MAXJ=8;
export const R={on:false,hote:false,code:'',id:0,rtt:.08,msg:null,part:null,fin:null};
let peer=null,vers=new Map(),hc=null,seq=1,tic=0,vu=0;
export const erreur=e=>({'peer-unavailable':'Aucune partie avec ce code. Vérifie les 4 lettres.','script':'Le module réseau ne s\'est pas chargé. Vérifie ta connexion.','network':'Connexion impossible. Vérifie ton accès à internet.','plein':'Cette partie est complète.','timeout':'La connexion n\'a pas abouti. Réessaie, ou change de réseau (certains Wi-Fi bloquent le jeu en ligne).','browser-incompatible':'Ce navigateur ne gère pas le jeu en ligne.'}[e&&e.type]||'La connexion a échoué. Réessaie.');
const go=(c,m)=>{try{c.open&&c.send(m)}catch(e){}};
export function quitte(){const p=peer;if(R.on){if(R.hote)for(const c of vers.values())go(c,{t:'bye'});else hc&&go(hc,{t:'bye'})}R.on=R.hote=false;R.code='';R.id=0;vers=new Map();hc=null;peer=null;seq=1;clearInterval(tic);if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},250)}
// envoie à tout le monde (hôte) ou à l'hôte qui relaie (invité)
export function envoie(m,sauf){if(!R.on)return;if(R.hote){m.de??=0;for(const[i,c]of vers)if(i!==sauf&&i!==m.de)go(c,m)}else go(hc,m)}
export function envoieA(i,m){const c=vers.get(i);c&&go(c,m)}
export async function cree(){await charge();quitte();for(let e=0;e<4;e++){let code='';for(let i=0;i<4;i++)code+=AL[Math.random()*AL.length|0];try{await ouvre(code);return code}catch(x){if(x.type!=='unavailable-id')throw x}}throw{type:'network'}}
function ouvre(code){return new Promise((ok,ko)=>{const p=new Peer(PREF+code.toLowerCase(),conf());let fait=0;const to=setTimeout(()=>{if(!fait){fait=1;p.destroy();ko({type:'timeout'})}},15000);
  p.on('open',()=>{if(fait)return;fait=1;clearTimeout(to);peer=p;R.on=R.hote=true;R.code=code;R.id=0;ok()});
  p.on('error',e=>{if(!fait){fait=1;clearTimeout(to);p.destroy();ko(e)}});p.on('disconnected',()=>{if(peer===p&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},1500)});
  p.on('connection',c=>{let id=0;c.on('open',()=>{if(vers.size>=MAXJ-1){go(c,{t:'plein'});setTimeout(()=>c.close(),400);return}id=seq++;c._vu=performance.now();vers.set(id,c);go(c,{t:'bienvenue',id})});
    c.on('data',m=>{if(!id||!m||typeof m!=='object')return;c._vu=performance.now();if(m.t==='ping'){go(c,{t:'pong',h:m.h});return}if(m.t==='bye'){sort(id);return}m.de=id;if(m.relais)envoie(m);R.msg&&R.msg(m,id)});c.on('close',()=>sort(id));c.on('error',()=>sort(id))});
  clearInterval(tic);tic=setInterval(()=>{const n=performance.now();for(const[i,c]of vers)if(n-c._vu>14000)sort(i)},3000)})}
function sort(i){if(!vers.has(i))return;const c=vers.get(i);vers.delete(i);try{c.close()}catch(e){}R.part&&R.part(i)}
export async function rejoint(code){await charge();quitte();return new Promise((ok,ko)=>{const p=new Peer(conf());let fait=0;const rate=e=>{if(!fait){fait=1;clearTimeout(to);p.destroy();ko(e)}else if(peer===p&&R.on&&e&&e.perdu){quitte();R.fin&&R.fin()}};const to=setTimeout(()=>rate({type:'timeout'}),18000);
  p.on('error',e=>rate(e));p.on('open',()=>{const c=p.connect(PREF+code.toLowerCase(),{reliable:true,serialization:'json'});
    c.on('data',m=>{vu=performance.now();if(m.t==='bienvenue'){fait=1;clearTimeout(to);peer=p;hc=c;R.on=true;R.hote=false;R.code=code;R.id=m.id;tic=setInterval(()=>{go(c,{t:'ping',h:performance.now()});if(performance.now()-vu>14000)rate({perdu:1})},1500);go(c,{t:'ping',h:performance.now()});ok(m.id);return}if(m.t==='plein'){rate({type:'plein'});return}if(m.t==='pong'){const r=(performance.now()-m.h)/1000;R.rtt+=(r-R.rtt)*.3;return}if(m.t==='bye'){rate({perdu:1});return}if(fait)R.msg&&R.msg(m,m.de??0)});
    c.on('close',()=>rate({type:'network',perdu:1}));c.on('error',()=>rate({type:'network',perdu:1}))})})}
