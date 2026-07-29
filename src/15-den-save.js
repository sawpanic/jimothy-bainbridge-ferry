/* ============================================================
   JIMOTHY'S DEN — small, separate, earned-only save record

   This deliberately does not save chapter position or turn the den into an
   inventory. It only remembers physical keepsakes Jimothy has actually
   collected and story moments he has actually completed.
   ============================================================ */
const DEN_STORAGE_KEY='jimothy_den_v1';
const DEN_COLLECTIBLE_KINDS=['silverDollar','seaGlass','bottleCap'];
const HERMIT_SHELL_QUEST='hermit-bigger-shell';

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

function denPickupId(k,kind){
  const ep=(typeof G!=='undefined'&&G.chapter===2)?G.episode:0;
  const chapter=(typeof G!=='undefined')?G.chapter:0;
  return `c${chapter}.e${ep}.${kind}.${Math.round(k.x)}.${Math.round(k.y)}`;
}
function recordDenPickup(k,kind){
  DenSave.acquire(denPickupId(k,kind),kind);
}
