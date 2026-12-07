(function(root){
  'use strict';
  const rounds=['Preliminaries','Semi-Finals','Finals'];
  const fail=message=>{throw new Error('Championship data: '+message)};
  function validate(data){
    if(!data||data.version!==1||data.year!==2026||!Number.isFinite(Date.parse(data.retrievedAt)))fail('unsupported contract/year/date');
    for(const name of ['events','inventories','rows','gaps','excluded','categories'])if(!Array.isArray(data[name]))fail('missing '+name);
    const unique=(values,key)=>{const map=new Map();for(const value of values){if(!value||typeof value[key]!=='string'||!value[key]||map.has(value[key]))fail('duplicate/missing '+key);map.set(value[key],value)}return map};
    const events=unique(data.events,'id'),inventories=unique(data.inventories,'id');
    unique(data.rows,'id');
    if(events.size!==3||!['piaa','nationals-di','nationals-dii'].every(id=>events.has(id)))fail('missing event coverage');
    if(!data.rows.length||!data.inventories.length)fail('empty archive');
    for(const event of events.values())if(!data.inventories.some(item=>item.eventId===event.id))fail('missing source coverage '+event.id);
    for(const event of events.values())if(!event.name||!event.date||!/^https:\/\//.test(event.source)||!Array.isArray(event.notes))fail('invalid event metadata');
    const counts=new Map();
    for(const inventory of inventories.values()){
      if(!events.has(inventory.eventId)||!inventory.division||!rounds.includes(inventory.round)||typeof inventory.group!=='string'||!['2A','3A','Combined','DI','DII'].includes(inventory.classification)||!['Traditional','Performance'].includes(inventory.routine)||!/^https:\/\//.test(inventory.source)||!/^[a-f0-9]{64}$/.test(inventory.sourceSha256)||!Number.isInteger(inventory.rows)||inventory.rows<1)fail('invalid source inventory '+inventory.id);
      if(inventory.eventId==='piaa'?!/^(?:[23]A|Coed) .*Varsity$/.test(inventory.division):!/\bVarsity\b/.test(inventory.division)||/Intermediate|Non[\s-]*(?:Tumbling|Building)|Game[\s-]*Day|Junior/i.test(inventory.division))fail('excluded source division '+inventory.division);
      if(inventory.eventId==='piaa'?!['2A','3A','Combined'].includes(inventory.classification)||inventory.routine!=='Traditional':inventory.classification!==(inventory.eventId==='nationals-di'?'DI':'DII')||inventory.routine!=='Performance')fail('event classification/routine mismatch');
    }
    for(const row of data.rows){
      const inventory=inventories.get(row.inventoryId);
      if(!inventory||['eventId','division','classification','routine','round','group'].some(key=>row[key]!==inventory[key]))fail('row differs from source inventory '+row.id);
      for(const key of ['program','team','rank','rawLabel','scoreLabel','advanced','source'])if(typeof row[key]!=='string')fail('invalid '+key);
      if(!row.program||!row.rank||!row.rawLabel||!row.scoreLabel||!row.source.startsWith(inventory.source.split('#')[0]))fail('missing score/identity provenance');
      for(const key of ['raw','deductions','score'])if(row[key]!==null&&!Number.isFinite(row[key]))fail('invalid '+key);
      if(!row.components||typeof row.components!=='object'||Array.isArray(row.components)||Object.values(row.components).some(value=>value!==null&&!Number.isFinite(value)))fail('invalid component scores');
      counts.set(row.inventoryId,(counts.get(row.inventoryId)||0)+1);
    }
    for(const inventory of inventories.values())if(counts.get(inventory.id)!==inventory.rows)fail('incomplete table '+inventory.id);
    for(const [eventId,[tables,rows]] of Object.entries({'piaa':[17,187],'nationals-di':[26,395],'nationals-dii':[21,265]})){
      if(data.inventories.filter(item=>item.eventId===eventId).length!==tables||data.rows.filter(row=>row.eventId===eventId).length!==rows)fail('incomplete checked source coverage '+eventId);
    }
    if(data.gaps.some(gap=>typeof gap!=='string'))fail('invalid coverage gaps');
    for(const entry of data.excluded)if(!entry||typeof entry.division!=='string'||typeof entry.reason!=='string'||!/^https:\/\//.test(entry.source))fail('invalid excluded source');
    for(const entry of data.categories)if(!entry||!events.has(entry.eventId)||typeof entry.title!=='string'||typeof entry.included!=='boolean'||!/^https:\/\//.test(entry.source))fail('invalid category source');
    return data;
  }
  const nameKey=text=>text.trim().replace(/\s+/g,' ').toLowerCase();
  function annotation(row){
    if(row.division!=='3A Small Varsity'||row.round!=='Finals'||
      row.source!=='https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1')return '';
    const program=row.program||row.team;
    if(program==='Cumberland Valley High School')return '<aside class="piaa-annotation"><strong>* Awarded 2nd at the event</strong> · Published PIAA: 3rd, 90.00. <a href="https://www.cvschools.org/article/2637022" target="_blank" rel="noopener noreferrer">CV School District: second / silver ↗</a>. Awarded placement is shown separately; published scores, sorting and simulations are unchanged.</aside>';
    if(program==='Penn-Trafford High School')return '<aside class="piaa-annotation"><strong>Published PIAA: 2nd, 92.10.</strong> User-reported context: this published score and placement reflect a post-awards correction after a scoring calculation error was found. <a href="https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1" target="_blank" rel="noopener noreferrer">Published PIAA Finals ↗</a></aside>';
    return '';
  }
  function displayRank(row){
    return (row.program||row.team)==='Cumberland Valley High School'&&annotation(row)?'2*':row.rank;
  }
  function progression(data,id){
    const selected=data.rows.find(row=>row.id===id);
    if(!selected)fail('unknown progression record');
    const candidates=data.rows.filter(row=>row.eventId===selected.eventId&&row.division===selected.division&&nameKey(row.program)===nameKey(selected.program));
    const labels=new Set(candidates.map(row=>nameKey(row.team)).filter(Boolean));
    const team=nameKey(selected.team);
    const same=candidates.filter(row=>row===selected||labels.size<=1||team&&nameKey(row.team)===team);
    const ambiguous=rounds.some(round=>same.filter(row=>row.round===round).length>1);
    const linked=ambiguous?[selected]:same;
    return {selected,rows:linked.slice().sort((a,b)=>rounds.indexOf(a.round)-rounds.indexOf(b.round)),
      ambiguous:ambiguous||labels.size>1,
      unlinked:candidates.filter(row=>!linked.includes(row)),
      stages:rounds.map(round=>({round,published:data.inventories.some(inventory=>inventory.eventId===selected.eventId&&inventory.division===selected.division&&inventory.round===round),rows:linked.filter(row=>row.round===round)}))};
  }
    function overlay(data,eventId,division){
      if(!eventId.startsWith('nationals-')||!division)return [];
      const seen=new Set(),tracks=[];
      const candidates=data.rows.filter(row=>row.eventId===eventId&&row.division===division);
      for(const row of candidates){
        const result=progression(data,row.id);
        const ids=result.rows.map(value=>value.id).sort();
        const key=JSON.stringify(ids);
        if(seen.has(key))continue;
        seen.add(key);
        const finals=result.rows.find(value=>value.round==='Finals');
        tracks.push({id:ids[0],program:row.program,team:row.team,ambiguous:result.ambiguous,
          finalsRank:finals?finals.rank:null,
          points:rounds.map(round=>result.rows.find(value=>value.round===round)||null)});
      }
      tracks.sort((a,b)=>(a.finalsRank===null)-(b.finalsRank===null)||
        (a.finalsRank!==null&&b.finalsRank!==null?Number.parseFloat(a.finalsRank)-Number.parseFloat(b.finalsRank):0)||
        a.program.localeCompare(b.program)||a.team.localeCompare(b.team)||a.id.localeCompare(b.id));
      return tracks;
    }
  function mount(element){
    const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const precision=value=>value===null?'—':value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:20});
    const $=id=>element.querySelector('#'+id);
    let data=null,promise=null,page=0,selectedId=null;
    element.innerHTML=`<h1 id="championship-title" class="page-title">2026 championships</h1><p class="lede">PIAA States · UCA Nationals Performance · published rounds, not projections.</p><div id="championship-status" role="status">Choose championships to load the separate official-results snapshot.</div><button id="championship-retry" type="button" hidden>Retry championship data</button><div id="championship-content" hidden><p id="championship-freshness" class="small muted"></p><div class="filters champ-filters"><div class="field"><label for="champ-event">Championship</label><select id="champ-event"></select></div><div class="field"><label for="champ-division">Championship division</label><select id="champ-division"></select></div><div class="field"><label for="champ-round">Championship round</label><select id="champ-round"><option value="">All rounds</option>${rounds.map(round=>`<option>${round}</option>`).join('')}</select></div><div class="field"><label for="champ-search">Find a championship team</label><input id="champ-search" type="search" placeholder="Published program or team name"></div><button id="champ-reset" type="button">Reset championship filters</button></div><p class="small muted">Place belongs to its division, round and group. Performance excludes Game Day, Intermediate, Non-Tumbling and Non-Building. PIAA Coed is published as one combined division, not separate 2A/3A standings.</p><section id="champ-progression" hidden aria-labelledby="champ-progression-title"></section><p id="champ-count" role="status" class="small"></p><div id="champ-results"></div><div class="pager"><button id="champ-prev" type="button">Previous championship page</button><span id="champ-page"></span><button id="champ-next" type="button">Next championship page</button></div><details id="champ-coverage"><summary>Official source inventory &amp; coverage</summary><div id="champ-coverage-content"></div></details></div>`;
    let overlayKey='',overlayTracks=[],overlaySelected=new Set();
    const overlayRoot=document.createElement('section');
    overlayRoot.id='champ-overlay';
    $('champ-progression').before(overlayRoot);
    function renderOverlay(){
      const eventId=$('champ-event').value,division=$('champ-division').value;
      overlayRoot.hidden=!eventId.startsWith('nationals-');
      if(overlayRoot.hidden)return;
      if(!division){overlayRoot.innerHTML='<h2>Division score overlay</h2><p class="small muted">Choose a Nationals division above to compare every team’s published round scores.</p>';return}
      const pickerOpen=$('champ-team-picker')?.open||false;
      const key=eventId+'|'+division;
      if(key!==overlayKey){
        overlayKey=key;overlayTracks=overlay(data,eventId,division);
        overlaySelected=new Set(overlayTracks.map(track=>track.id));
      }
      overlayRoot.innerHTML=`<h2>Division score overlay</h2><p class="small muted">Scores, not round places · ${esc(division)}. All rounds are shown regardless of the standings search/round filter. Lines connect adjacent observed rounds only; gaps are not estimated. Groups and original score labels remain attached to each point.</p><details id="champ-team-picker"><summary>Choose teams · <span id="champ-overlay-selected"></span></summary><div class="row"><button type="button" id="champ-overlay-all">Select all teams</button><button type="button" id="champ-overlay-clear">Clear teams</button></div><p class="small muted">Finalists first, in published Finals order; ties retain their place. Others follow alphabetically with no invented Finals place.</p><div class="champ-team-options">${overlayTracks.map((track,index)=>`<label><input type="checkbox" value="${esc(track.id)}" ${overlaySelected.has(track.id)?'checked':''}><span>${index+1}. ${esc(track.program)}${track.team&&track.team!==track.program?' · '+esc(track.team):''} — ${track.finalsRank!==null?'Finals place '+esc(track.finalsRank):'No Finals record'}${track.ambiguous?' · Identity ambiguity; source-scoped only':''}</span></label>`).join('')}</div></details><p class="small muted">Exact source-name/squad tracks, not verified school identities. Ambiguous same-round entrants appear only as isolated records, never stitched. Click or focus a point for its original values and source.</p><div id="champ-overlay-plot"></div><p id="champ-overlay-point" role="status" class="small">Choose a point to inspect its score.</p><details id="champ-overlay-values"><summary>Finals-ordered legend &amp; accessible score values</summary><div id="champ-overlay-legend"></div></details>`;
      $('champ-team-picker').open=pickerOpen;
      $('champ-team-picker').onkeydown=event=>{if(event.key==='Escape'){$('champ-team-picker').open=false;$('champ-team-picker').querySelector('summary').focus()}};
      const paint=()=>{
        const visible=overlayTracks.filter(track=>overlaySelected.has(track.id));
        $('champ-overlay-selected').textContent=`${visible.length} of ${overlayTracks.length}`;
        const numeric=visible.flatMap(track=>track.points.filter(point=>point&&point.score!==null).map(point=>point.score));
        const low=numeric.length?Math.floor(Math.min(...numeric)-1):0,high=numeric.length?Math.ceil(Math.max(...numeric)+1):100;
        const x=index=>68+index*256,y=score=>270-(score-low)/(high-low)*220;
        const color=index=>`hsl(${(index*137.508)%360} 65% 32%)`;
        let svg='<svg viewBox="0 0 640 325" role="group" aria-label="Nationals division published scores across rounds">';
        for(let tick=0;tick<=4;tick++){
          const value=low+(high-low)*tick/4;
          svg+=`<line x1="68" x2="580" y1="${y(value)}" y2="${y(value)}" stroke="#d7d9df"/><text x="58" y="${y(value)+4}" text-anchor="end">${precision(value)}</text>`;
        }
        svg+='<text x="68" y="22">Published round score · zoomed scale</text>';
        rounds.forEach((round,index)=>{svg+=`<text x="${x(index)}" y="308" text-anchor="middle">${round}</text>`});
        for(const track of visible){
          const index=overlayTracks.indexOf(track),stroke=color(index);
          track.points.forEach((point,i)=>{
            if(!point||point.score===null)return;
            const prior=track.points[i-1];
            if(prior&&prior.score!==null)svg+=`<line data-overlay-line="${esc(track.id)}" x1="${x(i-1)}" x2="${x(i)}" y1="${y(prior.score)}" y2="${y(point.score)}" stroke="${stroke}" stroke-width="2" opacity=".7"/>`;
            const label=`${track.program} · ${point.round} · ${point.group||'Unsplit standings'} · ${point.scoreLabel} ${precision(point.score)}`;
            svg+=`<circle data-overlay-point="${esc(point.id)}" tabindex="0" role="button" aria-label="${esc(label)}" cx="${x(i)}" cy="${y(point.score)}" r="5" fill="${stroke}" stroke="white"><title>${esc(label)}</title></circle>`;
          });
        }
        svg+='</svg>';
        $('champ-overlay-plot').innerHTML=visible.length?svg+(visible.length<=8?'<div class="champ-visible-key">'+visible.map(track=>`<span><b style="color:${color(overlayTracks.indexOf(track))}" aria-hidden="true">●</b> ${esc(track.program)} · ${track.finalsRank!==null?'Finals '+esc(track.finalsRank):'No Finals record'}</span>`).join('')+'</div>':''):'<p class="empty">No teams selected. Choose multiple teams or select all to restore the overlay.</p>';
        $('champ-overlay-legend').innerHTML=visible.map(track=>{
          const index=overlayTracks.indexOf(track);
          return `<article data-overlay-track="${esc(track.id)}"><h3><span style="color:${color(index)}" aria-hidden="true">●</span> ${esc(track.program)}${track.team&&track.team!==track.program?' · '+esc(track.team):''} · ${track.finalsRank!==null?'Finals place '+esc(track.finalsRank):'No Finals record'}${track.ambiguous?' · Identity ambiguity':''}</h3>${rounds.map((round,i)=>{
            const point=track.points[i];
            return `<p>${round}: ${point?`${esc(point.scoreLabel)} ${precision(point.score)} · ${esc(point.group||'Unsplit standings')} · <a href="${esc(point.source)}" target="_blank" rel="noopener noreferrer">Official source ↗</a>`:'No safely linked record — not an inferred failure'}</p>`;
          }).join('')}</article>`;
        }).join('');
        $('champ-overlay-point').textContent='Choose a point to inspect its score.';
      };
      $('champ-team-picker').onchange=event=>{
        const input=event.target;
        if(input.type!=='checkbox')return;
        if(input.checked)overlaySelected.add(input.value);else overlaySelected.delete(input.value);
        paint();
      };
      $('champ-overlay-all').onclick=()=>{overlaySelected=new Set(overlayTracks.map(track=>track.id));overlayRoot.querySelectorAll('input').forEach(input=>input.checked=true);paint()};
      $('champ-overlay-clear').onclick=()=>{overlaySelected.clear();overlayRoot.querySelectorAll('input').forEach(input=>input.checked=false);paint()};
      const inspect=event=>{
        const target=event.target.closest('[data-overlay-point]');
        if(!target)return;
        const point=data.rows.find(row=>row.id===target.dataset.overlayPoint);
        $('champ-overlay-point').innerHTML=`<strong>${esc(point.program)}</strong> · ${esc(point.team)} · ${point.round} · ${esc(point.group||'Unsplit standings')} · ${esc(point.scoreLabel)} ${precision(point.score)} · <a href="${esc(point.source)}" target="_blank" rel="noopener noreferrer">Official source ↗</a>`;
      };
      $('champ-overlay-plot').onfocusin=inspect;
      $('champ-overlay-plot').onclick=inspect;
      $('champ-overlay-plot').onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();inspect(event)}};
      paint();
    }
    function updateUrl(){
      const params=new URLSearchParams();
      for(const [id,key] of [['champ-event','event'],['champ-division','division'],['champ-round','round'],['champ-search','q']])if($(id).value)params.set(key,$(id).value);
      if(selectedId)params.set('team',selectedId);
      history.replaceState(null,'',location.pathname+location.search+'#championships'+(params.size?'?'+params:''));
    }
    function divisionOptions(value=''){
      const divisions=[...new Set(data.rows.filter(row=>row.eventId===$('champ-event').value).map(row=>row.division))].sort();
      $('champ-division').innerHTML='<option value="">All divisions</option>'+divisions.map(division=>`<option>${esc(division)}</option>`).join('');
      $('champ-division').value=divisions.includes(value)?value:'';
    }
    function scoreDetail(row){
      return `<span>${esc(row.rawLabel)} ${precision(row.raw)} · Deductions ${precision(row.deductions)}</span>${Object.keys(row.components).length?'<span>'+Object.entries(row.components).map(([key,value])=>esc(key)+' '+precision(value)).join(' · ')+'</span>':''}<a href="${esc(row.source)}" target="_blank" rel="noopener noreferrer">Official ${row.eventId==='piaa'?'round PDF':'results'} ↗</a>${annotation(row)}`;
    }
    function renderProgression(id,focus=false){
      selectedId=id;
      if(!id){$('champ-progression').hidden=true;return}
      const result=progression(data,id),row=result.selected;
      $('champ-progression').hidden=false;
      $('champ-progression').innerHTML=`<div class="row between"><h2 id="champ-progression-title" tabindex="-1">${esc(row.program)} · round progression</h2><button type="button" id="champ-close-progress">Back to standings</button></div><p>${esc(data.events.find(event=>event.id===row.eventId).name)} · ${esc(row.division)}${row.team?' · '+esc(row.team):''}</p><p class="small muted"><strong>${result.ambiguous?'Ambiguous entrant — only unambiguous source records are linked.':'Source-scoped published-name track, not a verified school identity.'}</strong> Exact program/team labels within this event and division only. No regional IDs or other same-name divisions are merged.</p><ol class="champ-stages">${result.stages.map(stage=>`<li><h3>${stage.round}</h3>${stage.rows.length?stage.rows.map(value=>`<div data-champ-stage="${esc(value.id)}"><span>${esc(value.group||'Unsplit standings')} · Place ${esc(displayRank(value))}${value.advanced?' · Advancement mark: '+esc(value.advanced):''}</span><strong>${precision(value.score)} <small>${esc(value.scoreLabel)}</small></strong><div class="champ-details">${scoreDetail(value)}</div></div>`).join(''):`<p class="muted">${stage.published?'No safely linked record in this round.':'No '+stage.round+' table is published for this division.'} Missing rounds are not failures; a team may advance directly to Finals.</p>`}</li>`).join('')}</ol>${result.unlinked.length?'<details><summary>'+result.unlinked.length+' possible same-name records — not linked</summary>'+result.unlinked.map(value=>`<p>${esc(value.program)} · ${esc(value.team)} · ${esc(value.round)} · ${esc(value.group)} · Place ${esc(displayRank(value))} · ${esc(value.scoreLabel)} ${precision(value.score)} · <a href="${esc(value.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a></p>`).join('')+'</details>':''}`;
      $('champ-close-progress').onclick=()=>{
        renderProgression(null);updateUrl();
        const origin=element.querySelector(`[data-champ-progress="${CSS.escape(id)}"]`);
        if(origin)origin.focus();else $('champ-search').focus();
      };
      if(focus){$('champ-progression-title').focus();$('champ-progression').scrollIntoView({block:'start'})}
    }
    function render(){
      renderOverlay();
      const q=nameKey($('champ-search').value);
      const rows=data.rows.filter(row=>row.eventId===$('champ-event').value&&(!$('champ-division').value||row.division===$('champ-division').value)&&(!$('champ-round').value||row.round===$('champ-round').value)&&(!q||nameKey(row.program+' '+row.team).includes(q)));
      rows.sort((a,b)=>a.division.localeCompare(b.division)||rounds.indexOf(a.round)-rounds.indexOf(b.round)||a.group.localeCompare(b.group)||Number(a.rank)-Number(b.rank)||a.program.localeCompare(b.program));
      page=Math.max(0,Math.min(page,Math.max(0,Math.ceil(rows.length/25)-1)));
      const shown=rows.slice(page*25,(page+1)*25);
      $('champ-count').textContent=`${rows.length} published round records · ${new Set(rows.map(row=>row.division)).size} divisions. Select a team’s progression to see its other safely linked rounds.`;
      $('champ-results').innerHTML=shown.length?shown.map(row=>`<article class="champ-result" data-champ-row="${esc(row.id)}"><div><h2>${esc(row.program)}</h2>${row.team&&row.team!==row.program?'<span class="small">'+esc(row.team)+'</span>':''}<p>${esc(row.division)} · ${esc(row.round)}${row.group?' · '+esc(row.group):''}</p><span>Place ${esc(displayRank(row))}${row.advanced?' · '+esc(row.advanced):''}</span></div><div class="champ-score"><strong>${precision(row.score)}</strong><span>${esc(row.scoreLabel)}</span></div><details><summary>Score details &amp; source</summary><div class="champ-details">${scoreDetail(row)}</div></details><button type="button" data-champ-progress="${esc(row.id)}" aria-label="${esc('See '+row.program+' progression in '+row.division)}">See team progression</button></article>`).join(''):'<p class="empty">No published results match these championship filters. This does not establish nonparticipation.</p>';
      $('champ-page').textContent=rows.length?`${page*25+1}–${page*25+shown.length} of ${rows.length}`:'0 records';
      for(const row of shown){
        const note=annotation(row);
        if(note)element.querySelector(`[data-champ-row="${CSS.escape(row.id)}"]>div`).insertAdjacentHTML('beforeend',note);
      }
      $('champ-prev').disabled=page===0;
      $('champ-next').disabled=(page+1)*25>=rows.length;
      renderProgression(selectedId);
    }
    function coverage(){
      $('champ-coverage-content').innerHTML=data.events.map(event=>{
        const inventories=data.inventories.filter(inventory=>inventory.eventId===event.id);
        return `<h3>${esc(event.name)}</h3><p>${esc(event.date)} · ${inventories.length} complete round/group tables · ${inventories.reduce((total,inventory)=>total+inventory.rows,0)} records. <a href="${esc(event.source)}" target="_blank" rel="noopener noreferrer">Official inventory ↗</a></p>${event.notes.map(note=>'<p>'+esc(note)+'</p>').join('')}<ul>${inventories.map(inventory=>`<li>${esc(inventory.division)} · ${esc(inventory.round)} · ${esc(inventory.group||'Unsplit')} · ${inventory.rows} records · <a href="${esc(inventory.source)}" target="_blank" rel="noopener noreferrer">Round source ↗</a></li>`).join('')}</ul>`;
      }).join('')+`<p><strong>Coverage gaps:</strong> ${data.gaps.length?data.gaps.map(esc).join(' '):'All included tables in the checked official inventories were collected. No round is inferred where the source publishes none.'}</p><details><summary>Excluded source divisions and categories</summary><ul>${data.excluded.map(item=>`<li>${esc(item.division)} · ${esc(item.reason)} · <a href="${esc(item.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a></li>`).join('')}${data.categories.filter(category=>!category.included).map(category=>`<li>${esc(category.title)} · not an included Varsity Performance category · <a href="${esc(category.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a></li>`).join('')}</ul></details>`;
    }
    function fetchData(){
      if(promise)return promise;
      $('championship-status').hidden=false;$('championship-status').setAttribute('role','status');$('championship-status').textContent='Loading and validating official championship results…';
      $('championship-retry').hidden=true;$('championship-content').hidden=true;
      promise=(async()=>{
        const response=await fetch('data/championship-results-2026.json',{cache:'no-store'});
        if(!response.ok)throw new Error('HTTP '+response.status);
        data=validate(await response.json());
        $('champ-event').innerHTML=data.events.map(event=>`<option value="${esc(event.id)}">${esc(event.name)}</option>`).join('');
        $('championship-freshness').textContent=`${data.rows.length} published records · checked ${new Date(data.retrievedAt).toLocaleString('en-US',{timeZone:'America/New_York'})} Eastern. Separate historical archive; CV projections and weekly regional refresh use the unchanged audit.`;
        coverage();$('championship-status').hidden=true;$('championship-content').hidden=false;
      })().catch(error=>{
        data=null;promise=null;$('championship-status').hidden=false;$('championship-status').setAttribute('role','alert');$('championship-status').textContent='Unable to load championship results: '+error.message+'. Check the separate JSON and retry; no sampled or stale fallback is used.';$('championship-retry').hidden=false;console.error(error);throw error;
      });
      return promise;
    }
    async function open(params=new URLSearchParams()){
      try{await fetchData()}catch{return}
      if(element.hidden)return;
      $('champ-event').value=data.events.some(event=>event.id===params.get('event'))?params.get('event'):'piaa';
      divisionOptions(params.get('division'));
      $('champ-round').value=rounds.includes(params.get('round'))?params.get('round'):'';
      $('champ-search').value=params.get('q')||'';
      selectedId=data.rows.some(row=>row.id===params.get('team')&&row.eventId===$('champ-event').value&&(!$('champ-division').value||row.division===$('champ-division').value))?params.get('team'):null;
      page=0;render();
    }
    $('champ-event').onchange=()=>{divisionOptions();page=0;selectedId=null;render();updateUrl()};
    for(const id of ['champ-division','champ-round'])$(id).onchange=()=>{page=0;selectedId=null;render();updateUrl()};
    $('champ-search').oninput=()=>{page=0;selectedId=null;render();updateUrl()};
    $('champ-reset').onclick=()=>{divisionOptions();$('champ-round').value='';$('champ-search').value='';page=0;selectedId=null;render();updateUrl()};
    $('champ-prev').onclick=()=>{page--;render();$('champ-count').scrollIntoView({block:'start'})};
    $('champ-next').onclick=()=>{page++;render();$('champ-count').scrollIntoView({block:'start'})};
    $('championship-retry').onclick=()=>open(new URLSearchParams(location.hash.split('?')[1]||''));
    element.addEventListener('click',event=>{
      const button=event.target.closest('[data-champ-progress]');
      if(button){renderProgression(button.dataset.champProgress,true);updateUrl()}
    });
    return {open};
  }
  const api={validate,progression,overlay,annotation,displayRank,rounds,mount};
  if(typeof module!=='undefined')module.exports=api;
  root.CheerChampionships=api;
})(typeof globalThis!=='undefined'?globalThis:this);
