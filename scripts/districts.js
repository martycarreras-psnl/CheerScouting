(function(root){
  'use strict';
  const statuses={
    published:'Published results',
    upcoming:'Upcoming at source check',
    'completed-unpublished':'Completed; results not published',
    'not-verified':'Not verified / not found'
  };
  const fail=message=>{throw new Error('District data: '+message)};
  const text=value=>typeof value==='string'&&value.trim().length>0;
  const url=value=>text(value)&&/^https:\/\/[^\s]+$/.test(value);
  const date=value=>text(value)&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&value>='2026-07-01'&&value<='2027-06-30'&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
  const timestamp=value=>text(value)&&/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)&&Number.isFinite(Date.parse(value));
  function validate(data){
    if(!data||data.version!==1||data.season!=='2026-2027'||!text(data.checkedAt)||!/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(data.checkedAt)||!Number.isFinite(Date.parse(data.checkedAt))||!text(data.scope))fail('unsupported contract, season or check date');
    for(const key of ['districts','inventories','rows'])if(!Array.isArray(data[key]))fail('missing '+key);
    if(data.districts.length!==12||!data.inventories.length||!data.rows.length)fail('missing district/source coverage');
    const districts=new Map(),inventories=new Map(),ids=new Set(),orders=new Set();
    const asOf=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(data.checkedAt));
    if(data.automation!==undefined){
      const auto=data.automation;
      if(!auto||auto.version!==1||!text(auto.policy)||!Array.isArray(auto.districts)||auto.districts.length!==12||new Set(auto.districts.map(item=>item?.number)).size!==12)fail('invalid automatic discovery coverage');
      for(const item of auto.districts){
        if(!item||!Number.isInteger(item.number)||item.number<1||item.number>12||!['pending','captured','unchanged','needs-review','error'].includes(item.status)||!text(item.reason)||!timestamp(item.recordedAt)||!Array.isArray(item.indexes)||!item.indexes.length||item.indexes.some(value=>!url(value)))fail('invalid automatic discovery status');
        for(const key of ['candidates','documents']){
          if(!Array.isArray(item[key]))fail('missing automatic source metadata');
          for(const source of item[key]){
            if(!source||!text(source.url)||!/^https?:\/\/[^\s]+$/.test(source.url)||!text(source.label)||!['current','unknown'].includes(source.season))fail('invalid automatic source metadata');
            if(key==='candidates'&&(!['captured','unchanged','verified-companion','verified-information','prior-season','needs-review'].includes(source.status)||(source.sha256!==null&&!/^[a-f0-9]{64}$/.test(source.sha256))||(source.detail!==undefined&&!text(source.detail))))fail('invalid automatic candidate state');
          }
        }
      }
    }
    for(const district of data.districts){
      if(!district||!Number.isInteger(district.number)||district.number<1||district.number>12||districts.has(district.number)||!text(district.name)||!Object.hasOwn(statuses,district.status)||!text(district.note)||!Array.isArray(district.evidence)||!district.evidence.length)fail('invalid/duplicate district coverage');
      if(district.eventDate!==null&&!date(district.eventDate)||district.location!==null&&!text(district.location))fail('invalid district date/location');
      if(district.status==='upcoming'&&(!district.eventDate||district.eventDate<asOf))fail('upcoming date predates source check');
      if(district.status==='completed-unpublished'&&(!district.eventDate||district.eventDate>asOf))fail('invalid completed event date');
      for(const source of district.evidence)if(!source||!text(source.label)||!url(source.url)||!text(source.finding))fail('missing district evidence');
      districts.set(district.number,district);
    }
    for(const item of data.inventories){
      if(item?.verifiedAt!==undefined&&!timestamp(item.verifiedAt))fail('invalid source verification date');
      const sourceAsOf=item?.verifiedAt?new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(item.verifiedAt)):asOf;
      if(!item||!text(item.id)||inventories.has(item.id)||item.season!==data.season||!date(item.eventDate)||item.eventDate>sourceAsOf||!text(item.name)||!url(item.source)||!/^[a-f0-9]{64}$/.test(item.sourceSha256)||!Number.isInteger(item.rows)||item.rows<1)fail('invalid result source inventory');
      if(!Array.isArray(item.districts)||!item.districts.length||new Set(item.districts).size!==item.districts.length||item.districts.some(number=>districts.get(number)?.status!=='published'))fail('result source belongs to an unpublished/unknown district');
      if(!item.divisions||Array.isArray(item.divisions)||typeof item.divisions!=='object'||!Object.keys(item.divisions).length||Object.entries(item.divisions).some(([key,value])=>!text(key)||!Number.isInteger(value)||value<1)||!Array.isArray(item.notes)||!item.notes.length||item.notes.some(note=>!text(note)))fail('invalid source division coverage/notes');
      inventories.set(item.id,item);
    }
    const counts=new Map();
    for(const row of data.rows){
      if(!row||!text(row.id)||ids.has(row.id))fail('duplicate/missing result ID');
      ids.add(row.id);
      const inventory=inventories.get(row.inventoryId);
      if(!inventory||!text(row.team)||!text(row.division)||!Object.hasOwn(inventory.divisions,row.division)||!Number.isInteger(row.sourceOrder)||row.sourceOrder<1||orders.has(row.inventoryId+'|'+row.sourceOrder)||!url(row.source)||row.source.split('#')[0]!==inventory.source)fail('invalid result provenance');
      orders.add(row.inventoryId+'|'+row.sourceOrder);
      for(const key of ['round','group','panel','rank','classRank','qualification'])if(row[key]!==null&&!text(row[key]))fail('invalid published '+key);
      if(row.tie!==null&&typeof row.tie!=='boolean')fail('invalid tie');
      if(!text(row.scoreLabel)||!row.scores||Array.isArray(row.scores)||typeof row.scores!=='object'||!Object.hasOwn(row.scores,row.scoreLabel))fail('missing published score label');
      for(const [label,value] of Object.entries(row.scores))if(!text(label)||value!==null&&(!text(value)||!(/^-?\d+(?:\.\d+)?$/).test(value)||!Number.isFinite(Number(value))))fail('invalid published component score');
      const original=row.scores[row.scoreLabel];
      if((row.score!==null&&!Number.isFinite(row.score))||(original===null?row.score!==null:row.score!==Number(original)))fail('selected score differs from published score');
      const key=row.inventoryId+'|'+row.division;
      counts.set(key,(counts.get(key)||0)+1);
    }
    for(const item of inventories.values()){
      if(Object.entries(item.divisions).some(([division,count])=>counts.get(item.id+'|'+division)!==count)||data.rows.filter(row=>row.inventoryId===item.id).length!==item.rows)fail('incomplete source table '+item.id);
    }
    for(const district of districts.values())if(district.status==='published'&&!data.inventories.some(item=>item.districts.includes(district.number)))fail('published district has no source results');
    return data;
  }
  function select(data,filters={}){
    const sources=new Map(data.inventories.map(item=>[item.id,item]));
    const query=(filters.q||'').trim().toLocaleLowerCase('en-US');
    return data.rows.filter(row=>{
      const inventory=sources.get(row.inventoryId);
      return (!filters.district||inventory.districts.includes(Number(filters.district)))&&
        (!filters.division||row.division===filters.division)&&
        (!filters.round||(row.round||'unlabeled')===filters.round)&&
        (!query||row.team.toLocaleLowerCase('en-US').includes(query));
    }).sort((a,b)=>Math.min(...sources.get(a.inventoryId).districts)-Math.min(...sources.get(b.inventoryId).districts)||
      a.inventoryId.localeCompare(b.inventoryId)||a.division.localeCompare(b.division)||
      (Number.parseFloat(a.rank)-Number.parseFloat(b.rank)||0)||a.sourceOrder-b.sourceOrder);
  }
  function groupRows(rows){
    const groups=new Map();
    for(const row of rows){
      const key=JSON.stringify([row.inventoryId,row.division,row.round,row.group,row.scoreLabel,Object.keys(row.scores).sort()]);
      if(!groups.has(key))groups.set(key,{inventoryId:row.inventoryId,division:row.division,round:row.round,group:row.group,scoreLabel:row.scoreLabel,columns:Object.keys(row.scores),rows:[]});
      groups.get(key).rows.push(row);
    }
    return [...groups.values()];
  }
  function mount(element){
    const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const link=(href,label)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
    const dateLabel=value=>new Date(value+'T12:00:00-05:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'America/New_York'});
    let data=null,promise=null,params=new URLSearchParams(),page=0;
    element.innerHTML=`<h1 class="page-title">2026/2027 Districts</h1><p class="lede">PIAA Competitive Spirit · official district results, separate from Regionals and last season's States/Nationals.</p><p id="district-status" role="status">Open Districts to load the independent source snapshot.</p><button id="district-retry" type="button" hidden>Retry district data</button><div id="district-content" hidden><p id="district-snapshot" class="notice"></p><div class="filters champ-filters"><div class="field"><label for="district-picker">District</label><select id="district-picker"></select></div><div class="field"><label for="district-division">District division</label><select id="district-division"></select></div><div class="field"><label for="district-round">District round</label><select id="district-round"></select></div><div class="field"><label for="district-search">Find a district team</label><input id="district-search" type="search" placeholder="Published team name"></div><button id="district-reset" type="button">Reset district filters</button></div><div id="district-context"></div><p class="small muted">Places belong to their published division, round and group, not a statewide ranking. AA/AAA are the source's 2A/3A labels. No qualification, school identity or missing round is inferred. Search shows original observations, without merging teams across districts or divisions.</p><p id="district-count" role="status"></p><div id="district-rows"></div><div class="pager"><button id="district-prev" type="button">Previous district page</button><span id="district-page"></span><button id="district-next" type="button">Next district page</button></div><details id="district-coverage"><summary>All 12 districts · official sources &amp; remaining gaps</summary><p id="district-scope-note" class="small"></p><div id="district-directory"></div></details></div>`;
    const $=id=>element.querySelector('#'+id);
    const filters=()=>({district:$('district-picker').value,division:$('district-division').value,round:$('district-round').value,q:$('district-search').value});
    const districtLink=district=>'#districts?'+new URLSearchParams({district:district.number});
    const evidence=district=>`<ul>${district.evidence.map(source=>`<li>${link(source.url,source.label)}<span class="sub">${esc(source.finding)}</span></li>`).join('')}</ul>`;
    function renderCoverage(){
      $('district-scope-note').textContent=data.scope+' Statuses describe the dated source check, not an automatically updated event calendar. A missing result is not nonparticipation; a scheduled date alone does not prove an event was held.'+(data.inventories.some(item=>item.districts.length>1)?' Joint source inventories are shared without duplicating observations.':' No current-season joint event was verified in this snapshot.');
      $('district-directory').innerHTML=data.districts.map(district=>{
        const auto=data.automation?.districts.find(item=>item.number===district.number);
        const automatic=auto?`<p><strong>Monday source monitor: ${esc(auto.status)}</strong> · state recorded ${esc(new Date(auto.recordedAt).toLocaleString('en-US',{timeZone:'America/New_York',dateStyle:'long',timeStyle:'short'}))} Eastern. This is not a completeness or last-job checkpoint.</p><p>${esc(auto.reason)}</p>${auto.candidates.length?'<ul>'+auto.candidates.map(item=>'<li>'+link(item.url,item.label)+' · '+esc(item.status)+(item.detail?' · '+esc(item.detail):'')+'</li>').join('')+'</ul>':''}`:'';
        return `<article class="district-coverage-item"><h3><a href="${districtLink(district)}">${esc(district.name)}</a></h3><p><strong>${esc(statuses[district.status])}</strong>${district.eventDate?' · '+dateLabel(district.eventDate):' · Date not verified'}${district.location?' · '+esc(district.location):''}</p><p>${esc(district.note)}</p>${automatic}${evidence(district)}</article>`;
      }).join('')+
        data.inventories.map(item=>`<article class="district-coverage-item"><h3>${esc(item.name)} · source inventory</h3><p>${item.rows} published observations · ${Object.keys(item.divisions).length} divisions · ${link(item.source,'Complete official source')}</p><ul>${Object.entries(item.divisions).map(([division,count])=>`<li>${esc(division)}: ${count} observations</li>`).join('')}${item.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul></article>`).join('');
    }
    function options(){
      const old=filters();
      const scoped=data.rows.filter(row=>!old.district||data.inventories.find(item=>item.id===row.inventoryId).districts.includes(Number(old.district)));
      const divisions=[...new Set(scoped.map(row=>row.division))].sort();
      $('district-division').innerHTML='<option value="">All divisions</option>'+divisions.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join('');
      $('district-division').value=divisions.includes(old.division)?old.division:'';
      const rounds=[...new Set(scoped.map(row=>row.round||'unlabeled'))];
      $('district-round').innerHTML='<option value="">All published rounds</option>'+rounds.map(value=>`<option value="${esc(value)}">${value==='unlabeled'?'Round not labeled by source':esc(value)}</option>`).join('');
      $('district-round').value=rounds.includes(old.round)?old.round:'';
    }
    function updateUrl(){
      const next=new URLSearchParams();
      for(const [key,value] of Object.entries(filters()))if(value)next.set(key,value);
      history.replaceState(null,'','#districts'+(next.size?'?'+next:''));
    }
    function render(){
      const current=filters(),rows=select(data,current);
      const district=data.districts.find(item=>item.number===Number(current.district));
      const inventoryMap=new Map(data.inventories.map(item=>[item.id,item]));
      $('district-context').innerHTML=district?`<section class="district-context"><h2>${esc(district.name)} · ${esc(statuses[district.status])}</h2><p>${district.eventDate?dateLabel(district.eventDate)+' · ':''}${esc(district.location||'Event location not verified')}</p><p>${esc(district.note)}</p><details><summary>District evidence &amp; official links</summary>${evidence(district)}</details></section>`:'';
      const groups=groupRows(rows),perPage=5;
      page=Math.min(page,Math.max(0,Math.ceil(groups.length/perPage)-1));
      $('district-count').textContent=`${rows.length} published result observation${rows.length===1?'':'s'}${district?' · '+district.name:''}.`;
      $('district-rows').innerHTML=rows.length?groups.slice(page*perPage,(page+1)*perPage).map((group,index)=>{
        const item=inventoryMap.get(group.inventoryId);
        const sourceDistricts=item.districts.map(number=>'District '+number).join(' / ');
        const id='district-group-'+index,hasClass=group.rows.some(row=>row.classRank!==null),hasPanel=group.rows.some(row=>row.panel!==null);
        const title=group.division+(group.round?' · '+group.round:'')+(group.group?' · Group '+group.group:'');
        return `<section class="district-group" aria-labelledby="${id}-title" data-district-group>
          <header class="district-group-heading"><h2 id="${id}-title">${esc(title)}</h2><p>${esc(sourceDistricts)} · ${dateLabel(item.eventDate)} · ${esc(group.round||'Round not labeled by source')}</p><p>${esc(item.name)} · ${link(item.source,'Complete official source')}</p></header>
          <p id="${id}-hint" class="district-scroll-hint">Scroll horizontally to compare all columns; team names stay visible. Keyboard: focus the table area, then use Left/Right.</p>
          <div class="district-table-scroll" role="region" tabindex="0" aria-labelledby="${id}-title" aria-describedby="${id}-hint">
          <table class="district-table"><caption>${group.rows.length} published observation${group.rows.length===1?'':'s'}. Original column labels and printed precision.${hasClass?' Class rank is the separate published AA/AAA ranking, not division Place.':''} Missing values are labeled Not published.</caption>
          <thead><tr><th scope="col" class="district-team">Team</th><th scope="col" class="num">Place</th>${hasClass?'<th scope="col" class="num">Class rank</th>':''}${group.columns.map(label=>`<th scope="col" class="num${label===group.scoreLabel?' district-final':''}">${esc(label)}</th>`).join('')}${hasPanel?'<th scope="col">Judging panel</th>':''}<th scope="col">Qualification</th><th scope="col">Source</th></tr></thead>
          <tbody>${group.rows.map(row=>`<tr data-district-row="${esc(row.id)}"><th scope="row" class="district-team">${esc(row.team)}</th><td class="num" data-district-rank>${esc(row.rank??'Not published')}${row.tie===true?' (published tie)':''}</td>${hasClass?`<td class="num">${esc(row.classRank??'Not published')}</td>`:''}${group.columns.map(label=>`<td class="num${label===group.scoreLabel?' district-final':''}" data-district-score="${esc(label)}">${esc(row.scores[label]??'Not published')}</td>`).join('')}${hasPanel?`<td>${esc(row.panel??'Not published')}</td>`:''}<td>${esc(row.qualification??'Individual status not published; not inferred')}</td><td class="district-source">${link(row.source,'Official result')}</td></tr>`).join('')}</tbody></table></div>
          <details class="district-group-notes"><summary>Scoring notes &amp; source context</summary><ul>${item.notes.map(note=>'<li>'+esc(note)+'</li>').join('')}</ul><p>Selected published score column: <strong>${esc(group.scoreLabel)}</strong>. No score conversion or inferred advancement.</p></details>
        </section>`;
      }).join(''):`<div class="empty"><h2>No published results in this selection</h2><p>${district&&district.status!=='published'?esc(statuses[district.status])+'. See the district evidence above.':'Try another team, division or district. Missing results do not imply nonparticipation.'}</p></div>`;
      $('district-prev').disabled=page===0;$('district-next').disabled=(page+1)*perPage>=groups.length;
      $('district-page').textContent=rows.length?`Tables ${page*perPage+1}-${Math.min((page+1)*perPage,groups.length)} of ${groups.length} · complete comparison tables stay together`:'0 observations';
    }
    async function load(){
      $('district-status').hidden=false;$('district-status').setAttribute('role','status');$('district-status').textContent='Loading and validating the independent district snapshot...';$('district-retry').hidden=true;$('district-content').hidden=true;
      try{
        const response=await fetch('data/district-results-2026-2027.json',{cache:'no-cache'});
        if(!response.ok)throw new Error('HTTP '+response.status);
        const candidate=await response.json();validate(candidate);data=candidate;
        const published=data.districts.filter(item=>item.status==='published').length,upcoming=data.districts.filter(item=>item.status==='upcoming').length,unpublished=data.districts.filter(item=>item.status==='completed-unpublished').length,unverified=data.districts.filter(item=>item.status==='not-verified').length;
        const checked=new Date(data.checkedAt).toLocaleString('en-US',{timeZone:'America/New_York',dateStyle:'long',timeStyle:'short'});
        $('district-snapshot').innerHTML=`<strong>District source snapshot: <time datetime="${esc(data.checkedAt)}">${esc(checked)} Eastern</time>.</strong> ${data.rows.length} observations · ${published} of 12 districts with published results · ${upcoming} upcoming at check · ${unpublished} verified completed/unpublished · ${unverified} not verified. See sources and gaps below. Separate from regional freshness.`;
        $('district-picker').innerHTML='<option value="">All districts with results</option>'+data.districts.map(item=>`<option value="${item.number}">${esc(item.name)} · ${esc(statuses[item.status])}</option>`).join('');
        renderCoverage();$('district-content').hidden=false;$('district-status').hidden=true;
      }catch(error){
        data=null;promise=null;$('district-status').setAttribute('role','alert');$('district-status').innerHTML='District results could not load: '+esc(error.message)+'. Retry or use the '+link('https://www.piaa.org/districts/default.aspx','official PIAA district directory')+'. Regionals and Championships remain separate.';$('district-retry').hidden=false;
      }
    }
    async function open(next){
      params=new URLSearchParams(next);
      if(!data){if(!promise)promise=load();await promise;if(!data)return}
      const district=params.get('district')||'';
      $('district-picker').value=data.districts.some(item=>String(item.number)===district)?district:'';
      options();
      for(const [key,id] of [['division','district-division'],['round','district-round']]){
        const value=params.get(key)||'';
        $(id).value=[...$(id).options].some(option=>option.value===value)?value:'';
      }
      $('district-search').value=params.get('q')||'';page=0;render();
    }
    for(const id of ['district-picker','district-division','district-round'])$(id).onchange=()=>{
      if(id==='district-picker')options();page=0;render();updateUrl();
    };
    $('district-search').oninput=()=>{page=0;render();updateUrl()};
    $('district-reset').onclick=()=>{for(const id of ['district-picker','district-division','district-round','district-search'])$(id).value='';options();page=0;render();updateUrl()};
    for(const [id,direction] of [['district-prev',-1],['district-next',1]])$(id).onclick=()=>{page+=direction;render();$('district-count').tabIndex=-1;$('district-count').focus()};
    $('district-retry').onclick=()=>open(params);
    return {open};
  }
  const api={validate,select,groupRows,statuses,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.CheerDistricts=api;
})(typeof globalThis!=='undefined'?globalThis:this);
