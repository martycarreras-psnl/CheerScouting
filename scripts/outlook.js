(function(root){
  'use strict';
  const overrides=typeof module!=='undefined'?require('./outlook-overrides.js'):root.CheerOutlookOverrides;
  if(!Array.isArray(overrides))throw new Error('Planning overrides are unavailable');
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
  function projected(row,school,segment,manual=null){
    const cat=category(row.division);
    if(segment!==segments.states&&!cat.classification&&school?.uca.review)return cat;
    cat.classification=segment===segments.states
      ?school?.piaa.status==='official'?school.piaa.classification:null
      :cat.classification||(school?.uca.basis==='regional'?school.uca.division:null);
    cat.classification=cat.classification||manual?.classification||(segment!==segments.states?school?.uca.division:null)||null;
    return cat;
  }
  function scopedRow(row,manual){
    return manual.priorRows?manual.priorRows.some(prior=>row.id===prior.id&&row.source===prior.source
      &&row.team===prior.team&&row.division===prior.division)
      :row.source===manual.priorSource&&row.team===manual.team&&row.division===manual.priorDivision;
  }
  function activeOverride(manual,rows){
    return rows.some(row=>row.id===manual.priorId&&row.source===manual.priorSource
      &&row.team===manual.team&&row.division===manual.priorDivision);
  }
  function build(data,audit,segmentId){
    const segment=segments[segmentId];
    if(!segment)throw new Error('Unknown outlook segment');
    const schools=[...data.schools,...data.planning.schools];
    const events=new Map(data.events.map(event=>[event.id,event]));
    const observations=[...data.rows,...data.planning.rows];
    const old=segmentId==='states'?audit.piaa:audit.nationals;
    const applicable=old.filter(row=>category(row.division).routine===segment.routine);
    const canonical=id=>overrides.aliases?.find(alias=>alias.schoolIds.includes(id))?.canonicalId||id;
    const identityOverrides=overrides.filter(manual=>manual.kind==='identity'&&manual.segment===segmentId
      &&manual.routine===segment.routine&&activeOverride(manual,applicable));
    const boundRows=new Map();
    applicable.forEach(row=>{
      const linked=identityOverrides.filter(manual=>scopedRow(row,manual));
      if(new Set(linked.map(manual=>canonical(manual.schoolId))).size>1)throw new Error('Conflicting manual historical/program bindings');
      if(linked.length)boundRows.set(row,linked[0]);
    });
    const binding=row=>boundRows.get(row);
    const confirmedPrograms=new Set(identityOverrides.map(manual=>canonical(manual.schoolId)));
    const schoolKeys=new Map(schools.map(school=>[school,new Set([school.name,school.identityName].filter(Boolean).map(nameKey))]));
    const rowNames=new Map(applicable.map(row=>[row,nameKey(row.team)]));
    const schoolHistory=new Map(schools.map(school=>[school,new Set((school[segmentId==='states'?'pastPiaa':'pastNationals']?.rows||[])
      .map(row=>JSON.stringify([row.source,row.id])))]));
    const historicalCategories=new Map();
    applicable.forEach(row=>{
      const key=rowNames.get(row),categories=historicalCategories.get(key)||new Set();
      categories.add(JSON.stringify(category(row.division)));historicalCategories.set(key,categories);
    });
    const matches=(school,row)=>{
      const manual=binding(row);
      if(manual)return canonical(manual.schoolId)===canonical(school.id);
      if(confirmedPrograms.has(canonical(school.id)))return false;
      return schoolKeys.get(school).has(rowNames.get(row))||schoolHistory.get(school).has(JSON.stringify([row.source,row.id]));
    };
    const records=[];
    const assigned=new Set();
    function record(school,prior,current,id,name){
      const manual=identityOverrides.find(item=>item.schoolId===id&&prior.some(row=>binding(row)===item));
      const priorBest=deepest(prior);
      const historic=school?.[segmentId==='states'?'pastPiaa':'pastNationals'];
      const ambiguous=school&&new Set(schools.filter(other=>prior.some(row=>matches(other,row))).map(other=>canonical(other.id))).size>1;
      const confirmedIdentity=!!manual||!!school&&school.identityStatus!=='unresolved'&&!ambiguous&&historic?.status!=='possible';
      const explicitClass=overrides.classifications?.find(item=>canonical(item.schoolId)===id&&item.segment===segmentId)
        ||overrides.find(item=>item.kind==='classification'&&canonical(item.schoolId)===id&&item.segment===segmentId)
        ||(manual?.classification?{classification:manual.classification,provenance:manual.provenance,note:manual.note}:null);
      const historicalClasses=[...new Set(prior.filter(row=>row.date?.startsWith(String(overrides.policies?.historicalUcaClass.year)))
        .map(row=>category(row.division).classification).filter(value=>['DI','DII'].includes(value)))];
      const planningClass=explicitClass||(segmentId!=='states'&&confirmedIdentity&&!school?.uca.review
        &&historicalClasses.length===1&&overrides.policies?.historicalUcaClass
        ?{classification:historicalClasses[0],...overrides.policies.historicalUcaClass}:null);
      const assumption=overrides.find(item=>item.kind==='category-assumption'&&item.segment===segmentId
        &&activeOverride(item,applicable)&&prior.some(row=>scopedRow(row,item)));
      const priorCategories=new Set(prior.map(row=>JSON.stringify(category(row.division))));
      const sameNameCategories=new Set(prior.flatMap(row=>[...historicalCategories.get(rowNames.get(row))||[]]));
      const categoryAssumption=!current.length&&!ambiguous&&(!manual||manual.identityOnly)
        &&priorCategories.size===1&&(manual||sameNameCategories.size===1)
        &&prior.some(row=>row.date?.startsWith(String(overrides.policies?.missingRegionalCategory.year)))
        &&overrides.policies?.missingRegionalCategory
        ?{division:priorBest[0].division,...overrides.policies.missingRegionalCategory,note:assumption?.note||overrides.policies.missingRegionalCategory.note}:null;
      const latestDate=current.length?current.map(row=>events.get(row.eventId).date).sort().at(-1):null;
      const latest=deepest(current.filter(row=>events.get(row.eventId).date===latestDate));
      const categories=current.length?current.map(row=>projected(row,school,segment,planningClass))
        :manual&&!manual.identityOnly?[projected({division:manual.division},school,segment,planningClass)]
          :categoryAssumption?[category(categoryAssumption.division)]:[];
      const distinct=new Set(categories.map(cat=>JSON.stringify(cat)));
      const hadTarget=prior.some(row=>target(category(row.division),segment));
      const hasTarget=categories.some(cat=>target(cat,segment));
      const possibleCurrentSmall=current.some(row=>{
        const cat=category(row.division);
        return cat.size==='small'&&!cat.coed&&cat.level==='standard'&&cat.routine===segment.routine;
      });
      if(!manual&&!explicitClass&&!hadTarget&&!hasTarget&&!possibleCurrentSmall)return;
      if(segmentId==='states'&&school?.state!=='PA'&&!prior.length&&!explicitClass)return;
      if(!manual&&!explicitClass&&!hadTarget&&!hasTarget&&categories.length&&categories.every(cat=>cat.classification&&cat.classification!==segment.classification))return;
      let group='Unconfirmed';
      const reasons=[];
      if(!current.length&&(!manual||manual.identityOnly))reasons.push('No current qualifying regional observation. Absence is not departure or nonparticipation.');
      if(!manual&&(!school||school.identityStatus==='unresolved'||ambiguous))reasons.push('School identity is unresolved or shared; historical names cannot confirm this Varsity program.');
      if(!manual&&prior.length&&(!historic||historic.status==='possible'))reasons.push('Prior championship match is name-only/possible, not a confirmed program assignment.');
      if(!prior.length)reasons.push(segmentId==='states'?'Prior Finals record not found; only the five 2026 Finals PDFs are covered.':'Prior corresponding championship category not found; not proof of nonparticipation.');
      if(distinct.size>1)reasons.push('Multiple regional sizes/categories or enrollment labels observed; no single category is assumed.');
      if(priorCategories.size>1)reasons.push('Multiple corresponding prior categories retained; comparison is not cherry-picked.');
      if(categories.length&&categories.some(cat=>!cat.classification)&&!(manual&&hadTarget&&categories.every(cat=>cat.size!=='small'||cat.coed||cat.level!=='standard')))reasons.push(segmentId==='states'?'Supported PA identity and official current PIAA class are required.':'DI/DII eligibility is not established.');
      if(categories.some(cat=>cat.size==='unknown'))reasons.push('Current regional squad size is not stated as Small/Medium/Large/Super.');
      if(segmentId==='states'&&school?.state!=='PA'&&!manual)reasons.push('Pennsylvania identity is not supported.');
      const expected=manual&&!manual.identityOnly?category(manual.division):null;
      const classConflict=!!explicitClass&&explicitClass.provenance!=='user-assumed'
        &&(segmentId==='states'&&school?.piaa.status==='official'&&school.piaa.classification!==explicitClass.classification||current.some(row=>{
        const observed=projected(row,school,segment);
        const strong=segmentId==='states'?school?.piaa.status==='official':!!category(row.division).classification||school?.uca.basis==='regional';
        return strong&&observed.classification&&observed.classification!==explicitClass.classification;
      }));
      const manualConflict=classConflict||!!expected&&categories.some(cat=>['size','coed','routine','level'].some(key=>cat[key]!==expected[key]));
      if(manualConflict)reasons.push('Current regional/category evidence conflicts with the user-confirmed planning override; review before ranking.');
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
        planningClass:planningClass?{...planningClass,superseded:planningClass.provenance==='user-assumed'
          &&categories.some(cat=>cat.classification&&cat.classification!==planningClass.classification)}:null,
        categoryAssumption,manualConflict,
        linkedPrograms:overrides.aliases?.find(alias=>alias.canonicalId===id)
          ?schools.filter(item=>canonical(item.id)===id):[],
        ...manual?{manualOverride:manual,manualConflict,reasons:[manual.note,...!current.length?['No current regional observation; user-provided planning category retained. Participation remains unconfirmed.']:[],...reasons]}:{},
        projection:manual?'User-confirmed historical/program binding and labeled planning category; regional observations and official school evidence remain unchanged.':segmentId==='states'?'Official current PIAA class + observed regional squad size; not a new States score.':'Regional category projected to Nationals by planning assumption; not verified registration.'});
    }
    const schoolGroups=new Map();
    schools.forEach(school=>{
      const group=schoolGroups.get(canonical(school.id))||[];group.push(school);schoolGroups.set(canonical(school.id),group);
    });
    schoolGroups.forEach((linked,id)=>{
      const school=linked.find(item=>item.id===id)||linked[0];
      const prior=applicable.filter(row=>matches(school,row));
      const current=observations.filter(row=>canonical(row.schoolId)===id&&category(row.division).routine===segment.routine);
      prior.forEach(row=>assigned.add(JSON.stringify([row.source,row.id])));
      record(school,prior,current,id,school.name);
    });
    const absent=new Map();
    applicable.filter(row=>(target(category(row.division),segment)||binding(row))&&!assigned.has(JSON.stringify([row.source,row.id]))).forEach(row=>{
      const key=nameKey(row.team);const rows=absent.get(key)||[];rows.push(row);absent.set(key,rows);
    });
    absent.forEach((rows,key)=>record(null,rows,[],binding(rows[0])?.schoolId||'prior:'+key,rows[0].team));
    if(segmentId==='traditional'){
      overrides.filter(manual=>!manual.kind).forEach(manual=>{
        const linked=records.filter(item=>item.priorHistory.some(row=>row.id===manual.priorId&&row.source===manual.priorSource&&row.team===manual.team&&row.division===manual.priorDivision));
        if(!linked.length)return;
        const unique=rows=>[...new Map(rows.map(row=>[JSON.stringify([row.source,row.id]),row])).values()];
        const item={...linked[0],id:'prior:'+nameKey(manual.team),name:manual.team,school:null,
          currentHistory:unique(linked.flatMap(record=>record.currentHistory)),
          current:unique(linked.flatMap(record=>record.current)),
          candidatePrograms:linked.map(record=>record.school).filter(Boolean)};
        linked.forEach(record=>records.splice(records.indexOf(record),1));
        records.push(item);
        const projectedCategory=category(manual.division);
        const conflict=item.currentHistory.some(row=>{
          const observed=category(row.division);
          return ['size','coed','routine','level'].some(key=>observed[key]!==projectedCategory[key]);
        });
        item.manualOverride=manual;
        item.categoryAssumption=null;
        item.manualConflict=conflict;
        item.group=conflict?'Unconfirmed':'Moving out of Small';
        item.hasTarget=false;
        item.changes=['Coed category: non-coed → Coed'];
        item.change=manual.priorDivision+' → '+manual.division;
        item.projection='User-reported Traditional planning category; not a regional result, enrollment classification or verified registration.';
        item.reasons=[manual.note,...conflict?['Possible current regional observations conflict with the manual category; review program identity and category before ranking.']:[]];
      });
    }
    return records.sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
  }
  function simulate(data,audit,method='regional',segmentId='traditional'){
    if(!['regional','highest'].includes(method))throw new Error('Unknown simulation scoring method');
    const segment=segments[segmentId];
    if(!segment)throw new Error('Unknown simulation field');
    const championship=segmentId==='states'?'PIAA States':'Nationals';
    const field=segmentId==='states'?'PIAA 3A Small':segmentId==='gameday'?'non-coed Game Day Small DI':'Traditional Small DI';
    const records=build(data,audit,segmentId);
    const finals=(segmentId==='states'?audit.piaa:audit.nationals).filter(row=>depth(row.round)===3&&target(category(row.division),segment));
    const groups=new Map(),handled=new Set();
    const ranked=[],review=[],unranked=[],excluded=[];
    const key=row=>JSON.stringify([row.source,row.id]);
    const unique=rows=>[...new Map(rows.map(row=>[key(row),row])).values()];
    finals.forEach(row=>{
      const name=nameKey(row.team),rows=groups.get(name)||[];
      rows.push(row);groups.set(name,rows);
    });
    function entry(record,baseline,incoming,finalRows,useRegional=true){
      const eligible=useRegional&&record.school?record.currentHistory.filter(row=>target(projected(row,record.school,segment,record.planningClass),segment)&&Number.isFinite(row.performance)):[];
      const maximum=eligible.length?Math.max(...eligible.map(row=>row.performance)):null;
      const best=eligible.filter(row=>row.performance===maximum);
      const fallback=finalRows.filter(row=>depth(row.round)===3);
      const regional=best.length?{kind:'regional',label:'Performance score',score:maximum,row:best[0],rows:best}:null;
      const finals=fallback.length===1&&Number.isFinite(fallback[0].score)?{kind:'finals',label:fallback[0].scoreLabel,score:fallback[0].score,row:fallback[0],rows:fallback}:null;
      const candidateTie=!!regional&&!!finals&&regional.score===finals.score;
      const source=method==='highest'&&finals&&(!regional||finals.score>regional.score)?finals:regional||finals;
      return {...record,baseline,incoming,rank:null,tie:false,
        score:source?.score??null,scoreSource:source,scoreCandidates:{regional,finals},candidateTie,
        status:incoming?'Supported move into '+(segmentId==='states'?'3A Small':'Small DI')+'; projected, not registration'
          :record.currentHistory.length?'Regional category projection; not verified registration'
            :'Current participation/category unconfirmed; retained Finals baseline',
        scoreNote:source?(candidateTie?'Regional and Finals candidates tie; regional source selected deterministically. '
          :'')+(source.kind==='regional'?'Highest available relevant regional performance, not necessarily latest.'
          :regional?'Actual 2026 '+championship+' Finals score is higher than the regional candidate; its published score type is retained.'
          :'Actual 2026 '+championship+' Finals fallback; its published score type is retained.')
          :fallback.length>1?'Multiple published Finals scores; no fallback is chosen.'
            :'No usable relevant regional performance or published 2026 '+championship+' Finals score; unranked.'};
    }
    groups.forEach((rows,name)=>{
      const matches=records.filter(record=>record.priorHistory.some(row=>rows.some(final=>key(final)===key(row))));
      matches.forEach(record=>handled.add(record.id));
      const record=matches.length===1?matches[0]:{
        id:'baseline:'+name,name:rows[0].team,school:null,group:'Unconfirmed',reasons:['Multiple possible Varsity programs; the Finals identity is not assigned.'],
        prior:rows,priorHistory:unique([...rows,...matches.flatMap(record=>record.priorHistory)]),
        current:matches.flatMap(record=>record.current),currentHistory:unique(matches.flatMap(record=>record.currentHistory)),
        currentClasses:[...new Set(matches.flatMap(record=>record.currentClasses))],changes:[],
        projection:'Regional category projected to Nationals by planning assumption; not verified registration.',
        candidatePrograms:matches.map(record=>record.school).filter(Boolean)
      };
      const item=entry(record,true,false,rows,record.group==='Staying in Small');
      const currentCategories=record.currentHistory.map(row=>projected(row,record.school,segment,record.planningClass));
      const possibleDeparture=currentCategories.some(cat=>cat.size!=='small'||cat.coed||cat.level!=='standard'||cat.classification&&cat.classification!==segment.classification);
      const conflict=new Set(currentCategories.map(({classification,...cat})=>JSON.stringify(cat))).size>1
        ||new Set(currentCategories.map(cat=>cat.classification).filter(Boolean)).size>1;
      if(rows.length>1){
        item.reasons=[...item.reasons,'Multiple Finals rows share this name; review rather than choosing a baseline score.'];
        review.push({...item,status:'Ambiguous Finals identity; not assigned a simulated rank'});
      }else if(record.group==='Moving out of Small'){
        excluded.push({...item,excluded:true,exclusionBasis:record.manualOverride?'manual':'departure',
          status:record.manualOverride?'Manual override · '+record.manualOverride.provenance+' '+record.manualOverride.division+'; excluded from the '+(segmentId==='traditional'?'non-coed Traditional':field)+' field':'Observed outside '+field+'; excluded by the planning assumption',
          scoreNote:'Excluded from simulation; displayed Finals score is historical reference only.'});
      }else if(record.manualConflict){
        review.push({...item,status:'Manual override conflicts with possible regional evidence; not assigned a simulated rank',
          scoreNote:'Actual Finals score shown for reference; unresolved category conflict can change the field.'});
      }else if(!possibleDeparture&&!conflict){
        const retained=record.group==='Staying in Small'?item:{...item,
          status:record.currentHistory.length?'Current identity/category unconfirmed; retained Finals baseline':'Current participation/category unconfirmed; retained Finals baseline',
          scoreNote:item.scoreSource?'Actual 2026 Finals fallback; no safely attributable regional performance. Current identity/category remains unconfirmed.':item.scoreNote};
        (retained.score===null?unranked:ranked).push(retained);
      }else{
        review.push({...item,status:'Possible departure or conflicting current categories; not assigned a simulated rank',
          scoreNote:'Actual Finals score shown for reference. This unresolved possible departure can change the simulated field.'});
      }
    });
    records.filter(record=>!handled.has(record.id)&&(record.currentHistory.length||record.manualOverride?.kind==='identity'||record.categoryAssumption)).forEach(record=>{
      const item=entry(record,false,record.group==='Moving into Small',record.priorHistory);
      if(record.manualConflict)review.push({...item,status:'Manual planning evidence conflicts with current observations; not ranked'});
      else if(record.group==='Moving out of Small'||record.planningClass&&record.currentClasses.length
        &&record.currentClasses.every(value=>value!=='Unknown'&&value!==segment.classification)){
        excluded.push({...item,excluded:true,exclusionBasis:record.group==='Moving out of Small'?'departure':'planning-class',status:record.group==='Moving out of Small'
          ?'Observed outside '+field+'; historical non-Finals entrant'
          :record.planningClass.provenance+' '+record.currentClasses.join(' / ')+' planning class; outside the '+segment.classification+' scenario, not an observed departure',
          scoreNote:'Excluded from this '+segment.classification+' planning scenario; no participation or registration is inferred.'});
      }else if(item.incoming||record.group==='Staying in Small'){
        (item.score===null?unranked:ranked).push(item);
      }else if(record.categoryAssumption&&!record.currentHistory.length&&record.hasTarget){
        (item.score===null?unranked:ranked).push({...item,
          status:'User-assumed historical category; current participation/identity unconfirmed',
          scoreNote:item.scoreSource?item.scoreNote:'No current regional or actual Finals score; historical Prelims/Semi-Finals are not substituted.'});
      }else review.push({...item,status:'Potential entrant needs identity, DI or prior-category review; not ranked'});
    });
    ranked.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
    ranked.forEach((item,index)=>{
      item.rank=index&&item.score===ranked[index-1].score?ranked[index-1].rank:index+1;
      item.tie=ranked.filter(other=>other.score===item.score).length>1;
    });
    return {method,baselineCount:finals.length,ranked,review,unranked,excluded};
  }
  const api={segments,category,depth,deepest,build,simulate};
  if(typeof module!=='undefined')module.exports=api;else root.CheerOutlook=api;
})(globalThis);
