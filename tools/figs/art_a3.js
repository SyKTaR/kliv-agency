
const A={cat:"Conseil",read:"4 min",title:"Votre signature mail est une vitrine",
 lead:"Vous envoyez sans doute des dizaines d’emails par semaine. Chacun se termine par le même bloc, lu par vos clients, vos prospects et vos partenaires. C’est probablement le support de marque que vous diffusez le plus, et souvent celui qu’on soigne le moins.",
 cover:cover3,
 toc:["Le support qu’on oublie","Ce qu’elle doit contenir","Les erreurs courantes","Une signature pour toute l’équipe","À retenir"],
 blocks:[
  {t:"h2",x:"Le support qu’on oublie"},
  {t:"p",x:"On passe des semaines sur un site, des heures sur une plaquette, et la signature mail est bricolée en cinq minutes dans les réglages d’Outlook. Résultat : une police différente selon le logiciel, une image qui ne s’affiche pas, une citation inspirante qui n’a rien à faire là."},
  {t:"p",x:"Pourtant, c’est souvent le premier contact concret avec vous. Un prospect qui reçoit votre devis lit aussi votre signature, et il s’en fait une idée."},
  {t:"fig",f:figBeforeAfter,h:348,cap:"À gauche, ce qu’on reçoit souvent. À droite, la même information, lisible en un coup d’œil."},
  {t:"h2",x:"Ce qu’une bonne signature contient"},
  {t:"p",x:"L’essentiel tient en quatre éléments. Le reste est facultatif : un lien de prise de rendez-vous peut être très utile, six icônes de réseaux sociaux beaucoup moins."},
  {t:"fig",f:figAnatomy,h:296,cap:"Quatre éléments suffisent, alignés et dans vos couleurs."},
  {t:"h2",x:"Les erreurs les plus courantes"},
  {t:"list",items:["Une signature en image :| elle ne s’affiche pas toujours, et personne ne peut copier votre numéro.","Trop d’informations :| adresse, deux téléphones, fax, cinq réseaux et des mentions légales.","Des couleurs et des polices| qui ne sont pas celles de votre marque.","Une signature différente| pour chaque personne de l’équipe."]},
  {t:"quote",x:"Une signature réussie ne se remarque pas. Elle rassure, puis elle s’efface."},
  {t:"h2",x:"Une signature pour toute l’équipe"},
  {t:"p",x:"Si vous êtes plusieurs, la cohérence compte autant que le design. Une même structure, les mêmes couleurs, et un modèle que chacun installe en deux clics. C’est le genre de détail qui fait passer une petite structure pour une entreprise organisée."},
  {t:"callout",h:"À retenir",x:"Quatre éléments, vos couleurs, du texte plutôt qu’une image, et le même modèle pour toute l’équipe. Votre signature fera le reste, des centaines de fois par semaine."}],
 cta:{title:"Envie d’une signature à votre image ?",text:"On la dessine avec votre marque, on la teste sur Gmail, Outlook et mobile, et on vous livre un modèle prêt à installer pour toute l’équipe."},
 others:[OTHERS.a1,OTHERS.a2]};
const r=buildArticle(A,2);
for(const f of r.findAll(n=>n.type==="FRAME"&&n.layoutMode==="VERTICAL")){ if(f.primaryAxisSizingMode==="FIXED") f.primaryAxisSizingMode="AUTO"; }
for(const row of r.findAll(n=>n.type==="FRAME"&&n.name==="Rangée"&&n.parent&&n.parent.name==="Grille")){ const hm=Math.max(...row.children.map(c=>c.height)); row.children.forEach(c=>{c.primaryAxisSizingMode="FIXED"; c.resize(c.width,hm);}); }
r.resize(1440,900);
return {id:r.id, markers};
