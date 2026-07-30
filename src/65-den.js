/* ============================================================
   JIMOTHY'S DEN

   The den is a destination beside the two chapters, never Chapter Three.
   Empty space is intentional: an object appears only after Jimothy earns it.
   ============================================================ */
const DEN_STORY_ITEMS=[
  {id:'ferry-ticket',label:'The ferry ticket',note:'The accidental crossing that started everything.'},
  {id:'ferry-mms',label:'Ferry-dispenser M&M\u2019s',note:'A bright packet saved from the passenger-cabin dispenser.'},
  {id:'frog-rock-postcard',label:'The Frog Rock postcard',note:'A tiny postcard of the island\u2019s green, red-lipped landmark.'},
  {id:'blackberry-leaf-print',label:'Pressed blackberry leaf',note:'Pressed flat after Jimothy left two unmistakably purple pawprints.'},
  {id:'after-rain-treasure-tin',label:'The after-the-rain treasure tin',note:'Six pocket finds and four remembered moments from the gardens down to the ferry horn.'},
  {id:'nancy-bread-plate',label:'Bread and butter',note:'A thick piece of bread, a melting pat of butter, and a trail of crumbs.'},
  {id:'portland-ticket',label:'The Trail Blazers ticket',note:'A courtside 1998 souvenir that reminds Jimothy of meeting Nancy.'},
  {id:'tractor-toy',label:'The tiny tractor',note:'A pocket-sized reminder of a very big ride.'},
  {id:'dreidel',label:'The tractor driver\u2019s dreidel',note:'A small wooden dreidel given to Jimothy before their ride through the forest.'},
  {id:'halloween-pumpkin',label:'The carved pumpkin',note:'The little cat-faced pumpkin from the beach-house table.'},
  {id:'straw-hat-ribbon',label:'The straw-hat ribbon',note:'It still smells faintly of salt water and oar wood.'},
  {id:'fay-shells',label:'Shells from Fay Bainbridge',note:'The prettiest handful from the driftwood beach.'},
  {id:'fay-clams',label:'The Fay clams',note:'Three heavy local clam shells: charcoal, sand, and tide-grey.'},
  {id:'hermit-old-shell',label:'The hermit crab\u2019s old shell',note:'Too small for its first owner, but just right for Jimothy\u2019s shelf.'},
  {id:'eagle-feather',label:'The eagle feather',note:'Found below the viewpoint, never taken from the nest.'},
  {id:'seal-portrait',label:'The seal portrait',note:'An extremely dignified portrait of an extremely sealy seal.'}
];
const DEN_BACK={x:18,y:18,w:116,h:42};

function denCount(kind){ return DenSave.count(kind); }
function denHas(id){ return DenSave.has(id); }
function denDecorations(){
  const out=[];
  const silver=denCount('silverDollar'), glass=denCount('seaGlass'), caps=denCount('bottleCap');
  if(silver) out.push({id:'silver-dollars',label:`Silver dollars \u00b7 ${silver}`,note:'Rare island treasure, counted once even when Jimothy retraces his paws.'});
  if(glass) out.push({id:'sea-glass',label:`Sea glass \u00b7 ${glass}`,note:'Soft-edged pieces of Puget Sound light.'});
  if(caps) out.push({id:'bottle-caps',label:`Bottle caps \u00b7 ${caps}`,note:'Arranged according to a system known only to Jimothy.'});
  for(const item of DEN_STORY_ITEMS) if(denHas(item.id)) out.push(item);
  return out;
}
function enterDen(){
  G.state='den'; G.denSel=0; G.denNoteT=0; G.denHits=[];
  G.bannerT=0; G.callT=0; G.says.length=0;
  Sfx.start(); syncMute(); Sfx.motif(true);
}
function leaveDen(){
  G.menuSel=2; G.state='menu'; G.denNoteT=0;
  Input.jumpPressed=false; Input.click=false; Input.down=false;
}
function denHit(px,py){
  if(px>DEN_BACK.x&&px<DEN_BACK.x+DEN_BACK.w&&py>DEN_BACK.y&&py<DEN_BACK.y+DEN_BACK.h) return -2;
  for(let i=0;i<G.denHits.length;i++){
    const h=G.denHits[i];
    if(px>h.x&&px<h.x+h.w&&py>h.y&&py<h.y+h.h) return i;
  }
  return -1;
}
function denTag(id,x,y,w,h){
  const index=denDecorations().findIndex(item=>item.id===id);
  if(index>=0) G.denHits.push({x,y,w,h,index});
}

function drawDenMenuCard(c,sel,t){
  ctx.save();
  if(sel) ctx.translate(0,-2);
  ctx.save(); ctx.globalAlpha=.18; ctx.fillStyle=C.ink;
  inkRectPath(ctx,c.x+4,c.y+6,c.w,c.h,4,1,5); ctx.fill(); ctx.restore();
  inkRect(ctx,c.x,c.y,c.w,c.h,37,C.paper,C.ink,sel?3.1:2,1,6);
  ctx.save(); ctx.translate(c.x+38,c.y+c.h/2+2); ctx.scale(.38,.38);
  drawJimothy(ctx,{state:'idle',animT:t,facing:-1,squash:1,stretch:1,chargeT:0,vx:0,vy:0,
    blink:0,hasBag:false,hidden:false,invuln:0,wet:0}); ctx.restore();
  ctx.fillStyle=C.ink; ctx.textAlign='left';
  ctx.font='bold 18px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('Visit Jimothy\u2019s Den',c.x+68,c.y+c.h/2-1);
  ctx.font='italic 12px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=.66;
  ctx.fillText('keepsakes earned on his adventures',c.x+68,c.y+c.h/2+17);
  if(sel){
    ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.globalAlpha=.48+Math.sin(t*4)*.28;
    inkRectPath(ctx,c.x-6,c.y-6,c.w+12,c.h+12,9,1,7); ctx.stroke();
  }
  ctx.restore();
}

