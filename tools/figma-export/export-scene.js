const R=v=>Math.round(v*10)/10;
const rgba=(c,o)=>{o=(o===undefined?1:o)*(c.a===undefined?1:c.a);const r=Math.round(c.r*255),g=Math.round(c.g*255),b=Math.round(c.b*255);return o>=0.999?'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''):`rgba(${r},${g},${b},${R(o)})`;};
function inv(m){const [[a,b,c],[d,e,f]]=m;const det=a*e-b*d;return [[e/det,-b/det,(b*f-c*e)/det],[-d/det,a/det,(c*d-a*f)/det]];}
function ap(m,x,y){return [m[0][0]*x+m[0][1]*y+m[0][2], m[1][0]*x+m[1][1]*y+m[1][2]];}
function grad(p,w,h){
const iv=inv(p.gradientTransform);
const stops=p.gradientStops.map(s=>`${rgba(s.color,p.opacity)} ${R(s.position*100)}%`).join(',');
if(p.type==='GRADIENT_LINEAR'){
const s=ap(iv,0,0.5), e=ap(iv,1,0.5);
const dx=(e[0]-s[0])*w, dy=(e[1]-s[1])*h;
const ang=Math.atan2(dx,-dy)*180/Math.PI;
const A=ang*Math.PI/180, L=Math.abs(w*Math.sin(A))+Math.abs(h*Math.cos(A));
const len=Math.hypot(dx,dy);
const cx=w/2,cy=h/2, ux=Math.sin(A), uy=-Math.cos(A);
const t0=((s[0]*w-cx)*ux+(s[1]*h-cy)*uy)+L/2;
const st=p.gradientStops.map(sp=>`${rgba(sp.color,p.opacity)} ${R((t0+sp.position*len)/L*100)}%`).join(',');
return `linear-gradient(${R(ang)}deg,${st})`;
}
if(p.type==='GRADIENT_RADIAL'||p.type==='GRADIENT_DIAMOND'){
const c=ap(iv,0.5,0.5), ex=ap(iv,1,0.5), ey=ap(iv,0.5,1);
const rx=Math.hypot((ex[0]-c[0])*w,(ex[1]-c[1])*h), ry=Math.hypot((ey[0]-c[0])*w,(ey[1]-c[1])*h);
return `radial-gradient(${R(rx)}px ${R(ry)}px at ${R(c[0]*100)}% ${R(c[1]*100)}%,${stops})`;
}
return null;
}
function fills(ps,w,h){
if(!ps||ps===figma.mixed||!ps.length) return null;
const vis=ps.filter(p=>p.visible!==false);
if(!vis.length) return null;
const layers=[];
for(const p of vis.slice().reverse()){
if(p.type==='SOLID') layers.push({solid:rgba(p.color,p.opacity)});
else if(p.type.startsWith('GRADIENT')) {const g=grad(p,w,h); if(g) layers.push({g});}
else if(p.type==='IMAGE') layers.push({img:p.imageHash});
}
if(layers.length===1 && layers[0].solid) return layers[0].solid;
return layers.map(l=>l.solid?`linear-gradient(${l.solid},${l.solid})`:l.g||'').filter(Boolean).join(',');
}
function fx(n){
if(!n.effects||!n.effects.length) return null;
const sh=[],o={};
for(const e of n.effects){ if(!e.visible) continue;
if(e.type==='DROP_SHADOW'||e.type==='INNER_SHADOW') sh.push(`${e.type==='INNER_SHADOW'?'inset ':''}${R(e.offset.x)}px ${R(e.offset.y)}px ${R(e.radius)}px ${R(e.spread||0)}px ${rgba(e.color)}`);
else if(e.type==='LAYER_BLUR') o.blur=R(e.radius/2);
else if(e.type==='BACKGROUND_BLUR') o.bblur=R(e.radius/2);
}
if(sh.length) o.sh=sh.join(',');
return Object.keys(o).length?o:null;
}
async function ser(n, isRoot){
if(n.visible===false) return null;
const o={n:n.name, t:n.type==='TEXT'?'T':(n.type==='ELLIPSE'?'E':((n.type==='VECTOR'||n.type==='BOOLEAN_OPERATION'||n.type==='STAR'||n.type==='POLYGON'||n.type==='LINE')?'V':'F'))};
if(!isRoot){o.x=R(n.x);o.y=R(n.y);}
o.w=R(n.width);o.h=R(n.height);
if(n.rotation) o.rot=R(-n.rotation);
if(n.opacity!==undefined && n.opacity<1) o.op=R(n.opacity);
if(o.t==='V'){
try{ const svg=await n.exportAsync({format:'SVG_STRING'}); o.svg=svg.replace(/\n/g,'').replace(/\s+/g,' ').replace(' xmlns="http://www.w3.org/2000/svg"',''); }catch(e){ o.err=e.message; }
const rb=n.absoluteRenderBounds, pb=n.parent&&n.parent.absoluteBoundingBox;
if(rb&&pb&&!isRoot){ o.x=R(rb.x-pb.x); o.y=R(rb.y-pb.y); o.w=R(rb.width); o.h=R(rb.height); }
delete o.rot;
return o;
}
if(o.t==='T'){
const fn=n.fontName===figma.mixed?n.getStyledTextSegments(['fontName'])[0].fontName:n.fontName;
const W={Regular:400,Medium:500,SemiBold:600,Bold:700,Light:300};const tx={c:n.characters,f:fn.family==='Geist'?undefined:fn.family,wt:W[fn.style]||fn.style,s:n.fontSize===figma.mixed?n.getStyledTextSegments(['fontSize'])[0].fontSize:n.fontSize};
const lh=n.lineHeight===figma.mixed?{unit:'AUTO'}:n.lineHeight; if(lh.unit==='PIXELS') tx.lh=R(lh.value); else if(lh.unit==='PERCENT') tx.lh=R(lh.value/100*tx.s);
const ls=n.letterSpacing===figma.mixed?{value:0}:n.letterSpacing; if(ls.value) tx.ls=ls.unit==='PERCENT'?R(ls.value/100*tx.s):R(ls.value);
tx.col=fills(n.fills,n.width,n.height);
if(n.textAlignHorizontal!=='LEFT') tx.al=n.textAlignHorizontal.toLowerCase();
if(n.textCase==='UPPER') tx.up=1;
if(n.textAutoResize==='WIDTH_AND_HEIGHT') tx.nw=1;
try{ const segs=n.getStyledTextSegments(['fills','fontName','fontSize']); if(segs.length>1) tx.segs=segs.map(s=>({a:s.start,b:s.end,col:fills(s.fills,1,1),wt:W[s.fontName.style],s:s.fontSize})); }catch(e){}
o.tx=tx; return o;
}
const bg=fills(n.fills,n.width,n.height); if(bg) o.bg=bg;
const sk=n.strokes&&n.strokes.filter(p=>p.visible!==false); if(sk&&sk.length){ const sw=n.strokeWeight===figma.mixed?{t:n.strokeTopWeight,r:n.strokeRightWeight,b:n.strokeBottomWeight,l:n.strokeLeftWeight}:n.strokeWeight; o.bd={c:sk[0].type==='SOLID'?rgba(sk[0].color,sk[0].opacity):'#e4e4e0',w:sw,al:n.strokeAlign[0]}; }
if(o.t==='E') o.r='50%';
else if(n.cornerRadius===figma.mixed) o.r=[n.topLeftRadius,n.topRightRadius,n.bottomRightRadius,n.bottomLeftRadius].map(R);
else if(n.cornerRadius) o.r=R(n.cornerRadius);
const e=fx(n); if(e) o.fx=e;
if(n.clipsContent) o.clip=1;
if('children' in n && n.children.length){ const k=[]; for(const c of n.children){ const s=await ser(c,false); if(s) k.push(s);} if(k.length) o.k=k; }
return o;
}
function flat(node,path,map,order){ map[path]=node; order.push(path); if(node.k){ const seen={}; node.k.forEach(c=>{ let nm=c.n; seen[nm]=(seen[nm]||0)+1; const key=seen[nm]>1?nm+'#'+seen[nm]:nm; flat(c,path+'/'+key,map,order);}); } }
const PROPS=['x','y','w','h','op','bg','bd','r','fx','rot','svg','tx','clip'];
async function exportDiff(id){
const set=await figma.getNodeByIdAsync(id);
const vars=set.type==='COMPONENT_SET'?set.children:[set];
const out={name:set.name,states:[]};
let baseMap=null,baseIdx={};
for(let i=0;i<vars.length;i++){
const v=vars[i];
const re=(v.reactions||[]).map(r=>{const a=(r.actions||[])[0]||{};return {tr:r.trigger&&r.trigger.type,to:r.trigger&&r.trigger.timeout&&R(r.trigger.timeout),dest:a.destinationId,dur:a.transition&&R(a.transition.duration),ease:a.transition&&a.transition.easing&&a.transition.easing.type,tt:a.transition&&a.transition.type};});
const root=await ser(v,true); root.n='root';
const map={},order=[]; flat(root,'root',map,order);
if(i===0){ baseMap=map; order.forEach((p,j)=>baseIdx[p]=j); out.states.push({id:v.id,name:v.name,re,tree:root}); continue; }
const ch={}, add=[], rem=[];
for(const p of order){
const nd=map[p], b=baseMap[p];
if(!b){ if(!add.find(a=>p.startsWith(a.p+'/'))) add.push({p,parent:baseIdx[p.slice(0,p.lastIndexOf('/'))]??p.slice(0,p.lastIndexOf('/')),node:nd}); continue; }
const d={};
for(const k of PROPS){ if(k==='tx'&&nd.tx&&b.tx){ const td={}; for(const tk of new Set([...Object.keys(nd.tx),...Object.keys(b.tx)])){ if(JSON.stringify(nd.tx[tk])!==JSON.stringify(b.tx[tk])) td[tk]=nd.tx[tk]===undefined?null:nd.tx[tk]; } if(Object.keys(td).length) d.tx=td; continue; }
const a=JSON.stringify(nd[k]), bb=JSON.stringify(b[k]); if(a!==bb) d[k]=nd[k]===undefined?null:nd[k]; }
if(Object.keys(d).length) ch[baseIdx[p]]=d;
}
for(const p of Object.keys(baseMap)) if(!map[p]) rem.push(baseIdx[p]);
out.states.push({id:v.id,name:v.name,re,ch,add,rem});
}
return out;
}

// Utilisation (via le plugin / l’API Figma « use_figma ») :
//   const page = figma.root.children.find(p => p.name === "Kliv - Site V3");
//   await figma.setCurrentPageAsync(page);
//   return JSON.stringify(await exportDiff("<id du composant animé>"));
// puis enregistrer le résultat dans src/scenes/*.json
