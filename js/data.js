// Jojo's Kart — données : pilotes, véhicules, objets, coupes, circuits
export const POINTS=[15,12,10,8,6,5,4,3,2,1];

// bonus : v vitesse, a accélération, m maniabilité, p poids, t tout-terrain
export const PILOTES=[
 {id:'jojo',nom:'Jojo',c:'#ff7a1a',a:'#ffe14d',txt:'Le patron du circuit. Bon partout.',b:{v:0,a:0,m:1,p:0,t:0}},
 {id:'lila',nom:'Lila',c:'#9b3df0',a:'#ff9be8',txt:'Elle démarre avant tout le monde.',b:{v:-1,a:2,m:1,p:-1,t:0}},
 {id:'barnabe',nom:'Barnabé',c:'#7a4a22',a:'#e33b3b',txt:'Un ours. Quand il pousse, ça bouge.',b:{v:2,a:-1,m:-1,p:3,t:0}},
 {id:'pepita',nom:'Pépita',c:'#ff9d2e',a:'#1fb6a6',txt:'Une chatte qui adore les virages serrés.',b:{v:-1,a:1,m:2,p:-1,t:0}},
 {id:'zorg',nom:'Zorg',c:'#4fd13c',a:'#7b2ff7',txt:'Permis de conduire obtenu sur Pluton.',b:{v:1,a:0,m:0,p:-1,t:1}},
 {id:'robi',nom:'Robi 3000',c:'#5aa9e6',a:'#ffb703',txt:'Lourd, précis, jamais fatigué.',b:{v:1,a:-1,m:0,p:2,t:0}},
 {id:'moustache',nom:'Cap. Moustache',c:'#b3202c',a:'#f4c542',txt:'Pirate à la retraite, pied au plancher.',b:{v:2,a:-1,m:0,p:1,t:-1}},
 {id:'flocon',nom:'Flocon',c:'#1f3c88',a:'#ff5c5c',txt:'Manchot. La glace, il connaît.',b:{v:-1,a:1,m:0,p:0,t:2}},
 {id:'croissant',nom:'Mme Croissant',c:'#e39a3b',a:'#e8436f',txt:'Croustillante et légère comme une plume.',b:{v:0,a:1,m:1,p:-2,t:0}},
 {id:'gaston',nom:'Gaston',c:'#2f8f4e',a:'#ffd166',txt:'Castor mécano, roi du hors-piste.',b:{v:0,a:0,m:-1,p:1,t:2}},
];

export const VEHICULES=[
 {id:'classique',nom:'Kart Classique',type:'Kart',s:{v:5,a:5,m:6,p:5,t:4},trait:'depart',txt:'Départ canon : le turbo de départ dure deux fois plus longtemps.'},
 {id:'formule',nom:'Formule Fusée',type:'Kart',s:{v:9,a:3,m:4,p:4,t:1},trait:'aspi',txt:'Aspiration : elle se charge deux fois plus vite.'},
 {id:'buggy',nom:'Buggy des Dunes',type:'Buggy',s:{v:5,a:6,m:5,p:5,t:8},trait:'figure',txt:'Acrobate : les figures sur tremplin donnent un gros turbo.'},
 {id:'motosport',nom:'Moto Éclair',type:'Moto',s:{v:8,a:6,m:4,p:2,t:2},trait:'ligne',txt:'Ligne droite : elle dépasse sa vitesse maxi guidon droit.'},
 {id:'motocross',nom:'Moto-Cross',type:'Moto',s:{v:5,a:7,m:6,p:2,t:8},trait:'air',txt:'Reine des airs : elle se dirige même en plein saut.'},
 {id:'scooter',nom:'Scooter Mimosa',type:'Moto',s:{v:3,a:9,m:9,p:1,t:3},trait:'derape',txt:'Dérapage express : le turbo se charge 40 % plus vite.'},
 {id:'baignoire',nom:'Baignoire à Bulles',type:'Insolite',s:{v:6,a:4,m:5,p:7,t:4},trait:'savon',txt:'Savonneuse : les tête-à-queue durent moitié moins longtemps.'},
 {id:'tracteur',nom:'Tracteur Mémère',type:'Utilitaire',s:{v:4,a:5,m:4,p:9,t:10},trait:'terrain',txt:'Tout-terrain : jamais ralenti hors de la piste.'},
 {id:'monster',nom:'Mini Monster',type:'Camion',s:{v:6,a:3,m:3,p:10,t:9},trait:'ecrase',txt:'Gros pneus : il roule sur les peaux de banane sans glisser.'},
 {id:'hotrod',nom:'Hot-Rod Piment',type:'Voiture',s:{v:8,a:5,m:3,p:6,t:3},trait:'turbo',txt:'Gros moteur : tous les turbos durent 35 % plus longtemps.'},
 {id:'sidecar',nom:'Side-Car Duo',type:'Moto',s:{v:6,a:6,m:5,p:6,t:4},trait:'double',txt:'Coffre : il peut transporter deux objets à la fois.'},
 {id:'quad',nom:'Quad Sauterelle',type:'Quad',s:{v:5,a:7,m:7,p:4,t:7},trait:'reprise',txt:'Rebond : turbo automatique juste après un choc.'},
 {id:'retro',nom:'Petite Rétro',type:'Voiture',s:{v:4,a:8,m:8,p:3,t:5},trait:'chance',txt:'Porte-bonheur : elle reçoit de meilleurs objets.'},
 {id:'caddie',nom:'Caddie Turbo',type:'Insolite',s:{v:7,a:4,m:8,p:2,t:2},trait:'serre',txt:'Roulettes folles : il dérape beaucoup plus serré.'},
 {id:'soucoupe',nom:'Soucoupe Volante',type:'Insolite',s:{v:7,a:5,m:7,p:3,t:6},trait:'flotte',txt:'En lévitation : la glace et la boue ne lui font rien.'},
];

