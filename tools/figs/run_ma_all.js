const pg=figma.root.children.find(x=>x.id==="699:2316"); await figma.setCurrentPageAsync(pg);
for (const s of ["Regular","Medium","SemiBold"]) await figma.loadFontAsync({family:"Geist",style:s});
const MK={family:"Space Mono",style:"Bold"}; await figma.loadFontAsync(MK);
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const C={white:"#FFFFFF",grey:"#F4F4F2",grey2:"#EBEBE8",line:"#E4E4E0",ink:"#161616",mute:"#5B5E66",blue:"#017EFF",soft:"#9A9CA3",body:"#2B2D31"};
const S=(h,o)=>[{type:"SOLID",color:rgb(h),opacity:o??1}];
const W=390, IN=358;
function T(txt,o={}){const t=figma.createText();t.fontName=o.mk?MK:{family:"Geist",style:o.w||"Regular"};t.characters=txt;t.fontSize=o.s||16;
 if(o.lh)t.lineHeight={unit:"PIXELS",value:o.lh}; if(o.ls!==undefined)t.letterSpacing={unit:"PIXELS",value:o.ls};
 if(o.mk)t.textCase="UPPER"; t.fills=S(o.c||C.ink,o.op); if(o.al)t.textAlignHorizontal=o.al;
 t.name=o.name||(o.mk?"Titre (Feruka)":txt.slice(0,40)); if(o.wd){t.textAutoResize="HEIGHT";t.resize(o.wd,t.height);} return t;}
function AL(dir,o={}){const f=figma.createAutoLayout(dir);f.fills=o.fill?S(o.fill,o.fo):[];f.name=o.name||"Bloc";f.itemSpacing=o.gap||0;
 const p=o.pad||[0,0,0,0];f.paddingTop=p[0];f.paddingRight=p[1];f.paddingBottom=p[2];f.paddingLeft=p[3];if(o.r)f.cornerRadius=o.r;
 if(o.stroke){f.strokes=S(o.stroke);f.strokeWeight=o.sw||1;f.strokeAlign="INSIDE";}f.primaryAxisAlignItems=o.main||"MIN";f.counterAxisAlignItems=o.cross||"MIN";f.clipsContent=false;
 if(o.wrap){f.layoutWrap="WRAP";f.counterAxisSpacing=o.cgap??o.gap;} return f;}
const add=(p,...k)=>{k.forEach(x=>p.appendChild(x));return p;};
function fixW(f,w){f.resize(w,Math.max(f.height,1)); if(f.layoutMode==="VERTICAL"){f.counterAxisSizingMode="FIXED";f.primaryAxisSizingMode="AUTO";} else {f.primaryAxisSizingMode="FIXED";f.counterAxisSizingMode="AUTO";} return f;}
function fixWH(f,w,h){f.resize(w,h);f.primaryAxisSizingMode="FIXED";f.counterAxisSizingMode="FIXED";return f;}
const fill=n=>{n.layoutSizingHorizontal="FILL";return n;};
function vec(path,col,sw=1.5,name="Trait"){const v=figma.createVector();v.vectorPaths=[{windingRule:"NONE",data:path}];v.strokes=S(col);v.strokeWeight=sw;v.strokeCap="ROUND";v.strokeJoin="ROUND";v.fills=[];v.name=name;return v;}
function E(d,col,o={}){const e=figma.createEllipse();e.resize(d,d);e.fills=S(col,o.op);e.name=o.name||"Point";return e;}
function pill(label,o={}){const f=AL("HORIZONTAL",{name:"Étiquette — "+label,fill:o.fill||C.white,pad:o.pad||[6,12,6,12],r:999,cross:"CENTER",gap:6,stroke:o.stroke});if(o.dot)add(f,E(6,o.dot));add(f,T(label,{w:o.w||"Medium",s:o.s||12,c:o.c||C.ink}));return f;}
const markers=[];
function btn(label,o={}){const b=AL("HORIZONTAL",{fill:o.off?C.grey2:(o.ghost?C.white:C.blue),pad:[15,24,15,24],r:999,cross:"CENTER",main:"CENTER",name:"Bouton — "+label,stroke:o.ghost?C.line:null});
 const t=T(label,{mk:true,s:15,lh:20,ls:1,c:o.off?C.soft:(o.ghost?C.ink:C.white),name:"Bouton (Feruka)"}); markers.push(t.id); add(b,t); return b;}
function link(label,o={}){return T(label+"  →",{w:"Medium",s:o.s||15,c:C.blue,name:"Lien — "+label});}
function title(txt,s=32,lh){const t=T(txt,{mk:true,s,lh:lh||Math.round(s*1.16),ls:1,wd:IN-0}); markers.push(t.id); return t;}
function sec(name,bg,pad){const s=AL("VERTICAL",{name,fill:bg,pad:pad||[72,16,72,16],gap:32}); fixW(s,W); return s;}
function head(t,txt){const h=AL("VERTICAL",{name:"En-tête",gap:14}); add(h,title(t),T(txt,{s:15,lh:24,c:C.mute,wd:IN,name:"Texte d’en-tête"})); return h;}
function check(col=C.ink,bg=C.white){const c=AL("HORIZONTAL",{name:"Coche",fill:bg,r:999,main:"CENTER",cross:"CENTER"});fixWH(c,22,22);add(c,vec("M 0 3.5 L 3 6.5 L 9 0",col,1.6,"Coche"));return c;}

