(function(root){
  'use strict';
  const segments={
    traditional:{label:'Nationals Traditional · Small DI',routine:'Traditional',classification:'DI'},
    gameday:{label:'Nationals Game Day · Small DI · non-coed',routine:'Game Day',classification:'DI'},
    states:{label:'PA States · 3A Small',routine:'Traditional',classification:'3A'}
  };
  function nameKey(name){
    return String(name).toLowerCase().replace(/\bst\.?\s/g,'saint ').replace(/\bmt\.?\s/g,'mount ')
      .replace(/\b(senior high school|senior high|high school|jshs|shs|h\.?\s*s\.?)\b/g,'')
      .replace(/\s+(high|school|secondary school)$/,'').replace(/[^a-z0-9]/g,'');
  }
  function category(division){
    const size=division.match(/\b(Small|Medium|Large|Super)\b/i);
    const enrollment=division.match(/\b(?:Division\s+)?(DII|DI|D1|II|I)\b/i);
    const piaa=division.match(/\b(2A|3A)\b/i);
    return {
      size:size?size[1].toLowerCase():'unknown',routine:/game[\s-]*day/i.test(division)?'Game Day':'Traditional',
      coed:/\bcoed\b/i.test(division),level:/intermediate|non[\s-]*building/i.test(division)?'other':'standard',
      classification:piaa?piaa[1].toUpperCase():enrollment?(/II/i.test(enrollment[1])?'DII':'DI'):null
    };
  }
  function depth(round){
    return /semi/i.test(round)?2:/prelim/i.test(round)?1:/final/i.test(round)?3:0;
  }
  function deepest(rows){
    const groups=new Map();
    rows.forEach(row=>{
      const group=groups.get(row.division)||[];
      group.push(row);groups.set(row.division,group);
    });
    return [...groups.values()].flatMap(group=>{
      const maximum=Math.max(...group.map(row=>depth(row.round)));
      return group.filter(row=>depth(row.round)===maximum).sort((a,b)=>a.round.localeCompare(b.round)||a.id.localeCompare(b.id));
    });
  }
  function target(cat,segment){
    return cat.size==='small'&&!cat.coed&&cat.level==='standard'&&cat.routine===segment.routine&&cat.classification===segment.classification;
  }
  function projected(row,school,segment){
    const cat=category(row.division);
    cat.classification=segment===segments.states
      ?school?.piaa.status==='official'?school.piaa.classification:null
      :cat.classification||school?.uca.division||null;
    return cat;
  }
  function build(data,audit,segmentId){
    const segment=segments[segmentId];
    if(!segment)throw new Error('Unknown outlook segment');
    const schools=[...data.schools,...data.planning.schools];
    const events=new Map(data.events.map(event=>[event.id,event]));
    const observations=[...data.rows,...data.planning.rows];
    const old=segmentId==='states'?audit.piaa:audit.nationals;
    const applicable=old.filter(row=>category(row.division).routine===segment.routine);
    const keys=school=>new Set([school.name,school.identityName].filter(Boolean).map(nameKey));
    const matches=(school,row)=>keys(school).has(nameKey(row.team))||(school[segmentId==='states'?'pastPiaa':'pastNationals']?.rows||[]).some(item=>item.source===row.source&&item.id===row.id);
    const records=[];
    const assigned=new Set();
    function record(school,prior,current,id,name){
      const priorBest=deepest(prior);
      const latestDate=current.length?current.map(row=>events.get(row.eventId).date).sort().at(-1):null;
      const latest=deepest(current.filter(row=>events.get(row.eventId).date===latestDate));
      const categories=current.map(row=>projected(row,school,segment));
      const distinct=new Set(categories.map(cat=>JSON.stringify(cat)));
      const priorCategories=new Set(prior.map(row=>JSON.stringify(category(row.division))));
      const hadTarget=prior.some(row=>target(category(row.division),segment));
      const hasTarget=categories.some(cat=>target(cat,segment));
      const possibleCurrentSmall=current.some(row=>{
        const cat=category(row.division);
        return cat.size==='small'&&!cat.coed&&cat.level==='standard'&&cat.routine===segment.routine;
      });
      if(!hadTarget&&!hasTarget&&!possibleCurrentSmall)return;
      if(segmentId==='states'&&school?.state!=='PA'&&!prior.length)return;
      if(!hadTarget&&!hasTarget&&categories.length&&categories.every(cat=>cat.classification&&cat.classification!==segment.classification))return;
      let group='Unconfirmed';
      const reasons=[];
      const historic=school?.[segmentId==='states'?'pastPiaa':'pastNationals'];
      const ambiguous=school&&schools.filter(other=>prior.some(row=>matches(other,row))).length>1;
      if(!current.length)reasons.push('No current qualifying regional observation. Absence is not departure or nonparticipation.');
      if(!school||school.identityStatus==='unresolved'||ambiguous)reasons.push('School identity is unresolved or shared; historical names cannot confirm this Varsity program.');
      if(prior.length&&(!historic||historic.status==='possible'))reasons.push('Prior championship match is name-only/possible, not a confirmed program assignment.');
      if(!prior.length)reasons.push(segmentId==='states'?'Prior Finals record not found; only the five 2026 Finals PDFs are covered.':'Prior corresponding championship category not found; not proof of nonparticipation.');
      if(distinct.size>1)reasons.push('Multiple regional sizes/categories or enrollment labels observed; no single category is assumed.');
      if(priorCategories.size>1)reasons.push('Multiple corresponding prior categories retained; comparison is not cherry-picked.');
      if(current.length&&categories.some(cat=>!cat.classification))reasons.push(segmentId==='states'?'Supported PA identity and official current PIAA class are required.':'DI/DII eligibility is not established.');
      if(categories.some(cat=>cat.size==='unknown'))reasons.push('Current regional squad size is not stated as Small/Medium/Large/Super.');
      if(segmentId==='states'&&school?.state!=='PA')reasons.push('Pennsylvania identity is not supported.');
      if(!reasons.length){
        group=hadTarget?(hasTarget?'Staying in Small':'Moving out of Small'):hasTarget?'Moving into Small':'Unconfirmed';
        if(group==='Unconfirmed')reasons.push('Not enough evidence for a target-category movement.');
      }
      const change=priorBest.map(row=>row.division).filter((value,index,array)=>array.indexOf(value)===index).join(' / ')
        +' → '+[...new Set(current.map(row=>row.division))].join(' / ');
      const changes=[];
      if(priorCategories.size===1&&distinct.size===1){
        const before=category(priorBest[0].division),after=categories[0];
        const labels={size:'Squad size',classification:segmentId==='states'?'PIAA school class':'Nationals enrollment class',coed:'Coed category',level:'Routine level'};
        Object.entries(labels).forEach(([key,label])=>{
          if(before[key]!==after[key]&&before[key]!==null&&after[key]!==null&&before[key]!=='unknown'&&after[key]!=='unknown'){
            const value=item=>key==='coed'?(item?'Coed':'non-coed'):key==='size'?item[0].toUpperCase()+item.slice(1):item??'unknown';
            changes.push(`${label}: ${value(before[key])} → ${value(after[key])}`);
          }
        });
      }
      records.push({id,name,school,group,reasons,prior:priorBest,priorHistory:prior,current:latest,currentHistory:current,
        hadTarget,hasTarget,change,changes,currentClasses:[...new Set(categories.map(cat=>cat.classification||'Unknown'))],
        projection:segmentId==='states'?'Official current PIAA class + observed regional squad size; not a new States score.':'Regional category projected to Nationals by planning assumption; not verified registration.'});
    }
    schools.forEach(school=>{
      const prior=applicable.filter(row=>matches(school,row));
      const current=observations.filter(row=>row.schoolId===school.id&&category(row.division).routine===segment.routine);
      prior.forEach(row=>assigned.add(JSON.stringify([row.source,row.id])));
      record(school,prior,current,school.id,school.name);
    });
    const absent=new Map();
    applicable.filter(row=>target(category(row.division),segment)&&!assigned.has(JSON.stringify([row.source,row.id]))).forEach(row=>{
      const key=nameKey(row.team);const rows=absent.get(key)||[];rows.push(row);absent.set(key,rows);
    });
    absent.forEach((rows,key)=>record(null,rows,[],'prior:'+key,rows[0].team));
    return records.sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
  }
  const api={segments,category,depth,deepest,build};
  if(typeof module!=='undefined')module.exports=api;else root.CheerOutlook=api;
})(globalThis);
