/* ============================================================
   JIMOTHY'S DEN

   The den is a destination beside the two chapters, never Chapter Three.
   Empty space is intentional: an object appears only after Jimothy earns it.
   ============================================================ */
const DEN_STORY_ITEMS=[
  {id:'ferry-ticket',label:'The ferry ticket',note:'The accidental crossing that started everything.'},
  {id:'nancy-bread-plate',label:'Nancy\u2019s bread plate',note:'A little plate kept ready for a very small visitor.'},
  {id:'tractor-toy',label:'The tiny tractor',note:'A pocket-sized reminder of a very big ride.'},
  {id:'straw-hat-ribbon',label:'The straw-hat ribbon',note:'It still smells faintly of salt water and oar wood.'},
  {id:'fay-shells',label:'Shells from Fay Bainbridge',note:'The prettiest handful from the driftwood beach.'},
  {id:'eagle-feather',label:'The eagle feather',note:'Found below the viewpoint, never taken from the nest.'},
  {id:'seal-portrait',label:'The seal portrait',note:'An extremely dignified portrait of an extremely silly seal.'}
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

function drawDenPlate(x,y){
  inkEllipse(ctx,x,y,34,10,5,'#ede6d6',C.ink,1.5);
  ctx.save(); ctx.translate(x,y-6); ctx.rotate(-.12);
  ctx.fillStyle='#d9bb83'; ctx.strokeStyle=C.ink; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(-15,4); ctx.lineTo(-11,-7); ctx.quadraticCurveTo(-2,-12,6,-6);
  ctx.lineTo(8,5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#f1da6d'; ctx.beginPath(); ctx.ellipse(-2,-3,4.5,2.3,-.15,0,6.3); ctx.fill();
  ctx.restore();
}
function drawDenTractor(x,y){
  ctx.save(); ctx.translate(x,y);
  inkRect(ctx,-24,-16,34,16,3,'#a23b2d',C.ink,1.6,.6,2);
  inkRect(ctx,5,-29,15,29,2,'#a23b2d',C.ink,1.6,.6,3);
  ctx.strokeStyle=C.ink; ctx.lineWidth=1.7;
  ctx.beginPath(); ctx.moveTo(-24,-12); ctx.lineTo(-37,-5); ctx.lineTo(-42,1); ctx.lineTo(-22,0); ctx.stroke();
  inkEllipse(ctx,-15,1,15,15,4,'#343330',C.ink,1.6);
  inkEllipse(ctx,14,1,10,10,5,'#343330',C.ink,1.5);
  ctx.restore();
}
function drawDenSealPortrait(x,y){
  inkRect(ctx,x-41,y-34,82,68,5,'#6d5747',C.ink,2,.8,7);
  inkRect(ctx,x-34,y-27,68,54,3,'#b7d0d4',C.ink,1.1,.5,4);
  ctx.save(); ctx.translate(x,y+5); ctx.rotate(-.06);
  inkEllipse(ctx,0,0,26,14,9,'#777b76',C.ink,1.4);
  inkEllipse(ctx,18,-7,11,9,4,'#858a83',C.ink,1.3);
  ctx.fillStyle=C.ink; ctx.beginPath(); ctx.arc(22,-9,1.5,0,6.3); ctx.fill();
  ctx.beginPath(); ctx.arc(29,-6,2.3,0,6.3); ctx.fill();
  ctx.restore();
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
  const shelfY=sceneTop+286;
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

  ctx.fillStyle='#6e5a43'; ctx.fillRect(68,shelfY,W-136,12);
  ctx.strokeStyle=C.ink; ctx.lineWidth=2; inkLine(ctx,66,shelfY,W-66,shelfY,4,1);
  ctx.beginPath(); ctx.moveTo(100,shelfY+11); ctx.lineTo(91,shelfY+34);
  ctx.moveTo(W-100,shelfY+11); ctx.lineTo(W-91,shelfY+34); ctx.stroke();

  if(denHas('ferry-ticket')){
    const x=W*.17,y=sceneTop+143;
    ctx.save(); ctx.translate(x,y); ctx.rotate(-.035);
    inkRect(ctx,-42,-19,84,38,2,'#e8dfc8',C.ink,1.5,.6,4);
    ctx.fillStyle='#688078'; ctx.font='bold 9px Georgia'; ctx.textAlign='center';
    ctx.fillText('SEATTLE \u2192 BAINBRIDGE',0,-3); ctx.font='8px Georgia'; ctx.fillText('ONE RACCOON',0,10); ctx.restore();
    denTag('ferry-ticket',x-49,y-27,98,54);
  }
  if(denHas('seal-portrait')){
    const x=W*.50,y=sceneTop+163; drawDenSealPortrait(x,y); denTag('seal-portrait',x-48,y-40,96,80);
  }
  if(denHas('straw-hat-ribbon')){
    const x=W*.70,y=sceneTop+119;
    ctx.strokeStyle='#b78b52'; ctx.lineWidth=2; inkLine(ctx,x,y,x,y+18,1,.3);
    ctx.strokeStyle='#61778f'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(x,y+18); ctx.bezierCurveTo(x-12,y+34,x-7,y+60,x-25,y+76);
    ctx.moveTo(x,y+18); ctx.bezierCurveTo(x+13,y+34,x+8,y+58,x+24,y+72); ctx.stroke();
    denTag('straw-hat-ribbon',x-32,y+8,64,76);
  }
  if(denHas('eagle-feather')){
    const x=W*.86,y=shelfY-35; drawDenFeather(x,y); denTag('eagle-feather',x-20,y-55,45,88);
  }

  const shelfXs=[.16,.33,.50,.67,.83].map(v=>W*v);
  if(denHas('nancy-bread-plate')){
    drawDenPlate(shelfXs[0],shelfY-9); denTag('nancy-bread-plate',shelfXs[0]-38,shelfY-33,76,34);
  }
  const glass=denCount('seaGlass');
  if(glass){
    const x=shelfXs[1],y=shelfY-25;
    inkRect(ctx,x-20,y-25,40,48,5,'rgba(200,225,220,.55)',C.ink,1.5,.5,6);
    for(let i=0;i<Math.min(9,glass);i++){
      ctx.fillStyle=i%3===0?'#6faea5':i%3===1?'#8bbfc0':'#d4e1d0';
      ctx.beginPath(); ctx.arc(x-12+(i*11)%26,y+14-Math.floor(i/3)*7,3.5,0,6.3); ctx.fill();
    }
    denTag('sea-glass',x-28,y-32,56,62);
  }
  const silver=denCount('silverDollar');
  if(silver){
    const x=shelfXs[2],y=shelfY-9; inkEllipse(ctx,x,y,30,8,4,'#d9d2c2',C.ink,1.3);
    for(let i=0;i<Math.min(7,silver);i++){
      const cx=x-18+i*6,cy=y-7-(i%2)*3;
      inkEllipse(ctx,cx,cy,6,6,i,'#b8bec1',C.ink,1);
    }
    denTag('silver-dollars',x-38,y-28,76,38);
  }
  if(denHas('fay-shells')){
    const x=shelfXs[3],y=shelfY-9; inkEllipse(ctx,x,y,31,9,3,'#d2bba0',C.ink,1.3);
    for(let i=0;i<5;i++){
      ctx.save(); ctx.translate(x-17+i*8,y-9-(i%2)*3); ctx.rotate((i-2)*.16);
      ctx.fillStyle='#f0e8d9'; ctx.strokeStyle=C.ink; ctx.lineWidth=.8;
      ctx.beginPath(); ctx.moveTo(-4,3); ctx.quadraticCurveTo(0,-5,4,3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    denTag('fay-shells',x-38,y-29,76,40);
  }
  const caps=denCount('bottleCap');
  if(caps){
    const x=shelfXs[4],y=shelfY-18;
    for(let i=0;i<Math.min(12,caps);i++){
      const a=i*2.4,r=7+Math.floor(i/4)*9;
      inkEllipse(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,5,5,i,
        ['#b44f3e','#486f80','#d1a347','#6f855a'][i%4],C.ink,.8);
    }
    denTag('bottle-caps',x-34,y-34,68,68);
  }
  if(denHas('tractor-toy')){
    const x=W-108,y=floorY-12; drawDenTractor(x,y); denTag('tractor-toy',x-48,y-50,90,60);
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
    const boxW=Math.min(520,W-54),boxX=(W-boxW)/2,boxY=Math.min(H-76,floorY+42);
    inkRect(ctx,boxX,boxY,boxW,58,selected.id.length*7,C.paper,C.ink,1.8,.8,7);
    ctx.textAlign='center'; ctx.fillStyle=C.ink;
    ctx.font='bold 15px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.fillText(selected.label,W/2,boxY+22);
    ctx.font='italic 12px "Iowan Old Style",Gelasio,Georgia,serif'; ctx.globalAlpha=.72;
    ctx.fillText(selected.note,W/2,boxY+42); ctx.globalAlpha=1;
  }
  ctx.textAlign='center'; ctx.fillStyle=C.ink; ctx.globalAlpha=.62;
  ctx.font='13px "Iowan Old Style",Gelasio,Georgia,serif';
  ctx.fillText(Input.touch?'tap a keepsake \u00b7 tap Adventures to leave':'\u2190 \u2192 browse \u00b7 SPACE inspect \u00b7 \u2193 return',
    W/2,H-14-SAFE.b); ctx.globalAlpha=1;
}
