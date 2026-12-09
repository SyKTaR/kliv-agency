
const A={cat:"Branding",read:"5 min",title:"Votre logo n’est pas votre marque",
 lead:"Beaucoup d’entreprises pensent avoir une marque parce qu’elles ont un logo. C’est un peu comme croire qu’on a une maison parce qu’on a une porte d’entrée. Voici ce qui fait vraiment une marque, et comment la rendre cohérente sans y passer des mois.",
 cover:cover1,
 toc:["Le logo signe, il ne parle pas","Ce qui compose une marque","Le piège du logo refait","Par où commencer","À retenir"],
 blocks:[
  {t:"h2",x:"Le logo signe, il ne parle pas"},
  {t:"p",x:"Un logo sert à une chose : qu’on vous reconnaisse. Il signe vos supports, il rassure, il aide à vous retrouver. Mais il ne dit presque rien de ce que vous faites, de votre façon de travailler ou de la raison pour laquelle on devrait vous choisir."},
  {t:"p",x:"Ce que vos clients retiennent, c’est l’ensemble : le ton de vos messages, la clarté de votre site, la façon dont vous répondez, la qualité d’un devis. Le logo n’en est que la partie visible."},
  {t:"fig",f:figIceberg,h:380,cap:"Le logo dépasse de la surface. Tout ce qui le porte se trouve en dessous."},
  {t:"h2",x:"Ce qui compose vraiment une marque"},
  {t:"p",x:"Une marque solide repose sur quelques éléments simples, définis une fois et appliqués partout."},
  {t:"cards",items:[
   {n:"01",h:"Un positionnement clair",x:"Pour qui vous travaillez, et ce que vous faites mieux que les autres."},
   {n:"02",h:"Un ton de voix",x:"Tutoiement ou vouvoiement, phrases courtes ou longues, humour ou sobriété."},
   {n:"03",h:"Des couleurs et des typographies",x:"Deux ou trois de chaque, pas plus, utilisées toujours de la même façon."},
   {n:"04",h:"Des supports cohérents",x:"Site, devis, signature mail, réseaux, factures : tout doit se ressembler."}]},
  {t:"quote",x:"Une marque, ce n’est pas ce que vous dites de vous. C’est ce que les autres en retiennent."},
  {t:"h2",x:"Le piège du logo refait tous les trois ans"},
  {t:"p",x:"Quand quelque chose ne fonctionne pas, le réflexe est souvent de refaire le logo. On change de couleur, on modernise la forme, et six mois plus tard le problème est toujours là. Parce que le problème n’était pas le logo : c’était un site confus, un discours flou ou des supports qui ne se ressemblent pas."},
  {t:"p",x:"Avant de toucher au logo, posez vos supports côte à côte. S’ils semblent venir de trois entreprises différentes, c’est là qu’il faut agir."},
  {t:"fig",f:figTouch,h:360,cap:"Site, devis, signature, réseaux : une seule marque, reconnaissable partout."},
  {t:"h2",x:"Par où commencer"},
  {t:"p",x:"Pas besoin d’un livre de marque de 80 pages. Pour une petite entreprise, une seule page suffit souvent :"},
  {t:"check",items:["Une phrase| qui dit ce que vous faites, et pour qui.","Vos couleurs,| avec leurs codes.","Vos deux typographies| et où les utiliser.","Trois mots| qui décrivent votre ton.","Les versions de votre logo| et leurs usages."]},
  {t:"p",x:"Avec ça, n’importe qui peut produire un support qui vous ressemble : vous, un salarié, un prestataire ou une IA."},
  {t:"callout",h:"À retenir",x:"Votre logo vous signe. Votre marque, c’est tout le reste : ce que vous dites, comment vous le dites, et ce que vivent vos clients. Soignez l’ensemble avant de retoucher le symbole."}],
 cta:{title:"Votre marque est-elle cohérente partout ?",text:"On regarde vos supports ensemble et on vous dit, en 30 minutes, ce qui mérite d’être harmonisé en priorité."},
 others:[OTHERS.a2,OTHERS.a3]};
const r=buildArticle(A,0);
return {id:r.id, h:r.children.reduce((a,c)=>a+(c.layoutPositioning==="ABSOLUTE"?0:c.height),0), markers, sec:sec.id};