const secMob=pg.children.find(n=>n.name==="02 — Landing mobile");
function fr(p,x,y,w,h,fill,r=0,o={}){const f=figma.createFrame();f.resize(w,h);f.x=x;f.y=y;f.fills=fill?S(fill,o.op):[];f.cornerRadius=r;f.clipsContent=o.clip??true;f.name=o.name||"Bloc";if(o.stroke){f.strokes=S(o.stroke);f.strokeWeight=o.sw||1;f.strokeAlign="INSIDE";}p.appendChild(f);return f;}
function rr(p,x,y,w,h,fill,r=0,name="Forme"){const n=figma.createRectangle();n.resize(w,h);n.x=x;n.y=y;n.fills=S(fill);n.cornerRadius=r;n.name=name;p.appendChild(n);return n;}
function tt(p,x,y,t,o={}){const n=T(t,o);n.x=x;n.y=y;p.appendChild(n);return n;}
function el(p,x,y,d,fill,o={}){const e=figma.createEllipse();e.resize(d,d);e.x=x;e.y=y;e.fills=fill?S(fill):[];if(o.stroke){e.strokes=S(o.stroke);e.strokeWeight=o.sw||1.5;}e.name=o.name||"Rond";p.appendChild(e);return e;}
function at(p,n,x,y){p.appendChild(n);n.x=x;n.y=y;return n;}
function cx(p,n,y){p.appendChild(n);n.x=Math.round((p.width-n.width)/2);n.y=y;return n;}
function mk(p,x,y,n,d=22){const m=fr(p,x,y,d,d,C.blue,999,{name:"Repère "+n,clip:false});const t=T(String(n),{w:"SemiBold",s:11,c:C.white});m.appendChild(t);t.x=Math.round((d-t.width)/2);t.y=Math.round((d-t.height)/2);return m;}
function lines(p,x,y,ws,h=6,gap=11,col=C.grey2){ws.forEach((w,i)=>rr(p,x,y+i*gap,w,h,col,999,"Ligne"));}
function logoMark(p,x,y,s){const m=fr(p,x,y,s,s,C.ink,s*0.28,{name:"Symbole"});el(m,s*0.3,s*0.3,s*0.4,C.white);return m;}
function sigBlock(p,x,y,w,o={}){const s=fr(p,x,y,w,o.h||74,C.white,12,{name:"Signature",stroke:o.stroke,sw:o.sw||1,clip:false});
 el(s,14,18,36,C.ink,{name:"Avatar"}); const L=T("L",{w:"SemiBold",s:14,c:C.white}); at(s,L,14+Math.round((36-L.width)/2),18+Math.round((36-L.height)/2));
 tt(s,62,12,"Lucas",{w:"SemiBold",s:13}); tt(s,62,30,"Fondateur, Kliv Agency",{s:11,c:C.mute}); tt(s,62,48,"kliv-agency.fr · Réserver un appel",{w:"Medium",s:11,c:C.blue}); return s;}
// --- couvertures 358×220
function cover1m(f){const lc=fr(f,124,30,110,128,C.white,22,{name:"Logo"}); logoMark(lc,31,22,48); const wm=T("Maison Lumen",{w:"SemiBold",s:12}); at(lc,wm,Math.round((110-wm.width)/2),84); const ws=T("Rénovation",{s:10,c:C.mute}); at(lc,ws,Math.round((110-ws.width)/2),102);
 const pa=fr(f,16,20,96,84,C.white,16,{name:"Couleurs"}); tt(pa,10,10,"Couleurs",{w:"Medium",s:10,c:C.mute}); ["#1F3A5F","#C65D3B","#E8D9C4","#161616"].forEach((c,i)=>rr(pa,10+(i%2)*40,30+Math.floor(i/2)*24,34,20,c,6,c));
 const ty=fr(f,16,112,96,70,C.white,16,{name:"Typographies"}); tt(ty,10,10,"Typo",{w:"Medium",s:10,c:C.mute}); tt(ty,10,25,"Aa",{w:"SemiBold",s:32});
 const to=fr(f,246,20,96,84,C.white,16,{name:"Ton de voix"}); tt(to,10,10,"Ton",{w:"Medium",s:10,c:C.mute}); const p1=AL("HORIZONTAL",{name:"Mot",fill:C.grey,r:999,pad:[3,8,3,8]}); add(p1,T("Direct",{w:"Medium",s:10})); at(to,p1,10,30); const p2=AL("HORIZONTAL",{name:"Mot",fill:C.grey,r:999,pad:[3,8,3,8]}); add(p2,T("Précis",{w:"Medium",s:10})); at(to,p2,10,54);
 const su=fr(f,246,112,96,70,C.white,16,{name:"Supports"}); tt(su,10,8,"Supports",{w:"Medium",s:10,c:C.mute}); [["Site",25],["Devis",46]].forEach(([l,y])=>{const r=fr(su,10,y,76,18,C.grey,8,{name:l}); rr(r,6,4,10,10,"#1F3A5F",3); tt(r,22,3,l,{w:"Medium",s:10});});
 const pl=AL("HORIZONTAL",{name:"Étiquette",fill:C.ink,r:999,pad:[6,12,6,12]}); add(pl,T("Le logo n’est qu’une pièce",{w:"Medium",s:11,c:C.white})); cx(f,pl,188);}