export const OBJETS={
 banane:{nom:'Peau de banane',ic:'🍌',n:1,txt:"À semer derrière soi : qui roule dessus part en glissade."},
 boule:{nom:'Boule de pétanque',ic:'🎱',n:1,txt:"Part tout droit et rebondit contre les barrières."},
 boule3:{nom:'Triple boules',ic:'🎱',n:3,txt:"Trois boules qui tournent autour de toi et te protègent."},
 canard:{nom:'Canard chercheur',ic:'🦆',n:1,txt:"Suit la piste et fonce sur le kart devant toi."},
 piment:{nom:'Piment turbo',ic:'🌶️',n:1,txt:"Un bon coup de turbo."},
 piment3:{nom:'Triple piment',ic:'🌶️',n:3,txt:"Trois turbos à utiliser quand tu veux."},
 bulle:{nom:'Bulle bouclier',ic:'🫧',n:1,txt:"Encaisse un choc à ta place."},
 disco:{nom:'Boule disco',ic:'🪩',n:1,txt:"Invincible et plus rapide pendant quelques secondes."},
 orage:{nom:"Nuage d'orage",ic:'⛈️',n:1,txt:"Rapetisse et ralentit tous les autres."},
 tarte:{nom:'Tarte à la crème',ic:'🥧',n:1,txt:"Barbouille l'écran de ceux qui sont devant."},
 baguette:{nom:'Fusée baguette',ic:'🥖',n:1,txt:"Fusée en pilotage automatique pour remonter."},
 bombe:{nom:'Bombe à confettis',ic:'💣',n:1,txt:"Se lance en cloche et explose en confettis."},
 frelon:{nom:'Frelon royal',ic:'🐝',n:1,txt:"Va piquer le premier, où qu'il soit."},
 banane3:{nom:'Triple bananes',ic:'',n:3,txt:"Trois peaux qui tournent autour de toi et te protègent."},
 canard3:{nom:'Triple canards',ic:'',n:3,txt:"Trois canards chercheurs, à lancer un par un."},
 faux:{nom:'Faux colis',ic:'',n:1,txt:"Ressemble à un vrai colis… mais c'est un piège."},
 neige:{nom:'Boules de neige',ic:'',n:5,txt:"Cinq tirs rapides qui font déraper."},
 frisbee:{nom:'Frisbee',ic:'',n:3,txt:"Touche à l'aller et au retour. Trois lancers."},
 klaxon:{nom:'Klaxon géant',ic:'',n:1,txt:"Onde de choc : repousse tout ce qui t'entoure, même le frelon."},
 pie:{nom:'Pie voleuse',ic:'',n:1,txt:"Vole l'objet d'un adversaire et te le rapporte."},
 cape:{nom:'Cape fantôme',ic:'',n:1,txt:"Invisible : tu traverses karts, pièges et tirs."},
 ressort:{nom:'Super ressort',ic:'',n:1,txt:"Un bond énorme par-dessus les ennuis, avec une figure possible."},
 pimentor:{nom:'Piment doré',ic:'',n:1,txt:"Turbo sans fin pendant 6 secondes."},
 geant:{nom:'Potion de géant',ic:'',n:1,txt:"Tu deviens énorme et tu écrases tout le monde."},
};
// poids selon la place : [premier, milieu, dernier]
export const TIRAGE={banane:[34,8,0],bulle:[26,10,2],boule:[24,14,2],boule3:[4,12,5],canard:[4,18,9],piment:[8,18,8],tarte:[0,9,7],bombe:[0,9,5],piment3:[0,9,24],frelon:[0,3,9],disco:[0,2,16],orage:[0,1,9],baguette:[0,0,17],banane3:[9,8,0],faux:[13,6,0],neige:[6,11,3],frisbee:[0,9,4],canard3:[0,6,9],klaxon:[7,5,2],pie:[0,7,5],cape:[0,6,6],ressort:[5,5,2],pimentor:[0,1,13],geant:[0,1,12]};
export const TIRAGE_BATAILLE={banane:18,boule:20,boule3:11,canard:16,piment:9,bulle:9,bombe:13,disco:4,banane3:8,faux:8,neige:13,frisbee:12,canard3:6,klaxon:8,pie:6,cape:6,ressort:8,geant:5};

