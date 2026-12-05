/* Draw only unstarted TET2 slots. Keep the baseline schedule signature intact. */
(function(root){'use strict';
const circuit=t=>/\b(circuit|scramble)\b/i.test(t.name);
const cap=n=>n<=4?1:n<=6?2:Math.floor(n/4);
const names=d=>d?.tracks||[...new Set((d?.matches||[]).map(m=>m.track))];
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
function phase(r){if(r.format==='BRONZE')return 'bronze';if(r.origin==='custom-upgrade')return 'all';if(r.origin==='historical'&&r.mode==='Race Off'){const v=root.TET2HistoricalSource382?.[r.eventId]?.visits?.[Number(r.stage.match(/source visit\s+(\d+)/i)?.[1]||r.visit)-1];return String(v?.action||r.stage).toUpperCase().match(/^(PRELIMINARY|QUARTER\w*|SEMI\w*|FINAL|ROUND OF \d+)/)?.[0]||r.stage;}return r.stage.replace(/ · batch \d+\/\d+$/,'');}
function apply(spec,b,sp,rows,pos,track){const row=rows[pos-1];if(pos<6||spec.mode==='aero'||b.definitions[String(pos)])return spec;
 const old=names(spec),n=old.length;if(!n)return spec;
 // Swiss aggregate times must be comparable: keep the first locked course for the entire cup.
 const swiss=row.origin==='swiss'||/^T2-SWISS-\d+$/.test(row.eventId);
 const shared=row.mode==='Race Off'||row.origin==='custom-upgrade';
 const earlier=rows.slice(0,pos-1).filter(r=>r.eventId===row.eventId&&b.definitions[String(r.position)]);
 const prior=swiss?earlier[0]:shared&&earlier.reverse().find(r=>phase(r)===phase(row));
 let chosen=prior?names(b.definitions[String(prior.position)]):null;
 if(!chosen){const api=root.TET2RouteControl396, pool=api.classify(row).pool;
 const chaos=/^All (?:Normal |Race |Off-Road \/ Buggy |Drift )?Cars?\b/i.test(row.name)||/^(N-ALL-RO|RC-ALL-[FR]|OR-ALL-[FR])$/.test(row.eventId);
 const cats={'ROAD / STREET':'ROAD','OFF-ROAD':'OFFROAD','RALLY ADVENTURE':'RALLY','HOT WHEELS':'HOT_WHEELS'};
 let options=api.catalogue.filter(t=>t.standard&&!t.finale&&(chaos?t.category!=='DRAG':t.category===cats[pool]));
 if(!options.length)return spec;
 const ids=spec.carIds||spec.matches?.flatMap(m=>m.carIds)||spec.teams?.flatMap(t=>t.carIds)||[];
 const cars=sp.cars.filter(c=>ids.includes(String(c.id)));const types=cars.map(c=>String(c.classType||c.type||'').toLowerCase());
 if(!chaos&&['ROAD / STREET','OFF-ROAD'].includes(pool)&&types.length){const off=types.filter(t=>/rally|off.?road|bugg|utv|pickup|truck|4x4/.test(t)).length;if(off===types.length)options=api.catalogue.filter(t=>t.standard&&!t.finale&&t.category==='OFFROAD');else if(off===0&&pool==='ROAD / STREET')options=options.filter(t=>t.category==='ROAD');}
 const recent=new Set(Object.keys(b.definitions).map(Number).filter(p=>p<pos&&p>=pos-5).flatMap(p=>names(b.definitions[String(p)])));
 const usage=new Map();for(const d of Object.values(b.definitions))for(const t of names(d))usage.set(t,(usage.get(t)||0)+1);
 const seed=b.signature+'|'+pos+'|'+row.eventId;chosen=[];let circuits=0;
 for(let i=0;i<n;i++){const eligible=options.filter(t=>!chosen.includes(t.name)&&(chaos||!circuit(t)||circuits<cap(n)));eligible.sort((a,z)=>Number(recent.has(a.name))-Number(recent.has(z.name))+(0)|| (usage.get(a.name)||0)-(usage.get(z.name)||0)||hash(seed+'|'+i+'|'+a.id)-hash(seed+'|'+i+'|'+z.id));if(!eligible.length)throw Error('Smart Track Draw: insufficient eligible routes within circuit limit');const t=eligible[0];chosen.push(t.name);if(circuit(t))circuits++;}
 }
 if(chosen.length!==n)throw Error('Smart Track Draw: shared route count mismatch');
 const out=JSON.parse(JSON.stringify(spec));if(out.tracks)out.tracks=chosen;else out.matches.forEach(m=>m.track=chosen[0]);out.lockHash=hash(JSON.stringify([spec.lockHash,chosen])).toString(16).padStart(8,'0');return out;
}
root.TET2SmartDraw443={apply,cap,circuit};if(typeof module==='object')module.exports=root.TET2SmartDraw443;
})(typeof window!=='undefined'?window:globalThis);