function drawDenFerryTicket(x,y){
  const g=ctx; g.save(); g.translate(x,y); g.rotate(-.035);
  g.shadowColor='rgba(47,39,32,.18)'; g.shadowBlur=4; g.shadowOffsetY=3;
  g.fillStyle='#e9e0c9'; g.strokeStyle=C.ink; g.lineWidth=1.5;
  g.beginPath(); g.moveTo(-45,-21); g.lineTo(45,-21); g.lineTo(45,-7);
  g.quadraticCurveTo(39,-4,45,0); g.lineTo(45,21); g.lineTo(-45,21);
  g.lineTo(-45,5); g.quadraticCurveTo(-39,1,-45,-3); g.closePath(); g.fill(); g.stroke();
  g.shadowColor='transparent';
  g.setLineDash([2,2]); g.globalAlpha=.45; g.beginPath(); g.moveTo(28,-19); g.lineTo(28,19); g.stroke(); g.setLineDash([]);
  g.fillStyle='#54786f'; g.fillRect(-42,-18,67,5);
  g.fillStyle=C.ink; g.textAlign='left'; g.font='bold 8px Georgia';
  g.fillText('SEATTLE',-39,-4); g.fillText('BAINBRIDGE',-39,7);
  g.font='7px Georgia'; g.fillText('ONE RACCOON',-39,16);
  g.textAlign='center'; g.font='bold 17px Georgia'; g.fillText('\u2192',35,7);
  g.restore();
}
function drawDenFrogPostcard(x,y){
  const g=ctx; g.save(); g.translate(x,y); g.rotate(-.045);
  g.shadowColor='rgba(47,39,32,.20)'; g.shadowBlur=4; g.shadowOffsetY=3;
  inkRect(g,-35,-24,70,48,17,'#e9e2cd',C.ink,1.5,.65,3);
  g.shadowColor='transparent';
  /* A miniature painted boulder, deliberately irregular rather than a frog
     icon: green rock, huge eyes, red lips and the lolling tongue. */
  g.fillStyle='#6f9a61'; g.strokeStyle=C.ink; g.lineWidth=1.1;
  g.beginPath(); g.moveTo(-29,12); g.quadraticCurveTo(-30,-9,-18,-13);
  g.quadraticCurveTo(-5,-19,5,-10); g.quadraticCurveTo(13,-1,10,13);
  g.closePath(); g.fill(); g.stroke();
  for(const ex of [-16,-7]){
    g.fillStyle='#f1ead8'; g.beginPath(); g.arc(ex,-10,4,0,6.3); g.fill(); g.stroke();
    g.fillStyle=C.ink; g.beginPath(); g.arc(ex+.4,-9.8,1.5,0,6.3); g.fill();
  }
  g.strokeStyle='#a84136'; g.lineWidth=4; g.lineCap='round';
  g.beginPath(); g.moveTo(-21,1); g.quadraticCurveTo(-10,8,4,1); g.stroke();
  g.lineWidth=3; g.beginPath(); g.moveTo(-8,5); g.quadraticCurveTo(-2,14,7,16); g.stroke();
  g.fillStyle=C.ink; g.textAlign='center'; g.font='bold 7px Georgia';
  g.fillText('FROG ROCK',22,-8);
  g.font='italic 5px Georgia'; g.globalAlpha=.7;
  g.fillText('Bainbridge',22,2); g.fillText('Island',22,9);
  g.restore();
}
function drawDenBlackberryLeaf(x,y){
  const g=ctx; g.save(); g.translate(x,y); g.rotate(.025);
  g.shadowColor='rgba(47,39,32,.18)'; g.shadowBlur=4; g.shadowOffsetY=3;
  inkRect(g,-31,-39,62,78,19,'#dfd5bd',C.ink,1.5,.65,3);
  g.shadowColor='transparent';
  inkRect(g,-26,-34,52,68,11,'#eee7d5','#857867',.8,.35,2);
  /* The pressed cane and five toothed leaflets retain their real fan shape. */
  g.strokeStyle='#6d5944'; g.lineWidth=1.1; g.lineCap='round';
  g.beginPath(); g.moveTo(-9,29); g.quadraticCurveTo(-2,7,1,-24); g.stroke();
  const leaves=[[-7,10,-.75,13,7],[8,8,.72,13,7],[-10,-5,-.88,14,8],
                [10,-8,.82,14,8],[1,-20,-.08,15,8]];
  for(let i=0;i<leaves.length;i++){
    const [lx,ly,a,rx,ry]=leaves[i]; g.save(); g.translate(lx,ly); g.rotate(a);
    g.fillStyle=i%2?'#677756':'#71805b'; g.globalAlpha=.82;
    g.beginPath(); g.moveTo(0,ry); g.bezierCurveTo(-rx,-1,-rx*.55,-ry,0,-ry);
    g.bezierCurveTo(rx*.55,-ry,rx,-1,0,ry); g.fill();
    g.globalAlpha=.55; g.strokeStyle='#44533b'; g.lineWidth=.8; g.stroke();
    g.beginPath(); g.moveTo(0,ry-2); g.lineTo(0,-ry+2); g.stroke(); g.restore();
  }
  const paw=(px,py,s,a)=>{
    g.save(); g.translate(px,py); g.rotate(a); g.fillStyle='#74406f'; g.globalAlpha=.78;
    g.beginPath(); g.ellipse(0,3*s,3.4*s,4.2*s,0,0,6.3); g.fill();
    for(const q of [[-3,-2],[-1,-4],[1.5,-4.3],[3.5,-2.2]]){
      g.beginPath(); g.ellipse(q[0]*s,q[1]*s,1.35*s,1.7*s,0,0,6.3); g.fill();
    }
    g.restore();
  };
  paw(-13,23,.82,-.22); paw(9,16,.72,.18);
  g.restore();
}
function drawDenAfterRainTin(x,y){
  const g=ctx; g.save(); g.translate(x,y); g.rotate(-.025);
  g.fillStyle='rgba(47,39,32,.18)'; g.beginPath(); g.ellipse(2,15,45,9,0,0,6.3); g.fill();
  g.fillStyle='#6d8f7d'; g.strokeStyle=C.ink; g.lineWidth=1.8;
  g.beginPath(); g.roundRect?g.roundRect(-42,-25,84,42,7):g.rect(-42,-25,84,42); g.fill(); g.stroke();
  g.fillStyle='#88aa95'; g.beginPath(); g.roundRect?g.roundRect(-44,-30,88,17,6):g.rect(-44,-30,88,17);
  g.fill(); g.stroke();
  g.strokeStyle='#c7ded0'; g.lineWidth=1; g.globalAlpha=.7;
  g.beginPath(); g.moveTo(-35,-23); g.lineTo(34,-23); g.stroke(); g.globalAlpha=1;
  /* The collection is suggested, not inventoried: berry stain, maple wing,
     acorn cap, orange button, rain pebble, and a pale empty molt. */
  g.fillStyle='#625397'; g.globalAlpha=.72;
  for(const q of [[-29,-6],[-22,-3],[-26,3]]){ g.beginPath(); g.arc(q[0],q[1],4,0,6.3); g.fill(); }
  g.globalAlpha=1;
  g.strokeStyle='#6b5233'; g.lineWidth=1.2; g.beginPath(); g.moveTo(-8,7); g.lineTo(-5,-9); g.stroke();
  g.fillStyle='#d8a653'; g.beginPath(); g.ellipse(-1,-5,9,4,-.55,0,6.3); g.fill(); g.stroke();
  g.fillStyle='#8b653c'; g.beginPath(); g.arc(12,-2,7,Math.PI,0); g.lineTo(5,-2); g.fill(); g.stroke();
  inkEllipse(g,27,-2,5.5,5.5,2,'#d9772e',C.ink,1);
  inkEllipse(g,12,10,8,4,3,'#71818a',C.ink,1);
  g.fillStyle='#d7c9ad'; g.beginPath(); g.moveTo(24,9); g.quadraticCurveTo(31,3,37,9);
  g.quadraticCurveTo(31,14,24,9); g.fill(); g.stroke();
  g.restore();
}
function drawDenMms(x,y){
  const g=ctx; g.save(); g.translate(x,y); g.rotate(.035);
  g.shadowColor='rgba(47,39,32,.20)'; g.shadowBlur=4; g.shadowOffsetY=3;
  g.fillStyle='#d6ae35'; g.strokeStyle=C.ink; g.lineWidth=1.5;
  g.beginPath(); g.moveTo(-25,-31); g.lineTo(23,-30); g.lineTo(26,28);
  g.lineTo(19,33); g.lineTo(-21,32); g.lineTo(-26,27); g.closePath(); g.fill(); g.stroke();
  g.shadowColor='transparent';
  g.strokeStyle='#8d762b'; g.lineWidth=.9; g.globalAlpha=.7;
  for(const yy of [-27,28]) for(let xx=-19;xx<=17;xx+=7){
    g.beginPath(); g.moveTo(xx,yy); g.lineTo(xx+3,yy+3); g.stroke();
  }
  const candies=[[-14,-12,'#b84735'],[13,-15,'#537aa0'],[-16,17,'#5f8a50'],
                 [15,14,'#b46b32'],[2,23,'#8f4e38']];
  for(const [cx,cy,col] of candies){
    g.fillStyle=col; g.globalAlpha=1; g.beginPath(); g.arc(cx,cy,5,0,6.3); g.fill();
    g.strokeStyle=C.ink; g.lineWidth=.7; g.stroke();
    g.fillStyle='#eee4ce'; g.textAlign='center'; g.font='bold 5px Georgia'; g.fillText('m',cx,cy+2);
  }
  g.fillStyle='#5a392d'; g.strokeStyle='#eee4ce'; g.lineWidth=1.2; g.globalAlpha=1;
  g.font='bold 15px Georgia'; g.textAlign='center'; g.strokeText('m&m',0,6); g.fillText('m&m',0,6);
  g.font='bold 5px Georgia'; g.fillStyle=C.ink; g.fillText('FERRY SNACK',0,-21);
  g.restore();
}
function drawDenBreadPlate(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.fillStyle='rgba(48,39,31,.16)'; g.beginPath(); g.ellipse(2,7,43,9,0,0,6.3); g.fill();
  g.fillStyle='#e9e1d1'; g.strokeStyle=C.ink; g.lineWidth=1.5;
  g.beginPath(); g.ellipse(0,0,40,11,0,0,6.3); g.fill(); g.stroke();
  g.strokeStyle='#9d8d77'; g.lineWidth=.8; g.beginPath(); g.ellipse(0,-1,32,7,0,0,6.3); g.stroke();
  g.save(); g.translate(-2,-7); g.rotate(-.10);
  /* a proper thick hand-cut slice: dark crust, pale crumb and a soft top */
  g.fillStyle='#a66d35'; g.strokeStyle=C.ink; g.lineWidth=1.4;
  g.beginPath(); g.moveTo(-24,7); g.lineTo(-22,-6); g.bezierCurveTo(-17,-16,-7,-17,-2,-12);
  g.bezierCurveTo(4,-18,17,-15,20,-7); g.lineTo(21,8); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#dcc28d'; g.beginPath(); g.moveTo(-19,4); g.lineTo(-18,-5);
  g.bezierCurveTo(-14,-12,-7,-12,-2,-8); g.bezierCurveTo(4,-13,13,-11,16,-5);
  g.lineTo(17,5); g.closePath(); g.fill();
  g.fillStyle='#f2d95f'; g.strokeStyle='#a97926'; g.lineWidth=.8;
  g.beginPath(); g.moveTo(-8,-7); g.quadraticCurveTo(1,-11,8,-6);
  g.quadraticCurveTo(10,-1,4,2); g.quadraticCurveTo(-4,1,-10,-2); g.closePath(); g.fill(); g.stroke();
  /* the butter melts into a shiny trail instead of reading as a yellow coin */
  g.globalAlpha=.55; g.fillStyle='#f8e88a';
  g.beginPath(); g.moveTo(5,0); g.quadraticCurveTo(11,2,12,6); g.lineTo(4,6); g.closePath(); g.fill();
  g.globalAlpha=.36; g.fillStyle=C.ink;
  for(const p of [[-13,-4],[-7,1],[12,-3],[1,5]]){ g.beginPath(); g.arc(p[0],p[1],.7,0,6.3); g.fill(); }
  g.restore();
  g.fillStyle='#b88b54'; for(const p of [[-29,2],[-23,6],[25,4]]){ g.beginPath(); g.arc(p[0],p[1],1.2,0,6.3); g.fill(); }
  g.restore();
}
function drawDenPortlandTicket(x,y){
  const g=ctx; g.save(); g.translate(x,y); g.rotate(.025);
  g.shadowColor='rgba(43,35,31,.22)'; g.shadowBlur=5; g.shadowOffsetY=3;
  g.fillStyle='#eeeae2'; g.strokeStyle=C.ink; g.lineWidth=1.5;
  g.beginPath(); g.moveTo(-27,-47); g.lineTo(27,-47); g.lineTo(27,47); g.lineTo(-27,47); g.closePath(); g.fill(); g.stroke();
  g.shadowColor='transparent'; g.fillStyle='#9c5b8f'; g.fillRect(-25,-31,50,9);
  g.fillStyle=C.ink; g.textAlign='left'; g.font='bold 6px Arial';
  g.fillText('DECEMBER 18, 1998',-23,-39); g.fillText('COURTSIDE',-23,-33);
  g.fillText('ENTRY   SEC.  ROW  SEAT',-23,-24); g.font='bold 8px Arial'; g.fillText('N.       111    1     21',-23,-14);
  /* simplified red-and-black Portland pinwheel and ticket portrait */
  g.save(); g.translate(0,10); g.rotate(-.22); g.lineWidth=3.2; g.lineCap='round';
  for(let i=0;i<5;i++){ const yy=-13+i*5;
    g.strokeStyle='#ad2d36'; g.beginPath(); g.moveTo(-15,yy+5); g.quadraticCurveTo(-4,yy-4,7,yy+3); g.stroke();
    g.strokeStyle='#282725'; g.beginPath(); g.moveTo(15,yy-2); g.quadraticCurveTo(5,yy+7,-6,yy); g.stroke();
  } g.restore();
  g.fillStyle='#ad2d36'; g.font='bold 9px Arial'; g.textAlign='center'; g.fillText('TRAIL BLAZERS',0,39);
  g.restore();
}
function drawDenDreidel(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.fillStyle='rgba(48,39,31,.16)'; g.beginPath(); g.ellipse(0,11,21,5,0,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.5; g.fillStyle='#8d6843';
  g.beginPath(); g.moveTo(-5,-27); g.lineTo(6,-27); g.lineTo(7,-13); g.lineTo(15,-8);
  g.lineTo(11,6); g.lineTo(0,15); g.lineTo(-12,6); g.lineTo(-15,-8); g.lineTo(-6,-13); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#bd8e55'; g.beginPath(); g.moveTo(-12,-7); g.lineTo(0,-12); g.lineTo(1,12);
  g.lineTo(-10,5); g.closePath(); g.fill();
  g.fillStyle='#735038'; g.beginPath(); g.moveTo(0,-12); g.lineTo(13,-7); g.lineTo(10,5); g.lineTo(1,12); g.closePath(); g.fill();
  g.strokeStyle=C.ink; g.globalAlpha=.38; g.beginPath(); g.moveTo(0,-12); g.lineTo(1,12); g.stroke(); g.globalAlpha=1;
  g.fillStyle='#efe4c9'; g.font='bold 14px "Times New Roman",serif'; g.textAlign='center'; g.fillText('\u05d2',-5,3);
  g.restore();
}
function drawDenPumpkin(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.shadowColor='rgba(239,153,45,.5)'; g.shadowBlur=12;
  g.fillStyle='#d77a2d'; g.strokeStyle=C.ink; g.lineWidth=1.5;
  g.beginPath(); g.moveTo(0,-24); g.bezierCurveTo(-18,-27,-27,-13,-24,3);
  g.bezierCurveTo(-22,18,-8,23,0,20); g.bezierCurveTo(10,24,24,16,25,2);
  g.bezierCurveTo(27,-13,17,-27,0,-24); g.closePath(); g.fill(); g.stroke();
  g.shadowColor='transparent'; g.strokeStyle='#9f4f25'; g.lineWidth=1;
  for(const x2 of [-12,-5,6,13]){ g.beginPath(); g.moveTo(x2,-20); g.quadraticCurveTo(x2+(x2<0?-4:4),1,x2,17); g.stroke(); }
  g.fillStyle='#625237'; g.beginPath(); g.moveTo(-3,-23); g.lineTo(-1,-33); g.lineTo(5,-31); g.lineTo(5,-22); g.closePath(); g.fill();
  /* the cat face from the house table, visibly cut through and glowing */
  g.fillStyle='#ffd56a'; g.shadowColor='#ffd56a'; g.shadowBlur=8;
  g.beginPath(); g.moveTo(-16,-6); g.lineTo(-11,-14); g.lineTo(-5,-5); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(5,-5); g.lineTo(11,-14); g.lineTo(16,-6); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-14,5); g.quadraticCurveTo(0,15,14,5);
  g.lineTo(10,12); g.quadraticCurveTo(0,19,-10,12); g.closePath(); g.fill();
  g.shadowColor='transparent'; g.restore();
}
function drawDenClamPail(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.fillStyle='rgba(48,39,31,.16)'; g.beginPath(); g.ellipse(0,10,34,7,0,0,6.3); g.fill();
  g.fillStyle='#d6b91f'; g.strokeStyle=C.ink; g.lineWidth=1.4;
  g.beginPath(); g.moveTo(-29,-2); g.lineTo(-24,12); g.quadraticCurveTo(0,18,24,12); g.lineTo(29,-2); g.closePath(); g.fill(); g.stroke();
  const shells=[[-12,-8,18,24,-.28,'#444b49'],[5,-9,16,26,.18,'#b29a6e'],[18,-5,14,22,.40,'#c9b88f']];
  for(const s of shells){
    g.save(); g.translate(s[0],s[1]); g.rotate(s[4]); g.fillStyle=s[5]; g.strokeStyle=C.ink; g.lineWidth=1.2;
    g.beginPath(); g.moveTo(0,-s[3]/2); g.bezierCurveTo(s[2]*.65,-s[3]*.32,s[2]*.62,s[3]*.36,0,s[3]/2);
    g.bezierCurveTo(-s[2]*.62,s[3]*.36,-s[2]*.65,-s[3]*.32,0,-s[3]/2); g.fill(); g.stroke();
    g.globalAlpha=.36; g.lineWidth=.7; for(let i=-2;i<=2;i++){ g.beginPath(); g.moveTo(i*2,-s[3]*.35); g.quadraticCurveTo(i*4,0,i*2,s[3]*.38); g.stroke(); }
    g.restore();
  }
  g.strokeStyle='#846f28'; g.lineWidth=1.2; g.beginPath(); g.arc(0,-1,34,Math.PI,0); g.stroke();
  g.restore();
}
function drawDenOldHermitShell(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.fillStyle='rgba(48,39,31,.16)'; g.beginPath(); g.ellipse(0,10,25,6,0,0,6.3); g.fill();
  drawHermitShell(g,-4,-2,1.05,'#6f6658',1);
  g.fillStyle='#e9dfc9'; g.strokeStyle=C.ink; g.lineWidth=.8;
  g.beginPath(); g.moveTo(12,-11); g.lineTo(28,-8); g.lineTo(27,3); g.lineTo(11,1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle=C.ink; g.textAlign='center'; g.font='italic 6px Georgia'; g.fillText('OLD',20,-2);
  g.restore();
}
function drawDenTractor(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.fillStyle='rgba(48,39,31,.18)'; g.beginPath(); g.ellipse(-1,4,48,9,0,0,6.3); g.fill();
  g.strokeStyle=C.ink; g.lineWidth=1.6; g.fillStyle='#9f332a';
  g.beginPath(); g.moveTo(-30,-22); g.lineTo(10,-22); g.lineTo(18,-8); g.lineTo(27,-5);
  g.lineTo(25,1); g.lineTo(-31,1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#be4936'; g.fillRect(-25,-18,27,10); g.strokeRect(-25,-18,27,10);
  g.fillStyle='#3b3c38'; g.beginPath(); g.moveTo(4,-24); g.lineTo(9,-43); g.lineTo(27,-43);
  g.lineTo(31,-6); g.lineTo(18,-6); g.lineTo(16,-28); g.lineTo(6,-28); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#9fb2ad'; g.fillRect(12,-39,11,13);
  g.beginPath(); g.moveTo(-29,-17); g.lineTo(-45,-10); g.lineTo(-54,0); g.lineTo(-34,1); g.stroke();
  g.fillStyle='#7e2c27'; g.beginPath(); g.moveTo(-54,0); g.lineTo(-34,1); g.lineTo(-37,7); g.lineTo(-56,5); g.closePath(); g.fill(); g.stroke();
  for(const w of [[-18,2,17],[20,2,11]]){
    inkEllipse(g,w[0],w[1],w[2],w[2],w[2],'#2d2f2d',C.ink,1.5);
    inkEllipse(g,w[0],w[1],w[2]*.42,w[2]*.42,w[2]+2,'#8d7557',C.ink,.8);
  }
  g.restore();
}
function drawDenSealPortrait(x,y){
  const g=ctx; g.save(); g.translate(x,y);
  g.fillStyle='#71543d'; g.strokeStyle=C.ink; g.lineWidth=2;
  g.beginPath(); g.moveTo(-43,-36); g.lineTo(43,-36); g.lineTo(43,36); g.lineTo(-43,36); g.closePath(); g.fill(); g.stroke();
  g.fillStyle='#bdd0cf'; g.fillRect(-35,-28,70,56);
  g.fillStyle='#7f918d'; g.beginPath(); g.moveTo(-35,13); g.quadraticCurveTo(-8,3,35,9); g.lineTo(35,28); g.lineTo(-35,28); g.closePath(); g.fill();
  g.save(); g.translate(-2,7); g.rotate(-.08); g.fillStyle='#777d79'; g.strokeStyle=C.ink; g.lineWidth=1.3;
  g.beginPath(); g.moveTo(-27,7); g.bezierCurveTo(-23,-9,-5,-15,13,-8);
  g.bezierCurveTo(26,-7,29,1,20,7); g.bezierCurveTo(4,15,-18,16,-27,7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(11,-7); g.quadraticCurveTo(24,-20,31,-11); g.quadraticCurveTo(36,-1,22,3); g.fill(); g.stroke();
  g.fillStyle=C.ink; g.beginPath(); g.arc(25,-10,1.3,0,6.3); g.fill(); g.beginPath(); g.arc(33,-7,2.2,0,6.3); g.fill();
  g.lineWidth=.7; for(let i=-1;i<=1;i++){ g.beginPath(); g.moveTo(31,-5+i); g.lineTo(41,-7+i*3); g.stroke(); }
  g.restore();
  g.restore();
}
function drawDenFeather(x,y){
  ctx.save(); ctx.translate(x,y); ctx.rotate(-.25);
  ctx.strokeStyle=C.ink; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(0,28); ctx.quadraticCurveTo(-2,-5,5,-48); ctx.stroke();
  ctx.fillStyle='#eee9db'; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(4,-47); ctx.quadraticCurveTo(22,-25,7,2);
  ctx.quadraticCurveTo(-5,-14,4,-47); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#514c46'; ctx.beginPath(); ctx.moveTo(4,-47); ctx.quadraticCurveTo(14,-37,13,-25);
  ctx.quadraticCurveTo(7,-28,1,-24); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawDen(G){
  const tall=H>W*1.15;
  const sceneTop=tall?Math.max(64,(H-620)*.28):0;
  const floorY=sceneTop+430;
  const shelfY=sceneTop+274;
  const lowerShelfY=sceneTop+351;
  G.denHits=[];

  ctx.fillStyle='#d8d0bd'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#b5a68d'; ctx.fillRect(0,sceneTop+70,W,360);
  for(let y=sceneTop+76,n=0;y<floorY;y+=38,n++){
    ctx.strokeStyle=n%2?'rgba(71,60,49,.28)':'rgba(71,60,49,.20)';
    ctx.lineWidth=1.2; inkLine(ctx,0,y,W,y,5,n*.4);
  }
  ctx.fillStyle='#665847'; ctx.fillRect(0,sceneTop+72,W,19); ctx.fillRect(0,floorY-5,W,14);
  ctx.fillStyle='#8b7962'; ctx.fillRect(34,sceneTop+74,25,358); ctx.fillRect(W-60,sceneTop+74,25,358);

  const wx=W-218, wy=sceneTop+105, ww=150, wh=112;
  inkRect(ctx,wx,wy,ww,wh,4,'#adc3c7',C.ink,2,.8,8);
  ctx.save(); ctx.beginPath(); ctx.rect(wx+4,wy+4,ww-8,wh-8); ctx.clip();
  ctx.fillStyle='#899e9d'; ctx.fillRect(wx+4,wy+69,ww-8,wh-73);
  ctx.fillStyle='#677566'; ctx.beginPath(); ctx.moveTo(wx,wy+72); ctx.lineTo(wx+38,wy+54);
  ctx.lineTo(wx+82,wy+69); ctx.lineTo(wx+ww,wy+49); ctx.lineTo(wx+ww,wy+75); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.lineWidth=1;
  for(let i=0;i<10;i++){ const rx=wx+8+(i*31)%ww, ry=wy+8+(i*23)%61;
    ctx.beginPath(); ctx.moveTo(rx,ry); ctx.lineTo(rx-5,ry+15); ctx.stroke(); }
  ctx.restore();

  ctx.textAlign='center'; ctx.fillStyle=C.ink;
  ctx.font='bold 30px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.fillText('JIMOTHY\u2019S DEN',W/2,sceneTop+42);
  ctx.font='italic 13px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=.66;
  ctx.fillText('everything here came home with him',W/2,sceneTop+61); ctx.globalAlpha=1;

  DEN_BACK.y=sceneTop+15;
  inkRect(ctx,DEN_BACK.x,DEN_BACK.y,DEN_BACK.w,DEN_BACK.h,83,C.paper,C.ink,2,1,6);
  ctx.fillStyle=C.ink;
  ctx.font='bold 14px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText('\u2190 Adventures',DEN_BACK.x+DEN_BACK.w/2,DEN_BACK.y+27);

  for(const [sy,seed] of [[shelfY,1],[lowerShelfY,9]]){
    ctx.fillStyle='#6e5a43'; ctx.fillRect(68,sy,W-136,11);
    ctx.strokeStyle=C.ink; ctx.lineWidth=2; inkLine(ctx,66,sy,W-66,sy,4,seed);
    ctx.beginPath(); ctx.moveTo(100,sy+10); ctx.lineTo(91,sy+28);
    ctx.moveTo(W-100,sy+10); ctx.lineTo(W-91,sy+28); ctx.stroke();
    ctx.save(); ctx.globalAlpha=.24; ctx.strokeStyle='#eadfc8'; ctx.lineWidth=1;
    for(let x=88;x<W-88;x+=41) inkLine(ctx,x,sy+5,x+25,sy+4,2,x*.03);
    ctx.restore();
  }

  if(denHas('ferry-ticket')){
    const x=W*.14,y=sceneTop+144; drawDenFerryTicket(x,y);
    denTag('ferry-ticket',x-49,y-27,98,54);
  }
  if(denHas('portland-ticket')){
    const x=W*.30,y=sceneTop+160; drawDenPortlandTicket(x,y);
    denTag('portland-ticket',x-34,y-53,68,106);
  }
  if(denHas('seal-portrait')){
    const x=W*.49,y=sceneTop+163; drawDenSealPortrait(x,y); denTag('seal-portrait',x-48,y-40,96,80);
  }
  if(denHas('blackberry-leaf-print')){
    const x=W*.58,y=sceneTop+164;
    drawDenBlackberryLeaf(x,y); denTag('blackberry-leaf-print',x-36,y-44,72,88);
  }
  if(denHas('straw-hat-ribbon')){
    const x=W*.67,y=sceneTop+119;
    ctx.strokeStyle='#b78b52'; ctx.lineWidth=2; inkLine(ctx,x,y,x,y+18,1,.3);
    ctx.fillStyle='#61778f'; ctx.strokeStyle=C.ink; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(x-2,y+20); ctx.bezierCurveTo(x-20,y+9,x-28,y+29,x-7,y+31);
    ctx.quadraticCurveTo(x-2,y+27,x,y+23); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+2,y+20); ctx.bezierCurveTo(x+20,y+9,x+29,y+29,x+7,y+31);
    ctx.quadraticCurveTo(x+2,y+27,x,y+23); ctx.closePath(); ctx.fill(); ctx.stroke();
    inkEllipse(ctx,x,y+22,5.5,5,4,'#536a82',C.ink,1.1);
    ctx.strokeStyle='#61778f'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(x-2,y+26); ctx.bezierCurveTo(x-10,y+43,x-9,y+63,x-24,y+76);
    ctx.moveTo(x+2,y+26); ctx.bezierCurveTo(x+11,y+43,x+8,y+60,x+23,y+73); ctx.stroke();
    denTag('straw-hat-ribbon',x-32,y+8,64,76);
  }
  if(denHas('eagle-feather')){
    const x=W*.72,y=sceneTop+178; drawDenFeather(x,y); denTag('eagle-feather',x-20,y-55,45,88);
  }

  const upperXs=[.14,.34,.57,.78].map(v=>W*v);
  const lowerXs=[.16,.36,.56,.76].map(v=>W*v);
  if(denHas('nancy-bread-plate')){
    drawDenBreadPlate(upperXs[0],shelfY-12); denTag('nancy-bread-plate',upperXs[0]-48,shelfY-56,96,58);
  }
  if(denHas('fay-clams')){
    drawDenClamPail(upperXs[1],shelfY-15); denTag('fay-clams',upperXs[1]-40,shelfY-58,80,62);
  }
  if(denHas('halloween-pumpkin')){
    drawDenPumpkin(upperXs[2],shelfY-22); denTag('halloween-pumpkin',upperXs[2]-34,shelfY-61,68,65);
  }
  if(denHas('dreidel')){
    drawDenDreidel(upperXs[3],shelfY-16); denTag('dreidel',upperXs[3]-30,shelfY-58,60,62);
  }
  const glass=denCount('seaGlass');
  if(glass){
    const x=lowerXs[0],y=lowerShelfY-25;
    inkRect(ctx,x-20,y-25,40,48,5,'rgba(200,225,220,.55)',C.ink,1.5,.5,6);
    for(let i=0;i<Math.min(9,glass);i++){
      ctx.fillStyle=i%3===0?'#6faea5':i%3===1?'#8bbfc0':'#d4e1d0';
      ctx.beginPath(); ctx.arc(x-12+(i*11)%26,y+14-Math.floor(i/3)*7,3.5,0,6.3); ctx.fill();
    }
    denTag('sea-glass',x-28,y-32,56,62);
  }
  const silver=denCount('silverDollar');
  if(silver){
    const x=lowerXs[1],y=lowerShelfY-9; inkEllipse(ctx,x,y,30,8,4,'#d9d2c2',C.ink,1.3);
    for(let i=0;i<Math.min(7,silver);i++){
      const cx=x-18+i*6,cy=y-7-(i%2)*3;
      inkEllipse(ctx,cx,cy,6,6,i,'#b8bec1',C.ink,1);
    }
    denTag('silver-dollars',x-38,y-28,76,38);
  }
  if(denHas('fay-shells')){
    const x=lowerXs[2],y=lowerShelfY-9; inkEllipse(ctx,x,y,31,9,3,'#d2bba0',C.ink,1.3);
    for(let i=0;i<5;i++){
      ctx.save(); ctx.translate(x-17+i*8,y-9-(i%2)*3); ctx.rotate((i-2)*.16);
      ctx.fillStyle='#f0e8d9'; ctx.strokeStyle=C.ink; ctx.lineWidth=.8;
      ctx.beginPath(); ctx.moveTo(-4,3); ctx.quadraticCurveTo(0,-5,4,3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    denTag('fay-shells',x-38,y-29,76,40);
  }
  if(denHas('frog-rock-postcard')){
    const x=W*.26,y=lowerShelfY-28;
    drawDenFrogPostcard(x,y); denTag('frog-rock-postcard',x-40,y-30,80,60);
  }
  if(denHas('ferry-mms')){
    const x=W*.66,y=lowerShelfY-34;
    drawDenMms(x,y); denTag('ferry-mms',x-31,y-38,62,74);
  }
  const caps=denCount('bottleCap');
  if(caps){
    const x=lowerXs[3],y=lowerShelfY-18;
    for(let i=0;i<Math.min(12,caps);i++){
      const a=i*2.4,r=7+Math.floor(i/4)*9;
      inkEllipse(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,5,5,i,
        ['#b44f3e','#486f80','#d1a347','#6f855a'][i%4],C.ink,.8);
    }
    denTag('bottle-caps',x-34,y-34,68,68);
  }
  if(denHas('hermit-old-shell')){
    const x=W*.88,y=lowerShelfY-14;
    drawDenOldHermitShell(x,y); denTag('hermit-old-shell',x-35,y-35,70,52);
  }
  if(denHas('tractor-toy')){
    const x=W-108,y=floorY-12; drawDenTractor(x,y); denTag('tractor-toy',x-48,y-50,90,60);
  }
  if(denHas('after-rain-treasure-tin')){
    const x=108,y=floorY-20;
    drawDenAfterRainTin(x,y); denTag('after-rain-treasure-tin',x-50,y-40,100,65);
  }

  ctx.fillStyle='#7d6b58'; ctx.beginPath(); ctx.ellipse(W/2,floorY+24,122,30,0,0,6.3); ctx.fill();
  ctx.fillStyle='#c6a882'; ctx.beginPath(); ctx.ellipse(W/2-8,floorY+10,76,22,-.05,0,6.3); ctx.fill();
  ctx.save(); ctx.translate(W/2,floorY+2); ctx.scale(1.14,1.14);
  /* This calls the SAME procedural Jimothy renderer as the chapters. */
  drawJimothy(ctx,{state:'idle',animT:G.time,facing:-1,squash:1,stretch:1,chargeT:0,vx:0,vy:0,
    blink:(Math.sin(G.time*1.3)>0.988)?.1:0,hasBag:false,hidden:false,invuln:0,wet:0});
  ctx.restore();

  const decorations=denDecorations(),selected=decorations[G.denSel]||null;
  if(!decorations.length){
    ctx.textAlign='center'; ctx.fillStyle=C.ink; ctx.globalAlpha=.65;
    ctx.font='italic 16px "Iowan Old Style",Gelasio,Georgia,serif';
    ctx.fillText('A good den has room for future adventures.',W/2,floorY+82); ctx.globalAlpha=1;
  }else if(selected&&(G.denNoteT>0||!Input.touch)){
    const boxW=Math.min(520,W-54),boxX=(W-boxW)/2;
    ctx.font='italic 12px "Iowan Old Style",Gelasio,Georgia,serif';
    const noteLines=[]; let noteLine='';
    for(const word of selected.note.split(/\s+/)){
      const next=noteLine?`${noteLine} ${word}`:word;
      if(noteLine&&ctx.measureText(next).width>boxW-28){ noteLines.push(noteLine); noteLine=word; }
      else noteLine=next;
    }
    if(noteLine) noteLines.push(noteLine);
    const shownLines=noteLines.slice(0,2),boxH=shownLines.length>1?72:58;
    const boxY=Math.min(H-boxH-18-SAFE.b,floorY+42);
    inkRect(ctx,boxX,boxY,boxW,boxH,selected.id.length*7,C.paper,C.ink,1.8,.8,7);
    ctx.textAlign='center'; ctx.fillStyle=C.ink;
    ctx.font='bold 15px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.fillText(selected.label,W/2,boxY+22);
    ctx.font='italic 12px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=.72;
    shownLines.forEach((line,index)=>ctx.fillText(line,W/2,boxY+42+index*14));
    ctx.globalAlpha=1;
  }
  ctx.textAlign='center'; ctx.fillStyle=C.ink; ctx.globalAlpha=.62;
  ctx.font='13px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(Input.touch?'tap a keepsake \u00b7 tap Adventures to leave':'\u2190 \u2192 browse \u00b7 SPACE inspect \u00b7 \u2193 return',
    W/2,H-14-SAFE.b); ctx.globalAlpha=1;
}