export const COUPES=[
 {id:'croissant',nom:'Coupe Croissant',ic:'🥐',niv:'Facile',c:'#f2a33a',cir:[0,1,2,3]},
 {id:'boussole',nom:'Coupe Boussole',ic:'🧭',niv:'Moyen',c:'#1fa67a',cir:[4,5,6,7]},
 {id:'tempete',nom:'Coupe Tempête',ic:'🌪️',niv:'Difficile',c:'#3d6df2',cir:[8,9,10,11]},
 {id:'cosmos',nom:'Coupe Cosmos',ic:'🪐',niv:'Expert',c:'#c22fd6',cir:[12,13,14,15]},
];

// p : points de passage [x,z,y]. Départ au 1er point, vers le 2e. ech : échelle, réglée pour des courses de 2'05 à 2'35 en Normal.
export const CIRCUITS=[
 {id:'prairie',nom:'Prairie des Coquelicots',ech:1.143,th:'prairie',hw:9.5,mg:8,
  p:[[0,0,0],[0,90,0],[-25,150,1],[-85,175,3],[-140,145,5],[-155,90,5],[-198,50,4],[-255,58,3],[-300,20,2],[-292,-45,1],[-238,-80,0],[-180,-62,0],[-130,-88,0],[-95,-135,0],[-40,-140,0],[-3,-85,0]],
  rampes:[],boost:2,lignes:3,dang:[['cross','vache',1]]},
 {id:'plage',nom:'Plage des Cocotiers',ech:1.089,th:'plage',hw:9.5,mg:8,
  p:[[0,0,0],[0,80,0],[12,150,0],[60,185,0],[115,160,1],[122,100,2],[95,50,2],[118,-5,1],[175,-30,0],[235,-12,0],[285,-45,1],[285,-110,2],[235,-150,1],[172,-138,0],[115,-160,0],[55,-145,0],[10,-112,0],[0,-55,0]],
  rampes:[0],boost:2,lignes:4,dang:[['cross','crabe',3]]},
 {id:'ferme',nom:'Ferme du Grand Moulin',ech:1.213,th:'ferme',hw:9,mg:7,
  p:[[0,0,0],[0,75,0],[-30,120,2],[-80,115,5],[-105,70,7],[-150,60,7],[-190,100,5],[-240,120,3],[-292,110,2],[-335,72,2],[-330,12,1],[-285,-22,0],[-232,-12,0],[-185,-30,0],[-150,-75,0],[-100,-112,0],[-35,-110,0],[-1,-60,0]],
  rampes:[0],boost:2,lignes:4,boue:2,dang:[['cross','poule',3],['static','foin',2]]},
 {id:'stade',nom:'Grand Stade Jojo',ech:1.159,th:'stade',hw:9.5,mg:5,
  p:[[0,0,0],[0,95,0],[-25,140,0],[-68,135,0],[-82,90,0],[-80,20,2],[-100,-15,4],[-138,-10,4],[-152,35,2],[-155,95,0],[-180,138,0],[-222,128,0],[-235,80,0],[-230,-40,0],[-205,-95,0],[-140,-112,0],[-45,-112,0],[-3,-72,0]],
  rampes:[0,0],boost:3,lignes:4,dang:[['static','pneus',3]]},

 {id:'desert',nom:'Désert des Cactus',ech:1.162,th:'desert',hw:8.5,mg:7,
  p:[[0,0,0],[0,90,0],[30,140,3],[85,140,7],[110,95,9],[90,45,8],[120,5,6],[175,10,4],[215,55,3],[270,45,2],[285,-15,1],[250,-65,0],[190,-60,0],[140,-90,0],[95,-135,0],[35,-130,0],[2,-75,0]],
  rampes:[0,10],boost:2,lignes:4,dang:[['cross','buisson',3],['static','cactus',3]]},
 {id:'automne',nom:"Forêt d'Automne",ech:1.172,th:'automne',hw:8,mg:5,
  p:[[0,0,0],[0,65,0],[25,110,3],[20,160,7],[-30,185,10],[-80,160,10],[-85,110,8],[-60,65,6],[-85,25,5],[-135,30,6],[-165,75,8],[-215,80,8],[-240,35,5],[-215,-15,3],[-165,-40,2],[-150,-90,0],[-100,-125,0],[-35,-115,0],[-1,-60,0]],
  rampes:[0],boost:2,lignes:4,boue:2,dang:[['cross','herisson',3],['static','tronc',2]]},
 {id:'port',nom:'Port aux Mouettes',ech:1.176,th:'port',hw:8.5,mg:4,
  p:[[0,0,0],[0,80,0],[-20,130,0],[-75,150,0],[-125,125,2],[-140,70,6],[-105,25,9],[-40,12,9],[30,10,9],[85,20,7],[125,60,3],[165,45,0],[172,-10,0],[140,-55,0],[85,-60,0],[60,-105,0],[25,-125,0],[2,-85,0]],
  rampes:[0,0],boost:3,lignes:4,dang:[['cross','caisse',2],['static','bidon',3]]},
 {id:'mine',nom:"Mine d'Or Perdue",ech:1.257,th:'mine',hw:7.8,mg:3.5,
  p:[[0,0,0],[0,85,0],[25,135,3],[75,145,7],[115,110,11],[110,55,14],[65,30,15],[10,28,14],[-50,30,12],[-95,60,10],[-140,50,8],[-155,0,6],[-125,-45,4],[-140,-95,2],[-105,-135,0],[-45,-135,0],[-4,-90,0]],
  rampes:[0,11],boost:3,lignes:4,dang:[['traffic','wagonnet',3]]},

 {id:'glacier',nom:'Glacier Polaire',ech:1.136,th:'glacier',hw:8.2,mg:4.5,
  p:[[0,0,0],[0,80,0],[-30,125,3],[-85,125,8],[-120,85,12],[-105,35,13],[-65,5,12],[-80,-40,10],[-130,-50,8],[-170,-10,7],[-205,45,6],[-255,45,4],[-280,-5,2],[-260,-65,1],[-210,-105,0],[-140,-120,0],[-60,-130,0],[-5,-90,0]],
  rampes:[0,11],boost:3,lignes:4,glace:3,dang:[['cross','phoque',3]]},
 {id:'manoir',nom:'Manoir Frisson',ech:1.119,th:'manoir',hw:7.6,mg:3.5,
  p:[[0,0,0],[0,70,0],[35,100,1],[80,85,2],[100,125,3],[80,170,5],[25,185,7],[-30,165,8],[-50,115,7],[-95,95,6],[-135,125,5],[-180,105,4],[-185,50,3],[-140,20,2],[-90,25,1],[-65,-15,0],[-100,-55,0],[-95,-105,0],[-45,-125,0],[-4,-85,0]],
  rampes:[0,0],boost:3,lignes:4,dang:[['cross','fantome',4],['static','tombe',3]]},
 {id:'jungle',nom:'Jungle du Volcan',ech:1.205,th:'jungle',hw:7.6,mg:4.5,
  p:[[0,0,0],[0,75,0],[-25,115,3],[-15,165,8],[30,190,12],[85,175,15],[105,125,16],[75,85,14],[90,40,12],[140,30,10],[180,65,8],[225,60,6],[240,10,4],[205,-30,3],[155,-35,2],[130,-80,1],[85,-120,0],[30,-125,0],[2,-80,0]],
  rampes:[11,0,11],boost:3,lignes:5,boue:2,dang:[['cross','rocher',3],['static','tronc',2]]},
 {id:'neon',nom:'Métropole Néon',ech:0.797,th:'neon',hw:8.2,mg:1.6,
  p:[[0,0,0],[0,90,0],[30,125,0],[90,125,0],[125,95,1],[125,40,4],[95,8,8],[30,0,10],[-50,0,10],[-90,-25,8],[-95,-80,5],[-140,-105,3],[-190,-80,1],[-195,-20,0],[-160,20,0],[-170,75,0],[-225,95,0],[-250,50,0],[-245,-90,0],[-215,-150,0],[-150,-172,0],[-60,-170,0],[-8,-130,0],[0,-70,0]],
  rampes:[0,0],boost:5,lignes:5,dang:[['traffic','taxi',6]]},

 {id:'bonbons',nom:'Usine à Bonbons',ech:1.297,th:'bonbons',hw:7.4,mg:3,
  p:[[0,0,0],[0,75,0],[-30,110,2],[-75,95,5],[-90,50,8],[-130,30,10],[-165,65,11],[-160,115,11],[-195,150,10],[-245,130,8],[-250,80,6],[-215,40,4],[-225,-5,3],[-190,-40,2],[-145,-25,1],[-105,-45,0],[-115,-95,0],[-80,-130,0],[-30,-120,0],[-1,-70,0]],
  rampes:[0,11,0],boost:4,lignes:5,boue:2,dang:[['stomp','sucette',4],['cross','gomme',3]]},
 {id:'lave',nom:'Forteresse de Lave',ech:1.193,th:'lave',hw:7.2,mg:1.2,
  p:[[0,0,0],[0,80,0],[30,110,1],[75,100,3],[90,60,5],[130,45,7],[165,80,9],[160,130,11],[195,165,12],[245,145,12],[250,90,10],[215,55,8],[225,5,6],[260,-35,4],[235,-80,3],[185,-75,2],[155,-35,2],[110,-45,1],[95,-95,0],[50,-130,0],[8,-100,0],[0,-50,0]],
  rampes:[12,12,0],boost:4,lignes:5,vide:2,dang:[['hop','feu',5],['stomp','pilon',3]]},
 {id:'nuages',nom:'Cité des Nuages',ech:1,th:'nuages',hw:7.6,mg:.8,
  p:[[0,0,0],[0,80,2],[-28,122,5],[-80,125,9],[-110,85,13],[-85,45,16],[-35,35,18],[25,42,18],[75,30,16],[100,-15,13],[150,-25,10],[185,20,8],[175,75,7],[205,120,6],[255,110,5],[270,50,4],[255,-50,2],[215,-105,1],[150,-105,0],[110,-145,0],[45,-150,0],[4,-100,0]],
  rampes:[13,12,13],boost:5,lignes:5,vide:4,dang:[['cross','montgolfiere',3]]},
 {id:'voielactee',nom:'Voie Lactée',ech:0.881,th:'espace',hw:7.6,mg:.8,
  p:[[0,0,0],[0,95,3],[35,140,7],[95,140,12],[130,95,16],[105,50,18],[45,40,20],[-30,42,20],[-80,20,17],[-90,-35,14],[-140,-60,11],[-190,-30,9],[-195,30,8],[-155,70,10],[-165,125,13],[-220,150,14],[-270,115,12],[-280,40,8],[-265,-60,4],[-225,-125,2],[-150,-150,0],[-60,-150,0],[-6,-105,0]],
  rampes:[14,13,14],boost:6,lignes:5,vide:6,dang:[['cross','meteore',3],['hop','comete',3]]},
];

export const ARENES=[
 {id:'village',nom:'Place du Village',th:'village',txt:'Une fontaine, quatre rampes, zéro pitié.'},
 {id:'banquise',nom:'Banquise Carrée',th:'banquise',txt:'Ça glisse, et les murs sont loin.'},
 {id:'toits',nom:'Toit Néon',th:'toits',txt:"Pas de barrière : attention à la chute."},
];
