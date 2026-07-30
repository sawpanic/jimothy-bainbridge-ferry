/* ============================================================
   JIMOTHY'S DEN — small, separate, earned-only save record

   This deliberately does not save chapter position or turn the den into an
   inventory. It only remembers physical keepsakes Jimothy has actually
   collected and story moments he has actually completed.
   ============================================================ */
const DEN_STORAGE_KEY='jimothy_den_v1';
const DEN_COLLECTIBLE_KINDS=['silverDollar','seaGlass','bottleCap'];
const HERMIT_SHELL_QUEST='hermit-bigger-shell';
const CH1_BLUEBERRY_PART_IDS=[
  'ch1-blueberry-part-1','ch1-blueberry-part-2','ch1-blueberry-part-3'
];
const CH1_FIND_IDS=[
  'ch1-find-blueberry','ch1-find-maple-seed','ch1-find-acorn-cap',
  'ch1-find-pumpkin-button','ch1-find-rain-pebble','ch1-find-crab-molt'
];
const CH1_STAMP_IDS=[
  'ch1-stamp-roof-runner','ch1-stamp-wind-chord',
  'ch1-stamp-bubble-guide','ch1-stamp-horn-echo'
];
const CH1_TREASURE_ID='after-rain-treasure-tin';
const CH1_FIND_LABELS={
  'ch1-find-blueberry':'blueberry cluster',
  'ch1-find-maple-seed':'maple helicopter seed',
  'ch1-find-acorn-cap':'acorn cap',
  'ch1-find-pumpkin-button':'loose pumpkin button',
  'ch1-find-rain-pebble':'rain-polished pebble',
  'ch1-find-crab-molt':'empty crab molt'
};
const CH1_STAMP_LABELS={
  'ch1-stamp-roof-runner':'Roof Runner',
  'ch1-stamp-wind-chord':'Pinwheel Wind Chord',
  'ch1-stamp-bubble-guide':'Aquarium Bubble Guide',
  'ch1-stamp-horn-echo':'Ferry Horn Echo'
};

function denDefaults(){
  return {version:1,acquisitions:{},items:{},quests:{}};
}
const DenSave={
  data:denDefaults(),
  load(){
    try{
      const raw=localStorage.getItem(DEN_STORAGE_KEY);
      if(raw){
        const parsed=JSON.parse(raw);
        if(parsed&&parsed.version===1){
          this.data={
            version:1,
            acquisitions:{...(parsed.acquisitions||{})},
            items:{...(parsed.items||{})},
            quests:{...(parsed.quests||{})}
          };
          return;
        }
      }
      /* The briefly published illustrated build used this save key. Import
         its den once so nobody loses a keepsake while returning to the
         intended hand-drawn/mobile-controls version. */
      const newerRaw=localStorage.getItem('jimothy.save.v1');
      if(newerRaw){
        const newer=JSON.parse(newerRaw);
        if(newer&&newer.den){
          const acquisitions={...(newer.den.acquisitions||{})};
          const minimums=newer.den.legacyMinimums||{};
          for(const kind of DEN_COLLECTIBLE_KINDS){
            let have=0;
            for(const key in acquisitions) if(acquisitions[key]===kind) have++;
            const floor=Math.max(0,Number(minimums[kind])||0);
            for(let i=have;i<floor;i++) acquisitions[`legacy.${kind}.${i}`]=kind;
          }
          this.data={
            version:1,
            acquisitions,
            items:{...(newer.den.items||{})},
            quests:{...(newer.den.quests||{})}
          };
          this.write();
        }
      }
    }catch(_){ this.data=denDefaults(); }
  },
  write(){
    try{ localStorage.setItem(DEN_STORAGE_KEY,JSON.stringify(this.data)); }catch(_){}
  },
  acquire(id,kind){
    if(!id||DEN_COLLECTIBLE_KINDS.indexOf(kind)<0||this.data.acquisitions[id]) return false;
    this.data.acquisitions[id]=kind; this.write(); return true;
  },
  count(kind){
    let n=0;
    for(const id in this.data.acquisitions) if(this.data.acquisitions[id]===kind) n++;
    return n;
  },
  unlock(id){
    if(!id||this.data.items[id]) return false;
    this.data.items[id]=true; this.write(); return true;
  },
  has(id){ return !!this.data.items[id]; },
  questStage(id){ return Math.max(0,Number(this.data.quests&&this.data.quests[id])||0); },
  advanceQuest(id,stage){
    if(!id) return false;
    if(!this.data.quests) this.data.quests={};
    const next=Math.max(0,stage|0),before=this.questStage(id);
    if(next<=before) return false;
    this.data.quests[id]=next; this.write(); return true;
  }
};
DenSave.load();

