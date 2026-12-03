
(()=>{'use strict';
const canvas=document.getElementById('city-canvas'),ctx=canvas&&canvas.getContext&&canvas.getContext('2d');if(!ctx)return;
const levelNode=document.getElementById('level'),levelBadge=document.getElementById('city-level'),hud=document.getElementById('city-hud');
let level=Math.max(1,Number(levelNode?.textContent)||1),yaw=-.62,elev=.58,zoom=1,drag=null,auto=false,raf=0,last=0,W=0,H=0,DPR=1;
const faces=[];const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function face(points,color,order=0){faces.push({points,color,order})}
function box(x,y,z,w,h,d,colors){const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;const p=[[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]];const c=Array.isArray(colors)?colors:[colors,colors,colors,colors,colors,colors];p.forEach((pts,i)=>face(pts,c[i]||c[0]))}
function plane(points,color){face(points,color)}
function cone(x,y,z,r,h,color,sides=7){const rings=[[y,r],[y+h*.46,r*.76],[y+h,r*.06]];for(let j=0;j<rings.length-1;j++){let [y0,r0]=rings[j],[y1,r1]=rings[j+1];for(let i=0;i<sides;i++){let a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides;face([[x+Math.cos(a)*r0,y0,z+Math.sin(a)*r0],[x+Math.cos(b)*r0,y0,z+Math.sin(b)*r0],[x+Math.cos(b)*r1,y1,z+Math.sin(b)*r1],[x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1]],j===0?color:'#398748')}}}
function tree(x,z,size=1){box(x,.48*size,z,.18*size,.96*size,.18*size,['#9a633c','#80502e','#99623b','#80502e','#80502e','#70472c']);cone(x,.8*size,z,.68*size,1.15*size,'#4f9c51',8);cone(x,1.42*size,z,.48*size,.95*size,'#63ad5b',8)}
function lamp(x,z){box(x,1.05,z,.09,.1,.09,'#586271');box(x,.52,z,.07,1.0,.07,['#87929a','#6d7880','#7e8991','#6d7880','#69747c','#68737b']);box(x,1.1,z,.42,.14,.30,'#f8dc8d');}
function planeRect(x,z,w,d,y,color){plane([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],color)}
function makeTown(){faces.length=0;
  box(0,-.25,0,18,.5,18,['#86bd75','#72aa61','#83bb72','#72aa61','#71a55e','#76ad65']);
  // ruas, calçadas e faixas são planos reais no espaço 3D
  planeRect(0,.2,18,2.35,.012,'#606975');planeRect(0,1.53,18, .40,.022,'#c7c4b9');planeRect(0,-1.13,18,.40,.022,'#c7c4b9');
  for(let x=-8.4;x<8.5;x+=2.15)planeRect(x,.2,.98,.10,.032,'#f6e6a8');
  planeRect(-6.7,-.2,2.0,18,.014,'#646d77');planeRect(-5.55,-.2,.36,18,.023,'#c7c4b9');planeRect(-7.85,-.2,.36,18,.023,'#c7c4b9');
  for(let z=-8.3;z<8.4;z+=2.15)planeRect(-6.7,z,.10,.98,.034,'#f6e6a8');
  // lotes e construções surgem conforme a loja evolui
  const lots=[[-5.6,-5.8],[4.7,-5.8],[-5.6,-1.0],[4.7,-1.0],[-5.6,5.9],[4.7,5.9],[-1.7,-6.3],[1.8,-6.3],[1.8,6.4]];
  const count=Math.min(lots.length,Math.floor((level-1)/2));
  for(let i=0;i<count;i++){const [x,z]=lots[i],h=1.55+((i+Math.floor(level/4))%3)*.38+Math.floor(level/9)*.15,w=1.75,d=1.7;box(x,h/2,z,w,h,d,['#e9bc8c','#f1d4a9','#bd806e','#a95f57','#9d6d59','#c18a68']);box(x,h+.12,z,1.92,.20,1.86,'#8c5546');
    for(let floor=0;floor<Math.max(1,Math.floor(h/1.15));floor++)for(let side=0;side<2;side++)box(x-.48+side*.96,.55+floor*1.03,z+.861,.34,.42,.045,'#9fd9e8');box(x,.43,z+.89,.38,.86,.08,'#6c554a');}
  // restaurante evolui em dimensões, pavimentos, fachada, toldo e detalhes a cada melhoria
  const floors=1+Math.floor((level-1)/5),rw=3.5+Math.min(level-1,15)*.085,rd=3.05+Math.floor((level-1)/5)*.10,rh=2.35+(floors-1)*1.28+((level-1)%5)*.045,rz=-.65,front=rz+rd/2;
  const palettes=[['#e99861','#f8c889','#b44f45','#f7e1a7'],['#df8d51','#f5c174','#a83f3b','#fff0b0'],['#df7864','#f4b47f','#913b58','#f6eab4'],['#d99b52','#f4d28b','#79543e','#fff2bc']];const pal=palettes[Math.floor((level-1)/5)%palettes.length];
  box(0,rh/2,rz,rw,rh,rd,[pal[1],pal[0],pal[1],pal[0],pal[0],pal[1]]);box(0,rh+.13,rz,rw+.23,.26,rd+.22,['#704853','#704853','#704853','#704853','#704853','#805a50']);
  // vitrines e porta
  box(-.68,.88,front+.035,.90,1.10,.07,'#91d6df');box(.68,.88,front+.035,.90,1.10,.07,'#91d6df');box(0,.78,front+.075,.62,1.52,.14,'#875644');box(.17,.78,front+.16,.25,1.2,.035,'#9bdde4');box(.48,.79,front+.18,.06,.08,.035,'#f4d875');
  // janelas superiores aumentam junto aos pavimentos
  for(let f=1;f<floors;f++){const yy=1.02+f*1.28;for(const xx of [-.75,.75]){box(xx,yy,front+.035,.62,.65,.07,'#9adce7');box(xx,yy+.02,front+.08,.055,.68,.035,'#f7e6b4');box(xx,yy,front+.082,.66,.045,.035,'#f7e6b4');}}
  // letreiro destacado (legível e acompanha a rotação)
  box(0,rh-.38,front+.18,Math.min(rw-.36,3.85),.60,.20,pal[2]);
  // toldo ganha corpo, faixas e suporte
  if(level>=2){box(0,1.70,front+.28,rw*.83,.20,.66,'#f4ead1');const stripes=Math.min(8,2+Math.floor(level/2));for(let i=0;i<stripes;i++){let ax=-rw*.39+(rw*.78)*(i/Math.max(1,stripes-1));box(ax,1.7,front+.62,rw*.11,.22,.06,i%2?'#d94d45':'#f3d27e');}}
  // floreiras: uma nova decoração por nível até completar a fachada
  const pots=Math.min(level,9);for(let i=0;i<pots;i++){const px=-rw*.40+(rw*.80)*((i+.5)/pots);box(px,.25,front+.14,Math.min(.34,rw*.09),.16,.28,'#ae694a');box(px,.39,front+.17,.20,.18,.16,['#4b9b53','#5aad61','#77ba59'][i%3]);}
  // detalhes do telhado aparecem de forma progressiva
  const roofBits=Math.max(0,Math.min(6,level-7));for(let i=0;i<roofBits;i++){const xx=-rw*.34+(rw*.68)*(i/Math.max(1,roofBits-1));box(xx,rh+.31,rz,.30,.13,.68,i%2?'#5596b5':'#4388ad');}
  if(level>=4){box(-rw*.43,.20,front+.95,.60,.22,.48,'#aa6746');box(-rw*.43,.48,front+.95,.06,.38,.06,'#79553b');box(-rw*.43,.48,front+.95,.06,.38,.06,'#79553b');box(rw*.43,.20,front+.95,.60,.22,.48,'#aa6746');box(rw*.43,.48,front+.95,.06,.38,.06,'#79553b');tree(-rw*.43,front+1.0,.55);tree(rw*.43,front+1.0,.55);}
  if(level>=8)box(0,rh+.60,rz,.70,.46,.66,['#b9d8dd','#f4d479','#a9d2db','#9abfc9','#829ca6','#aac9d0']);
  if(level>=12){for(let i=0;i<Math.min(4,Math.floor((level-10)/2));i++)box(-.6+i*.4,rh+.89,rz,.15,.28,.15,'#de6652');}
  // praça, árvores e postes também se espalham pela cidade conforme sobe de nível
  tree(-3.8,4.7,.86);tree(3.8,4.7,.86);if(level>=3)tree(-8,3.0,.72);if(level>=5)tree(7.5,-3.9,.74);if(level>=7){tree(-8,-5,.8);tree(8,5,.8)}if(level>=10){tree(2.8,-7.3,.72);tree(-3.7,7.3,.7)}
  lamp(-3.0,2.8);lamp(3.0,2.8);if(level>=6){lamp(-8.1,0);lamp(7.9,0)}
  if(level>=6){planeRect(0,4.7,1.55,1.05,.035,'#85c3d1');for(let i=0;i<4;i++)box((i%2?1:-1)*.85,.38,4.2+(i>1?.9:0),.20,.48,.20,'#a87d56')}
}
function project(p){const [x,y,z]=p,xx=x*Math.cos(yaw)+z*Math.sin(yaw),dd=-x*Math.sin(yaw)+z*Math.cos(yaw),sy=y*Math.cos(elev)-dd*Math.sin(elev),dep=y*Math.sin(elev)+dd*Math.cos(elev),s=Math.min(W/19,H/16.5)*zoom;return{x:W*.5+xx*s,y:H*.58-sy*s,dep}}
function draw(){if(!ctx||!W||!H)return;makeTown();ctx.clearRect(0,0,W,H);faces.sort((a,b)=>{const da=a.points.reduce((n,p)=>n+project(p).dep,0)/a.points.length,db=b.points.reduce((n,p)=>n+project(p).dep,0)/b.points.length;return db-da||a.order-b.order});for(const f of faces){const pts=f.points.map(project);ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='rgba(53,61,65,.15)';ctx.lineWidth=Math.max(1,DPR*.7);ctx.stroke()}
  // texto 2D no letreiro, projetado no mesmo ponto da fachada
  const floorsNow=1+Math.floor((level-1)/5),h=2.35+(floorsNow-1)*1.28+((level-1)%5)*.045,d=3.05+Math.floor((level-1)/5)*.10,z=-.65,pt=project([0,h-.38,z+d/2+.30]);const scale=Math.min(W/19,H/16.5)*zoom;ctx.save();ctx.translate(pt.x,pt.y);ctx.fillStyle='#fff8e2';ctx.font=`900 ${clamp(scale*.30,8,16)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('RESTAURANTE',0,0,scale*3.5);ctx.restore();
}
function resize(){const r=canvas.getBoundingClientRect();if(r.width<5||r.height<5)return;DPR=Math.min(window.devicePixelRatio||1,1.5);W=r.width;H=r.height;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);draw()}
function renderLevel(next){level=clamp(Number(next)||1,1,20);levelBadge.textContent='Nível '+level;hud.textContent='Restaurante · nível '+level;draw()}
new MutationObserver(()=>{const n=Number(levelNode.textContent);if(n&&n!==level)renderLevel(n)}).observe(levelNode,{childList:true,characterData:true,subtree:true});
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);auto=false;updateAuto()});canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.009;elev=clamp(elev+(e.clientY-drag.y)*.006,.2,1.15);drag.x=e.clientX;drag.y=e.clientY;draw()});canvas.addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom+(e.deltaY<0?.08:-.08),.78,1.45);draw()},{passive:false});
document.getElementById('city-left').onclick=()=>{yaw-=.42;draw()};document.getElementById('city-right').onclick=()=>{yaw+=.42;draw()};document.getElementById('city-reset').onclick=()=>{yaw=-.62;elev=.58;zoom=1;draw()};function updateAuto(){const b=document.getElementById('city-auto');b.setAttribute('aria-pressed',String(auto));b.textContent='Giro automático: '+(auto?'ligado':'desligado');if(auto&&!raf)raf=requestAnimationFrame(tick);if(!auto&&raf){cancelAnimationFrame(raf);raf=0}}
document.getElementById('city-auto').onclick=()=>{auto=!auto;updateAuto()};function tick(t){raf=0;if(auto){if(last)yaw+=(t-last)*.00016;last=t;draw();raf=requestAnimationFrame(tick)}else last=0}
new ResizeObserver(resize).observe(canvas);window.addEventListener('resize',resize,{passive:true});renderLevel(level);resize();
})();