function cover2m(f){const b=fr(f,16,16,326,236,C.white,16,{name:"Fenêtre",stroke:C.line}); [0,1,2].forEach(i=>el(b,12+i*12,12,8,C.line)); const u=AL("HORIZONTAL",{name:"Adresse",fill:C.grey,r:999,pad:[3,10,3,10]}); add(u,T("votre-site.fr",{s:10,c:C.mute})); at(b,u,Math.round((326-u.width)/2),7); rr(b,0,32,326,1,C.line,0,"Filet");
 tt(b,16,50,"Bienvenue sur notre site",{w:"SemiBold",s:17}); lines(b,16,80,[170,140]); const bt=AL("HORIZONTAL",{name:"Bouton flou",fill:C.grey2,r:999,pad:[6,12,6,12]}); add(bt,T("En savoir plus",{w:"Medium",s:11})); at(b,bt,16,110);
 lines(b,16,150,[150,130,140],3,7,"#D6D6D2"); tt(b,16,176,"Mentions · Contact",{s:7,c:C.soft});
 const pp=fr(b,188,76,124,96,C.white,12,{name:"Pop-up",stroke:C.line}); tt(pp,10,10,"Inscrivez-vous !",{w:"SemiBold",s:11}); rr(pp,10,34,104,20,C.grey,6); rr(pp,10,62,60,20,C.ink,999);
 mk(f,302,22,1); mk(f,236,66,2); mk(f,126,122,3); mk(f,312,150,5); mk(f,120,186,6); mk(f,166,194,4);}
function cover3m(f){const w=fr(f,16,16,326,236,C.white,16,{name:"Nouveau message",stroke:C.line}); [0,1,2].forEach(i=>el(w,12+i*12,12,8,C.line)); tt(w,120,8,"Nouveau message",{w:"Medium",s:11,c:C.mute}); rr(w,0,30,326,1,C.line,0,"Filet");
 tt(w,14,40,"À",{s:11,c:C.soft}); tt(w,50,40,"claire@atelier-nord.fr",{s:11}); rr(w,14,58,298,1,C.line); tt(w,14,64,"Objet",{s:11,c:C.soft}); tt(w,50,64,"Votre devis",{s:11}); rr(w,14,82,298,1,C.line);
 lines(w,14,86,[280,240],5,10); sigBlock(w,14,104,240,{stroke:C.blue,sw:2,h:66});
 const lab=AL("HORIZONTAL",{name:"Étiquette",fill:C.ink,r:999,pad:[5,10,5,10]}); add(lab,T("Lue des centaines de fois par semaine",{w:"Medium",s:10,c:C.white})); cx(f,lab,191);}
// --- figures 358 de large
function figIcebergM(f){rr(f,0,0,358,100,C.grey,0,"Au-dessus"); rr(f,0,100,358,220,C.grey2,0,"Sous la surface"); rr(f,0,100,358,1,"#CFCFCA",0,"Ligne");
 tt(f,16,14,"Ce que l’on voit",{w:"Medium",s:11,c:C.mute}); tt(f,16,114,"Ce qui fait vraiment la marque",{w:"Medium",s:11,c:C.mute});
 const lg=AL("HORIZONTAL",{name:"Logo",fill:C.white,r:12,pad:[9,14,9,12],gap:8,cross:"CENTER"}); const d=figma.createFrame(); d.resize(14,14); d.cornerRadius=4; d.fills=S(C.ink); d.name="Symbole"; add(lg,d,T("Logo",{w:"SemiBold",s:14})); cx(f,lg,44);
 const w=AL("HORIZONTAL",{name:"Éléments",gap:7,main:"CENTER"}); w.layoutWrap="WRAP"; w.counterAxisSpacing=7; ["Positionnement","Ton de voix","Couleurs","Typographies","Photos","Expérience client","Supports","Service","Valeurs","Promesse","Prix"].forEach(t=>{const p=AL("HORIZONTAL",{name:t,fill:C.white,r:999,pad:[6,11,6,11]}); add(p,T(t,{w:"Medium",s:11})); add(w,p);});
 f.appendChild(w); w.resize(326,10); w.primaryAxisSizingMode="FIXED"; w.counterAxisSizingMode="AUTO"; w.x=16; w.y=140;}
function figTouchM(f){const ccx=179,ccy=160; const pts=[[166,112],[192,112],[166,208],[192,208]];
 pts.forEach(([x,y])=>{const mx=Math.min(ccx,x),my=Math.min(ccy,y); const v=figma.createVector(); v.vectorPaths=[{windingRule:"NONE",data:`M ${ccx-mx} ${ccy-my} L ${x-mx} ${y-my}`}]; v.strokes=S("#CFCFCA"); v.strokeWeight=1.5; v.fills=[]; v.name="Lien"; f.appendChild(v); v.x=mx; v.y=my;});
 const box=(x,y,l,draw)=>{const b=fr(f,x,y,150,96,C.white,14,{name:l}); tt(b,12,10,l,{w:"Medium",s:11,c:C.mute}); draw(b);};
 box(16,16,"Site",b=>{rr(b,12,36,120,7,C.ink,999);rr(b,12,50,84,5,C.grey2,999);rr(b,12,66,44,16,C.blue,999);});
 box(192,16,"Devis",b=>{rr(b,12,36,56,7,C.ink,999);[50,60,70].forEach(y=>rr(b,12,y,120,4,C.grey2,999));});
 box(16,208,"Signature mail",b=>{el(b,12,40,28,C.ink);rr(b,48,44,70,6,C.ink,999);rr(b,48,56,54,4,C.grey2,999);rr(b,48,66,62,4,C.blue,999);});
 box(192,208,"Réseaux",b=>{rr(b,12,34,50,50,C.grey2,8);rr(b,70,40,64,6,C.ink,999);rr(b,70,52,52,4,C.grey2,999);});
 const c=AL("HORIZONTAL",{name:"Votre marque",fill:C.ink,r:999,pad:[10,16,10,16]}); add(c,T("Votre marque",{w:"SemiBold",s:13,c:C.white})); at(f,c,ccx-Math.round(c.width/2),ccy-18);}