function chapterOneProgress(){
  return {
    berryParts:CH1_BLUEBERRY_PART_IDS.filter(id=>DenSave.has(id)).length,
    finds:CH1_FIND_IDS.filter(id=>DenSave.has(id)).length,
    stamps:CH1_STAMP_IDS.filter(id=>DenSave.has(id)).length,
    reward:DenSave.has(CH1_TREASURE_ID)
  };
}
function chapterOneMaybeReward(G,announce){
  const p=chapterOneProgress();
  if(p.finds<CH1_FIND_IDS.length||p.stamps<CH1_STAMP_IDS.length) return false;
  const earned=DenSave.unlock(CH1_TREASURE_ID);
  if(earned&&announce&&G){
    G.banner('the after-the-rain treasure tin is waiting in the den',3.2);
    G.objective='Follow the ferry horn.';
    G.collectionPulseT=3.2;
    Sfx.chime();
    spawnP('star',G.p.x+G.p.w/2,G.p.y,12,{ry:-120,rx:120,life:1.0,r:4.4,col:'#77a58a'});
  }
  return earned;
}
function chapterOneUnlockFind(id,G,label,x,y){
  if(CH1_FIND_IDS.indexOf(id)<0) return false;
  const earned=DenSave.unlock(id);
  if(earned&&G){
    const p=chapterOneProgress();
    G.banner(`${label||CH1_FIND_LABELS[id]} · pocket find ${p.finds}/${CH1_FIND_IDS.length}`,2.5);
    G.collectionPulseT=2.2;
    Sfx.shiny();
    spawnP('star',x===undefined?G.p.x+G.p.w/2:x,y===undefined?G.p.y:y,7,
      {ry:-96,rx:78,life:.78,r:3.5,col:'#d4a64d'});
  }
  chapterOneMaybeReward(G,true);
  return earned;
}
function chapterOneUnlockStamp(id,G,label,x,y){
  if(CH1_STAMP_IDS.indexOf(id)<0) return false;
  const earned=DenSave.unlock(id);
  if(earned&&G){
    const p=chapterOneProgress();
    G.banner(`${label||CH1_STAMP_LABELS[id]} · memory stamp ${p.stamps}/${CH1_STAMP_IDS.length}`,2.6);
    G.collectionPulseT=2.2;
    Sfx.chime();
    spawnP('heart',x===undefined?G.p.x+G.p.w/2:x,y===undefined?G.p.y:y,6,
      {ry:-84,rx:68,life:.9,r:3.7,col:'#5f8d84'});
  }
  chapterOneMaybeReward(G,true);
  return earned;
}
function chapterOneCollectBlueberry(partId,G,field){
  if(CH1_BLUEBERRY_PART_IDS.indexOf(partId)<0) return false;
  const earned=DenSave.unlock(partId);
  const p=chapterOneProgress();
  if(G&&G.p){
    G.p.berryNoseT=Math.max(G.p.berryNoseT||0,4.2+p.berryParts*1.25);
    G.p.berryPawsT=Math.max(G.p.berryPawsT||0,3.4+p.berryParts*1.1);
    G.p.cheerT=Math.max(G.p.cheerT,0.72);
  }
  if(earned&&G){
    Sfx.snack();
    spawnP('crumb',G.p.x+G.p.w/2,G.p.y+8,8,
      {ry:-90,rx:86,life:.62,r:3.1,col:'#5360a6'});
    if(p.berryParts<CH1_BLUEBERRY_PART_IDS.length){
      G.say(`blueberry ${p.berryParts}/${CH1_BLUEBERRY_PART_IDS.length}`,G.p.x+G.p.w/2,G.p.y-18,1.35);
      G.collectionPulseT=1.5;
    }else{
      DenSave.unlock('ch1-find-blueberry');
      const q=chapterOneProgress();
      G.banner(`blueberry cluster · pocket find ${q.finds}/${CH1_FIND_IDS.length}`,2.6);
      G.collectionPulseT=2.3;
      Sfx.shiny();
      spawnP('heart',G.p.x+G.p.w/2,G.p.y-3,5,{ry:-70,rx:58,life:.9,r:3.5,col:'#625397'});
      chapterOneMaybeReward(G,true);
    }
  }
  if(field) field.picked=true;
  return earned;
}
function chapterOneRegisterPinwheel(G,index,x,y){
  const bit=1<<index;
  G.chapterOnePinwheels=(G.chapterOnePinwheels||0)|bit;
  G.say(['whirr','whoo','wheee'][index]||'whirr',x,y,1.0);
  Sfx.gust();
  spawnP('star',x,y+8,3,{ry:-70,rx:48,life:.55,r:2.7,col:'#d7a84b'});
  if((G.chapterOnePinwheels&7)===7)
    chapterOneUnlockStamp('ch1-stamp-wind-chord',G,null,x,y);
}
function chapterOneRegisterBubble(G,field){
  if(field.hit) return;
  field.hit=true;
  G.chapterOneBubbles=(G.chapterOneBubbles||0)|(1<<field.index);
  Sfx.shiny();
  spawnP('splash',field.x+field.w/2,field.y+field.h/2,7,
    {ry:-92,rx:68,life:.65,r:3.1,col:'#8fd0d3'});
  if((G.chapterOneBubbles&7)===7)
    chapterOneUnlockStamp('ch1-stamp-bubble-guide',G,null,field.x+field.w/2,field.y);
  else G.say(`${[G.chapterOneBubbles&1,G.chapterOneBubbles&2,G.chapterOneBubbles&4].filter(Boolean).length}/3 bubbles`,
    field.x+field.w/2,field.y-12,1.1);
}

/* A completed set from a prior run must remain derived after reload, even if
   it was earned on an older build that closed before the reward animation. */
if(CH1_BLUEBERRY_PART_IDS.every(id=>DenSave.has(id))) DenSave.unlock('ch1-find-blueberry');
chapterOneMaybeReward(null,false);

function denPickupId(k,kind){
  const ep=(typeof G!=='undefined'&&G.chapter===2)?G.episode:0;
  const chapter=(typeof G!=='undefined')?G.chapter:0;
  return `c${chapter}.e${ep}.${kind}.${Math.round(k.x)}.${Math.round(k.y)}`;
}
function recordDenPickup(k,kind){
  DenSave.acquire(denPickupId(k,kind),kind);
}
