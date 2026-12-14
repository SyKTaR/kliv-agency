
// ---------- visuels ----------
function logoMark(p,x,y,s=64){const m=box(p,x,y,s,s,C.ink,s*0.28,{name:"Symbole"});el(m,s*0.3,s*0.3,s*0.4,C.white);return m;}
// Article 1 — marque
function cover1(f){
 const lc=box(f,440,96,240,250,C.white,32,{name:"Logo"}); logoMark(lc,88,56,64); const wm=T("Maison Lumen",{w:"SemiBold",s:18}); at(lc,wm,Math.round((240-wm.width)/2),140); const ws=T("Artisans d’intérieur",{s:13,c:C.mute}); at(lc,ws,Math.round((240-ws.width)/2),166);
 centerX(f,pill("Le logo n’est qu’une pièce",{fill:C.ink,c:C.white}),362);
 const pal=box(f,40,40,360,150,C.white,22,{name:"Couleurs"}); tx(pal,24,20,"Couleurs",{w:"Medium",s:13,c:C.mute}); ["#1F3A5F","#C65D3B","#E8D9C4","#161616"].forEach((c,i)=>{rc(pal,24+i*80,56,64,64,c,14,{name:c});});
 const ty=box(f,40,210,360,270,C.white,22,{name:"Typographies"}); tx(ty,24,20,"Typographies",{w:"Medium",s:13,c:C.mute}); tx(ty,22,44,"Aa",{w:"SemiBold",s:112,lh:120,ls:-4}); tx(ty,24,186,"Titres : Geist SemiBold",{s:14}); tx(ty,24,210,"Texte : Geist Regular",{s:14,c:C.mute});
 const tone=box(f,720,40,360,170,C.white,22,{name:"Ton de voix"}); tx(tone,24,20,"Ton de voix",{w:"Medium",s:13,c:C.mute}); const tr=AL("HORIZONTAL",{name:"Mots",gap:8}); ["Direct","Chaleureux","Précis"].forEach(w=>add(tr,pill(w,{fill:C.grey}))); at(tone,tr,24,52); tx(tone,24,104,"« On vous répond sous 48 h, sans jargon et sans détour. »",{s:15,lh:22,wd:312});
 const ph=box(f,720,230,170,250,"#E8E2D8",22,{name:"Photos"}); el(ph,106,34,34,"#F4EFE7"); const mt=figma.createVector(); mt.vectorPaths=[{windingRule:"NONZERO",data:"M 0 250 L 60 140 L 100 190 L 135 120 L 170 180 L 170 250 Z"}]; mt.fills=S("#CDBFAA"); mt.name="Paysage"; ph.appendChild(mt); at(ph,pill("Photos",{s:12}),14,14);
 const su=box(f,910,230,170,250,C.white,22,{name:"Supports"}); tx(su,20,20,"Supports",{w:"Medium",s:13,c:C.mute});
 [["Site",52],["Devis",108],["Signature",164]].forEach(([l,y])=>{const r=box(su,20,y,130,44,C.grey,12,{name:l}); rc(r,12,12,20,20,"#1F3A5F",6); tx(r,42,13,l,{w:"Medium",s:13});});
 const po=box(f,440,410,240,70,C.white,20,{name:"Positionnement"}); tx(po,20,14,"Positionnement",{w:"Medium",s:12,c:C.mute}); tx(po,20,34,"Rénovation haut de gamme, Lyon",{s:13});
}
function figIceberg(f){
 rc(f,0,132,720,248,C.grey2,0,{name:"Sous la surface"}); rc(f,0,132,720,1,"#CFCFCA",0,{name:"Ligne"});
 tx(f,28,24,"Ce que l’on voit",{w:"Medium",s:12,c:C.mute}); tx(f,28,150,"Ce qui fait vraiment la marque",{w:"Medium",s:12,c:C.mute});
 const lg=AL("HORIZONTAL",{name:"Logo",fill:C.white,r:14,pad:[12,18,12,16],gap:10,cross:"CENTER"}); const d=figma.createFrame(); d.resize(18,18); d.cornerRadius=5; d.fills=S(C.ink); d.name="Symbole"; add(lg,d,T("Logo",{w:"SemiBold",s:16})); centerX(f,lg,66);
 const rows=[["Positionnement","Ton de voix"],["Couleurs","Typographies","Photos"],["Expérience client","Supports","Service"],["Valeurs","Promesse","Façon de travailler","Prix"]];
 rows.forEach((r,i)=>{const h=AL("HORIZONTAL",{name:"Rangée",gap:8}); r.forEach(w=>add(h,pill(w))); centerX(f,h,186+i*46);});
}
function figTouch(f){
 const cx=360,cy=170; const pts=[[136,82],[584,82],[136,262],[584,262]];
 pts.forEach(([x,y])=>{const mx=Math.min(cx,x),my=Math.min(cy,y); const v=vec(`M ${cx-mx} ${cy-my} L ${x-mx} ${y-my}`,"#CFCFCA",1.5,"Lien"); f.appendChild(v); v.x=mx; v.y=my;});
 const mk=(x,y,l,draw)=>{const b=box(f,x,y,168,108,C.white,16,{name:l}); tx(b,14,12,l,{w:"Medium",s:12,c:C.mute}); draw(b);};
 mk(52,28,"Site",b=>{rc(b,14,38,140,8,C.ink,999);rc(b,14,54,100,6,C.grey2,999);rc(b,14,76,48,18,C.blue,999);});
 mk(500,28,"Devis",b=>{rc(b,14,38,60,8,C.ink,999);[54,66,78].forEach(y=>rc(b,14,y,140,5,C.grey2,999));rc(b,110,88,44,8,C.ink,999);});
 mk(52,208,"Signature mail",b=>{el(b,14,44,32,C.ink);rc(b,56,48,80,7,C.ink,999);rc(b,56,62,60,5,C.grey2,999);rc(b,56,74,70,5,C.blue,999);});
 mk(500,208,"Réseaux",b=>{rc(b,14,36,60,60,C.grey2,10);rc(b,84,42,70,7,C.ink,999);rc(b,84,56,60,5,C.grey2,999);rc(b,84,68,50,5,C.grey2,999);});
 const c=AL("HORIZONTAL",{name:"Votre marque",fill:C.ink,r:999,pad:[12,20,12,20],gap:8,cross:"CENTER"}); add(c,T("Votre marque",{w:"SemiBold",s:15,c:C.white})); at(f,c,cx-Math.round(c.width/2),cy-22);
 centerX(f,pill("Même ton, mêmes couleurs, partout",{fill:C.white,c:C.mute,s:12}),316);
}
function mini1(f){const lc=box(f,204,40,120,120,C.white,24,{name:"Logo"}); logoMark(lc,32,32,56); [[60,50],[380,40],[80,130],[370,130]].forEach(([x,y],i)=>rc(f,x,y,[90,70,70,90][i],26,C.white,999));}
// Article 2 — site
function cover2(f){
 const b=browser(f,120,48,800,500,"votre-site.fr");
 const sp=el(b,690,12,16,null,{stroke:C.mute,sw:2,name:"Chargement"}); sp.arcData={startingAngle:0,endingAngle:4.2,innerRadius:0};
 rc(b,40,64,90,10,C.ink,999); [520,590,660].forEach(x=>rc(b,x,64,48,8,C.grey2,999));
 tx(b,40,112,"Bienvenue sur notre site",{w:"SemiBold",s:34,ls:-0.8}); lines(b,40,170,[420,360],8,18);
 const bt=AL("HORIZONTAL",{name:"Bouton flou",fill:C.grey2,r:999,pad:[11,20,11,20]}); add(bt,T("En savoir plus",{w:"Medium",s:14})); at(b,bt,40,222);
 lines(b,40,300,[330,300,320,280],3,9,"#D6D6D2"); tx(b,40,350,"Mentions · Plan du site · Contact",{s:8,c:C.soft});
 const pop=box(b,430,150,320,190,C.white,18,{name:"Pop-up",stroke:C.line}); tx(pop,24,22,"Inscrivez-vous à notre newsletter !",{w:"SemiBold",s:16,wd:270}); rc(pop,24,90,272,38,C.grey,10); rc(pop,24,138,120,34,C.ink,999); tx(pop,290,14,"×",{s:14,c:C.soft});
 const ph=box(f,880,240,150,280,C.white,26,{name:"Mobile",stroke:"#D6D6D2",sw:2}); rc(ph,14,24,40,6,C.ink,999); lines(ph,14,44,[180,110],3,8,"#D6D6D2"); rc(ph,14,72,60,20,C.grey2,999); rc(ph,78,72,60,20,C.grey2,999); lines(ph,14,104,[122,110,118,100,116],3,8,"#D6D6D2");
 marker(f,832,42,1); marker(f,120+40+402,112+40,2); marker(f,120+40+150,222+40,3); marker(f,1016,226,4); marker(f,120+430+306,150+40-12,5); marker(f,120+40+190,350+40,6);
}
function figSpeed(f){ const rows=[["1 s",200,"Point de départ","#B8BAC0"],["3 s",264,"+ 32 % de départs",C.mute],["5 s",380,"+ 90 % de départs",C.ink]];
 tx(f,32,24,"Probabilité qu’un visiteur reparte, selon le temps de chargement",{w:"Medium",s:13,c:C.mute});
 rows.forEach(([l,w,v,c],i)=>{const y=74+i*64; tx(f,32,y+4,l,{w:"SemiBold",s:16}); rc(f,90,y,520,30,C.grey2,999,{name:"Piste"}); rc(f,90,y,w,30,c,999,{name:"Barre "+l}); tx(f,90+w+14,y+6,v,{w:"Medium",s:14,c:i===2?C.ink:C.mute});});}