function figSpeedM(f){const t=tt(f,16,16,"Probabilité qu’un visiteur reparte, selon le temps de chargement",{w:"Medium",s:12,c:C.mute}); t.resize(326,10); t.textAutoResize="HEIGHT";
 [["1 s",76,"Départ","#B8BAC0"],["3 s",100,"+ 32 %",C.mute],["5 s",144,"+ 90 %",C.ink]].forEach(([l,w,v,c],i)=>{const y=70+i*48; tt(f,16,y+3,l,{w:"SemiBold",s:14}); rr(f,56,y,200,26,C.grey2,999,"Piste"); rr(f,56,y,w*200/144*0.9,26,c,999,"Barre "+l); tt(f,268,y+4,v,{w:"Medium",s:13,c:i===2?C.ink:C.mute});});}
function figButtonsM(f){[["Flou",16,false],["Clair",136,true]].forEach(([l,y,ok])=>{const b=fr(f,16,y,326,108,C.white,16,{name:l}); tt(b,16,12,l,{w:"Medium",s:11,c:C.mute});
 const bt=AL("HORIZONTAL",{name:"Bouton",fill:ok?C.blue:C.grey2,r:999,pad:[10,18,10,18]}); add(bt,T(ok?"Réserver un appel de 30 min":"En savoir plus",{w:"Medium",s:13,c:ok?C.white:C.ink})); cx(b,bt,36);
 const n=T(ok?"On sait ce qui va se passer":"On devine, puis on hésite",{s:12,c:C.mute}); cx(b,n,80);});}
function phoneM(f,x,label,good){const ph=fr(f,x,16,150,276,C.white,24,{name:"Téléphone "+label,stroke:"#D6D6D2",sw:2,clip:!good?false:true}); rr(ph,55,8,40,5,C.grey2,999,"Encoche");
 if(!good){rr(ph,12,26,56,7,C.ink,999); lines(ph,12,42,[124,118,126,110,124,118],2,6,"#C9C9C4"); const m=fr(ph,12,84,190,24,C.grey2,6,{name:"Menu qui déborde",clip:false}); tt(m,8,6,"Accueil  Services  Réalisations  Blog",{s:9,c:C.mute});
  rr(ph,12,118,60,20,C.grey2,999,"Bouton"); rr(ph,76,118,60,20,C.grey2,999,"Bouton"); lines(ph,12,150,[124,110,118,124,104,118,110,96],2,6,"#C9C9C4");}
 else {rr(ph,12,28,32,10,C.ink,5); const t=tt(ph,12,48,"Un site clair, sur votre téléphone",{w:"SemiBold",s:14}); t.resize(126,10); t.textAutoResize="HEIGHT"; t.lineHeight={unit:"PIXELS",value:18}; lines(ph,12,100,[124,100],5,11); const b=fr(ph,12,128,126,34,C.blue,999,{name:"Bouton"}); const bt=T("Réserver un appel",{w:"Medium",s:11,c:C.white}); at(b,bt,Math.round((126-bt.width)/2),10); rr(ph,12,174,126,64,C.grey,12,"Image");}
 const p=AL("HORIZONTAL",{name:label,fill:good?C.ink:C.white,r:999,pad:[5,12,5,12]}); add(p,T(label,{w:"Medium",s:11,c:good?C.white:C.ink})); at(f,p,x+Math.round((150-p.width)/2),302);}
function figMobileM(f){phoneM(f,20,"Avant",false); phoneM(f,188,"Après",true);}
function figBeforeAfterM(f){const a=fr(f,16,16,326,280,C.white,16,{name:"Avant"}); tt(a,16,14,"Avant",{w:"Medium",s:11,c:C.mute});
 tt(a,16,40,"LUCAS MARTIN",{w:"SemiBold",s:18,c:"#C65D3B",ls:2}); tt(a,16,66,"Fondateur & CEO & Designer & Consultant",{s:11,c:"#1F3A5F"}); tt(a,16,84,"Tél : 06 00 00 00 00 / 01 00 00 00 00",{s:10,c:C.mute}); tt(a,16,99,"Fax : 01 00 00 00 01 · 12 rue des Lilas, Lyon",{s:10,c:C.mute});
 tt(a,16,120,"« Le succès est un voyage, pas une destination. »",{s:11,c:C.soft});
 const bn=fr(a,16,146,294,56,"#E8D9C4",8,{name:"Bannière"}); tt(bn,14,19,"PROMO -20 % JUSQU’AU 31/12 !!!",{w:"SemiBold",s:12,c:"#C65D3B"});
 ["#1F3A5F","#C65D3B","#3B7A57","#6B4FA0","#161616","#E0A100"].forEach((c,i)=>rr(a,16+i*26,216,18,18,c,4,"Icône réseau")); tt(a,16,248,"Ce message est confidentiel…",{s:9,c:C.soft});
 const b=fr(f,16,308,326,130,C.white,16,{name:"Après"}); tt(b,16,14,"Après",{w:"Medium",s:11,c:C.mute}); sigBlock(b,8,40,300);}
