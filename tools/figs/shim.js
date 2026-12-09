// Minimal Figma Plugin API shim rendering to DOM, used at build time to turn
// the Figma builder scripts (art_figs.js / ma_lib.js) into static HTML.
(function(){
const STAGE=document.getElementById('stage');
const W={Regular:400,Medium:500,SemiBold:600,Bold:700};
const hex=c=>'#'+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
const css=(p)=>{ if(!p) return null; const o=p.opacity??1; const c=p.color; if(o>=0.999) return hex(c); return `rgba(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)},${+o.toFixed(3)})`; };
class N{
 constructor(type){
  this.type=type; this.children=[]; this.parent=null; this._x=0; this._y=0; this._w=100; this._h=100;
  this.layoutMode='NONE'; this.layoutPositioning='AUTO'; this.primaryAxisSizingMode='AUTO'; this.counterAxisSizingMode='AUTO';
  this._fixW=type!=='TEXT'&&type!=='AL'; this._fixH=type!=='TEXT'&&type!=='AL';
  this.textAutoResize='WIDTH_AND_HEIGHT';
  this.el=document.createElement(type==='VECTOR'?'div':'div'); const s=this.el.style; s.position='absolute'; s.boxSizing='border-box'; s.left='0px'; s.top='0px';
  if(type==='TEXT'){ s.whiteSpace='pre'; s.fontFamily='Geist'; s.fontSize='16px'; s.lineHeight='normal'; s.color='#000'; s.fontWeight=400; }
  if(type==='ELLIPSE') s.borderRadius='50%';
  STAGE.appendChild(this.el); this._apply();
 }
 get isAL(){return this.layoutMode!=='NONE';}
 get inFlow(){return this.parent&&this.parent.isAL&&this.layoutPositioning!=='ABSOLUTE';}
 _apply(){
  const s=this.el.style;
  if(this.inFlow){ s.position='relative'; s.left=''; s.top=''; s.flexShrink='0'; }
  else { s.position='absolute'; s.left=this._x+'px'; s.top=this._y+'px'; }
  // sizing
  if(this.type==='TEXT'){
   if(this.textAutoResize==='WIDTH_AND_HEIGHT'){ s.width=''; s.height=''; s.whiteSpace='pre'; }
   else if(this.textAutoResize==='HEIGHT'){ s.width=this._w+'px'; s.height=''; s.whiteSpace='pre-wrap'; }
   else { s.width=this._w+'px'; s.height=this._h+'px'; s.whiteSpace='pre-wrap'; }
  } else if(this.isAL){
   const hz=this.layoutMode==='HORIZONTAL';
   const fixW=hz?this.primaryAxisSizingMode==='FIXED':this.counterAxisSizingMode==='FIXED';
   const fixH=hz?this.counterAxisSizingMode==='FIXED':this.primaryAxisSizingMode==='FIXED';
   s.width=fixW&&this._sized?this._w+'px':''; s.height=fixH&&this._sized?this._h+'px':'';
   s.display=this.inFlow?'flex':'flex'; s.flexDirection=hz?'row':'column';
  } else { s.width=this._w+'px'; s.height=this._h+'px'; }
  if(this.layoutAlign==='STRETCH'&&this.inFlow){ s.alignSelf='stretch'; const hz=this.parent.layoutMode==='HORIZONTAL'; if(hz) s.height=''; else s.width=''; }
  if(this.layoutGrow===1&&this.inFlow) s.flexGrow='1';
 }
 appendChild(c){ if(c.parent){ const i=c.parent.children.indexOf(c); if(i>=0) c.parent.children.splice(i,1);} c.parent=this; this.children.push(c); this.el.appendChild(c.el); c._apply(); }
 insertChild(i,c){ this.appendChild(c); }
 remove(){ if(this.parent){const i=this.parent.children.indexOf(this); this.parent.children.splice(i,1);} this.el.remove(); }
 resize(w,h){ this._w=w; this._h=h; this._sized=true; if(this.isAL){ this.primaryAxisSizingMode='FIXED'; this.counterAxisSizingMode='FIXED'; } else if(this.type!=='TEXT'){ this._fixW=this._fixH=true; } else if(this.textAutoResize==='WIDTH_AND_HEIGHT'){ this.textAutoResize='HEIGHT'; } this._apply(); }
 resizeWithoutConstraints(w,h){this.resize(w,h);}
 rescale(k){ this._w*=k; this._h*=k; this.el.style.transformOrigin='0 0'; this.el.style.transform=`scale(${k})`; this._apply(); this.el.style.width=this._w/k+'px'; this.el.style.height=this._h/k+'px'; this._outer={w:this._w,h:this._h}; }
 set x(v){this._x=v;this._apply();} get x(){return this._x;}
 set y(v){this._y=v;this._apply();} get y(){return this._y;}
 get width(){ if(this._outer) return this._outer.w; if(this.type!=='TEXT'&&!this.isAL&&this.type!=='VECTOR') return this._w; if(this.type==='VECTOR') return this._bb?this._bb.width:0; return this.el.getBoundingClientRect().width; }
 get height(){ if(this._outer) return this._outer.h; if(this.type!=='TEXT'&&!this.isAL&&this.type!=='VECTOR') return this._h; if(this.type==='VECTOR') return this._bb?this._bb.height:0; return this.el.getBoundingClientRect().height; }
 set name(v){this._name=v;} get name(){return this._name;}
 set fills(ps){ this._fills=ps; const p=(ps||[]).filter(q=>q.visible!==false); const c=p.length?css(p[p.length-1]):null;
  if(this.type==='TEXT') this.el.style.color=c||'transparent';
  else if(this.type==='VECTOR') { this._fill=c; this._svg(); }
  else this.el.style.background=c||''; }
 get fills(){return this._fills||[];}
 set strokes(ps){ this._strokes=ps; this._stroke(); } get strokes(){return this._strokes||[];}
 set strokeWeight(v){ this._sw=v; this._stroke(); } get strokeWeight(){return this._sw??1;}
 set strokeAlign(v){ this._sa=v; this._stroke(); }
 set dashPattern(v){ this._dash=v; this._stroke(); }
 set strokeCap(v){this._cap=v;this._svg();} set strokeJoin(v){this._join=v;this._svg();}
 _stroke(){ if(this.type==='VECTOR'){this._svg();return;} const p=(this._strokes||[]).filter(q=>q.visible!==false); const s=this.el.style; const w=this._sw??1;
  if(!p.length){ s.boxShadow=this._shadow||''; s.border=''; return; }
  const c=css(p[0]);
  if(this._dash&&this._dash.length){ s.border=`${w}px dashed ${c}`; return; }
  if(this.arcData){ s.border=`${w}px solid ${c}`; s.borderRightColor='transparent'; s.borderBottomColor='transparent'; s.transform='rotate(-45deg)'; return; }
  const sh=(this._sa==='OUTSIDE'?`0 0 0 ${w}px ${c}`:`inset 0 0 0 ${w}px ${c}`); s.boxShadow=[sh,this._shadow].filter(Boolean).join(','); }
 set arcData(v){this._arc=v; this._stroke();} get arcData(){return this._arc;}
 set effects(arr){ const sh=[]; for(const e of arr||[]){ if(e.visible===false) continue; if(e.type==='DROP_SHADOW') sh.push(`${e.offset.x}px ${e.offset.y}px ${e.radius}px ${e.spread||0}px ${css({color:e.color,opacity:e.color.a})}`); if(e.type==='LAYER_BLUR') this.el.style.filter=`blur(${e.radius/2}px)`; } this._shadow=sh.join(','); this._stroke(); }
 set cornerRadius(v){ this._r=v; if(this.type!=='ELLIPSE') this.el.style.borderRadius=v?v+'px':''; } get cornerRadius(){return this._r||0;}
 set clipsContent(v){ this._clip=v; this.el.style.overflow=v?'hidden':''; } get clipsContent(){return this._clip;}
 set opacity(v){ this.el.style.opacity=v; }
 set rotation(v){ this.el.style.transformOrigin='0 0'; this.el.style.transform=`rotate(${-v}deg)`; }
 // auto layout props
 set itemSpacing(v){ this.el.style.gap=v+'px'; }
 set paddingTop(v){this.el.style.paddingTop=v+'px';} set paddingRight(v){this.el.style.paddingRight=v+'px';} set paddingBottom(v){this.el.style.paddingBottom=v+'px';} set paddingLeft(v){this.el.style.paddingLeft=v+'px';}
 set primaryAxisAlignItems(v){ this.el.style.justifyContent={MIN:'flex-start',CENTER:'center',MAX:'flex-end',SPACE_BETWEEN:'space-between'}[v]; }
 set counterAxisAlignItems(v){ this.el.style.alignItems={MIN:'flex-start',CENTER:'center',MAX:'flex-end',BASELINE:'baseline'}[v]; }
 set layoutWrap(v){ this.el.style.flexWrap=v==='WRAP'?'wrap':''; } set counterAxisSpacing(v){ this.el.style.rowGap=v+'px'; }
 set overflowDirection(v){} set numberOfFixedChildren(v){} set constraints(v){}
 set primaryAxisSizingMode(v){ this._pasm=v; this._apply&&this.el&&this._apply(); } get primaryAxisSizingMode(){return this._pasm;}
 set counterAxisSizingMode(v){ this._casm=v; this._apply&&this.el&&this._apply(); } get counterAxisSizingMode(){return this._casm;}
 set layoutSizingHorizontal(v){} set layoutSizingVertical(v){}
 set layoutAlign(v){this._la=v; this.el&&this._apply();} get layoutAlign(){return this._la;}
 set layoutGrow(v){this._lg=v; this.el&&this._apply();} get layoutGrow(){return this._lg;}
 set layoutPositioning(v){this._lp=v; this.el&&this._apply();} get layoutPositioning(){return this._lp;}
 set textAutoResize(v){this._tar=v; this.el&&this._apply();} get textAutoResize(){return this._tar;}
 // text
 set fontName(f){ this._font=f; this.el.style.fontFamily=f.family==='Bebas Neue'?"'Bebas Neue'":'Geist'; this.el.style.fontWeight=W[f.style]||400; }
 get fontName(){return this._font;}
 set characters(t){ this._chars=t; this.el.textContent=t; } get characters(){return this._chars;}
 set fontSize(v){ this.el.style.fontSize=v+'px'; }
 set lineHeight(v){ this.el.style.lineHeight=v.unit==='PIXELS'?v.value+'px':(v.unit==='PERCENT'?v.value/100:'normal'); }
 set letterSpacing(v){ this.el.style.letterSpacing=v.unit==='PIXELS'?v.value+'px':(v.value/100)+'em'; }
 set textAlignHorizontal(v){ this.el.style.textAlign=v.toLowerCase(); }
 set textCase(v){ this.el.style.textTransform=v==='UPPER'?'uppercase':''; }
 // vector
 set vectorPaths(v){ this._paths=v; this._svg(); }
 _svg(){ if(this.type!=='VECTOR'||!this._paths) return; const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'); svg.setAttribute('overflow','visible'); svg.style.overflow='visible'; svg.style.position='absolute'; svg.style.left='0'; svg.style.top='0';
  for(const p of this._paths){ const path=document.createElementNS(ns,'path'); path.setAttribute('d',p.data); path.setAttribute('fill',this._fill||'none');
   const st=(this._strokes||[]).filter(q=>q.visible!==false); if(st.length){ path.setAttribute('stroke',css(st[0])); path.setAttribute('stroke-width',this._sw??1); if(this._cap&&this._cap!=='NONE') path.setAttribute('stroke-linecap',this._cap.toLowerCase()); if(this._join) path.setAttribute('stroke-linejoin',this._join.toLowerCase()); }
   svg.appendChild(path); }
  this.el.innerHTML=''; this.el.appendChild(svg);
  try{ const bb=svg.getBBox(); this._bb=bb; svg.setAttribute('width',Math.ceil(bb.x+bb.width)||1); svg.setAttribute('height',Math.ceil(bb.y+bb.height)||1); this.el.style.width='0px'; this.el.style.height='0px'; }catch(e){}
 }
 findAll(){return [];}
}
window.figma={
 createFrame(){ return new N('FRAME'); },
 createRectangle(){ return new N('RECT'); },
 createEllipse(){ return new N('ELLIPSE'); },
 createText(){ return new N('TEXT'); },
 createVector(){ return new N('VECTOR'); },
 createAutoLayout(dir){ const n=new N('AL'); n.layoutMode=dir; n.primaryAxisSizingMode='AUTO'; n.counterAxisSizingMode='AUTO'; n._apply(); return n; },
 mixed:Symbol('mixed')
};
})();
