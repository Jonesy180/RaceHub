(function(root){'use strict';
const KEY='tet2CutIntegrationQA448', clone=x=>JSON.parse(JSON.stringify(x));
function merge(base,plan,rng=Math.random){if(base.length<5||base.some(r=>r.origin==='cut'))throw Error('Invalid baseline');const rows=base.slice(0,5).map(clone),tail=base.slice(5).map(clone),cut=[];const events={};for(const e of plan.events){const id='CUT:'+e.family+':'+e.name;if(events[id])throw Error('Duplicate Cut event');events[id]={...clone(e),groups:{}};let visit=0;e.stages.forEach((s,r)=>s.sizes.forEach((n,g)=>cut.push({eventId:id,name:e.name,family:'Cut · '+e.family,mode:'Cut',origin:'cut',format:'CUT',stage:`Round ${r+1} · Group ${g+1}/${s.sizes.length}`,round:r,group:g,visit:++visit,visitTotal:e.slots,workload:n})));}while(tail.length||cut.length){const take=cut.length&&(!tail.length||rng()<cut.length/(cut.length+tail.length));rows.push((take?cut:tail).shift());}return {rows:rows.map((r,i)=>({...r,position:i+1})),events,baseCount:base.length,official:false};}
function get(){const sp=root.rhSpace();return sp[KEY]||null;}
function qaOnly(){if(root.rhSpace()?.tet2CutOfficialSchedule451)throw Error('Official Cut is active; QA is archived.');}
function save(b){const sp=root.rhSpace(),old=sp[KEY];sp[KEY]=b;try{root.rhSave();}catch(e){if(old===undefined)delete sp[KEY];else sp[KEY]=old;throw e;}return b;}
function create(){qaOnly();if(get())return get();const sp=root.rhSpace(),base=root.TET2AssembledList379.snapshot().rows;const ledger=sp.tet2OfficialSlotLedgerV8361?.slots||{};if(Object.keys(ledger).some(k=>!/^TET2-[1-5]$/.test(k)))throw Error('Existing progress beyond Slot 5: migration blocked');const p=root.TET2Cut447.plan(sp.cars,c=>{const x=root.TET2StockClass430?.lookup(c);return x?.verified?x.level:null;});return save(merge(base,p));}
function group(b,row,tracks){const e=b.events[row.eventId],r=row.round; if(!e.groups[r]){let ids=e.ids;if(r){const prev=e.groups[r-1];if(!prev||prev.length!==e.stages[r-1].sizes.length||prev.some(g=>g.carIds.some(id=>!Number.isInteger(g.results[id])||g.results[id]<=0)))throw Error('Previous round incomplete');ids=prev.flatMap(g=>rank(g).slice(0,g.qualifiers));}e.groups[r]=root.TET2Cut447.draw(ids,tracks).map(g=>({...g,results:{},phase:'setup'}));}return e.groups[r][row.group];}
function rank(g){return g.carIds.filter(id=>Object.hasOwn(g.results,id)).sort((a,b)=>g.results[a]-g.results[b]||g.carIds.indexOf(a)-g.carIds.indexOf(b));}
function bank(g,id,ms){if(id!==g.carIds.find(x=>!Object.hasOwn(g.results,x))||!Number.isInteger(ms)||ms<=0)throw Error('Invalid or duplicate result');g.results[id]=ms;g.phase='standings';}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let page=0;function html(){const b=get();return `<section id="cut-qa448"><h3>STAGE 4C — INTEGRATION QA ONLY</h3><p>Official schedule unchanged. No official activation, records or medals.</p>${!b?'<button data-cutqa="create">BUILD PERSISTENT QA EVIL LIST</button>':`<button data-cutqa="prepare">PREPARE CLEAN OFFICIAL CANDIDATE</button><p>${root.rhSpace()[PREP]?'Clean candidate saved. Activation disabled.':'No official candidate saved.'}</p><p>${b.baseCount} original + ${b.rows.length-b.baseCount} Cut = ${b.rows.length} slots</p><p>${Object.keys(b.events).length} Cut competitions</p><button data-cutqa="prev">Previous</button> Page ${page+1}/${Math.ceil(b.rows.length/50)} <button data-cutqa="next">Next</button>${b.activePosition?raceHtml(b):''}<ol>${b.rows.slice(page*50,page*50+50).map(r=>`<li>Slot ${r.position} · ${esc(r.name)} · ${esc(r.stage)} ${r.origin==='cut'?`<button data-cutrace="open" data-position="${r.position}">OPEN QA SLOT</button>`:''}</li>`).join('')}</ol>`}</section>`;}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const a=ev.target.closest('[data-cutqa]')?.dataset.cutqa;if(!a)return;try{qaOnly();if(a==='create')create();else if(a==='prepare')prepare();else page=Math.max(0,Math.min(Math.ceil(get().rows.length/50)-1,page+(a==='next'?1:-1)));document.getElementById('cut-qa448').outerHTML=html();}catch(e){alert(e.message);}});
function action(a,position,value){qaOnly();const b=clone(get());const row=b.rows[position-1];if(!row||row.origin!=='cut')throw Error('Not a Cut slot');const g=group(b,row,root.TET2RouteControl396.catalogue);const next=g.carIds.find(id=>!Object.hasOwn(g.results,id));if(a==='open')b.activePosition=position;else {if(b.activePosition!==position||!next)throw Error('No active race');if(a==='confirm'&&g.phase==='setup')g.phase='entry';else if(a==='next'&&g.phase==='standings')g.phase='setup';else if(a==='bank'&&g.phase==='entry')bank(g,next,root.TET2ResultsEntry360.timeMs(value));else throw Error('Invalid race phase');}return save(b);}
function raceHtml(b){const row=b.rows[b.activePosition-1];if(!row||row.origin!=='cut')return '';const g=b.events[row.eventId].groups[row.round][row.group],ranked=rank(g),next=g.carIds.find(id=>!Object.hasOwn(g.results,id)),complete=next===undefined,fmt=root.TET2ResultsEntry360.display,names=Object.fromEntries(root.rhSpace().cars.map(c=>[String(c.id),[c.year,c.make,c.model||c.name].filter(Boolean).join(' ')])),name=id=>esc(names[id]||id),button=(a,label)=>`<button data-cutrace="${a}" data-position="${row.position}">${label}</button>`,d=g.track.discipline||'',setup=/cross country/i.test(d)?'CROSS COUNTRY':/dirt|rally/i.test(d)?'DIRT / RALLY':/road|street|hot wheels/i.test(d)?'ROAD / STREET':'CHECK COURSE SETUP';return `<section style="overflow-wrap:anywhere"><h3>QA SLOT ${row.position} · ${esc(row.name)} · ${esc(row.stage)}</h3><p>${esc(g.track.name)} · ${esc(d)}</p><p>${ranked.length}/${g.carIds.length} raced · ${g.qualifiers} qualify</p>${!complete&&g.phase==='setup'?`<h3>NEXT: ${name(next)}</h3><p>Setup reminder: ${setup}. Confirm the correct tune before racing.</p>${button('confirm','SETUP READY')}`:!complete&&g.phase==='entry'?`<h3>${name(next)}</h3><label>Race time <input id="cut-time449" inputmode="numeric" placeholder="03:36.784"></label>${button('bank','BANK QA TIME')}`:''}<h3>${complete?'FINAL GROUP STANDINGS':'LIVE GROUP STANDINGS'}</h3><p>${complete?'QA group complete.':'Qualification is provisional.'} ${ranked.length>=g.qualifiers?'Cut-off: '+fmt(g.results[ranked[g.qualifiers-1]]):'Cut-off not established'}</p><table style="width:100%;text-align:left;table-layout:fixed"><colgroup><col style="width:10%"><col style="width:58%"><col style="width:32%"></colgroup><tbody>${[...ranked,...g.carIds.filter(id=>!Object.hasOwn(g.results,id))].map((id,i)=>`<tr style="color:${i>=ranked.length?'#aab0b8':i<g.qualifiers?'#66e69a':'#ff7777'}"><td>${i<ranked.length?i+1:'—'}</td><td>${name(id)}</td><td>${i<ranked.length?fmt(g.results[id]):'Yet to race'}</td></tr>`).join('')}</tbody></table>${!complete&&g.phase==='standings'?button('next','NEXT CAR — '+name(next)):''}<p>${button('close','BACK TO QA LIST')}</p></section>`;}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const btn=ev.target.closest('[data-cutrace]');if(!btn)return;try{qaOnly();if(btn.dataset.cutrace==='close'){const b=clone(get());delete b.activePosition;save(b);}else action(btn.dataset.cutrace,Number(btn.dataset.position),document.getElementById('cut-time449')?.value);document.getElementById('cut-qa448').outerHTML=html();}catch(e){alert(e.message);}});
// Preparation only: never replace the official scheduler or its signed ledger.
const PREP='tet2CutOfficialPreparation450';
function candidate(base,qa,cars){
 if(!qa||qa.official!==false||qa.baseCount!==base.length)throw Error('QA schedule missing or baseline changed');
 const original=qa.rows.filter(r=>r.origin!=='cut');
 const normalize=(r,i)=>({...r,position:i+1});
 if(JSON.stringify(original.map(normalize))!==JSON.stringify(base.map(normalize)))throw Error('Original visits changed');
 if(JSON.stringify(qa.rows.slice(0,5))!==JSON.stringify(base.slice(0,5)))throw Error('Opening slots changed');
 const ids=new Set(cars.map(c=>String(c.id))),events={},seen=new Map();
 for(const [id,e] of Object.entries(qa.events)){
  if(!e.ids.every(x=>ids.has(x))||new Set(e.ids).size!==e.ids.length)throw Error('Cut roster changed');
  const stages=root.TET2Cut447.rounds(e.ids.length);
  if(JSON.stringify(stages)!==JSON.stringify(e.stages))throw Error('Invalid Cut stages');
  events[id]={family:e.family,name:e.name,ids:[...e.ids],stages,slots:e.slots,races:e.races,groups:{}};
 }
 for(const [i,r] of qa.rows.entries()){
  if(r.position!==i+1)throw Error('Invalid slot numbering');
  if(r.origin!=='cut')continue;
  const e=events[r.eventId],n=seen.get(r.eventId)||0;
  if(!e)throw Error('Unknown Cut competition');
  const expected=e.stages.flatMap((s,round)=>s.sizes.map((workload,group)=>({round,group,workload})))[n];
  if(!expected||r.visit!==n+1||r.visitTotal!==e.slots||Object.keys(expected).some(k=>r[k]!==expected[k]))throw Error('Cut dependency mismatch');
  seen.set(r.eventId,n+1);
 }
 for(const [id,e] of Object.entries(events))if(seen.get(id)!==e.slots||e.slots!==e.stages.reduce((n,s)=>n+s.sizes.length,0))throw Error('Missing Cut visits');
 return {schema:1,official:false,activationEnabled:false,baseCount:base.length,rows:clone(qa.rows),events};
}
function prepare(){qaOnly();const sp=root.rhSpace();if(sp.catalogueKey!=='fh5-catalogue-v1')throw Error('Select FH5 Space');
 const ledger=sp.tet2OfficialSlotLedgerV8361?.slots||{},defs=sp.tet2RaceControlV8397?.definitions||{};
 if(Object.keys(ledger).some(k=>!/^TET2-[1-5]$/.test(k))||Object.keys(defs).some(k=>! /^[1-5]$/.test(k)))throw Error('Official progress beyond Slot 5; preparation blocked');
 const fresh=candidate(root.TET2AssembledList379.snapshot().rows,get(),sp.cars);
 if(sp[PREP]){if(JSON.stringify(sp[PREP])!==JSON.stringify(fresh))throw Error('Existing preparation differs; no overwrite');return sp[PREP];}
 sp[PREP]=fresh;try{root.rhSave();}catch(e){delete sp[PREP];throw e;}return fresh;
}
function activate(){throw Error('Official activation disabled: signed schedule and honours bridge migration not installed');}
const api={merge,group,rank,bank,html,create,get,action,candidate,prepare,activate};root.TET2CutIntegration450=api;if(typeof module==='object')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