function figAnatomyM(f){const c=fr(f,16,16,326,150,C.white,16,{name:"Signature détaillée",clip:false});
 el(c,18,24,48,C.ink); const L=T("L",{w:"SemiBold",s:18,c:C.white}); at(c,L,18+Math.round((48-L.width)/2),24+Math.round((48-L.height)/2));
 tt(c,80,20,"Lucas",{w:"SemiBold",s:16}); tt(c,80,42,"Fondateur, Kliv Agency",{s:12,c:C.mute}); rr(c,80,68,226,1,C.line); tt(c,80,80,"06 00 00 00 00",{s:12}); tt(c,80,100,"kliv-agency.fr",{w:"Medium",s:12,c:C.blue}); logoMark(c,290,110,22);
 mk(c,6,10,1,20); mk(c,56,78,2,20); mk(c,172,98,3,20); mk(c,296,84,4,20);
 [["1","Nom et rôle",16,186],["2","Un contact direct",186,186],["3","Votre site",16,218],["4","Un logo discret",186,218]].forEach(([n,l,x,y])=>{mk(f,x,y,n,20); tt(f,x+28,y+3,l,{w:"Medium",s:12});});}
// --- article mobile

function P(x){return T(x,{s:17,lh:28,c:"#2B2D31",wd:IN,name:"Paragraphe"});}
function H2(x,n){if(!n){const w=AL("VERTICAL",{name:"Intertitre",pad:[16,0,0,0]}); add(w,T(x,{w:"SemiBold",s:22,lh:28,wd:IN,name:"Intertitre"})); return w;}
 const w=AL("HORIZONTAL",{name:"Intertitre "+n,gap:12,cross:"CENTER",pad:[16,0,0,0]}); const b=AL("HORIZONTAL",{name:"Numéro",fill:C.ink,r:999,main:"CENTER",cross:"CENTER"}); fixWH(b,30,30); add(b,T(String(n),{w:"SemiBold",s:13,c:C.white})); add(w,b,T(x,{w:"SemiBold",s:21,lh:27,wd:IN-42})); return w;}
function FIG(fn,h,cap){const w=AL("VERTICAL",{name:"Figure",gap:10,pad:[4,0,4,0]}); const f=figma.createFrame(); f.name="Visuel"; f.resize(IN,h); f.fills=S(C.grey); f.cornerRadius=18; f.clipsContent=true; add(w,f); fn(f); add(w,T(cap,{s:13,lh:19,c:C.mute,wd:IN,name:"Légende"})); return w;}
function QUOTE(x){const w=AL("HORIZONTAL",{name:"Citation",gap:16,pad:[8,0,8,0]}); const bar=figma.createRectangle(); bar.name="Filet"; bar.resize(3,10); bar.fills=S(C.ink); add(w,bar); bar.layoutAlign="STRETCH"; add(w,T(x,{w:"SemiBold",s:21,lh:29,wd:IN-19})); return w;}
function LIST(items,check){const w=AL("VERTICAL",{name:"Liste",gap:12}); for(const it of items){const r=AL("HORIZONTAL",{name:"Point",gap:12}); let ic;
 if(check){ic=AL("HORIZONTAL",{name:"Coche",fill:C.grey,r:999,main:"CENTER",cross:"CENTER"});fixWH(ic,24,24);add(ic,vec("M 0 4 L 3.5 7.5 L 10 0",C.ink,1.8,"Coche"));} else {ic=AL("HORIZONTAL",{name:"Puce",pad:[11,0,0,0]});const d=figma.createEllipse();d.resize(6,6);d.fills=S(C.ink);add(ic,d);}
 const [b,rest]=it.split("|"); const t=T(rest?b+rest:b,{s:17,lh:28,c:"#2B2D31",wd:check?IN-36:IN-18}); if(rest){t.setRangeFontName(0,b.length,{family:"Geist",style:"SemiBold"});t.setRangeFills(0,b.length,S(C.ink));} add(r,ic,t); add(w,r);} return w;}
