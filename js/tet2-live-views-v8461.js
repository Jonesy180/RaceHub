/* TET2 v8.0.401: real ledger views only, no new result stores */
(function(root){'use strict';
 const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const s=v=>String(v??'');
 function read(){const sp=root.rhSpace?.();if(!sp||sp.catalogueKey!=='fh5-catalogue-v1'||!Array.isArray(sp.cars))return null;
  const b=sp.tet2OfficialSlotLedgerV8361, d=root.TET2AssembledList379?.snapshot?.();
  if(!d?.rows)return null;
  const slots=b&&b.spaceId===s(sp.id)&&b.source==='TET2_CONTROLLED_CHAOS_LOCKED_V1'&&b.slots?b.slots:{};
  return {sp,slots,rows:d.rows}; }
 const fmt=v=>Number.isSafeInteger(v)&&v>0?`${String(Math.floor(v/60000)).padStart(2,'0')}:${String(Math.floor(v%60000/1000)).padStart(2,'0')}.${String(v%1000).padStart(3,'0')}`:'—';
 const carName=(sp,id)=>sp.cars.find(c=>s(c.id)===s(id))?.name||id;
 // Pit Wall is an archive: its colours identify the competition family, NOT
 // podium medals or tournament progress. The DONE chip stays red throughout.
 function tone(r){
   const o=s(r.origin).toLowerCase(), m=s(r.mode).toLowerCase();
   if(o==='custom-upgrade')return 'gold';
   if(o==='drift')return 'violet';
   if(o==='relay')return 'gold';
   if(o==='lonely')return 'rose';
   if(o==='swiss')return 'mint';
   if(o==='gauntlet')return 'amber';
   if(o==='aerodromo')return 'blue';
   if(o==='maker-knockout')return 'coral';
   if(m.includes('race off'))return 'violet';
   if(m.includes('festival'))return 'cyan';
   return ['cyan','gold','violet','mint'][Math.abs(Number(r.position)||0)%4];
 }
 function line(view,r){
   const record=view.slots['TET2-'+r.position],finished=!!record?.completedAt;
   const status=finished?'✓ DONE':record?'IN PROGRESS':'UPCOMING';
   const slot=s(r.position).padStart(4,'0');
   const search=(r.position+' '+slot+' '+r.name+' '+r.stage).toLowerCase();
   return `<details class="t2-archive-item t2-pit-card416" data-t2-pit-tone="${tone(r)}" data-search="${E(search)}"><summary class="t2-pit-head416"><span class="t2-pit-top416"><span class="t2-pit-slot416">SLOT ${E(slot)}</span><span class="t2-pit-status416">${E(status)}</span></span><strong class="t2-pit-name416">${E(r.name)}</strong><span class="t2-pit-stage416">${E(r.stage)}</span><span class="t2-pit-chevron416" aria-hidden="true">⌄</span></summary><div class="t2-pit-expanded416">${record?detail(view,record):'<p>Not raced yet.</p>'}${finished?(root.TET2SlotPresentation414?.summaryLink?.('TET2-'+r.position)||''):''}</div></details>`;
 }
 function detail(view,slot){const def=slot.definition||{},res=slot.results||{},g=view.sp;
  const track=def.mode==='raceoff'?def.matches?.map(x=>x.track):def.mode==='aero'?[def.track,def.jumpFacility]:def.tracks||[];
  const hits=Object.entries(res).map(([key,value])=>{const match=def.matches?.find(m=>'m:'+m.id===key);
   if(match){return '<li>'+match.carIds.map(id=>E(carName(g,id))).join(' vs ')+' — '+E(fmt(value.a))+' / '+E(fmt(value.b))+' · Winner: '+E(carName(g,value.winnerId))+'</li>';}
   const m=/^([gra]):([^:]+):(.+)$/.exec(key);if(!m)return '';
   const [,mode,part,id]=m,team=mode==='r'?def.teams?.find(t=>s(t.id)===id):null;
   const car=team?team.carIds?.[Number(part)]:id,track=mode==='a'?(part==='jump'?def.jumpFacility:def.track):def.tracks?.[Number(part)];
   const performance=mode==='a'&&part==='jump'?(Number.isSafeInteger(value)&&value>=0?(value/100).toFixed(2)+' m':'—'):fmt(value);
   return '<li>'+E(carName(g,car))+(team?' · '+E(team.label)+' · Leg '+(Number(part)+1):'')+' — '+E(track)+' — '+E(performance)+'</li>';}).join('');
  return `<p>${slot.completedAt?'Completed · permanent':'Results banked · event in progress'}</p><p>Track(s): ${track.map(E).join(' · ')||'Assigned by event rules'}</p><ol>${hits||'<li>No results recorded.</li>'}</ol>`; }
 function archiveHtml(){try{const v=read();if(!v)return '<p>Open your existing FH5 Garage Space to see tournament results.</p>';
  const done=v.rows.filter(r=>v.slots['TET2-'+r.position]?.completedAt);
  return `<p class="t2-pit-count416"><strong>${done.length}</strong> completed Evil List slot${done.length===1?'':'s'}</p><label class="t2-pit-search-label416" for="t2-pit-search">FIND COMPLETED EVENT</label><input id="t2-pit-search" type="search" placeholder="Slot number or event name" aria-label="Search completed slots"><div id="t2-pit-results">${done.length?done.slice().reverse().map(r=>line(v,r)).join(''):'<p class="t2-pit-empty416">No completed events yet. Finished results will appear here automatically.</p>'}</div>`;
 }catch(e){return '<p>'+E(e.message)+'</p>';}}
 function swissHtml(){try{const v=read();if(!v)return '<p>Open your existing FH5 Garage Space.</p>';
  const cupMap=new Map();for(const r of v.rows.filter(r=>r.origin==='swiss')){if(!cupMap.has(r.eventId))cupMap.set(r.eventId,[]);cupMap.get(r.eventId).push(r);}
  const started=[...cupMap].filter(([,rows])=>rows.some(r=>v.slots['TET2-'+r.position]));
  return `<p>${cupMap.size} scheduled Swiss Cups · ${started.length} started</p>${(started.length?started:[...cupMap].slice(0,2)).map(([id,rows])=>{
    const completed=rows.filter(r=>v.slots['TET2-'+r.position]?.completedAt).length;
    return `<details class="t2-archive-item"><summary><strong>${E(rows[0].name)}</strong> — ${completed}/${rows.length} stages</summary>${rows.map(r=>line(v,r)).join('')}</details>`;}).join('')}`;
 }catch(e){return '<p>'+E(e.message)+'</p>';}}
 function input(e){if(e.target?.id!=='t2-pit-search')return false;const q=e.target.value.trim().toLowerCase();for(const item of document.querySelectorAll('#t2-pit-results .t2-archive-item'))item.hidden=!!q&&!item.dataset.search.includes(q);return true;}
 root.TET2LiveViews401=Object.freeze({archiveHtml,swissHtml,input});
})(typeof window!=='undefined'?window:globalThis);