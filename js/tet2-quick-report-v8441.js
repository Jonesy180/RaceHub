/* OTG! MAIN 8.0.441: read-only pre-bank race feedback. No persistent writes,
   no record qualification changes, no advancement or medal logic. */
(function(root,factory){'use strict';const a=factory(root);if(root)root.TET2QuickReport441=a;if(typeof module==='object'&&module.exports)module.exports=a;})(typeof window!=='undefined'?window:globalThis,function(root){'use strict';
const S=x=>String(x??'').trim(),E=x=>S(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const good=(v,k)=>Number.isSafeInteger(v)&&(k==='distance'?v>=0:v>0);
const fmt=(v,k)=>{if(!Number.isFinite(v))return '—';v=Math.round(v);return k==='distance'?(v/100).toFixed(2)+' m':String(Math.floor(v/60000)).padStart(2,'0')+':'+String(Math.floor(v%60000/1000)).padStart(2,'0')+'.'+String(v%1000).padStart(3,'0')};
function observations(p){if(p?.mode==='raceoff')return [{id:p.carA,track:p.track,value:p.timeA,kind:'time'},{id:p.carB,track:p.track,value:p.timeB,kind:'time'}];
if(p?.mode==='aero')return [{id:p.carId,track:p.discipline==='jump'?p.jumpFacility:p.track,value:p.discipline==='jump'?p.distanceCm:p.timeMs,kind:p.discipline==='jump'?'distance':'time'}];
if(['group','relay'].includes(p?.mode))return [{id:p.carId,track:p.track,value:p.timeMs,kind:'time'}];return [];}
function before(sp,p){if(!sp||!p||!root.TET2Records439?.readEntries)return null;
const history=root.TET2Records439.readEntries(sp),rows=[];
for(const x of observations(p)){
 if(!S(x.track)||!S(x.id)||!good(x.value,x.kind))continue;
 const relevant=history.filter(h=>h.track===S(x.track)&&h.kind===x.kind&&good(h.value,h.kind));
 // The average is frozen before the newly banked result enters the ledger.
 const mean=relevant.length?relevant.reduce((n,h)=>n+h.value,0)/relevant.length:null;
 const carHistory=relevant.filter(h=>h.carId===S(x.id));
 const previous=carHistory.length?(x.kind==='distance'?Math.max(...carHistory.map(h=>h.value)):Math.min(...carHistory.map(h=>h.value))):null;
 const car=sp.cars?.find(c=>S(c.id)===S(x.id));const name=S(car?.name)||[car?.make,car?.model,car?.year].filter(Boolean).join(' ')||S(x.id);
 const delta=mean===null?null:(x.kind==='distance'?x.value-mean:mean-x.value);
 rows.push({carName:name,track:S(x.track),kind:x.kind,value:x.value,average:mean,previous,count:relevant.length,delta});
}return rows.length?{rows}:null;}
function details(q,compact=false){if(!q?.rows?.length)return '';
return `<div class="t2-quick-details441 ${compact?'is-embedded':''}">${q.rows.map(r=>{
 const diff=r.delta===null?'<strong class="no-average">AVERAGE NOT ESTABLISHED</strong>':`<strong class="${r.delta>0?'is-faster':r.delta<0?'is-slower':'is-equal'}">${r.delta>0?'▲ ':r.delta<0?'▼ ':''}${r.kind==='distance'?Math.abs(r.delta/100).toFixed(2)+' m':(Math.abs(r.delta)/1000).toFixed(3)+' s'} ${r.delta>0?'BETTER':r.delta<0?'BELOW':'ON'} AVERAGE</strong>`;
 return `<section class="t2-quick-row441"><p class="t2-quick-car441">${E(r.carName)} · ${E(r.track)}</p><div class="t2-quick-metrics441"><span>YOUR ${r.kind==='distance'?'DISTANCE':'TIME'}<b>${E(fmt(r.value,r.kind))}</b></span><span>HISTORICAL AVERAGE<b>${r.average===null?'—':E(fmt(r.average,r.kind))}</b></span><span>PREVIOUS CAR BEST<b>${r.previous===null?'FIRST ATTEMPT':E(fmt(r.previous,r.kind))}</b></span></div><p class="t2-quick-delta441">${diff}</p><p class="t2-quick-context441">${r.count?`${r.count} comparable earlier official result${r.count===1?'':'s'}`:'First result on this course'} · Comparison excludes this save</p></section>`;
 }).join('')}</div>`;}
function overlay(q){if(!q?.rows?.length)return '';return `<div class="t2-quick-mask441" data-t2-quick-screen="yes" role="dialog" aria-modal="true" aria-label="Quick race report"><section class="t2-quick-card441"><div class="t2-quick-top441">OTG! · TET2 <b>RACE BANKED ✓</b></div><h2>QUICK RACE REPORT</h2>${details(q)}<button type="button" data-t2-action="continue-quick441">CONTINUE RACING →</button></section></div>`;}
return Object.freeze({before,overlay,details,version:'8.0.441'});
});