function CARDS(items){const g=AL("VERTICAL",{name:"Cartes",gap:10}); for(const it of items){const c=AL("VERTICAL",{name:"Carte — "+it.h,fill:C.grey,r:16,pad:[18,18,18,18],gap:6}); fixW(c,IN); add(c,T(it.n,{w:"SemiBold",s:12,c:C.soft}),T(it.h,{w:"SemiBold",s:17,lh:23,wd:IN-36}),T(it.x,{s:15,lh:22,c:C.mute,wd:IN-36})); add(g,c);} return g;}
function CALLOUT(h,x){const c=AL("VERTICAL",{name:"À retenir",fill:C.grey,r:18,pad:[20,20,22,20],gap:8}); fixW(c,IN); const l=AL("HORIZONTAL",{name:"Titre",gap:8,cross:"CENTER"}); add(l,E(8,C.blue),T(h,{w:"SemiBold",s:13})); add(c,l,T(x,{s:16,lh:26,wd:IN-40})); return c;}
function block(b){if(b.t==="p")return P(b.x); if(b.t==="h2")return H2(b.x,b.n); if(b.t==="fig")return FIG(b.f,b.h,b.cap); if(b.t==="quote")return QUOTE(b.x); if(b.t==="list")return LIST(b.items,false); if(b.t==="check")return LIST(b.items,true); if(b.t==="cards")return CARDS(b.items); if(b.t==="callout")return CALLOUT(b.h,b.x);}
function author(){const a=AL("HORIZONTAL",{name:"Auteur",gap:10,cross:"CENTER"}); const av=AL("HORIZONTAL",{name:"Avatar",fill:C.ink,r:999,main:"CENTER",cross:"CENTER"}); fixWH(av,36,36); add(av,T("L",{w:"SemiBold",s:14,c:C.white})); const n=AL("VERTICAL",{name:"Nom",gap:2}); add(n,T("Lucas",{w:"SemiBold",s:14}),T("Fondateur et designer, Kliv Agency",{s:12,c:C.mute})); add(a,av,n); return a;}
function buildArticleM(A,idx){
 const root=figma.createAutoLayout("VERTICAL"); root.name="Article mobile — "+A.title; root.fills=S(C.white); root.counterAxisAlignItems="CENTER"; root.clipsContent=true;
 secMob.appendChild(root); root.x=160+390+120+idx*(390+80); root.y=160;
 const hd=AL("VERTICAL",{name:"En-tête",gap:16,pad:[80,16,24,16]}); fixW(hd,W);
 const m=AL("HORIZONTAL",{name:"Infos",gap:10,cross:"CENTER"}); add(m,pill(A.cat,{fill:C.grey}),T(A.read+" de lecture",{s:13,c:C.mute}));
 add(hd,m,T(A.title,{w:"SemiBold",s:32,lh:37,ls:-1,wd:IN,name:"Titre"}),T(A.lead,{s:17,lh:27,c:C.mute,wd:IN,name:"Chapô"}),author()); add(root,hd);
 const cv=figma.createFrame(); cv.name="Couverture"; cv.resize(IN,220); cv.fills=S(C.grey); cv.cornerRadius=20; cv.clipsContent=true; add(root,cv); A.cover(cv);
 const bd=AL("VERTICAL",{name:"Article",gap:20,pad:[32,16,0,16]}); fixW(bd,W); for(const b of A.blocks) add(bd,block(b));
 const sg=AL("VERTICAL",{name:"Signature",gap:14,pad:[12,0,0,0]}); const ln=figma.createRectangle(); ln.name="Filet"; ln.resize(IN,1); ln.fills=S(C.line); add(sg,ln,author()); add(bd,sg); add(root,bd);
 const cw=AL("VERTICAL",{name:"Appel à l’action",pad:[40,16,0,16]}); fixW(cw,W); const cp=AL("VERTICAL",{name:"Bloc",fill:C.grey,r:24,pad:[24,20,24,20],gap:12,cross:"CENTER"}); add(cw,cp); fill(cp);
 add(cp,T(A.cta.title,{w:"SemiBold",s:22,lh:28,al:"CENTER",wd:IN-40}),T(A.cta.text,{s:15,lh:23,c:C.mute,al:"CENTER",wd:IN-40})); const b=AL("HORIZONTAL",{fill:C.blue,pad:[15,24,15,24],r:999,main:"CENTER",cross:"CENTER",name:"Bouton — Réserver un appel"}); const bt=T("Réserver un appel",{mk:true,s:15,lh:20,ls:1,c:C.white,name:"Bouton (Feruka)"}); markers.push(bt.id); add(b,bt); add(cp,b); fill(b);
 add(cp,T("Écrire un message  →",{w:"Medium",s:15,c:C.blue,name:"Lien — Écrire un message"})); add(root,cw);
 const rw=AL("VERTICAL",{name:"À lire aussi",gap:12,pad:[40,16,56,16]}); fixW(rw,W); add(rw,T("À lire aussi",{w:"SemiBold",s:20}));
 for(const o of A.others){const c=AL("HORIZONTAL",{name:"Carte — "+o.title,fill:C.white,r:18,stroke:C.line,pad:[10,12,10,10],gap:12,cross:"CENTER"}); fixW(c,IN);
  const th=figma.createFrame(); th.name="Vignette"; th.resize(IN,220); th.fills=S(C.grey); th.clipsContent=true; o.cover(th); th.rescale(96/IN); th.cornerRadius=10; add(c,th);
  const tx=AL("VERTICAL",{name:"Texte",gap:4}); add(tx,T(o.cat,{w:"Medium",s:11,c:C.mute}),T(o.title,{w:"SemiBold",s:15,lh:20,wd:IN-142}),T("Lire  →",{w:"Medium",s:13,c:C.blue,name:"Lien — Lire"})); add(c,tx); add(rw,c);}
 add(root,rw);
 const tb=AL("HORIZONTAL",{name:"Barre de lecture",fill:C.white,pad:[0,12,0,16],main:"SPACE_BETWEEN",cross:"CENTER"}); tb.fills=S(C.white,0.96); fixWH(tb,W,56);
 tb.strokes=S(C.line); tb.strokeTopWeight=0;tb.strokeLeftWeight=0;tb.strokeRightWeight=0;tb.strokeBottomWeight=1; tb.strokeAlign="INSIDE";
 add(tb,T("←  Journal",{w:"Medium",s:14,c:C.mute,name:"Lien — Retour au journal"})); const cl=AL("HORIZONTAL",{name:"Fermer",fill:C.white,stroke:C.line,r:999,main:"CENTER",cross:"CENTER"}); fixWH(cl,36,36); add(cl,vec("M 0 0 L 11 11 M 11 0 L 0 11",C.ink,1.6,"Croix")); add(tb,cl);
 const pr=figma.createRectangle(); pr.name="Progression de lecture"; pr.resize(64,2); pr.fills=S(C.blue); tb.appendChild(pr); pr.layoutPositioning="ABSOLUTE"; pr.x=0; pr.y=54;
 root.appendChild(tb); tb.layoutPositioning="ABSOLUTE"; tb.x=0; tb.y=0;
 const full=root.children.reduce((a,c)=>a+(c.layoutPositioning==="ABSOLUTE"?0:c.height),0);
 root.resize(W,844); root.primaryAxisSizingMode="FIXED"; root.counterAxisSizingMode="FIXED"; root.overflowDirection="VERTICAL"; root.numberOfFixedChildren=1;
 return {root,full};}
