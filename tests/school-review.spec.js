const {test,expect}=require('@playwright/test');
const outlook=require('../scripts/outlook.js');
const overrides=require('../scripts/outlook-overrides.js');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');
const allSchools=model=>[...model.schools,...model.planning.schools];
const allRows=model=>[...model.rows,...model.planning.rows];
const field=(segment,model=data,history=audit)=>outlook.build(model,history,segment);
const simulation=(model=data,method='regional')=>outlook.simulate(model,audit,method);
const scenarioRows=result=>['ranked','review','unranked','excluded'].flatMap(group=>result[group]);

test('complete review ledger preserves 172 numbered decisions, classification attributions and both policies',()=>{
  expect(overrides.reviewLedger.map(row=>row.number)).toEqual(Array.from({length:172},(_,index)=>index+1));
  expect(overrides.classifications.filter(row=>row.number!==43)).toHaveLength(13);
  expect(Object.keys(overrides.policies)).toEqual(['historicalUcaClass','missingRegionalCategory']);
  for(const row of overrides.reviewLedger){
    if(row.number<=13){
      expect(overrides.some(manual=>manual.kind==='identity'&&manual.schoolId===row.programId&&manual.segment===row.segment)).toBeTruthy();
    }else expect(overrides.some(manual=>manual.reviewNumbers?.includes(row.number))).toBeTruthy();
  }
  expect(overrides.filter(manual=>manual.reviewNumbers?.includes(94))).toHaveLength(1);
  expect(overrides.find(manual=>manual.reviewNumbers?.includes(94)).reviewNumbers).toEqual([94,152]);
  expect(overrides.find(manual=>manual.reviewNumbers?.includes(67)).reviewNumbers).toEqual([67,151]);
});
test('every confirmed review identity binds only its chosen exact audit/source/program/routine scope',()=>{
  const before=JSON.stringify({data,audit});
  for(const manual of overrides.filter(manual=>manual.kind==='identity')){
    const record=field(manual.segment).find(item=>item.id===manual.schoolId);
    expect(record.manualOverride).toBe(manual);
    expect(record.priorHistory.some(row=>row.id===manual.priorId&&row.source===manual.priorSource)).toBeTruthy();
    if(manual.priorRows){
      expect(record.priorHistory.map(row=>JSON.stringify([row.id,row.source])).sort())
        .toEqual(manual.priorRows.map(row=>JSON.stringify([row.id,row.source])).sort());
    }
    expect(record.currentHistory.every(row=>outlook.category(row.division).routine===manual.routine)).toBeTruthy();
    expect(record.currentHistory.every(row=>row.schoolId===manual.schoolId||
      overrides.aliases.some(alias=>alias.canonicalId===manual.schoolId&&alias.schoolIds.includes(row.schoolId)))).toBeTruthy();
    expect(manual).not.toHaveProperty('city');
    expect(manual).not.toHaveProperty('state');
  }
  expect(JSON.stringify({data,audit})).toBe(before);
});
test('Franklin, Chiles, Central, Lafayette, Bowie and Chaparral retain precise user-selected historical entities',()=>{
  const cases=[
    ['traditional','39955','nationals:14479046:22:16','36965'],
    ['traditional','39962','nationals:14479046:23:16','36965'],
    ['traditional','16314','nationals:14479046:13:0','36966'],
    ['traditional','16315','nationals:14479046:22:20','36965'],
    ['traditional','19887','nationals:14479046:9:11','36965'],
    ['traditional','67756','nationals:14479046:2:20','36965'],
    ['traditional','67757','nationals:14479046:26:13','36965'],
    ['gameday','13902','nationals:14479046:16:10','36965'],
    ['gameday','26753','nationals:14479046:30:6','36965'],
  ];
  for(const [segment,id,anchor,resultId] of cases){
    const record=field(segment).find(item=>item.id==='varsity:'+id);
    expect(record.priorHistory.some(row=>row.id===anchor&&row.source.endsWith('='+resultId))).toBeTruthy();
    expect(new Set(record.priorHistory.map(row=>row.source))).toEqual(new Set([record.manualOverride.priorSource]));
  }
  const wi=field('traditional').find(item=>item.id==='varsity:39955');
  const tn=field('traditional').find(item=>item.id==='varsity:39962');
  expect(wi.priorHistory.every(row=>row.teamDetail.includes('(WI)'))).toBeTruthy();
  expect(tn.priorHistory.every(row=>row.teamDetail.includes('(TN)'))).toBeTruthy();
  expect(field('traditional').find(item=>item.id==='varsity:126235').priorHistory.every(row=>row.team==='Westosha Central High School')).toBeTruthy();
  for(const segment of ['traditional','gameday']){
    const chaparral=field(segment).find(item=>item.id==='varsity:26753');
    expect(chaparral.group).toBe('Unconfirmed');
    expect(chaparral.reasons.join(' ')).toMatch(/Multiple regional|squad size is not stated/);
  }
});
test('Oak Grove school link keeps both program IDs but never mixes Game Day scores into Traditional',()=>{
  const traditional=field('traditional').filter(row=>row.name==='Oak Grove High School');
  const gameday=field('gameday').filter(row=>row.name==='Oak Grove High School');
  expect(traditional).toHaveLength(1);
  expect(gameday).toHaveLength(1);
  expect(traditional[0].linkedPrograms.map(school=>school.id).sort()).toEqual(['varsity:76648','varsity:76649']);
  expect(traditional[0].currentHistory.every(row=>row.schoolId==='varsity:76648'&&!row.division.includes('Game Day'))).toBeTruthy();
  expect(gameday[0].currentHistory.some(row=>row.schoolId==='varsity:76649')).toBeTruthy();
  expect(gameday[0].currentHistory.some(row=>row.schoolId==='varsity:76648')).toBeTruthy();
  expect(gameday[0].group).toBe('Unconfirmed');
  expect(gameday[0].reasons.join(' ')).toContain('Multiple regional');
  const first=simulation().ranked.find(row=>row.id==='varsity:76648');
  expect(first.score).toBe(80.7);
  expect(first.scoreSource.rows.every(row=>!row.division.includes('Game Day'))).toBeTruthy();
  expect(simulation(data,'highest').ranked.find(row=>row.id===first.id).score).toBe(90.4);
});
test('reported classes, assumed UCA historical classes and PIAA assumptions remain distinct from official data',()=>{
  for(const decision of overrides.classifications){
    const record=field(decision.segment).find(row=>row.id===decision.schoolId);
    expect(record.planningClass).toMatchObject({classification:decision.classification,provenance:decision.provenance});
    expect(record.currentClasses).toContain(decision.classification);
  }
  const assumed=field('traditional').find(row=>row.id==='varsity:39955');
  expect(assumed.planningClass).toMatchObject({classification:'DI',provenance:'user-assumed'});
  expect(assumed.school.uca.division).toBeNull();
  for(const id of ['31799','45195','57120']){
    const record=field('states').find(row=>row.id==='varsity:'+id);
    expect(record.currentClasses).toEqual(['2A']);
    expect(record.planningClass.provenance).toBe('user-assumed');
    expect(record.school.piaa.classification).toBeNull();
    expect(record.school.uca.division).toBe('DII');
    expect(record.hasTarget).toBeFalsy();
  }
  const thomas=field('states').find(row=>row.id==='varsity:119054');
  expect(thomas.currentClasses).toEqual(['3A']);
  expect(thomas.school.uca.division).toBe('DII');
  const richland=field('states').find(row=>row.id==='varsity:98870');
  expect(richland.planningClass).toMatchObject({classification:'2A',provenance:'user-reported'});
});
test('strong current evidence supersedes assumptions and conflicts with explicit reported classes visibly',()=>{
  const changed=structuredClone(data);
  const canyon=allSchools(changed).find(row=>row.id==='varsity:22496');
  canyon.uca={...canyon.uca,basis:'estimate',division:'DII'};
  expect(field('traditional',changed).find(row=>row.id===canyon.id).currentClasses).toEqual(['DI']);
  allRows(changed).filter(row=>row.schoolId===canyon.id).forEach(row=>row.division='Small Varsity Division II');
  const conflict=field('traditional',changed).find(row=>row.id===canyon.id);
  expect(conflict).toMatchObject({currentClasses:['DII'],manualConflict:true,group:'Unconfirmed'});
  expect(simulation(changed).review.some(row=>row.id===canyon.id)).toBeTruthy();
  const assumed=allRows(changed).find(row=>row.schoolId==='varsity:6079');
  assumed.division='Small Varsity Division I';
  const strong=field('traditional',changed).find(row=>row.id===assumed.schoolId);
  expect(strong.currentClasses).toEqual(['DI']);
  expect(strong.planningClass).toMatchObject({classification:'DII',provenance:'user-assumed'});
  expect(strong.manualConflict).toBeFalsy();
  const piaa=allSchools(changed).find(row=>row.id==='varsity:31799');
  piaa.piaa={classification:'3A',status:'official'};
  expect(field('states',changed).find(row=>row.id===piaa.id).currentClasses).toEqual(['3A']);
  const wi=allSchools(changed).find(row=>row.id==='varsity:39955');
  wi.uca={...wi.uca,review:true,basis:'regional',division:null};
  const unresolved=field('traditional',changed).find(row=>row.id===wi.id);
  expect(unresolved.currentClasses).toEqual(['Unknown']);
  expect(unresolved.group).toBe('Unconfirmed');
  expect(unresolved.planningClass).toBeNull();
});
test('missing current results retain labeled historical assumptions without fabricating attendance, identity or Finals scores',()=>{
  for(const manual of overrides.filter(row=>row.kind==='category-assumption')){
    const record=field(manual.segment).find(row=>row.priorHistory.some(prior=>prior.id===manual.priorId&&prior.source===manual.priorSource));
    if(record.currentHistory.length){
      expect(record.categoryAssumption).toBeNull();
      expect(record.manualOverride).toBeUndefined();
      continue;
    }
    expect(record.currentHistory).toEqual([]);
    expect(record.categoryAssumption).toMatchObject({division:manual.division,provenance:'user-assumed'});
    expect(record.manualOverride).toBeUndefined();
    expect(record.reasons.join(' ')).toContain('No current qualifying regional observation');
  }
  const result=simulation();
  const american=result.unranked.find(row=>row.id==='prior:americanfork');
  expect(american).toMatchObject({school:null,score:null,scoreSource:null});
  expect(american.priorHistory.every(row=>row.round!=='Finals')).toBeTruthy();
  const bartram=result.ranked.find(row=>row.id==='prior:bartramtrail');
  expect(bartram).toMatchObject({baseline:true,school:null,score:87.6,categoryAssumption:{provenance:'user-assumed'},scoreSource:{kind:'finals'}});
  const finalists=scenarioRows(result).filter(row=>row.baseline);
  expect(finalists).toHaveLength(24);
  expect(result.excluded.find(row=>row.name==='Owasso High School').manualOverride.provenance).toBe('user-reported');
});
test('unresolved historical identity or multiple historical classes never acquire a general assumption',()=>{
  const changed=structuredClone(data),history=structuredClone(audit);
  const wi=allSchools(changed).find(row=>row.id==='varsity:39955');
  const anchor=history.nationals.find(row=>row.id==='nationals:14479046:22:16');
  anchor.source+='&different=1';
  wi.identityStatus='unresolved';wi.pastNationals.status='possible';
  expect(field('traditional',changed,history).find(row=>row.id===wi.id).planningClass).toBeNull();
  const absent=history.nationals.find(row=>row.team==='American Fork High School');
  history.nationals.push({...absent,id:'conflicting-historical-category',division:'Medium Varsity DII'});
  const record=field('traditional',changed,history).find(row=>row.name===absent.team);
  expect(record.categoryAssumption).toBeNull();
  const duplicated=structuredClone(data);
  const template=structuredClone(data.schools[0]);
  for(const id of ['999991','999992']){
    duplicated.schools.push({...template,id:'varsity:'+id,name:'American Fork High School',identityName:null,
      identityStatus:'unresolved',pastNationals:{status:'possible',rows:audit.nationals.filter(row=>row.team==='American Fork High School')}});
  }
  expect(field('traditional',duplicated).filter(row=>row.name==='American Fork High School').every(row=>!row.categoryAssumption)).toBeTruthy();
  const noRegional=structuredClone(data),thomas=allSchools(noRegional).find(row=>row.id==='varsity:119054');
  thomas.piaa={status:'official',classification:'2A'};
  noRegional.rows=noRegional.rows.filter(row=>row.schoolId!==thomas.id);
  noRegional.planning.rows=noRegional.planning.rows.filter(row=>row.schoolId!==thomas.id);
  expect(field('states',noRegional).find(row=>row.id===thomas.id)).toMatchObject({group:'Unconfirmed',manualConflict:true,currentClasses:['2A']});
});
test('refresh/replacement/reordering preserve all bindings and aliases without mutating source data',()=>{
  const changed=structuredClone(data),history=structuredClone(audit);
  changed.schools.reverse();changed.planning.schools.reverse();changed.rows.reverse();changed.planning.rows.reverse();
  history.nationals.reverse();history.piaa.reverse();
  for(const segment of Object.keys(outlook.segments)){
    const summarize=model=>model.map(row=>({id:row.id,group:row.group,classes:row.currentClasses.sort(),prior:row.priorHistory.map(p=>[p.id,p.source]).sort()})).sort((a,b)=>a.id.localeCompare(b.id));
    expect(summarize(field(segment,changed,history))).toEqual(summarize(field(segment)));
  }
  for(const method of ['regional','highest']){
    const result=outlook.simulate(changed,history,method);
    expect(result.ranked.map(row=>[row.id,row.score,row.rank])).toEqual(simulation(data,method).ranked.map(row=>[row.id,row.score,row.rank]));
  }
});
for(const width of [320,1440]){
  test(`review labels, precise source history, aliases and no-score assumptions render at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:850});
    await page.goto('/#outlook-traditional');
    await expect(page.locator('#data-status')).toBeHidden();
    await page.locator('#outlook-search').fill('Canyon');
    const canyon=page.locator('[data-outlook-school="varsity:22496"]');
    await expect(canyon).toContainText('user-reported · DI planning class');
    await canyon.locator('summary').click();
    await expect(canyon).toContainText('Semi-Finals');
    await expect(canyon).toContainText('not official current enrollment verification');
    await page.locator('#outlook-search').fill('varsity:76649');
    const oak=page.locator('[data-outlook-school="varsity:76648"]');
    await expect(oak).toContainText('User-confirmed same school');
    await expect(oak).toContainText('varsity:76648 / varsity:76649');
    await page.getByLabel('CV competition').selectOption('gameday');
    await expect(oak).toContainText('Unconfirmed');
    await expect(oak).toContainText('Multiple regional');
    await page.getByLabel('CV competition').selectOption('states');
    await page.locator('#outlook-search').fill('Forest Hills');
    await expect(page.locator('[data-outlook-school="varsity:31799"]')).toContainText('user-assumed · 2A planning class');
    await page.goto('/#simulation');
    await page.locator('#outlook-search').fill('American Fork');
    await expect(page.locator('#simulation-unranked')).toContainText('user-assumed · Small Varsity D1');
    await expect(page.locator('#simulation-unranked')).toContainText('participation and registration unconfirmed');
    await expect(page.locator('#simulation-unranked .simulation-score')).toHaveText('Unranked');
    await page.locator('#outlook-search').fill('Oak Grove');
    await expect(page.locator('#simulation-ranked .simulation-score')).toHaveText('80.70');
    await page.getByLabel('Scoring method').selectOption('highest');
    await expect(page.locator('#simulation-ranked .simulation-score')).toHaveText('90.40');
    await expect(page.locator('#simulation-warning')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  });
}
