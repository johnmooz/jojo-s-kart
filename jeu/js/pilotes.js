// Les 10 pilotes, assis (origine = assise). Regard vers +z.
import * as THREE from 'three';
import {Atelier,sombre,clair} from './modele.js';
import {PILOTES} from './data.js';
const N='#1a1523';
function yeux(t,x,y,z,r=.085,iris='#3a2412',o={}){for(const s of[-1,1]){t.sur('brillant').boule(r,o.blanc||'#ffffff',s*x,y,z,1,1.25,.6);t.boule(r*.6,iris,s*x*(o.v||.96),y-.005,z+r*.36,1,1.2,.5);t.boule(r*.36,'#0b0810',s*x*(o.v||.96),y-.005,z+r*.56,1,1.2,.4);t.sur('lum').boule(r*.17,'#ffffff',s*x*(o.v||.96)+.02,y+.035,z+r*.74)}t.sur('mat')}
function sourire(t,y,z,R=.11,c='#7a1f2b'){t.sur('mat').tore(R,.018,c,0,y,z,Math.PI*.06,0,Math.PI,Math.PI,1,.8,.8,14)}
function corps(t,o){// torse + bras vers le volant + jambes
  const{c,peau,gant='#ffffff',bot='#2b2335',l=1,pant=sombre(c,.55),h=.5}=o;
  t.sur('mat').boule(.3,c,0,.3,0,1.0*l,1.05*h/.5,.82*l);t.boule(.26,pant,0,.07,.04,1.08*l,.7,1);
  t.sur('brillant').tore(.26*l,.03,sombre(c,.6),0,.14,0,Math.PI/2,0,0);t.boite(.1,.08,.04,'#ffd76a',0,.14,.27*l);t.sur('mat');
  for(const s of[-1,1]){t.tube([s*.27*l,.42,.02],[s*.36*l,.24,.24],.082,c);t.boule(.095,c,s*.27*l,.42,.02);t.boule(.084,c,s*.36*l,.24,.24);t.tube([s*.36*l,.24,.24],[s*.2,.33,.5],.066,peau||c);
    t.boule(.098,gant,s*.2,.34,.52,1,.95,1.1);t.cyl(.085,.075,.05,sombre(gant,.85),s*.225,.325,.455,1.1,0,0);
    t.tube([s*.15*l,.06,.1],[s*.17,.0,.45],.1,pant);t.sur('brillant').rond(.17,.16,.28,.07,bot,s*.17,.0,.56,-.35);t.sur('mat')}
}
const P={
 jojo(t,h,p){corps(t,{c:p.c,peau:'#f3b98a',gant:'#fff7e8',bot:'#c8321f',pant:'#274b8f'});
  t.sur('lum').boite(.17,.17,.02,'#ffffff',0,.36,.255,-.1);t.sur('mat').boite(.04,.12,.025,'#d6301d',.015,.365,.262,-.1);t.boite(.09,.04,.025,'#d6301d',-.015,.315,.266,-.1);
  h.boule(.4,'#f3b98a',0,.4,0,1,.98,.95);for(const s of[-1,1])h.boule(.09,'#eaa877',s*.39,.38,0,.6,1,.8);h.boule(.07,'#ea9f72',0,.35,.39);yeux(h,.145,.44,.34,.09,'#2f7fd1');sourire(h,.27,.365,.12);
  h.demi(.43,'#3a2010',0,.44,-.05,1,.95,1,-.35,0,0,.52);for(const[a,b,c]of[[-.22,.74,.18],[0,.83,.16],[.2,.76,.18],[-.1,.82,0],[.14,.84,-.04]])h.cone(.13,.32,'#4a2a14',a,b,c,.75,0,-a*1.6);
  h.sur('brillant').tore(.425,.035,'#2a2230',0,.6,-.02,Math.PI/2-.22,0,0);for(const s of[-1,1]){h.sur('metal').cyl(.13,.13,.08,'#e8b23a',s*.15,.65,.36,1.3,0,0);h.sur('brillant').cyl(.1,.1,.09,'#7fe3ff',s*.15,.652,.368,1.3,0,0)}
  t.sur('mat').tore(.17,.075,p.a,0,.58,0,Math.PI/2,0,0);t.rond(.14,.06,.5,.03,p.a,.1,.6,-.38,.35,.25,.1)},
 lila(t,h,p){corps(t,{c:p.c,peau:'#a86a44',gant:p.a,bot:'#ff5fcf',l:.88});
  h.boule(.38,'#a86a44',0,.38,0,1,1,.94);yeux(h,.14,.42,.325,.092,'#7a35d6');for(const s of[-1,1]){h.tube([s*.08,.52,.37],[s*.22,.54,.33],.014,'#2a1033');h.boule(.05,'#ff8fae',s*.23,.3,.31,1,.6,.4)}h.boule(.045,'#94582f',0,.34,.375);sourire(h,.26,.345,.1,'#c4124f');
  h.demi(.42,'#4a1a86',0,.42,-.05,1,1,1,-.4,0,0,.54);h.boule(.2,'#5a22a0',0,.68,.18,1.5,.6,.9,.3);
  for(const s of[-1,1]){h.sur('brillant').tore(.09,.035,p.a,s*.36,.62,-.12,0,s*.9,0);h.sur('mat').boule(.19,'#5a22a0',s*.5,.6,-.16,1,1.1,1);h.boule(.15,'#6b2cba',s*.58,.4,-.18);h.cone(.12,.26,'#7a38cf',s*.6,.2,-.18,Math.PI,0,0)}
  h.sur('brillant').boule(.07,'#ffe14d',0,.83,.12);for(let i=0;i<5;i++)h.boule(.055,'#ffffff',Math.cos(i*1.257)*.09,.83+Math.sin(i*1.257)*.09,.11,1,1,.5)},
 barnabe(t,h,p){corps(t,{c:p.a,peau:p.c,gant:p.c,bot:'#5b3517',l:1.3,h:.6,pant:p.c});t.boule(.25,'#c99a66',0,.3,.13,1.1,1.1,.7);t.sur('brillant').boite(.2,.05,.05,'#ffd76a',0,.52,.3);
  h.boule(.44,p.c,0,.42,0,1.05,.95,.95);for(const s of[-1,1]){h.boule(.15,p.c,s*.34,.75,-.02,1,1,.6);h.boule(.09,'#d8a777',s*.34,.75,.05,1,1,.5)}
  h.boule(.2,'#d8a777',0,.3,.34,1.15,.85,.9);h.sur('brillant').boule(.08,'#1d120b',0,.38,.52,1.3,.85,.8);yeux(h,.16,.5,.37,.07,'#20120a');h.sur('mat').tube([0,.33,.53],[0,.26,.52],.012,'#3a1d0c');sourire(h,.26,.5,.08,'#3a1d0c');
  for(const s of[-1,1])h.rond(.17,.045,.05,.02,'#4a2a10',s*.17,.62,.38,0,0,s*.25);h.demi(.3,p.a,0,.77,-.02,1,.7,1);h.rond(.4,.05,.26,.02,p.a,0,.8,.28,.12)},
 pepita(t,h,p){corps(t,{c:p.a,peau:p.c,gant:'#fff3dd',bot:'#fff3dd',l:.86,pant:p.c});for(let i=0;i<5;i++)t.boule(.07,i%2?'#d9741a':p.c,.1+i*.06,.15+i*.1,-.34-Math.sin(i*.6)*.12);
  h.boule(.39,p.c,0,.38,0,1.08,.92,.92);for(const s of[-1,1]){h.cone(.16,.32,p.c,s*.27,.75,0,-.05,0,-s*.28,4);h.cone(.09,.2,'#ffb4a8',s*.265,.72,.055,-.05,0,-s*.28,4);for(let i=0;i<3;i++)h.tube([s*.16,.3+i*.03,.35],[s*.46,.24+i*.07,.3],.007,'#ffffff');h.boule(.115,'#fff3dd',s*.075,.27,.33,1,.8,.8)}
  for(const[x,r]of[[0,0],[-.12,.3],[.12,-.3]])h.rond(.05,.2,.05,.02,'#d9741a',x,.7,.17,-.7,0,r);h.sur('brillant').boule(.04,'#ff6b7d',0,.33,.4,1.3,.9,.8);yeux(h,.165,.46,.3,.1,'#2fae5f');sourire(h,.23,.38,.055);t.sur('brillant').boule(.06,'#ffd43b',0,.52,.26)},
 zorg(t,h,p){corps(t,{c:p.a,peau:p.c,gant:p.c,bot:'#2c1660',l:.85});t.sur('lum').boule(.07,'#7bffe8',0,.38,.25,1,1,.4);
  h.boule(.42,p.c,0,.42,0,1.05,.9,.95);h.boule(.25,p.c,0,.24,.05,1.1,.8,1);h.sur('brillant').boule(.2,'#ffffff',0,.48,.27,1,1,.75);h.boule(.115,'#ff8a00',0,.48,.375,1,1,.5);h.boule(.065,'#0b0810',0,.48,.42,1,1,.5);h.sur('lum').boule(.03,'#ffffff',.05,.54,.45);
  h.sur('mat');sourire(h,.22,.33,.13,'#1d5c18');h.boite(.05,.05,.02,'#ffffff',.05,.14,.345);for(const s of[-1,1]){h.tube([s*.2,.72,0],[s*.33,1.0,.02],.025,p.c);h.sur('lum').boule(.075,'#ffef5a',s*.34,1.04,.02);h.sur('mat').boule(.05,sombre(p.c,.75),s*.3,.6,.22,1,1,.4)}h.boule(.05,sombre(p.c,.75),0,.78,.12,1,.5,1)},
 robi(t,h,p){t.sur('brillant').rond(.6,.5,.44,.1,p.c,0,.32,0);t.rond(.36,.24,.06,.03,'#1e2a3a',0,.36,.22);t.sur('lum');for(let i=0;i<4;i++)t.boite(.05,.05+.03*(i%3),.02,['#ff5c5c','#ffd43b','#5cff9d','#5cd6ff'][i],-.12+i*.08,.36,.258);
  t.sur('metal');for(const s of[-1,1]){t.boule(.11,'#c9d4de',s*.36,.46,0);t.tube([s*.36,.46,0],[s*.4,.26,.24],.05,'#9fb0bf');t.boule(.07,'#c9d4de',s*.4,.26,.24);t.tube([s*.4,.26,.24],[s*.2,.33,.5],.05,'#9fb0bf');t.sur('brillant').boule(.1,p.a,s*.2,.34,.52);t.rond(.18,.16,.3,.05,p.a,s*.17,0,.52);t.sur('metal').tube([s*.15,.06,.1],[s*.17,.0,.45],.07,'#9fb0bf')}
  h.sur('metal').cyl(.1,.12,.14,'#9fb0bf',0,.1,0);h.sur('brillant').rond(.72,.56,.6,.14,p.c,0,.46,0);h.rond(.58,.34,.08,.05,'#141b28',0,.48,.285);h.sur('lum');for(const s of[-1,1])h.boule(.085,'#69f3ff',s*.145,.52,.33,1,1.1,.3);h.tore(.09,.016,'#69f3ff',0,.4,.335,0,0,Math.PI,Math.PI);
  h.sur('metal').cyl(.02,.02,.24,'#c9d4de',0,.84,0);h.sur('lum').boule(.07,'#ff4d4d',0,.98,0);h.sur('brillant');for(const s of[-1,1])h.cyl(.12,.12,.1,p.a,s*.39,.46,0,0,0,Math.PI/2)},
 moustache(t,h,p){corps(t,{c:p.c,peau:p.c,gant:'#3b2a20',bot:'#1d1512',l:1.12,pant:'#2d2a45'});t.sur('metal');for(let i=0;i<3;i++)t.boule(.035,p.a,.0,.22+i*.12,.27);t.sur('mat').boule(.15,'#ffffff',0,.5,.2,1.1,.7,.6);
  h.boule(.39,'#f0b189',0,.38,0,1.02,1,.95);h.boule(.1,'#e58d6b',0,.36,.4,1.1,.95,1);yeux(h,.15,.47,.32,.075,'#27556b');
  for(const s of[-1,1]){h.boule(.13,'#3b2a20',s*.13,.25,.36,1.35,.7,.8,0,0,-s*.3);h.boule(.09,'#3b2a20',s*.31,.27,.3,1.4,.6,.7,0,s*.3,s*.6);h.tore(.07,.03,'#3b2a20',s*.42,.33,.24,0,0,s>0?-1.8:Math.PI-1.2,Math.PI*1.2);h.rond(.16,.05,.05,.02,'#3b2a20',s*.16,.6,.33,0,0,s*.2)}
  h.demi(.38,'#241b33',0,.6,-.02,1,.85,1);h.boule(.62,'#241b33',0,.74,.2,1.02,.5,.2,-.12);h.boule(.6,'#1c1529',0,.72,-.24,1,.46,.2,.12);h.tore(.6,.025,p.a,0,.735,.3,-.12,0,Math.PI*.04,Math.PI*.92,1.02,.52,1);h.tore(.39,.03,p.a,0,.62,0,Math.PI/2,0,0);h.sur('lum').boule(.09,'#ffffff',0,.83,.32,1,1,.4);h.boite(.07,.05,.03,'#ffffff',0,.74,.34);h.sur('mat').boule(.024,N,-.035,.84,.35);h.boule(.024,N,.035,.84,.35)},
 flocon(t,h,p){t.boule(.36,p.c,0,.28,0,1,1.15,.9);t.boule(.3,'#ffffff',0,.26,.1,1,1.1,.85);for(const s of[-1,1]){t.boule(.12,p.c,s*.36,.34,.18,.55,.8,2.0,.25,-s*.35);t.boule(.1,p.c,s*.22,.33,.48,.9,.7,1.1);t.sur('brillant').rond(.2,.09,.32,.04,'#ff9f1c',s*.17,-.02,.5,-.3);t.sur('mat')}
  h.boule(.39,p.c,0,.38,0,1.02,1,.95);for(const s of[-1,1])h.boule(.2,'#ffffff',s*.13,.38,.22,1,1.25,.85);h.boule(.2,'#ffffff',0,.24,.22,1.3,.8,.85);yeux(h,.13,.45,.35,.075,'#111');h.sur('brillant').cone(.1,.24,'#ff9f1c',0,.33,.46,Math.PI/2,0,0);h.sur('mat');for(const s of[-1,1])h.boule(.05,'#ff9fb0',s*.25,.3,.33,1,.6,.4);
  h.demi(.4,p.a,0,.5,-.03,1,1,1,-.1);h.tore(.39,.07,'#ffffff',0,.52,-.02,Math.PI/2-.1,0,0);h.boule(.12,'#ffffff',0,.94,-.06);t.tore(.25,.08,p.a,0,.56,0,Math.PI/2,0,0);t.rond(.15,.07,.45,.03,p.a,-.12,.55,-.38,.5,-.2,0)},
 croissant(t,h,p){corps(t,{c:p.a,peau:p.c,gant:'#fff7e8',bot:'#a01f45',l:.9});t.boule(.28,'#fff7e8',0,.26,.08,.9,.95,.8);
  const k=['#c97a26','#e39a3b','#efb257','#f3bd66','#efb257','#e39a3b','#c97a26'];for(let i=0;i<7;i++){const a=(i-3)*.42,r=.33-Math.abs(i-3)*.055;h.boule(r,k[i],Math.sin(a)*.52,.28+Math.cos(a)*.34,-.02,1.0,1.05,1,0,0,-a);if(i<6){const b=a+.21;h.tore(r*.97,.022,'#b96a1c',Math.sin(b)*.5,.29+Math.cos(b)*.32,-.02,0,Math.PI/2,0,Math.PI*2,1,1,1,14)}}
  yeux(h,.12,.6,.29,.082,'#6b3a12');for(const s of[-1,1]){h.boule(.06,'#ff8f7a',s*.26,.5,.24,1,.6,.4);for(let i=0;i<3;i++)h.tube([s*(.1+i*.04),.7,.32],[s*(.12+i*.06),.77,.32],.01,N)}h.sur('brillant').boule(.055,'#d81e4e',0,.47,.32,1.3,.7,.6);h.sur('mat');h.cyl(.3,.34,.05,'#ffffff',.06,.93,-.04,0,0,-.18,18);h.boule(.24,'#ffffff',.09,1.05,-.04,1.2,.75,1.1)},
 gaston(t,h,p){corps(t,{c:'#4c7fc4',peau:'#8a5a34',gant:'#8a5a34',bot:'#3a2a1c',l:1.05});t.boule(.2,'#c79468',0,.32,.15,1,1,.6);t.rond(.42,.07,.6,.03,'#5b3a20',0,.0,-.46,.25);
  h.boule(.39,'#8a5a34',0,.38,0,1.04,.96,.94);for(const s of[-1,1]){h.boule(.1,'#7a4c29',s*.33,.68,-.02);h.boule(.13,'#c79468',s*.1,.28,.33,1,.8,.8)}h.sur('brillant').boule(.075,'#2a160b',0,.36,.42,1.35,.85,.8);h.sur('lum').rond(.075,.13,.04,.015,'#fffbe8',-.042,.15,.4);h.rond(.075,.13,.04,.015,'#fffbe8',.042,.15,.4);yeux(h,.15,.48,.32,.078,'#2a160b');
  h.sur('brillant').demi(.42,p.a,0,.52,-.02,1,.82,1.05);h.cyl(.5,.5,.04,p.a,0,.53,.05,0,0,0,22);h.rond(.1,.08,.75,.03,sombre(p.a,.85),0,.86,-.02);h.sur('metal').cyl(.09,.09,.06,'#ddd',0,.72,.38,1.2);h.sur('lum').cyl(.07,.07,.07,'#fffbd0',0,.725,.385,1.2);t.sur('mat');for(const s of[-1,1])t.tube([s*.16,.2,.24],[s*.18,.5,.1],.03,p.c)},
};
export function faitPilote(n){const p=PILOTES[n],t=new Atelier(),h=new Atelier();P[p.id](t,h,p);const g=t.groupe(),tete=h.groupe();tete.position.set(0,p.id==='croissant'?.26:.55,.02);g.add(tete);g.userData.tete=tete;return g}