const OT={a1:{title:"Votre logo n’est pas votre marque",cat:"Branding",cover:cover1m},a2:{title:"6 détails qui font fuir vos visiteurs",cat:"Web design",cover:cover2m},a3:{title:"Votre signature mail est une vitrine",cat:"Conseil",cover:cover3m}};

const A1={cat:"Branding",read:"5 min",title:"Votre logo n’est pas votre marque",
 lead:"Beaucoup d’entreprises pensent avoir une marque parce qu’elles ont un logo. C’est un peu comme croire qu’on a une maison parce qu’on a une porte d’entrée. Voici ce qui fait vraiment une marque, et comment la rendre cohérente sans y passer des mois.",
 cover:cover1m,
 toc:["Le logo signe, il ne parle pas","Ce qui compose une marque","Le piège du logo refait","Par où commencer","À retenir"],
 blocks:[
  {t:"h2",x:"Le logo signe, il ne parle pas"},
  {t:"p",x:"Un logo sert à une chose : qu’on vous reconnaisse. Il signe vos supports, il rassure, il aide à vous retrouver. Mais il ne dit presque rien de ce que vous faites, de votre façon de travailler ou de la raison pour laquelle on devrait vous choisir."},
  {t:"p",x:"Ce que vos clients retiennent, c’est l’ensemble : le ton de vos messages, la clarté de votre site, la façon dont vous répondez, la qualité d’un devis. Le logo n’en est que la partie visible."},
  {t:"fig",f:figIcebergM,h:300,cap:"Le logo dépasse de la surface. Tout ce qui le porte se trouve en dessous."},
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
  {t:"fig",f:figTouchM,h:320,cap:"Site, devis, signature, réseaux : une seule marque, reconnaissable partout."},
  {t:"h2",x:"Par où commencer"},
  {t:"p",x:"Pas besoin d’un livre de marque de 80 pages. Pour une petite entreprise, une seule page suffit souvent :"},
  {t:"check",items:["Une phrase| qui dit ce que vous faites, et pour qui.","Vos couleurs,| avec leurs codes.","Vos deux typographies| et où les utiliser.","Trois mots| qui décrivent votre ton.","Les versions de votre logo| et leurs usages."]},
  {t:"p",x:"Avec ça, n’importe qui peut produire un support qui vous ressemble : vous, un salarié, un prestataire ou une IA."},
  {t:"callout",h:"À retenir",x:"Votre logo vous signe. Votre marque, c’est tout le reste : ce que vous dites, comment vous le dites, et ce que vivent vos clients. Soignez l’ensemble avant de retoucher le symbole."}],
 cta:{title:"Votre marque est-elle cohérente partout ?",text:"On regarde vos supports ensemble et on vous dit, en 30 minutes, ce qui mérite d’être harmonisé en priorité."},
 others:[OT.a2,OT.a3]};

const R1=buildArticleM(A1,0);


