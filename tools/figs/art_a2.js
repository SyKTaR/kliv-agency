
const A={cat:"Web design",read:"6 min",title:"6 détails qui font fuir vos visiteurs",
 lead:"Un visiteur quitte rarement un site pour une seule grosse raison. Il part à cause d’une accumulation de petites frictions, souvent invisibles pour ceux qui l’ont conçu. En voici six, et comment les corriger.",
 cover:cover2,
 toc:["Une page trop lente","Un message flou","Des boutons qui ne disent rien","Un mobile négligé","Des pop-ups trop pressés","Un contact introuvable","La checklist"],
 blocks:[
  {t:"p",x:"Vous connaissez votre site par cœur. C’est justement le problème : vous ne le voyez plus comme quelqu’un qui le découvre. Voici ce qu’un nouveau visiteur remarque dans ses premières secondes, et qui suffit à le faire partir."},
  {t:"h2",n:1,x:"Une page qui met trop de temps à s’afficher"},
  {t:"p",x:"Selon Google, quand le temps de chargement passe d’une à trois secondes, la probabilité qu’un visiteur reparte augmente de 32 %. À cinq secondes, elle augmente de 90 %. Images trop lourdes, scripts inutiles, hébergement au rabais : chaque détail se paie."},
  {t:"fig",f:figSpeed,h:280,cap:"Source : Google, étude sur le comportement des visiteurs mobiles."},
  {t:"h2",n:2,x:"Un message flou en haut de page"},
  {t:"p",x:"En arrivant, le visiteur se pose trois questions : qu’est-ce que c’est, est-ce pour moi, et que dois-je faire ? Si votre titre dit « Bienvenue sur notre site » ou « Des solutions innovantes », il n’a aucune réponse. Dites ce que vous faites, et pour qui, en une phrase."},
  {t:"h2",n:3,x:"Des boutons qui ne disent pas où ils mènent"},
  {t:"p",x:"« En savoir plus », « Découvrir », « Cliquez ici » : ces boutons obligent à deviner. Un bon bouton annonce ce qui va se passer : « Réserver un appel de 30 min », « Voir les tarifs », « Recevoir le guide »."},
  {t:"fig",f:figButtons,h:224,cap:"Même emplacement, même couleur. Seul le texte change, et avec lui le nombre de clics."},
  {t:"h2",n:4,x:"Un site pensé pour l’ordinateur, subi sur mobile"},
  {t:"p",x:"La majorité des visites se fait aujourd’hui sur téléphone. Textes minuscules, boutons collés les uns aux autres, menus qui débordent : sur un petit écran, chaque défaut est amplifié. Le meilleur test reste le plus simple : parcourez votre site avec votre téléphone, d’une seule main."},
  {t:"fig",f:figMobile,h:436,cap:"La même page, avant et après une vraie conception mobile."},
  {t:"h2",n:5,x:"Des pop-ups qui arrivent trop tôt"},
  {t:"p",x:"Une fenêtre qui réclame votre email avant même qu’on ait lu une ligne, une bannière de cookies qui cache la moitié de l’écran, un chat qui s’ouvre tout seul. Laissez le visiteur respirer : proposez au bon moment, pas dès la première seconde."},
  {t:"h2",n:6,x:"Aucun moyen simple de vous contacter"},
  {t:"p",x:"Un formulaire de douze champs, un numéro introuvable, une page contact cachée dans le pied de page. Si quelqu’un a envie de vous écrire, ne le faites pas chercher : un bouton visible, un formulaire court, et si possible la réservation d’un créneau en direct."},
  {t:"quote",x:"Vos visiteurs ne vous diront jamais pourquoi ils sont partis. Ils partent, c’est tout."},
  {t:"callout",h:"La checklist en 2 minutes",x:"Ouvrez votre site sur votre téléphone et vérifiez qu’il s’affiche en moins de trois secondes, qu’on comprend ce que vous faites sans faire défiler, que chaque bouton dit où il mène, qu’aucun pop-up ne coupe la lecture, et qu’on peut vous contacter en un clic."}],
 cta:{title:"Votre site fait-il fuir vos visiteurs ?",text:"On le parcourt avec vous en 30 minutes et on vous liste les corrections qui comptent vraiment, par ordre de priorité."},
 others:[OTHERS.a1,OTHERS.a3]};
const r=buildArticle(A,1);
for(const f of r.findAll(n=>n.type==="FRAME"&&n.layoutMode==="VERTICAL")){ if(f.primaryAxisSizingMode==="FIXED") f.primaryAxisSizingMode="AUTO"; }
for(const row of r.findAll(n=>n.type==="FRAME"&&n.name==="Rangée"&&n.parent&&n.parent.name==="Grille")){ const hm=Math.max(...row.children.map(c=>c.height)); row.children.forEach(c=>{c.primaryAxisSizingMode="FIXED"; c.resize(c.width,hm);}); }
r.resize(1440,900);
return {id:r.id, markers};