function figButtons(f){ [["Flou",24,false],["Clair",372,true]].forEach(([l,x,ok])=>{const b=box(f,x,24,324,176,C.white,18,{name:l}); tx(b,22,18,l,{w:"Medium",s:12,c:C.mute});
  const bt=AL("HORIZONTAL",{name:"Bouton",fill:ok?C.blue:C.grey2,r:999,pad:[13,22,13,22]}); add(bt,T(ok?"Réserver un appel de 30 min":"En savoir plus",{w:"Medium",s:15,c:ok?C.white:C.ink})); centerX(b,bt,64);
  const n=T(ok?"On sait exactement ce qui va se passer":"On devine, puis on hésite",{s:13,c:C.mute}); centerX(b,n,128);});}
function phone(f,x,label,good){const ph=box(f,x,24,190,360,C.white,30,{name:"Téléphone "+label,stroke:"#D6D6D2",sw:2,clip:false}); rc(ph,75,10,40,6,C.grey2,999);
 if(!good){ rc(ph,16,34,70,8,C.ink,999); lines(ph,16,52,[158,150,162,140,158,150,120],3,7,"#C9C9C4"); const m=box(ph,16,108,230,30,C.grey2,8,{name:"Menu qui déborde",clip:false}); tx(m,10,8,"Accueil  Services  Réalisations  Blog",{s:10,c:C.mute});
  const bb=box(ph,16,150,74,24,C.grey2,999,{name:"Bouton"}); const bc=box(ph,94,150,74,24,C.grey2,999,{name:"Bouton"}); lines(ph,16,190,[158,140,150,158,130,150,140,120,150,140],3,7,"#C9C9C4"); }
 else { rc(ph,16,36,40,12,C.ink,6); tx(ph,16,62,"Un site clair,\nsur votre téléphone",{w:"SemiBold",s:18,lh:23}); lines(ph,16,120,[158,130],6,13); const b=box(ph,16,160,158,44,C.blue,999,{name:"Bouton"}); const t=T("Réserver un appel",{w:"Medium",s:13,c:C.white}); at(b,t,Math.round((158-t.width)/2),13); rc(ph,16,220,158,80,C.grey,14); }
 const p=pill(label,{fill:good?C.ink:C.white,c:good?C.white:C.ink,s:12}); at(f,p,x+Math.round((190-p.width)/2),394);}