const A2={cat:"Web design",read:"6 min",title:"6 détails qui font fuir vos visiteurs",
 lead:"Un visiteur quitte rarement un site pour une seule grosse raison. Il part à cause d’une accumulation de petites frictions, souvent invisibles pour ceux qui l’ont conçu. En voici six, et comment les corriger.",
 cover:cover2m,
 toc:["Une page trop lente","Un message flou","Des boutons qui ne disent rien","Un mobile négligé","Des pop-ups trop pressés","Un contact introuvable","La checklist"],
 blocks:[
  {t:"p",x:"Vous connaissez votre site par cœur. C’est justement le problème : vous ne le voyez plus comme quelqu’un qui le découvre. Voici ce qu’un nouveau visiteur remarque dans ses premières secondes, et qui suffit à le faire partir."},
  {t:"h2",n:1,x:"Une page qui met trop de temps à s’afficher"},
  {t:"p",x:"Selon Google, quand le temps de chargement passe d’une à trois secondes, la probabilité qu’un visiteur reparte augmente de 32 %. À cinq secondes, elle augmente de 90 %. Images trop lourdes, scripts inutiles, hébergement au rabais : chaque détail se paie."},
  {t:"fig",f:figSpeedM,h:220,cap:"Source : Google, étude sur le comportement des visiteurs mobiles."},
  {t:"h2",n:2,x:"Un message flou en haut de page"},
  {t:"p",x:"En arrivant, le visiteur se pose trois questions : qu’est-ce que c’est, est-ce pour moi, et que dois-je faire ? Si votre titre dit « Bienvenue sur notre site » ou « Des solutions innovantes », il n’a aucune réponse. Dites ce que vous faites, et pour qui, en une phrase."},
  {t:"h2",n:3,x:"Des boutons qui ne disent pas où ils mènent"},
  {t:"p",x:"« En savoir plus », « Découvrir », « Cliquez ici » : ces boutons obligent à deviner. Un bon bouton annonce ce qui va se passer : « Réserver un appel de 30 min », « Voir les tarifs », « Recevoir le guide »."},
  {t:"fig",f:figButtonsM,h:260,cap:"Même emplacement, même couleur. Seul le texte change, et avec lui le nombre de clics."},
  {t:"h2",n:4,x:"Un site pensé pour l’ordinateur, subi sur mobile"},
  {t:"p",x:"La majorité des visites se fait aujourd’hui sur téléphone. Textes minuscules, boutons collés les uns aux autres, menus qui débordent : sur un petit écran, chaque défaut est amplifié. Le meilleur test reste le plus simple : parcourez votre site avec votre téléphone, d’une seule main."},
  {t:"fig",f:figMobileM,h:340,cap:"La même page, avant et après une vraie conception mobile."},
  {t:"h2",n:5,x:"Des pop-ups qui arrivent trop tôt"},
  {t:"p",x:"Une fenêtre qui réclame votre email avant même qu’on ait lu une ligne, une bannière de cookies qui cache la moitié de l’écran, un chat qui s’ouvre tout seul. Laissez le visiteur respirer : proposez au bon moment, pas dès la première seconde."},
  {t:"h2",n:6,x:"Aucun moyen simple de vous contacter"},
  {t:"p",x:"Un formulaire de douze champs, un numéro introuvable, une page contact cachée dans le pied de page. Si quelqu’un a envie de vous écrire, ne le faites pas chercher : un bouton visible, un formulaire court, et si possible la réservation d’un créneau en direct."},
  {t:"quote",x:"Vos visiteurs ne vous diront jamais pourquoi ils sont partis. Ils partent, c’est tout."},
  {t:"callout",h:"La checklist en 2 minutes",x:"Ouvrez votre site sur votre téléphone et vérifiez qu’il s’affiche en moins de trois secondes, qu’on comprend ce que vous faites sans faire défiler, que chaque bouton dit où il mène, qu’aucun pop-up ne coupe la lecture, et qu’on peut vous contacter en un clic."}],
 cta:{title:"Votre site fait-il fuir vos visiteurs ?",text:"On le parcourt avec vous en 30 minutes et on vous liste les corrections qui comptent vraiment, par ordre de priorité."},
 others:[OT.a1,OT.a3]};

const R2=buildArticleM(A2,1);


const A3={cat:"Conseil",read:"4 min",title:"Votre signature mail est une vitrine",
 lead:"Vous envoyez sans doute des dizaines d’emails par semaine. Chacun se termine par le même bloc, lu par vos clients, vos prospects et vos partenaires. C’est probablement le support de marque que vous diffusez le plus, et souvent celui qu’on soigne le moins.",
 cover:cover3m,
 toc:["Le support qu’on oublie","Ce qu’elle doit contenir","Les erreurs courantes","Une signature pour toute l’équipe","À retenir"],
 blocks:[
  {t:"h2",x:"Le support qu’on oublie"},
  {t:"p",x:"On passe des semaines sur un site, des heures sur une plaquette, et la signature mail est bricolée en cinq minutes dans les réglages d’Outlook. Résultat : une police différente selon le logiciel, une image qui ne s’affiche pas, une citation inspirante qui n’a rien à faire là."},
  {t:"p",x:"Pourtant, c’est souvent le premier contact concret avec vous. Un prospect qui reçoit votre devis lit aussi votre signature, et il s’en fait une idée."},
  {t:"fig",f:figBeforeAfterM,h:454,cap:"En haut, ce qu’on reçoit souvent. En bas, la même information, lisible en un coup d’œil."},
  {t:"h2",x:"Ce qu’une bonne signature contient"},
  {t:"p",x:"L’essentiel tient en quatre éléments. Le reste est facultatif : un lien de prise de rendez-vous peut être très utile, six icônes de réseaux sociaux beaucoup moins."},
  {t:"fig",f:figAnatomyM,h:260,cap:"Quatre éléments suffisent, alignés et dans vos couleurs."},
  {t:"h2",x:"Les erreurs les plus courantes"},
  {t:"list",items:["Une signature en image :| elle ne s’affiche pas toujours, et personne ne peut copier votre numéro.","Trop d’informations :| adresse, deux téléphones, fax, cinq réseaux et des mentions légales.","Des couleurs et des polices| qui ne sont pas celles de votre marque.","Une signature différente| pour chaque personne de l’équipe."]},
  {t:"quote",x:"Une signature réussie ne se remarque pas. Elle rassure, puis elle s’efface."},
  {t:"h2",x:"Une signature pour toute l’équipe"},
  {t:"p",x:"Si vous êtes plusieurs, la cohérence compte autant que le design. Une même structure, les mêmes couleurs, et un modèle que chacun installe en deux clics. C’est le genre de détail qui fait passer une petite structure pour une entreprise organisée."},
  {t:"callout",h:"À retenir",x:"Quatre éléments, vos couleurs, du texte plutôt qu’une image, et le même modèle pour toute l’équipe. Votre signature fera le reste, des centaines de fois par semaine."}],
 cta:{title:"Envie d’une signature à votre image ?",text:"On la dessine avec votre marque, on la teste sur Gmail, Outlook et mobile, et on vous livre un modèle prêt à installer pour toute l’équipe."},
 others:[OT.a1,OT.a2]};

const R3=buildArticleM(A3,2);

return {ids:[R1.root.id,R2.root.id,R3.root.id], full:[R1.full,R2.full,R3.full], markers};
