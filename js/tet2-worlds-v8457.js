/* TET2 v8.0.434: stock pre-race setup checks and factory-stock championships + official-slot ledger interface, using existing native FH5 Space; read-only until a locked Controlled Chaos schedule supplies a slot.
   Strict isolation: practice draw uses its own browser key, never rhSave or fake OTG racing records. */
(function(){
  'use strict';
  const ROOT='assets/tet2-stage4-v8359/';
  const KEY='tet2Stage4WorldChoiceV8359';
  const ALWAYS='tet2Stage4AlwaysChooseV8359';
  const allowed=['hq','race','evil','medals','pit','swiss','hall','bible'];
  const labels={race:'Race Control',evil:'Evil List',medals:'Medal Tables',pit:'Pit Wall',swiss:'Swiss War Room',hall:'Hall of Shame',bible:'Character Bible'};
  const esc=(s)=>String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]||'&#39;'));
  const art=(name)=>(name==='world'?ROOT:'assets/tet2-stage4-v8457/')+name+'.webp';
  const panel=(title,html)=>`<section class="t2-panel"><h2>${esc(title)}</h2>${html}</section>`;
  const empty=(msg)=>`<div class="t2-empty">${esc(msg)}</div>`;
  let world=null, page='hq', el, tab, resetOpen434=false, sessionPopup442=false;
  function read(k){try{return localStorage.getItem(k);}catch(_){return null}}
  function write(k,v){try{localStorage.setItem(k,v)}catch(_){}}
  function backToOTG(){resetAeroKeyboardViewport();world='otg';write(KEY,'otg');el.hidden=true;tab.hidden=true;document.body.style.removeProperty('overflow');try{if(typeof window.show==='function')window.show('home')}catch(_){}ensureOTGTile();}
  function enterTET2(next='hq'){
    sessionPopup442=false;resetAeroKeyboardViewport();world='tet2';page=(allowed.includes(next)||next==='entry'||next==='summary')?next:'hq';write(KEY,'tet2');tab.hidden=true;el.hidden=false;
    document.body.style.overflow='hidden';render(true);
    // The user's ENTER RACE RESULTS gesture should start in MINUTES, not
    // wherever their finger last landed on an invisible digit segment.
    if(page==='entry'&&!el.querySelector('.t2-briefing-mask434'))focusNextMinutes();
  }
  // World switching belongs to the OTG! DASHBOARD ONLY, not a floating tab
  // over Garage, Race Off, Records or any other OTG! screen. The existing
  // dashboard is rebuilt by the original app, so re-attach this tile whenever
  // its grid is re-rendered. This never touches saved racing/garage state.
  function ensureOTGTile(){
    const grid=document.querySelector('#home .v7DashGrid');
    if(!grid||grid.querySelector('.tet2-world-tile415'))return;
    const button=document.createElement('button');
    button.type='button';
    button.className='v7DashTile tet2-world-tile415';
    button.setAttribute('aria-label','Enter TET2 — The Evil Tournament');
    button.innerHTML='<i aria-hidden="true"><span>TET<strong>2</strong></span></i><span><b>TET2</b><small>The Evil Tournament</small></span><em aria-hidden="true">›</em>';
    button.addEventListener('click',()=>enterTET2('hq'));
    // Beside SETTINGS, at the end of the existing 2-column Smart Tile grid.
    grid.appendChild(button);
  }
  function watchOTGDashboard(){
    const home=document.getElementById('home');
    if(!home)return;
    let pending=false;
    new MutationObserver(()=>{
      if(pending)return;
      pending=true;
      requestAnimationFrame(()=>{pending=false;ensureOTGTile()});
    }).observe(home,{childList:true,subtree:true});
    ensureOTGTile();
  }
  function chooser(){world='choose';tab.hidden=true;el.hidden=false;document.body.style.overflow='hidden';el.innerHTML=`<div class="t2-world"><img class="t2-world-art" src="${art('world')}" alt="A single split garage: pristine cyan OTG! on the left, spectacular red TET2 chaos on the right"><button type="button" class="t2-world-choice t2-world-otg" data-t2-world="otg" aria-label="Enter OTG! world"></button><button type="button" class="t2-world-choice t2-world-tet2" data-t2-world="tet2" aria-label="Enter TET2 world"></button></div>`;}
  // Each approved header already has TWO navigation controls printed in its
  // artwork. Make those controls clickable without putting another button on
  // top. Command Centre alone has a "SWITCH TO OTG!" label; every other TET2
  // page has a "COMMAND CENTRE" label in the right-hand artwork.
  function hero(name){
    const isHQ=name==='hq';
    const rightAction=isHQ?'data-t2-world="otg"':'data-t2-page="hq"';
    const rightLabel=isHQ?'Switch to OTG!':'Back to Command Centre';
    return `<div class="t2-hero"><img src="${art(name)}" alt="Approved ${esc(isHQ?'Command Centre':labels[name])} artwork"><button type="button" class="t2-art-nav-hotspot412 t2-art-nav-left413" data-t2-page="hq" aria-label="Back to Command Centre" title="Back to Command Centre"></button><button type="button" class="t2-art-nav-right413" ${rightAction} aria-label="${rightLabel}" title="${rightLabel}"></button></div>`;
  }
  function command(){
    const tiles=allowed.filter(k=>k!=='hq'&&k!=='bible').map(k=>`<button type="button" class="t2-tile" data-t2-page="${k}" aria-label="Open ${esc(labels[k])}"><img src="${art('tile-'+k)}" alt="${esc(labels[k])}"></button>`).join('');
    let line='Open Race Control to see your next Evil List event.';
    try{const x=window.TET2OfficialRace401?.inspect?.();if(x?.next)line=`Slot ${x.position} · ${esc(x.next.name)} · ${x.completed} completed`;else if(x)line='All currently scheduled visits are complete.';}catch(e){line=esc(e.message);}
    return `${hero('hq')}<div class="t2-content">${panel('Current event',`<p>${line}</p><button type="button" class="t2-btn" data-t2-page="race">OPEN RACE CONTROL</button>`)}<div class="t2-grid">${tiles}<button type="button" class="t2-tile t2-bible-tile456" data-t2-page="bible" aria-label="Open Master Character Bible"><span class="t2-bible-emblem456" aria-hidden="true">OTG!</span><span><b>CHARACTER BIBLE</b><small>Home of the criminally unsupervised</small></span><span aria-hidden="true">›</span></button></div><details class="t2-reset-mini434" ${resetOpen434?'open':''}><summary>🏁 Restart TET2 from Slot 001 · advanced</summary><p>Only the current TET2 tournament will be cleared. Your Garage, OTG! results, other Spaces and settings are preserved.</p><p>Download and check your complete backup before choosing reset. Installation itself never clears racing data.</p><div class="t2-reset-mini-controls434"><button type="button" data-t2-start431="backup">⬇ DOWNLOAD COMPLETE BACKUP</button><button type="button" data-t2-start431="reset">⚠ RESET TET2 TO SLOT 001</button></div></details><label class="t2-toggle"><input type="checkbox" id="t2-always" ${read(ALWAYS)==='yes'?'checked':''}> Always show the World Selector at startup</label></div>`;
  }
  // v8.0.427: display ONLY the CURRENT competition trophy on Race Control,
  // before entering results. "Next Up" is text-only, as originally agreed.
  function race(){
    let currentTrophy='';
    try{
      const row=window.TET2OfficialRace401?.inspect?.()?.next;
      const awards=window.TET2AwardArt426;
      const mapping=awards?.forRow?.(row);
      if(row&&mapping?.keys?.length){
        const pictures=mapping.keys.map(key=>{
          const label=awards.NAMES?.[key]||key;
          return `<img loading="lazy" decoding="async" src="${awards.artwork(key)}" alt="${esc(label)} trophy artwork">`;
        }).join('');
        currentTrophy=`<section class="t2-current-trophy427 t2-award-${esc(mapping.variant)}426" aria-label="Trophy artwork for current race"><h3>🏆 THIS COMPETITION'S TROPHY</h3><div class="t2-current-trophy-pics427">${pictures}</div><p>Preview only · Awarded when the competition is won.</p></section>`;
      }
    }catch(_){/* Trophy art never prevents access to racing. */}
    return `${hero('race')}<div class="t2-content">
    ${panel('RACE CONTROL',currentTrophy+(window.TET2OfficialRace401?.html?.()||empty('Current event is unavailable.')))}
    <div class="t2-end-session-tile442"><button type="button" data-t2-session442="open">🏁 END MY SESSION <small>Optional · Never ends the current slot</small></button></div>
    ${sessionPopup442?sessionReport442():''}
  </div>`;
  }
  function sessionReport442(){
    const current=window.OTGSession442?.current?.(), latest=window.OTGSession442?.latest?.();
    const n=Number.isFinite, date=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    const fmt=t=>{const seconds=Math.max(0,Number(t)||0);return `${Math.floor(seconds/3600)}h ${String(Math.floor(seconds%3600/60)).padStart(2,'0')}m`;};
    const stats=g=>`<div class="t2-session-stats442"><span><b>${g.results}</b>RACE TIMES</span><span><b>${g.cars}</b>CARS</span><span><b>${fmt(g.driving)}</b>DRIVING</span><span><b>${g.pbs}</b>IMPROVED PBs</span></div><p>${date(g.start)} – ${date(g.end)} · ${g.finished} finished events</p>`;
    return `<div class="t2-session-mask442" role="dialog" aria-modal="true" aria-label="Racing session report"><section class="t2-session-card442"><h2>🏁 ${current?'CURRENT SESSION':latest?'LAST SESSION REPORT':'RACING SESSION'}</h2>${current?stats(current):latest?stats(latest):'<p>No timestamped racing results in this Space yet. An empty session will not be created.</p>'}<p class="t2-session-disclaimer442">Session reports use saved dated racing results. Older TET2 times without individual save dates cannot be assigned to a particular session. Long Jump distances are not driving times.</p>${current?'<button type="button" class="t2-session-finish442" data-t2-session442="end">🏁 END SESSION &amp; VIEW REPORT</button>':''}<button type="button" data-t2-session442="close">${current?'CONTINUE RACING':'CLOSE REPORT'}</button></section></div>`;
  }
  function evil(){
    let active=false;try{active=!!window.TET2CutOfficial451.active(window.rhSpace?.());}catch(_){/* show the safe stop below */}
    return `${hero('evil')}<div class="t2-content">
    ${active?'':panel('OFFICIAL CUT ACTIVATION',window.TET2CutOfficial451.html())+panel('THE CUT — SAFE PREVIEW',window.TET2Cut447.html()+window.TET2CutPractice447.html())+panel('CUT INTEGRATION QA',window.TET2CutIntegration450.html())}${panel('THE EVIL LIST',window.TET2EvilList401?.html?.()||empty('Unable to open the Evil List.'))}
    </div>`;}

  function medals(){
    let content='';
    try{
      const space=window.rhSpace?.();
      const saved=window.tet2HonoursBridge358?.results?.(space,space?.cars||[]);
      if(!saved)throw Error('Open your existing FH5 Catalogue Space to view TET2 medals.');
      const names=new Map((space.cars||[]).map(car=>[String(car.id),String(car.name||car.id)]));
      const makeRows=Object.entries(saved.medalTable.manufacturers||{}).sort((a,b)=>(b[1].gold||0)-(a[1].gold||0)||a[0].localeCompare(b[0]));
      const carRows=Object.entries(saved.medalTable.cars||{}).sort((a,b)=>(b[1].gold||0)-(a[1].gold||0)||(b[1].silver||0)-(a[1].silver||0)||(b[1].bronze||0)-(a[1].bronze||0)||a[0].localeCompare(b[0]));
      const table=(rows,car)=>rows.length?`<table class="t2-h387-table" style="width:100%;text-align:left"><thead><tr><th>${car?'Car':'Manufacturer'}</th><th>🥇</th><th>🥈</th><th>🥉</th></tr></thead><tbody>${rows.map(([id,row])=>`<tr><td>${esc(car?(names.get(id)||id):id)}</td><td>${Number(row.gold||0)}</td><td>${Number(row.silver||0)}</td><td>${Number(row.bronze||0)}</td></tr>`).join('')}</tbody></table>`:'<p>No medals awarded yet.</p>';
      const upgrades=(saved.receipts||[]).filter(r=>r.kind==='upgrade-class-championship');
      const upgradeTable=upgrades.length?`<table class="t2-h387-table" style="width:100%;text-align:left"><thead><tr><th>Class</th><th>🥇</th><th>🥈</th><th>🥉</th></tr></thead><tbody>${upgrades.sort((a,b)=>['D','C','B','A','S1','S2','X'].indexOf(a.eventId.replace('T2-CUSTOM-UPGRADE-',''))-['D','C','B','A','S1','S2','X'].indexOf(b.eventId.replace('T2-CUSTOM-UPGRADE-',''))).map(r=>`<tr><td>${esc(r.eventId.replace('T2-CUSTOM-UPGRADE-',''))}</td>${['gold','silver','bronze'].map(col=>`<td>${esc(names.get(r.medals[col]?.[0])||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p>No completed Stock Class Championships yet. Six original factory classes are scheduled; medals appear only after every eligible car in a class has finished.</p>';
      content=panel('OFFICIAL TROPHIES · VERIFIED WINNERS',window.TET2AwardArt426?.gallery?.(saved.receipts,space,window.TET2AssembledList379?.snapshot?.()?.rows||[])||'<p>No verified awards yet.</p>')+panel('STOCK CLASS CHAMPIONSHIPS',upgradeTable)+panel('VERIFIED TOURNAMENT MEDALS',`<p>${saved.receipts.length} completed competition result${saved.receipts.length===1?'':'s'} awarded so far. No provisional results or practice runs appear here.</p>`)+panel('MANUFACTURER MEDALS',table(makeRows,false))+panel('CAR MEDALS',table(carRows,true));
    }catch(e){content=panel('OFFICIAL MEDALS',`<p>${esc(e.message)}</p>`);}
    return `${hero('medals')}<div class="t2-content">${content}</div>`;
  }
  function pit(){return `${hero('pit')}<div class="t2-content">${panel('PIT WALL · COMPLETED EVENTS',window.TET2LiveViews401?.archiveHtml?.()||empty('No completed races.'))}</div>`;}
  function swiss(){return `${hero('swiss')}<div class="t2-content">${panel('SWISS WAR ROOM',window.TET2LiveViews401?.swissHtml?.()||empty('Swiss records unavailable.'))}</div>`;}
  function hall(){
    let content='<p>No tournament awards recorded yet.</p>';
    try{const sp=window.rhSpace?.();const b=window.tet2HonoursBridge358?.results?.(sp,sp?.cars||[]);const r=b?.receipts||[];if(r.length)content=`<p>${r.length} verified completed competitions with honours.</p><ol>${r.map(x=>`<li>${esc(x.eventId)} · Gold ${esc((x.medals?.gold||[]).length)} · Silver ${esc((x.medals?.silver||[]).length)} · Bronze ${esc((x.medals?.bronze||[]).length)}</li>`).join('')}</ol>`;}catch(_){ }
    return `${hero('hall')}<div class="t2-content">${panel('HALL OF SHAME · COMPLETED HONOURS',content)}</div>`;
  }
  function bible(){return `<div class="t2-bible-shell456"><div class="t2-bible-nav456"><button type="button" data-t2-page="hq">‹ COMMAND CENTRE</button><span>PRIVATE CREATIVE ARCHIVE</span></div><iframe title="OTG! Master Character Bible" src="./character-bible-v8456.html" class="t2-bible-frame456"></iframe></div>`;}
  const pages={hq:command,race,evil,medals,pit,swiss,hall,bible,summary:()=>window.TET2SlotPresentation414?.summaryHtml?.()||empty('Slot results unavailable.'),entry:()=>window.TET2ResultsEntry360?.render()||empty('Official results entry unavailable.')};
  function render(resetScroll=false){if(world!=='tet2')return;const y=resetScroll?0:el.scrollTop;el.innerHTML=`<div class="t2-page t2-view-${page}">${pages[page]()}</div>`;el.scrollTop=y;}
  // Entry UX: one predictable first field (MM). The numeric keyboard may be
  // opened by the user's ENTER RACE RESULTS tap; no automatic numbers are entered.
  function focusNextMinutes(){
    if(page!=='entry'||!el)return;
    const first=el.querySelector('.t2-time-console:not(.is-banked) [data-t2-segment="min"]:not(:disabled)');
    if(!first)return;
    try{first.focus({preventScroll:true});}catch(_){first.focus();}
    first.select?.();
  }
  // On a BLANK stopwatch, the first touch anywhere on that display should
  // begin in minutes. Later deliberate taps on seconds/ms are still allowed.
  function firstTouchStartsMinutes(event){
    if(page!=='entry')return;
    const clock=event.target?.closest?.('.t2-time-console:not(.is-banked)');
    if(!clock||clock.dataset.t2FirstTouched==='yes')return;
    const minutes=clock.querySelector('[data-t2-segment="min"]');
    const parts=clock.querySelectorAll('[data-t2-segment]');
    if(!minutes||[...parts].some(input=>input.value))return;
    clock.dataset.t2FirstTouched='yes';
    if(event.target!==minutes){
      event.preventDefault();
      try{minutes.focus({preventScroll:true});}catch(_){minutes.focus();}
      minutes.select?.();
    }
  }
  // After a confirmed save, put the NEXT unbanked result entry near the top
  // of the TET2 scrolling screen. No keyboard auto-open, no automatic banking.
  // This works for Race Off pairs, grouped car times, Relay legs, and Aero.
  function showNextResultAtTop(){
    if(page!=='entry'||!el||el.querySelector('.t2-briefing-mask434'))return;
    const next=el.querySelector(
      '[data-t2-action="bank-match"],'+
      '[data-t2-action="bank-car"]:not(:disabled),'+
      '[data-t2-action="bank-aero"]:not(:disabled),'+
            '[data-t2-action="mark-done"]');
    if(!next)return;
    const target=next.closest('.t2-entry-match, .t2-entry-car, .t2-entry-leg431')||next;
    const containerRect=el.getBoundingClientRect();
    const targetRect=target.getBoundingClientRect();
    const desired=Math.max(0,el.scrollTop+targetRect.top-containerRect.top-12);
    el.scrollTop=desired;
    // The first empty MM entry is ready for the next fake time.
    focusNextMinutes();
  }
  // Android / Samsung: the numeric keyboard can overlay our fixed, internally
  // scrolling TET2 world instead of shrinking it. While the Long Jump metres
  // field is focused, align our scroll viewport to the VISUAL viewport and
  // bring that field above the keyboard. No changes to values or save logic.
  function resetAeroKeyboardViewport(){
    if(!el)return;
    el.style.removeProperty('top');
    el.style.removeProperty('bottom');
    el.style.removeProperty('height');
  }
  function ensureAeroJumpVisible(){
    if(page!=='entry'||!el||el.hidden)return;
    const input=el.querySelector('.t2-aero-metres:focus');
    if(!input)return;
    const vv=window.visualViewport;
    const visibleHeight=vv?.height||window.innerHeight;
    if(vv&&visibleHeight<window.innerHeight-80){
      el.style.top=`${Math.max(0,Math.round(vv.offsetTop))}px`;
      el.style.bottom='auto';
      el.style.height=`${Math.max(170,Math.round(visibleHeight))}px`;
    }else resetAeroKeyboardViewport();
    const rootBounds=el.getBoundingClientRect(),field=input.getBoundingClientRect();
    const preferred=rootBounds.top+Math.min(65,Math.max(18,visibleHeight*.1));
    const safeBottom=rootBounds.bottom-36;
    if(field.top>preferred+8||field.bottom>safeBottom){
      el.scrollTop=Math.max(0,el.scrollTop+field.top-preferred);
    }
  }
  function scheduleAeroJumpVisibility(){
    [50,160,350].forEach(delay=>setTimeout(ensureAeroJumpVisible,delay));
  }
  function dispatch(e){
    const sessionButton=e.target.closest('[data-t2-session442]');
    if(sessionButton){
      const action=sessionButton.dataset.t2Session442;
      if(action==='open'){
        try{
          const session=window.OTGSession442;
          if(session?.current?.() && session.end()!==true)return;
          sessionPopup442=true;render();
        }catch(err){window.alert?.('Session could not be saved: '+String(err.message||err));}
      }
      else if(action==='close'){sessionPopup442=false;render();}
      else if(action==='end'){try{window.OTGSession442?.end?.();}catch(err){window.alert?.('Session could not be saved: '+String(err.message||err));}render();}
      return;
    }
    if(e.target.closest('[data-t2-start431]')){resetOpen434=true;window.TET2FreshStart431?.action?.(e,()=>render());return;}
    const worldBtn=e.target.closest('[data-t2-world]');if(worldBtn){if(worldBtn.dataset.t2World==='otg')backToOTG();else enterTET2();return;}
    if(page==='race'&&window.TET2OfficialRace401?.action(e,(next)=>enterTET2(next),()=>render()))return;
    if(page==='evil'&&window.TET2CutOfficial451?.action(e,()=>render()))return;
    if(page==='evil'&&window.TET2EvilList401?.action(e))return;
    const awardBtn=e.target.closest('[data-t2-action="continue-award439"]');if(awardBtn&&page==='summary'){if(window.TET2Records439?.acknowledge?.(window.rhSpace?.(),awardBtn.dataset.roundId)){render();}return;}
    const summaryBtn=e.target.closest('[data-t2-summary-slot]');if(summaryBtn){window.TET2SlotPresentation414?.openSummary?.(summaryBtn.dataset.t2SummarySlot);enterTET2('summary');return;}
    if(page==='entry'&&e.target.closest('[data-t2-action]')){
      const act=e.target.closest('[data-t2-action]').dataset.t2Action;
      const isBank=['bank-match','bank-car','bank-aero'].includes(act);
      window.TET2ResultsEntry360?.act(e,(resetScroll)=>{
        render(resetScroll);
        if(act==='setup-ready434')el.scrollTop=0;
        // Errors must stay in view. Scroll only after an accepted and banked
        // result, not after invalid times or a failed storage callback.
        if((isBank&&!window.TET2ResultsEntry360?.peek?.()?.error||act==='continue-record'||act==='continue-quick441')&&!el.querySelector('[data-t2-record-screen], [data-t2-quick-screen]')){
          requestAnimationFrame(showNextResultAtTop);
        }
      });
      return;
    }
    const pageBtn=e.target.closest('[data-t2-page]');if(pageBtn){enterTET2(pageBtn.dataset.t2Page);return;}
  }
  function init(){
    if(document.getElementById('tet2-stage4-app'))return;
    el=document.createElement('div');el.id='tet2-stage4-app';el.hidden=true;el.setAttribute('role','main');el.setAttribute('aria-label','The Evil Tournament 2 World');
    tab=document.createElement('button');tab.id='tet2-open-tab';tab.type='button';tab.textContent='😈 TET2';tab.setAttribute('aria-label','Switch to TET2 world');tab.hidden=true;
    document.body.append(el,tab);
    tab.addEventListener('click',()=>enterTET2());el.addEventListener('click',dispatch);
    el.addEventListener('pointerdown',firstTouchStartsMinutes,true);
    el.addEventListener('input',e=>{if(page==='evil')window.TET2EvilList401?.input(e);if(page==='pit')window.TET2LiveViews401?.input(e);if(page==='entry')window.TET2ResultsEntry360?.draft(e)});
    el.addEventListener('focusout',e=>{if(page==='entry')window.TET2ResultsEntry360?.prettify(e)},true);
    el.addEventListener('focusin',e=>{if(page==='entry'&&e.target.matches?.('.t2-aero-metres'))scheduleAeroJumpVisibility()},true);
    el.addEventListener('focusout',e=>{if(e.target.matches?.('.t2-aero-metres'))setTimeout(resetAeroKeyboardViewport,70)},true);
    window.visualViewport?.addEventListener('resize',()=>{if(page==='entry'&&el?.querySelector('.t2-aero-metres:focus'))requestAnimationFrame(ensureAeroJumpVisible)});

    el.addEventListener('toggle',e=>{if(e.target.matches?.('.t2-reset-mini434'))resetOpen434=e.target.open;},true);
    el.addEventListener('change',e=>{if(e.target.id==='t2-always')write(ALWAYS,e.target.checked?'yes':'no');if(page==='evil')window.TET2EvilList401?.change(e)});
    const stored=read(KEY);
    if(read(ALWAYS)==='yes'||(stored!=='otg'&&stored!=='tet2'))chooser();
    else if(stored==='tet2')enterTET2();
    else {world='otg';tab.hidden=true;}
    watchOTGDashboard();
    window.TET2Stage4UI359=Object.freeze({open:()=>enterTET2(),chooser,returnToOTG:backToOTG,page:(id)=>{if(allowed.includes(id)||id==='summary')enterTET2(id)},openScheduledEntry:(spec)=>{if(!window.TET2SlotLedger361?.isRegisteredSlot(spec))throw Error('TET2 slot is not in the verified ledger');window.TET2SlotLedger361.resumeActive();enterTET2('entry');}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