function figMobile(f){phone(f,130,"Avant",false); phone(f,400,"Après",true);}
function mini2(f){const b=browser(f,94,30,340,220,"votre-site.fr"); rc(b,24,60,180,14,C.ink,999); lines(b,24,88,[220,180],6,12); rc(b,24,124,90,26,C.grey2,999); marker(f,410,40,1,22); marker(f,300,84,2,22); marker(f,200,150,3,22);}
// Article 3 — signature
function sigBlock(p,x,y,o={}){const s=box(p,x,y,o.w||360,o.h||104,o.fill||C.white,14,{name:"Signature",stroke:o.stroke,sw:o.sw||1,clip:false});
 el(s,18,22,44,C.ink,{name:"Avatar"}); const L=T("L",{w:"SemiBold",s:16,c:C.white}); at(s,L,18+Math.round((44-L.width)/2),22+Math.round((44-L.height)/2));
 tx(s,78,18,"Lucas",{w:"SemiBold",s:15}); tx(s,78,38,"Fondateur, Kliv Agency",{s:13,c:C.mute}); tx(s,78,62,"kliv-agency.fr  ·  Réserver un appel",{w:"Medium",s:13,c:C.blue}); return s;}
function cover3(f){
 const w=box(f,160,48,800,520,C.white,18,{name:"Nouveau message",stroke:C.line}); const bar=box(w,0,0,800,44,C.white,0,{name:"Barre"}); [0,1,2].forEach(i=>el(bar,18+i*16,17,10,C.line)); tx(bar,340,13,"Nouveau message",{w:"Medium",s:13,c:C.mute}); rc(w,0,44,800,1,C.line);
 [["À","claire@atelier-nord.fr"],["Objet","Votre devis pour le nouveau site"]].forEach(([l,v],i)=>{tx(w,32,62+i*40,l,{s:14,c:C.soft}); tx(w,92,62+i*40,v,{s:14}); rc(w,32,92+i*40,736,1,C.line);});
 tx(w,32,150,"Bonjour Claire,",{s:15}); lines(w,32,184,[700,660,690,420],8,20); tx(w,32,276,"Belle journée,",{s:15});
 sigBlock(w,24,306,{w:400,h:104,stroke:C.blue,sw:2});
 const lab=AL("HORIZONTAL",{name:"Étiquette",fill:C.ink,r:999,pad:[9,16,9,14],gap:8,cross:"CENTER"}); add(lab,T("←",{w:"Medium",s:14,c:C.white}),T("Lue des centaines de fois par semaine",{w:"Medium",s:13,c:C.white})); at(w,lab,448,344);
}
function figBeforeAfter(f){
 const a=box(f,24,24,324,300,C.white,18,{name:"Avant"}); tx(a,22,18,"Avant",{w:"Medium",s:12,c:C.mute});
 tx(a,22,50,"LUCAS MARTIN",{w:"SemiBold",s:20,c:"#C65D3B",ls:2}); tx(a,22,78,"Fondateur & CEO & Designer & Consultant",{s:12,c:"#1F3A5F"}); tx(a,22,98,"Tél : 06 00 00 00 00 / 01 00 00 00 00",{s:11,c:C.mute}); tx(a,22,114,"Fax : 01 00 00 00 01 · 12 rue des Lilas, 69000 Lyon",{s:11,c:C.mute});
 tx(a,22,138,"« Le succès est un voyage, pas une destination. »",{s:12,c:C.soft});
 const bn=box(a,22,166,280,62,"#E8D9C4",8,{name:"Bannière"}); tx(bn,16,20,"PROMO -20 % JUSQU’AU 31/12 !!!",{w:"SemiBold",s:13,c:"#C65D3B"});
 ["#1F3A5F","#C65D3B","#3B7A57","#6B4FA0","#161616","#E0A100"].forEach((c,i)=>rc(a,22+i*28,244,20,20,c,5));
 tx(a,22,274,"Ce message est confidentiel…",{s:9,c:C.soft});
 const b=box(f,372,24,324,300,C.white,18,{name:"Après"}); tx(b,22,18,"Après",{w:"Medium",s:12,c:C.mute}); sigBlock(b,8,120,{w:308,h:104});
}
function figAnatomy(f){
 const c=box(f,60,28,600,180,C.white,20,{name:"Signature détaillée",clip:false});
 el(c,32,40,64,C.ink); const L=T("L",{w:"SemiBold",s:22,c:C.white}); at(c,L,32+Math.round((64-L.width)/2),40+Math.round((64-L.height)/2));
 tx(c,120,36,"Lucas",{w:"SemiBold",s:20}); tx(c,120,64,"Fondateur et designer, Kliv Agency",{s:15,c:C.mute}); rc(c,120,96,440,1,C.line); tx(c,120,112,"06 00 00 00 00",{s:15}); tx(c,120,138,"kliv-agency.fr",{w:"Medium",s:15,c:C.blue}); logoMark(c,532,128,28);
 marker(c,-14,22,1,24); marker(c,96,108,2,24); marker(c,240,134,3,24); marker(c,566,110,4,24);
 const lg=AL("HORIZONTAL",{name:"Légende",gap:20}); [["1","Nom et rôle"],["2","Un contact direct"],["3","Votre site"],["4","Un logo discret"]].forEach(([n,l])=>{const i=AL("HORIZONTAL",{name:l,gap:8,cross:"CENTER"});const m=AL("HORIZONTAL",{name:"Repère",fill:C.blue,r:999,main:"CENTER",cross:"CENTER"});m.resize(22,22);m.primaryAxisSizingMode="FIXED";m.counterAxisSizingMode="FIXED";add(m,T(n,{w:"SemiBold",s:11,c:C.white}));add(i,m,T(l,{w:"Medium",s:13}));add(lg,i);}); centerX(f,lg,242);
}
function mini3(f){sigBlock(f,84,48,{w:360,h:104,stroke:C.blue,sw:2});}
const OTHERS={
 a1:{title:"Votre logo n’est pas votre marque",cat:"Branding",read:"5 min",mini:mini1},
 a2:{title:"6 détails qui font fuir vos visiteurs",cat:"Web design",read:"6 min",mini:mini2},
 a3:{title:"Votre signature mail est une vitrine",cat:"Conseil",read:"4 min",mini:mini3}};
