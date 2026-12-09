const pg=figma.root.children.find(x=>x.id==="699:2316"); await figma.setCurrentPageAsync(pg);
for (const s of ["Regular","Medium","SemiBold"]) await figma.loadFontAsync({family:"Geist",style:s});
const MK={family:"Space Mono",style:"Bold"}; await figma.loadFontAsync(MK);
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const C={white:"#FFFFFF",grey:"#F4F4F2",grey2:"#EBEBE8",line:"#E4E4E0",ink:"#161616",mute:"#5B5E66",blue:"#017EFF",body:"#2B2D31",soft:"#9A9CA3"};
const S=(h,o)=>[{type:"SOLID",color:rgb(h),opacity:o??1}];
function T(txt,o={}){const t=figma.createText();t.fontName=o.mk?MK:{family:"Geist",style:o.w||"Regular"};t.characters=txt;t.fontSize=o.s||16;
 if(o.lh)t.lineHeight={unit:"PIXELS",value:o.lh}; if(o.ls!==undefined)t.letterSpacing={unit:"PIXELS",value:o.ls};
 if(o.mk){t.textCase="UPPER";}
 t.fills=S(o.c||C.ink,o.op); if(o.al)t.textAlignHorizontal=o.al; t.name=o.name||txt.slice(0,40);
 if(o.wd){t.textAutoResize="HEIGHT";t.resize(o.wd,t.height);} return t;}
function AL(dir,o={}){const f=figma.createAutoLayout(dir);f.fills=o.fill?S(o.fill,o.fo):[];f.name=o.name||"Bloc";
 f.itemSpacing=o.gap||0; const p=o.pad||[0,0,0,0]; f.paddingTop=p[0];f.paddingRight=p[1];f.paddingBottom=p[2];f.paddingLeft=p[3];
 if(o.r)f.cornerRadius=o.r; if(o.stroke){f.strokes=S(o.stroke);f.strokeWeight=o.sw||1;f.strokeAlign="INSIDE";}
 f.primaryAxisAlignItems=o.main||"MIN"; f.counterAxisAlignItems=o.cross||"MIN"; f.clipsContent=false; return f;}
function add(par,...kids){for(const k of kids)par.appendChild(k);return par;}
function fixW(f,w){f.resize(w,Math.max(f.height,1)); if(f.layoutMode==="VERTICAL")f.counterAxisSizingMode="FIXED"; else f.primaryAxisSizingMode="FIXED"; return f;}
function vec(path,col,sw=1.5,name="Trait"){const v=figma.createVector();v.vectorPaths=[{windingRule:"NONE",data:path}];v.strokes=S(col);v.strokeWeight=sw;v.strokeCap="ROUND";v.strokeJoin="ROUND";v.fills=[];v.name=name;return v;}
// dessin libre (cadres sans auto-layout)
function box(p,x,y,w,h,fill,r=0,o={}){const f=figma.createFrame();f.resize(w,h);f.x=x;f.y=y;f.fills=fill?S(fill,o.op):[];f.cornerRadius=r;f.clipsContent=o.clip??true;f.name=o.name||"Bloc";if(o.stroke){f.strokes=S(o.stroke);f.strokeWeight=o.sw||1;f.strokeAlign="INSIDE";if(o.dash)f.dashPattern=o.dash;}p.appendChild(f);return f;}
function rc(p,x,y,w,h,fill,r=0,o={}){const f=figma.createRectangle();f.resize(w,h);f.x=x;f.y=y;f.fills=S(fill,o.op);f.cornerRadius=r;f.name=o.name||"Forme";p.appendChild(f);return f;}
function el(p,x,y,d,fill,o={}){const e=figma.createEllipse();e.resize(d,o.h||d);e.x=x;e.y=y;e.fills=fill?S(fill,o.op):[];if(o.stroke){e.strokes=S(o.stroke);e.strokeWeight=o.sw||1.5;}e.name=o.name||"Rond";p.appendChild(e);return e;}
function tx(p,x,y,t,o={}){const n=T(t,o);n.x=x;n.y=y;p.appendChild(n);return n;}
function pill(label,o={}){const f=AL("HORIZONTAL",{name:"Étiquette — "+label,fill:o.fill||C.white,pad:o.pad||[7,14,7,14],r:999,cross:"CENTER",gap:6,stroke:o.stroke});add(f,T(label,{w:o.w||"Medium",s:o.s||13,c:o.c||C.ink}));return f;}
function at(p,node,x,y){p.appendChild(node);node.x=x;node.y=y;return node;}
function centerX(p,node,y){p.appendChild(node);node.x=Math.round((p.width-node.width)/2);node.y=y;return node;}
function marker(p,x,y,n,d=28){const m=box(p,x,y,d,d,C.blue,999,{name:"Repère "+n,clip:false});const t=T(String(n),{w:"SemiBold",s:d>24?13:12,c:C.white});m.appendChild(t);t.x=Math.round((d-t.width)/2);t.y=Math.round((d-t.height)/2);return m;}
function lines(p,x,y,ws,h=8,gap=14,col=C.grey2){ws.forEach((w,i)=>rc(p,x,y+i*gap,w,h,col,999));}
function browser(p,x,y,w,h,url){const b=box(p,x,y,w,h,C.white,18,{name:"Fenêtre",stroke:C.line});const bar=box(b,0,0,w,40,C.white,0,{name:"Barre"});rc(b,0,40,w,1,C.line);
 [0,1,2].forEach(i=>el(bar,18+i*16,15,10,["#E4E4E0","#E4E4E0","#E4E4E0"][i]));
 if(url){const u=pill(url,{fill:C.grey,s:12,c:C.mute,pad:[5,14,5,14]});at(bar,u,Math.round((w-u.width)/2),7);} return b;}
