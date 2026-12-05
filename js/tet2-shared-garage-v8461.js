/* v8.0.461: read-only Space-local bridge from the genuine official slot ledger.
   Never duplicate races into native stores, invent dates, or modify protected results. */
(function(root){'use strict';
 const S=x=>String(x??'').trim(), norm=x=>S(x).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
 const SOURCE='TET2_CONTROLLED_CHAOS_LOCKED_V1';
 function rows(sp){
  const b=sp?.tet2OfficialSlotLedgerV8361;
  if(!sp||!b||b.source!==SOURCE||S(b.spaceId)!==S(sp.id)||!b.slots||!Array.isArray(sp.cars))return [];
  const ids=new Set(sp.cars.map(c=>S(c.id))),out=[];
  const catalogue=root.TET2RouteControl396?.catalogue||[];
  const canonical=new Map(catalogue.map(t=>[norm(t.name),t]));
  function colour(d,t,kind){
   if(/^T2-CUSTOM-UPGRADE-/.test(S(d.competitionId)))return 'stock';
   if(S(d.competitionId)==='T2-DRIFT-CHAMPIONSHIP')return 'purple';
   if(kind==='distance'||d.mode==='aero')return 'cyan';
   const c=canonical.get(norm(t))||root.rhFH5TrackTaxonomy8067?.track?.(t),v=S(c?.discipline).toLowerCase(),cat=S(c?.category);
   if(/cross country/.test(v))return 'green';
   if(/dirt|rally/.test(v)||cat==='RALLY')return 'orange';
   if(/road|street|drag|speed racing|hazard racing/.test(v)||['ROAD','DRAG','HOT_WHEELS'].includes(cat))return 'cyan';
   return 'unknown';
  }
  for(const [slotId,slot] of Object.entries(b.slots)){
   const d=slot?.definition,r=slot?.results;
   const n=Number(/^TET2-(\d+)$/.exec(slotId)?.[1]);
   if(!n||!d||d.source!==SOURCE||S(d.slotId)!==slotId||!r)continue;
   const add=(k,id,track,value,kind='time',order=0)=>{
    id=S(id);track=S(track);
    if(!ids.has(id)||!track||!Number.isSafeInteger(value)||(kind==='time'?value<=0:value<0))return;
    const stamp=S(slot.bankedAt?.[k]);const date=Number.isFinite(Date.parse(stamp))?stamp:'';
    out.push({slotId,slot:n,order,id:slotId+'|'+k+'|'+id,carId:id,track,kind,value,time:kind==='time'?value/1000:null,date,at:Date.parse(date)||0,colour:colour(d,track,kind),label:S(d.label)||S(d.competitionId),competitionId:S(d.competitionId),complete:!!slot.completedAt});
   };
   // Object insertion order is the actual bank order, not draw or track order.
   let order=0;
   for(const [k,v] of Object.entries(r)){
    order++;
    if(d.mode==='group'){
     const m=/^g:(\d+):(.+)$/.exec(k);if(m&&(d.carIds||[]).map(S).includes(m[2]))add(k,m[2],d.tracks?.[+m[1]],v,'time',order);
    }else if(d.mode==='relay'){
     const m=/^r:(\d+):(.+)$/.exec(k),t=m&&(d.teams||[]).find(t=>S(t.id)===m[2]);if(t)add(k,t.carIds?.[+m[1]],d.tracks?.[+m[1]],v,'time',order);
    }else if(d.mode==='raceoff'){
     const m=(d.matches||[]).find(m=>'m:'+m.id===k);if(m&&v&&Number.isSafeInteger(v.a)&&Number.isSafeInteger(v.b)&&v.a>0&&v.b>0&&v.a!==v.b&&S(v.winnerId)===S(m.carIds?.[v.a<v.b?0:1])){add(k,m.carIds[0],m.track,v.a,'time',order);add(k,m.carIds[1],m.track,v.b,'time',order);}
    }else if(d.mode==='aero'){
     const m=/^a:(drag|jump):(.+)$/.exec(k);if(m&&(d.carIds||[]).map(S).includes(m[2]))add(k,m[2],m[1]==='jump'?d.jumpFacility:d.track,v,m[1]==='jump'?'distance':'time',order);
    }
   }
  }
  return out.sort((a,b)=>a.slot-b.slot||a.order-b.order);
 }
 function latest(sp){const m=new Map();for(const r of rows(sp))m.set(r.carId,r);return m;}
 root.OTGSharedGarage461=Object.freeze({rows,latest});
 if(typeof module==='object'&&module.exports)module.exports=root.OTGSharedGarage461;
})(typeof window!=='undefined'?window:globalThis);
