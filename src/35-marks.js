/* ============================================================
   WORLD MEMORY + AIR — everything Jimothy touches remembers him
   for a while, and the weather has moods of its own.
   ============================================================ */

/* ---------- the mark ring buffer ---------- */
const Marks=[];
const MARKS_MAX=420;
function stampMark(m){
  if(Marks.length>=MARKS_MAX) Marks.shift();
  m.t0=G.clock;
  Marks.push(m);
}
function clearMarks(){ Marks.length=0; }
/* a pawprint: four little toe-dots and a pad, heading the way he was */
function stampPaw(x,y,dir,surf){
  const wet=(surf==='wet');
  stampMark({kind:wet?'wetpaw':'paw',x:x,y:y,dir:dir,s:hash01(x*1.7),life:wet?9:20});
}
/* one segment of a belly-slide furrow */
function stampFurrow(x,y,dir){
  stampMark({kind:'furrow',x:x,y:y,dir:dir,s:hash01(x*2.3),life:26});
}
function drawMarks(camx){
  if(!POST.marks||!Marks.length) return;
  const now=G.clock;
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<Marks.length;i++){
    const m=Marks[i];
    if(m.x<camx-60||m.x>camx+VW+60) continue;
    const age=now-m.t0;
    if(age<0||age>m.life) continue;
    const a=Math.max(0,1-age/m.life);
    if(m.kind==='paw'){
      ctx.globalAlpha=a*0.38; ctx.fillStyle='#6a655a';
      for(let k=0;k<3;k++){                       // three toes
        const px=m.x+(k-1)*2.0+m.dir*1.3, py=m.y+0.4+Math.abs(k-1)*0.7;
        ctx.beginPath(); ctx.ellipse(px,py,1.1,0.9,0,0,6.3); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(m.x-m.dir*1.3,m.y+2.8,1.8,1.2,0,0,6.3); ctx.fill(); // pad
    } else if(m.kind==='wetpaw'){
      ctx.globalAlpha=a*0.26; ctx.fillStyle='#49525a';
      for(let k=0;k<3;k++){
        const px=m.x+(k-1)*2.4+m.dir*1.2, py=m.y-1.9+Math.abs(k-1)*0.7;
        ctx.beginPath(); ctx.ellipse(px,py,1.25,0.95,0,0,6.3); ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(m.x-m.dir*1.3,m.y+0.6,2.0,1.3,0,0,6.3); ctx.fill();
    } else if(m.kind==='furrow'){
      /* displaced mass, not a clean groove: a darker trough with a ridge of
         pushed-up speckles along both lips */
      ctx.globalAlpha=a*0.30; ctx.strokeStyle='#87816f'; ctx.lineWidth=5.2;
      ctx.beginPath(); ctx.moveTo(m.x-7,m.y+hash(m.s*31)*0.8);
      ctx.quadraticCurveTo(m.x,m.y+0.8+hash(m.s*17)*0.8,m.x+7,m.y+hash(m.s*53)*0.8);
      ctx.stroke();
      ctx.globalAlpha=a*0.24; ctx.strokeStyle='#5d584c'; ctx.lineWidth=1.4;
      ctx.beginPath(); ctx.moveTo(m.x-7,m.y-2.4); ctx.lineTo(m.x+7,m.y-2.2); ctx.stroke();
      ctx.globalAlpha=a*0.5; ctx.fillStyle='#c4bdab';
      for(let k=0;k<3;k++){                        // the ridge — do not skip the ridge
        const rx=m.x-6+k*6+hash(m.s+k*3)*2;
        const ry=m.y-3.2-hash01(m.s*7+k)*1.6;
        ctx.beginPath(); ctx.ellipse(rx,ry,1.1+hash01(m.s+k)*0.9,0.8,0,0,6.3); ctx.fill();
        ctx.beginPath(); ctx.ellipse(rx+2,m.y+3.0+hash01(m.s*3+k)*1.2,1.0,0.7,0,0,6.3); ctx.fill();
      }
    }
  }
  ctx.restore();
}

/* ---------- foreground grass that parts as he passes ---------- */
let Tufts=[];
function seedTufts(){
  Tufts=[];
  if(LV.theme!=='beach'&&LV.theme!=='wildbeach'&&LV.theme!=='forest') return;
  const step=110, x0=(LV.minX!==undefined?LV.minX:0);
  for(let x=x0+40;x<LV.width-40;x+=step*(0.7+hash01(x*0.13)*0.9)){
    if(hash01(x*0.37)<0.35) continue;             // gaps — occluders stay sparse
    // only where there is actually ground at the beach line
    let ok=false;
    for(const s of LV.solids){ if(x>s.x&&x<s.x+s.w&&Math.abs(s.y-FLOOR)<40){ ok=true; break; } }
    if(!ok) continue;
    Tufts.push({x:x,y:FLOOR,seed:(x*7)|0,bend:0,n:4+(hash01(x*0.7)*4|0)});
  }
}
function updateTufts(dt){
  const p=G.p; if(!p) return;
  const pc=p.x+p.w/2;
  for(const tf of Tufts){
    const dx=tf.x-pc, adx=Math.abs(dx);
    let target=0, springy=3;
    if(adx<30 && Math.abs((p.y+p.h)-tf.y)<34){
      target=sign(dx)*(1-adx/30)*(0.5+Math.min(0.5,Math.abs(p.vx)/400));
      springy=15;
    }
    tf.bend+=(target-tf.bend)*Math.min(1,dt*springy);
  }
}
function drawTufts(camx){
  if(!Tufts.length) return;
  const forest=LV.theme==='forest';
  const C1=forest?'#57703f':'#7d8a5e', C2=forest?'#6b8450':'#93a06c';
  ctx.save(); ctx.lineCap='round';
  for(const tf of Tufts){
    if(tf.x<camx-40||tf.x>camx+VW+40) continue;
    for(let i=0;i<tf.n;i++){
      const u=(i/(tf.n-1))*2-1;
      const L=13+hash01(tf.seed+i*3)*13;
      const lean=u*0.35+tf.bend*(1.2+hash01(tf.seed+i)*0.5);
      const bx=tf.x+u*3.2+hash(tf.seed+i*7)*1.5;
      ctx.strokeStyle=(i%2)?C1:C2; ctx.lineWidth=1.6-Math.abs(u)*0.4;
      ctx.globalAlpha=0.85;
      ctx.beginPath(); ctx.moveTo(bx,tf.y+1);
      ctx.quadraticCurveTo(bx+lean*L*0.35,tf.y-L*0.6,bx+lean*L,tf.y-L);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/* ---------- weather moods ---------- */
/* drizzle that arrives and leaves on the open shore */
function drizzleAmt(){
  if(LV.theme!=='beach'&&LV.theme!=='wildbeach') return 0;
  const t=G.time;
  return clamp(Math.sin(t*6.283/85+(LV.theme==='wildbeach'?1.8:0.4))*2.6-1.7,0,1)*0.42;
}
/* fog banks that swallow the far band on the wild shore */
function fogAmt(){
  if(LV.theme!=='wildbeach') return 0;
  return clamp(Math.sin(G.time*6.283/110+2.6)*1.9-0.9,0,1)*0.75;
}
/* palette drift: the day warms as the chapter goes on. Ink-set thinking,
   applied as two translucent washes so cached art stays valid. */
function chapterProgress(){
  if(!G.p||!LV.width) return 0;
  const ep=(G.episode||1)-1;
  const stages=(typeof chapterStages==='function')?chapterStages(G.chapter):[];
  const count=Math.max(1,stages.length||3);
  const x0=LV.minX===undefined?0:LV.minX;
  const local=clamp((G.p.x-x0)/Math.max(1,LV.width-x0),0,1);
  return clamp((ep+local)/count,0,1);
}
/* the grade is applied inside drawPaper's existing tint fill, so the
   whole post stack costs the same number of full-screen ops as v17 */
function gradeTint(){
  if(!POST.grade) return {col:'#c9a86a',a:0.055};
  const t=chapterProgress();
  const r=Math.round(lerp(139,229,t)), g2=Math.round(lerp(156,183,t)), b2=Math.round(lerp(158,113,t));
  return {col:'rgb('+r+','+g2+','+b2+')', a:lerp(0.06,0.085,t)};
}
function drawGrade(){ /* folded into drawPaper — kept for the debug toggle */ }

/* ---------- the post pipeline switches (debug: D, then 1–5) ---------- */
const POST={marks:true,weather:true,grade:true,vignette:true,paper:true,debug:false};
addEventListener('keydown',e=>{
  if(e.code==='KeyB'){ POST.debug=!POST.debug; }
  if(!POST.debug) return;
  if(e.code==='Digit1') POST.marks=!POST.marks;
  if(e.code==='Digit2') POST.weather=!POST.weather;
  if(e.code==='Digit3') POST.grade=!POST.grade;
  if(e.code==='Digit4') POST.vignette=!POST.vignette;
  if(e.code==='Digit5') POST.paper=!POST.paper;
});
function drawPostDebug(){
  if(!POST.debug) return;
  ctx.save(); ctx.font='13px monospace'; ctx.fillStyle=C.ink; ctx.globalAlpha=0.8;
  const s=['1 marks:'+POST.marks,'2 weather:'+POST.weather,'3 grade:'+POST.grade,
           '4 vignette:'+POST.vignette,'5 paper:'+POST.paper].join('   ');
  ctx.fillText(s,16,H-8-SAFE.b);
  ctx.restore();
}
