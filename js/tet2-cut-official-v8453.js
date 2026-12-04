/* v8.0.453: quota-safe atomic retirement of temporary QA copies at explicit, backup-gated activation. No startup migration or QA import. */
(function(root){'use strict';
const RELEASE_AUTHORISED=true; // Installation alone never activates.
const KEY='tet2CutOfficialSchedule451',PREP='tet2CutOfficialPreparation450',QA='tet2CutIntegrationQA448',STATE='tet2RaceControlV8397',LED='tet2OfficialSlotLedgerV8361';
const clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),S=x=>String(x??'').trim();
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const same=(a,b)=>eq(canonical(a),canonical(b));
const fail=m=>{throw Error('Cut official: '+m);};
function digest(x){let h=2166136261;for(const c of JSON.stringify(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return(h>>>0).toString(16).padStart(8,'0');}
function rng(seed){let a=parseInt(digest(seed),16)||1;return()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return(a>>>0)/4294967296;};}
function sp(){const x=root.rhSpace?.();if(x?.catalogueKey!=='fh5-catalogue-v1'||!S(x.id)||!Array.isArray(x.cars))fail('Open the real FH5 Space');return x;}
function sameVisit(a,b){return eq({...a,position:0},{...b,position:0});}
const validated=new WeakSet();
function freezeDeep(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freezeDeep(v);Object.freeze(x);}return x;}
function active(x){const a=x?.[KEY];if(!a)return null;
 if(!RELEASE_AUTHORISED)fail('Combined schedule found in a locked release; use the authorised build');
 if(a.schema!==1||a.spaceId!==S(x.id)||!a.candidate)fail('Saved combined schedule failed identity check');
 if(!validated.has(a)){if(a.digest!==digest(a.candidate))fail('Saved combined schedule failed identity check');freezeDeep(a);validated.add(a);}return a;}
function checkCandidate(x,base){const qa=root.TET2CutIntegration450.get(),saved=x[PREP];if(!saved)fail('Prepare the clean official candidate first');
 const c=root.TET2CutIntegration450.candidate(base.rows,qa,x.cars);
 if(!eq(saved,c))fail('Saved clean candidate differs from the validated original programme');
 const plan=root.TET2Cut447.plan(x.cars,car=>{const v=root.TET2StockClass430?.lookup(car);return v?.verified?v.level:null;});
 for(const e of plan.events){const last=e.stages.at(-1),pen=e.stages.at(-2);if(!eq(last,{sizes:[2],advance:[1]})||(e.ids.length>=3&&(!pen||pen.sizes.length!==1||pen.sizes[0]<3||pen.advance[0]!==2)))fail('Invalid final podium structure: '+e.name);}
 const keys=Object.keys(c.events);if(keys.length!==plan.events.length||c.rows.length!==base.rows.length+plan.slots)fail('Live Cut roster or workload has changed');
 for(const e of plan.events){const id='CUT:'+e.family+':'+e.name,a=c.events[id];if(!a||!eq(a,{...e,groups:{}}))fail('Cut roster or eligibility differs: '+e.name);}
 return c;
}
function readiness(){const x=sp();if(active(x))fail('Already activated: duplicate migration blocked');
 const base=root.TET2AssembledList379.originalSnapshot();const c=checkCandidate(x,base);
 const old=root.TET2OfficialRace401.inspect(),b=x[STATE],l=x[LED];
 if(!eq(old.rows,base.rows))fail('Official programme is not the original baseline');
 const defs=b?.definitions||{},slots=l?.slots||{};
 for(const [k,d] of Object.entries(defs)){if(!/^[1-5]$/.test(k)||d.slotId!=='TET2-'+k||d.competitionId!==base.rows[+k-1]?.eventId)fail('Official draw outside protected opening slots');
  if(!root.TET2OfficialRace401.verifyLockedSlot({spaceId:S(x.id),scheduleId:d.scheduleId,slotId:d.slotId,lockHash:d.lockHash}).verified)fail('Opening draw failed original signature verification');}
 for(const [k,s] of Object.entries(slots)){if(!/^TET2-[1-5]$/.test(k)||!same(s.definition,defs[k.slice(5)]))fail('Opening ledger differs from original draw');}
 if(l?.currentId&&!slots[l.currentId])fail('Opening ledger current slot missing');
 if(Object.keys(slots).length&&(!b?.startedAt||!b?.baseCars))fail('Opening ledger lacks frozen roster');
 // All validation above is read only. No candidate field from QA contains times or draws.
 const candidate={rows:clone(c.rows),events:clone(c.events),baseCount:c.baseCount};
 const a={schema:1,spaceId:S(x.id),candidate,digest:digest(candidate),originalSignature:old.b.signature,routeEvidence:old.track.evidenceKey};
 const next=combined(base,a),track=routeView(old.track,next.rows,a);
 if(track.evidenceKey!==old.track.evidenceKey)fail('Route evidence changed');
 return {a,original:c.baseCount,cut:c.rows.length-c.baseCount,total:c.rows.length,competitions:Object.keys(c.events).length,protectedDraws:Object.keys(defs).length,protectedResults:Object.values(slots).reduce((n,s)=>n+Object.keys(s.results||{}).length,0),routes:track.assigned.length};
}
const STORE=()=>typeof RH_FINAL_STORE!=='undefined'?RH_FINAL_STORE:'RaceHub_Studio_Final_v5_6';
const ROUTE_KEY='tet2-fh5-course-lock-v8396';
let backup=null,activating=false;
function savedState(x){
 const raw=root.localStorage?.getItem(STORE());if(!raw)fail('Native saved data missing; save and reopen OTG!');
 const full=JSON.parse(raw),matches=full?.spaces?.filter(s=>S(s.id)===S(x.id));
 if(matches?.length!==1||!same(matches[0],x))fail('Live and saved FH5 data differ; save and reopen before activation');
 return {raw,full,route:root.localStorage.getItem(ROUTE_KEY),spaceId:S(x.id)};
}
function backupCurrent(x){try{const v=savedState(x);return !!backup&&backup.raw===v.raw&&backup.route===v.route&&backup.spaceId===v.spaceId;}catch(_){return false;}}
function downloadBackup(){
 const x=sp();readiness();const saved=savedState(x),portable=clone(saved.full);
 // Same portable format as Settings. Browser-local IndexedDB safety backups are not portable.
 for(const s of portable.spaces)delete s.safetyBackup;
 const stateText=JSON.stringify(portable);let h=2166136261;for(let i=0;i<stateText.length;i++){h^=stateText.charCodeAt(i);h=Math.imul(h,16777619);}
 const name='OTG-PORTABLE-BACKUP-BEFORE-CUT-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
 const payload={format:'OTG_PORTABLE_BACKUP',formatVersion:2,app:'Out The Garage!',appVersion:'8.0.453',exportedAt:new Date().toISOString(),sourceStore:STORE(),stateChecksum:(h>>>0).toString(16).padStart(8,'0'),stateLength:stateText.length,data:{state:portable,checkpoint:root.localStorage.getItem('OTG_Event_Final_Checkpoint_v6092')||null}};
 const url=root.URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 const link=root.document.createElement('a');link.href=url;link.download=name;root.document.body.appendChild(link);try{link.click();backup=saved;}finally{link.remove();setTimeout(()=>root.URL.revokeObjectURL(url),3000);}
 return name;
}
function activate(confirmation){
 if(!RELEASE_AUTHORISED)fail('Activation disabled in this release');if(confirmation!=='ACTIVATE OFFICIAL CUT')fail('Explicit activation confirmation required');
 if(activating)fail('Activation already in progress');const x=sp();if(active(x))fail('Already activated: duplicate migration blocked');
 if(!backupCurrent(x))fail('Download and check a fresh backup first. Saved data must not change between backup and activation.');
 const before=root.TET2OfficialRace401.inspect(),{a}=readiness();
 if(!before.b.startedAt||!before.b.baseCars)fail('This migration requires an existing frozen official tournament');
 const prev=clone(x),native=savedState(x),qa=x[QA],prep=x[PREP];activating=true;
 let retired=false;
 try{
  // Validate the fully combined live scheduler BEFORE committing any persistent data.
  x[KEY]=a;
  const after=root.TET2OfficialRace401.inspect();
  if(after.rows.length!==a.candidate.rows.length||after.b.signature!==before.b.signature||!same(after.b,before.b)||!same(after.ledger,before.ledger))fail('Protected official progress changed');
  if(before.position<=5&&(after.position!==before.position||!same(after.proposal,before.proposal)))fail('Protected opening race changed');
  for(const d of Object.values(before.b.definitions))if(!root.TET2OfficialRace401.verifyLockedSlot({spaceId:S(x.id),scheduleId:d.scheduleId,slotId:d.slotId,lockHash:d.lockHash}).verified)fail('Protected draw failed combined verification');
  const unmarked={...x};delete unmarked[KEY];if(!same(unmarked,prev))fail('Unexpected Space change before save');
  if(root.localStorage.getItem(STORE())!==native.raw||root.localStorage.getItem(ROUTE_KEY)!==native.route)fail('Saved data changed during activation; reopen OTG!');
  // A validated candidate and the QA programme duplicate the entire schedule in native storage.
  // They are test-only, already present in the explicit portable backup. Replace BOTH with
  // the official marker in the SAME native write; never perform a preliminary destructive save.
  const expected=clone(prev);delete expected[QA];delete expected[PREP];expected[KEY]=a;
  const projected=clone(native.full),index=projected.spaces.findIndex(s=>S(s.id)===S(x.id));
  projected.spaces[index]=expected;
  const savedChars=native.raw.length-JSON.stringify(projected).length;
  if(savedChars<=0)fail('Compact activation would not reduce storage; original save unchanged');
  delete x[QA];delete x[PREP];retired=true;
  if(!same(x,expected))fail('Unexpected Space change during QA retirement');
  // The native save is a single synchronous localStorage.setItem. Quota failure leaves its old value intact.
  root.rhSave();
  backup=null;
  return {activated:true,total:a.candidate.rows.length,protectedDraws:Object.keys(before.b.definitions).length,protectedResults:Object.values(before.ledger.slots).reduce((n,s)=>n+Object.keys(s.results||{}).length,0),savedChars};
 }catch(e){delete x[KEY];if(retired){x[QA]=qa;x[PREP]=prep;}
  if(e?.name==='QuotaExceededError')fail('Browser storage still full. Original schedule and QA data retained; do not clear app data.');
  throw e;}finally{activating=false;}
}
let combinedBase=null,combinedMarker=null,combinedView=null;
function combined(base,a){if(!a)return base;if(base===combinedBase&&a===combinedMarker&&combinedView)return combinedView;const c=a.candidate;
 if(c.baseCount!==base.rows.length)fail('Original visit count changed');let n=0;
 const rows=c.rows.map((r,i)=>{if(r.position!==i+1)fail('Saved slot numbering invalid');if(r.origin==='cut')return r;
  const old=base.rows[n++];if(!old)fail('Missing original visit');
  // Original pending Swiss visits may become playable after new acquisitions; no other row mutation is allowed.
  if(!sameVisit(r,old)&&!(r.pending===true&&old.pending===false&&r.origin==='swiss'&&sameVisit({...r,pending:false,workload:old.workload},old)))fail('Original visit changed: '+r.position);
  return {...old,position:r.position};});
 if(n!==base.rows.length||!eq(rows.slice(0,5),base.rows.slice(0,5)))fail('Original schedule or opening slots changed');
 combinedBase=base;combinedMarker=a;combinedView={...base,rows,audit:{...base.audit,count:rows.length,cut:rows.length-n,original:n}};return combinedView;}
function routeView(base,rows,a){if(!a)return base;
 if(base.evidenceKey!==a.routeEvidence) {
  // Pending Swiss row changes can alter workload but must never alter original route evidence.
  fail('Original route identity changed; no redraw performed');
 }
 const pool=root.TET2Cut447.pool(root.TET2RouteControl396.catalogue);if(!pool.length)fail('No Cut routes');
 const byPos=new Map(base.assigned.map(x=>[x.position,x])),assigned=[],issues=[];let n=0;
 const random=rng(a.digest+'|routes'),recent=[];let bag=[];
 for(const r of rows){if(r.origin!=='cut'){const p=++n,old=byPos.get(p);if(old){assigned.push({...old,position:r.position});recent.push(...old.tracks.map(t=>t.id));}else{for(const issue of base.issues.filter(x=>x.position===p))issues.push({...issue,position:r.position});}continue;}
  if(!bag.length)bag=[...pool];const fresh=bag.filter(t=>!recent.slice(-5).includes(t.id)),choices=fresh.length?fresh:bag,t=choices[Math.floor(random()*choices.length)];bag=bag.filter(x=>x.id!==t.id);recent.push(t.id);
  assigned.push({position:r.position,eventId:r.eventId,visit:r.visit,stage:r.stage,pool:'CUT',tracks:[{id:t.id,name:t.name,discipline:t.discipline,world:t.world}],recentRepeat:!fresh.length&&recent.slice(-6,-1).includes(t.id),special:null});}
 return {...base,total:rows.length,assigned,issues,complete:issues.length===0&&assigned.length===rows.length,distinct:new Set(assigned.flatMap(r=>r.tracks.map(t=>t.id))).size};}
function eventFor(x,id){const a=active(x),e=a?.candidate.events[id];if(!e)fail('Cut event missing from authorised combined schedule');return e;}
function qualifiers(x,row){return eventFor(x,row.eventId).stages[row.round].advance[row.group];}
function ranked(ids,results){return [...ids].sort((a,b)=>results['g:0:'+a]-results['g:0:'+b]||ids.indexOf(a)-ids.indexOf(b));}
function completed(b,x,row,expected,context){const d=b.definitions[String(row.position)],slot=x[LED]?.slots['TET2-'+row.position];
 if(!slot?.completedAt||!d||!context.sameDef(d,slot.definition)||!context.sameDef(d,expected))fail('Earlier Cut group not complete and authenticated: '+row.position);
 if(Object.keys(slot.results).length!==d.carIds.length||d.carIds.some(id=>!Number.isSafeInteger(slot.results['g:0:'+id])||slot.results['g:0:'+id]<=0))fail('Cut times missing or invalid');
 return ranked(d.carIds,slot.results);}
function specFor(b,row,ids,route,context){return {source:context.source,scheduleId:'TET2-397-'+b.signature,slotId:'TET2-'+row.position,competitionId:row.eventId,
 lockHash:context.hash(JSON.stringify({signature:b.signature,cut:[row.position,row.eventId,row.round,row.group],ids,track:route.id})),label:'#'+row.position+' · '+row.name+' · '+row.stage,mode:'group',carIds:[...ids],tracks:[route.name]};}
function reconstruct(b,x,rows,id,through,track,context){const e=eventFor(x,id),all=rows.filter(r=>r.eventId===id),owned=new Set(x.cars.map(c=>S(c.id)));let ids=e.ids;
 if(ids.some(id=>!owned.has(id)))fail('A frozen Cut entrant is no longer owned');
 const rounds=[];for(let r=0;r<=through;r++){
  const visits=all.filter(v=>v.round===r),stage=e.stages[r];if(!stage||visits.length!==stage.sizes.length)fail('Cut round structure changed');
  // Reconstruct deterministically from official results only. No QA draws or times are read.
  const draw=root.TET2Cut447.draw(ids,root.TET2RouteControl396.catalogue,[],rng(b.signature+'|'+id+'|'+r));
  const specs=visits.map((v,i)=>{if(v.group!==i||draw[i].carIds.length!==stage.sizes[i]||draw[i].qualifiers!==stage.advance[i])fail('Cut group layout mismatch');
   const route=track.assigned.find(t=>t.position===v.position&&t.eventId===id)?.tracks[0];if(!route)fail('Cut course missing');return specFor(b,v,draw[i].carIds,route,context);});
  rounds.push({visits,specs});if(r<through)ids=visits.flatMap((v,i)=>completed(b,x,v,specs[i],context).slice(0,stage.advance[i]));
 }
 return {e,rounds};}
function plan(b,x,rows,row,track,context){const {e,rounds}=reconstruct(b,x,rows,row.eventId,row.round,track,context),round=rounds.at(-1);
 if(!b.events[row.eventId]){if(row.round!==0||row.group!==0)fail('Cut event has no opening draw');b.events[row.eventId]={field:[...e.ids],name:e.name};}
 if(!eq(b.events[row.eventId].field,e.ids))fail('Frozen Cut field changed');
 // Saved definitions remain the authenticated group draw; later groups derive from the same seed.
 return round.specs[row.group];}
function receipt(b,x,rows,id,track,context){const e=eventFor(x,id),{rounds}=reconstruct(b,x,rows,id,e.stages.length-1,track,context);
 const results=rounds.map(round=>round.visits.map((v,i)=>completed(b,x,v,round.specs[i],context)));
 const final=results.at(-1)[0];if(final.length!==2)fail('Expected a two-car Cut final');
 // For a 3+ field the last eliminated third-place car from the single penultimate group is bronze.
 const pen=results.at(-2);if(e.ids.length>=3&&(!pen||pen.length!==1||pen[0].length<3))fail('Cut bronze cannot be established from final qualifying round');
 const manufacturerOnly=e.family==='Manufacturer'&&new Set(e.ids.map(id=>S(x.cars.find(c=>S(c.id)===id)?.make))).size===1;
 return {eventId:id,kind:manufacturerOnly?'manufacturer-cut':'cut',format:'standings',completed:true,verified:true,fieldCarIds:e.ids,medals:{gold:[final[0]],silver:[final[1]],bronze:e.ids.length>=3?[pen[0][2]]:[]},proof:context.hash(JSON.stringify({signature:b.signature,id,defs:rounds.flatMap(r=>r.specs),results:rounds.flatMap(r=>r.visits.map(v=>x[LED].slots['TET2-'+v.position].results))}))};}
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function html(){try{
 const x=sp(),a=active(x);if(a)return `<section><h3>OFFICIAL CUT · ACTIVE</h3><p>${a.candidate.baseCount} original + ${a.candidate.rows.length-a.candidate.baseCount} Cut = ${a.candidate.rows.length} slots. Temporary QA copies are retired from live storage (retained in the pre-activation backup). Activation complete; cannot run twice.</p></section>`;
 const r=readiness();return `<section><h3>OFFICIAL CUT INTEGRATION · READY</h3><p>Migration checks passed: ${r.original} original + ${r.cut} Cut = ${r.total} slots · ${r.competitions} competitions. ${r.protectedDraws} protected draws · ${r.protectedResults} protected results. No QA times copied. Nothing has been activated.</p><p>Storage fix: the two temporary schedule copies will be replaced by one official schedule in a single save. QA data remains in your downloaded pre-activation backup. If saving fails, the original live save stays intact.</p><p>Medals are awarded only at the end of the competition: final winner gold, runner-up silver; for 3+ entrants, third in the last qualifying group bronze. For two entrants, no bronze. Equal times use original group draw order. Existing Race Off bronze duels are unchanged.</p><button type="button" class="t2-btn" data-t2-cut452="backup">DOWNLOAD PRE-ACTIVATION BACKUP</button><p>${backupCurrent(x)?'Backup download requested. Check the file is saved before activating.':'A fresh backup is required before activation.'}</p><button type="button" class="t2-btn" data-t2-cut452="activate" ${backupCurrent(x)?'':'disabled'}>ACTIVATE OFFICIAL CUT · ${r.total} SLOTS</button></section>`;
 }catch(e){return `<section><h3>OFFICIAL CUT INTEGRATION · SAFE STOP</h3><p>${esc(e.message)}</p></section>`;}}
function action(e,render){const btn=e.target.closest?.('[data-t2-cut452]');if(!btn)return false;try{
 if(btn.dataset.t2Cut452==='backup'){const name=downloadBackup();root.alert?.('Backup download requested: '+name+'\nCheck the file is saved in Downloads before activating.');}
 else if(btn.dataset.t2Cut452==='activate'){
  const r=readiness();if(!backupCurrent(sp()))fail('Download and check a fresh backup first');
  if(!root.confirm?.(`ACTIVATE OFFICIAL CUT?\n\n${r.original} original + ${r.cut} Cut = ${r.total} slots. Slots 1–5 and existing results stay. No QA times are copied. The two temporary QA/preparation copies will be removed from live storage in the same save, and are retained in your downloaded backup.\n\nConfirm you have saved the backup and approve final-only medals: gold/silver from the two-car final; bronze from third in the last qualifying group (none for a two-car field). Equal times use group draw order.\n\nThis is a one-time activation, not a tournament reset.`))return true;
  activate('ACTIVATE OFFICIAL CUT');root.alert?.('Official Cut activated. Existing racing progress preserved.');
 }
 }catch(err){root.alert?.(err.message);}render();return true;}
root.TET2CutOfficial451=Object.freeze({active,readiness,activate,combined,routeView,qualifiers,plan,receipt,html,action,downloadBackup,key:KEY});
})(typeof window==='undefined'?globalThis:window);
