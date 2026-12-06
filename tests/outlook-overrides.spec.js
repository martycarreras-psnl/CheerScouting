const {test,expect}=require('@playwright/test');
const outlook=require('../scripts/outlook.js');
const overrides=require('../scripts/outlook-overrides.js');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');

test('exact user-reported Owasso override excludes only the Traditional audit entrant without invented evidence',()=>{
  const before=JSON.stringify({data,audit,overrides});
  const result=outlook.simulate(data,audit);
  const owasso=result.excluded.find(record=>record.name==='Owasso High School');
  expect(owasso.manualOverride).toMatchObject({division:'Small Varsity Coed',provenance:'user-reported',reportedAt:'2026-12-06'});
  expect(owasso).toMatchObject({school:null,currentHistory:[],score:94.1,scoreSource:{kind:'finals',label:'Event score'}});
  expect(owasso.manualOverride).not.toHaveProperty('schoolId');
  expect(owasso.manualOverride).not.toHaveProperty('classification');
  expect(owasso.manualOverride).not.toHaveProperty('source');
  expect(result.ranked.some(record=>record.name==='Owasso High School')).toBeFalsy();
  expect(outlook.build(data,audit,'traditional').find(record=>record.name==='Owasso High School').group).toBe('Moving out of Small');
  expect(outlook.build(data,audit,'gameday').every(record=>record.manualOverride?.team!=='Owasso High School')).toBeTruthy();
  expect(outlook.build(data,audit,'states').every(record=>record.manualOverride?.team!=='Owasso High School')).toBeTruthy();
  for(const altered of ['id','source','team','division']){
    const other=structuredClone(audit);
    const row=other.nationals.find(item=>item.id===overrides[0].priorId&&item.source===overrides[0].priorSource);
    row[altered]=altered==='division'?'Medium Varsity D1':row[altered]+' Other';
    expect(outlook.build(data,other,'traditional').every(record=>record.manualOverride?.team!=='Owasso High School')).toBeTruthy();
  }
  expect(JSON.stringify({data,audit,overrides})).toBe(before);
});
test('new possible regional conflict is review, not silent override or invented established departure',()=>{
  const changed=structuredClone(data),prior=audit.nationals.find(row=>row.id===overrides[0].priorId);
  const school=structuredClone(data.schools.find(record=>record.id==='varsity:28567'));
  school.id='varsity:99999999';school.name=school.identityName=prior.team;
  school.pastNationals={status:'possible',rows:[prior]};
  changed.schools.push(school);
  changed.rows.push({...data.rows[0],id:'possible-owasso',schoolId:school.id,team:prior.team,division:'Small Varsity',performance:99});
  const result=outlook.simulate(changed,audit);
  expect(result.excluded.some(record=>record.name===prior.team)).toBeFalsy();
  expect(result.ranked.some(record=>record.name===prior.team)).toBeFalsy();
  expect(result.review.find(record=>record.name===prior.team)).toMatchObject({school:null,manualConflict:true,manualOverride:{division:'Small Varsity Coed'}});
  changed.rows.at(-1).division='Small Varsity Coed';
  expect(outlook.simulate(changed,audit).excluded.find(record=>record.name===prior.team).manualConflict).toBeFalsy();
});
test('replacement JSON retains manual override and actual historical Finals reference in the UI',async({page})=>{
  await page.route('**/data/scouting.json',route=>route.fulfill({json:structuredClone(data)}));
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('[data-explore="traditional"]').first().click();
  await page.locator('#outlook-search').fill('Owasso');
  await expect(page.locator('#outlook-content')).toContainText('Moving out of Small');
  await expect(page.locator('#outlook-content')).toContainText('Manual override · user-reported');
  await expect(page.locator('#outlook-content')).toContainText('Small Varsity Coed');
  await expect(page.locator('#outlook-content')).toContainText('no regional score or enrollment class asserted');
  await page.locator('[data-cv-home]').click();
  await page.locator('#try-simulation').click();
  await expect(page.locator('#simulation-ranked details')).toHaveCount(0);
  const excluded=page.locator('#simulation-excluded details');
  await expect(excluded).toContainText('Manual override · user-reported');
  await excluded.locator('summary').click();
  await expect(excluded).toContainText('reported 2026-12-06');
  await expect(excluded.locator('a').first()).toHaveAttribute('href',overrides[0].priorSource);
  await expect(excluded).toContainText('Event score 94.10');
  await expect(excluded).toContainText('Prelims');
});
test('missing checked-in override source fails visibly instead of restoring Owasso silently',async({page})=>{
  await page.route('**/scripts/outlook-overrides.js',route=>route.fulfill({contentType:'text/javascript',body:''}));
  await page.goto('/');
  await expect(page.locator('#data-status')).toContainText('Unable to load scouting data');
  await expect(page.locator('#workspace')).toBeHidden();
});
const confirmations=overrides.filter(manual=>manual.kind==='identity'&&!manual.identityOnly);
const expectedGroups={
  '54051':'Moving out of Small','107154':'Moving out of Small','79368':'Moving out of Small',
  '30101':'Moving out of Small','49755':'Moving out of Small','76812':'Moving into Small',
  '11802':'Staying in Small','22496':'Moving into Small','22785':'Staying in Small','19362':'Staying in Small',
  '20749':'Staying in Small','38278':'Moving into Small','119054':'Staying in Small'
};
test('original 13 user confirmations retain scopes while later explicit classes update planning only',()=>{
  const before=JSON.stringify({data,audit,overrides});
  expect(confirmations).toHaveLength(13);
  for(const manual of confirmations){
    const records=outlook.build(data,audit,manual.segment);
    const record=records.find(item=>item.id===manual.schoolId);
    expect(record).toMatchObject({group:expectedGroups[manual.schoolId.split(':')[1]],manualConflict:false,manualOverride:manual});
    expect(record.priorHistory.some(row=>row.id===manual.priorId&&row.source===manual.priorSource)).toBeTruthy();
    expect(record.currentHistory.every(row=>row.schoolId===manual.schoolId&&outlook.category(row.division).routine===manual.routine)).toBeTruthy();
    for(const segment of Object.keys(outlook.segments).filter(segment=>segment!==manual.segment))
      expect(outlook.build(data,audit,segment).every(item=>item.manualOverride!==manual)).toBeTruthy();
    expect(manual).not.toHaveProperty('city');
    expect(manual).not.toHaveProperty('state');
    expect(manual).not.toHaveProperty('source');
  }
  for(const id of ['22496','22785','19362']){
    const record=outlook.build(data,audit,'traditional').find(item=>item.id==='varsity:'+id);
    expect(record.currentClasses).toEqual(['DI']);
    expect(record.planningClass.provenance).toBe('user-reported');
    expect(record.school.uca.division).toBeNull();
  }
  const states=outlook.build(data,audit,'states').find(item=>item.id==='varsity:119054');
  expect(states.currentClasses).toEqual(['3A']);
  expect(states.school.uca.division).toBe('DII');
  expect(states.school.piaa).toMatchObject({status:'unresolved',classification:null});
  expect(JSON.stringify({data,audit,overrides})).toBe(before);
});
test('five confirmed departures and Oak Ridge score candidates affect actual standings under both methods',()=>{
  for(const method of ['regional','highest']){
    const result=outlook.simulate(data,audit,method);
    expect(result.baselineCount).toBe(24);
    for(const id of ['54051','107154','79368','30101','49755']){
      const departed=result.excluded.find(item=>item.id==='varsity:'+id);
      expect(departed).toMatchObject({baseline:true,manualOverride:{provenance:'user-confirmed'},scoreSource:{kind:'finals'}});
      expect(departed.status).toContain(departed.manualOverride.division);
      expect(result.review.some(item=>item.id===departed.id)).toBeFalsy();
      expect(result.ranked.some(item=>item.id===departed.id)).toBeFalsy();
    }
    const oak=result.ranked.find(item=>item.id==='varsity:76812');
    expect(oak).toMatchObject({incoming:true,baseline:false,score:method==='regional'?79.8:92.8});
    expect(oak.scoreCandidates).toMatchObject({regional:{score:79.8,row:{division:'Small Varsity'}},
      finals:{score:92.8,label:'Event score',row:{division:'Medium Varsity D1',round:'Finals'}}});
    expect(oak.school.uca.division).toBeNull();
    expect(result.excluded.find(item=>item.name==='Owasso High School').school).toBeNull();
  }
  const first=outlook.simulate(data,audit).ranked.find(item=>item.id==='varsity:76812');
  const highest=outlook.simulate(data,audit,'highest').ranked.find(item=>item.id==='varsity:76812');
  expect(highest.rank).toBeLessThan(first.rank);
});
test('conflicting future size, DI or official PIAA observations remain in review instead of discarding overrides',()=>{
  for(const [id,division] of [['54051','Small Varsity Division I'],['76812','Large Varsity'],['76812','Small Varsity Division II']]){
    const changed=structuredClone(data);
    [...changed.rows,...changed.planning.rows].filter(row=>row.schoolId==='varsity:'+id&&outlook.category(row.division).routine==='Traditional')
      .forEach(row=>row.division=division);
    const record=outlook.build(changed,audit,'traditional').find(item=>item.id==='varsity:'+id);
    expect(record).toMatchObject({group:'Unconfirmed',manualConflict:true,manualOverride:{schoolId:'varsity:'+id}});
    const result=outlook.simulate(changed,audit);
    expect(result.review.some(item=>item.id===record.id)).toBeTruthy();
    expect([...result.ranked,...result.excluded].some(item=>item.id===record.id)).toBeFalsy();
  }
  const changed=structuredClone(data);
  const school=changed.schools.find(item=>item.id==='varsity:119054');
  school.piaa={status:'official',classification:'2A'};
  expect(outlook.build(changed,audit,'states').find(item=>item.id===school.id)).toMatchObject({
    group:'Unconfirmed',manualConflict:true,currentClasses:['2A'],manualOverride:{classification:'3A'}
  });
});
test('replacement/reordered JSON and renamed or duplicate programs cannot redirect a manual historical binding',()=>{
  const changed=structuredClone(data);
  for(const manual of confirmations){
    const school=[...changed.schools,...changed.planning.schools].find(item=>item.id===manual.schoolId);
    school.name='Updated program '+school.varsityId;school.identityName=null;
  }
  changed.schools.reverse();changed.planning.schools.reverse();changed.rows.reverse();changed.planning.rows.reverse();
  const reordered=structuredClone(audit);reordered.nationals.reverse();reordered.piaa.reverse();
  for(const manual of confirmations){
    const record=outlook.build(changed,reordered,manual.segment).find(item=>item.id===manual.schoolId);
    expect(record.manualOverride).toBe(manual);
    expect(record.group).toBe(expectedGroups[manual.schoolId.split(':')[1]]);
    for(const field of ['id','source','team','division']){
      const altered=structuredClone(audit);
      const rows=manual.segment==='states'?altered.piaa:altered.nationals;
      rows.find(row=>row.id===manual.priorId&&row.source===manual.priorSource)[field]+=' Other';
      expect(outlook.build(data,altered,manual.segment).every(item=>item.manualOverride!==manual)).toBeTruthy();
    }
  }
  const duplicate=structuredClone(data),oak=data.schools.find(item=>item.id==='varsity:76812');
  duplicate.schools.push({...oak,id:'varsity:999999',varsityId:'999999'});
  duplicate.rows.push({...data.rows.find(row=>row.schoolId===oak.id),id:'other-999999',schoolId:'varsity:999999',performance:100});
  const result=outlook.simulate(duplicate,audit,'highest');
  expect(result.ranked.find(item=>item.id===oak.id).score).toBe(92.8);
  expect([...result.ranked,...result.review].find(item=>item.id==='varsity:999999').manualOverride).toBeUndefined();
});
test('manual identity never turns non-Finals or another routine into a Finals candidate',()=>{
  const changed=structuredClone(data);
  const canyon=changed.rows.find(row=>row.schoolId==='varsity:22496');
  canyon.division='Small Varsity Division I';canyon.performance=null;
  const entrant=outlook.simulate(changed,audit,'highest').unranked.find(item=>item.id===canyon.schoolId);
  expect(entrant.score).toBeNull();
  expect(entrant.scoreCandidates.finals).toBeNull();
  expect(entrant.priorHistory.every(row=>row.division==='Medium Varsity D1'&&row.round!=='Finals')).toBeTruthy();
  canyon.performance=0;
  expect(outlook.simulate(changed,audit).ranked.find(item=>item.id===canyon.schoolId).score).toBe(0);
});
test('missing current observations cannot undo explicit manual departures or Oak Ridge planning eligibility',()=>{
  for(const removePrograms of [false,true]){
    const changed=structuredClone(data),ids=['54051','107154','79368','30101','49755','76812'].map(id=>'varsity:'+id);
    changed.rows=changed.rows.filter(row=>!ids.includes(row.schoolId));
    changed.planning.rows=changed.planning.rows.filter(row=>!ids.includes(row.schoolId));
    if(removePrograms){
      changed.schools=changed.schools.filter(school=>!ids.includes(school.id));
      changed.planning.schools=changed.planning.schools.filter(school=>!ids.includes(school.id));
    }
    const result=outlook.simulate(changed,audit);
    for(const id of ids.slice(0,5))expect(result.excluded.some(item=>item.id===id&&item.manualOverride)).toBeTruthy();
    const oak=result.ranked.find(item=>item.id==='varsity:76812');
    expect(oak).toMatchObject({incoming:true,score:92.8,scoreSource:{kind:'finals'}});
    expect(oak.reasons.join(' ')).toContain('Participation remains unconfirmed');
  }
});
for(const width of [320,1440]){
  test(`all review confirmations, separate PIAA/UCA labels and Oak scoring render at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:800});
    await page.goto('/#outlook-traditional');
    await expect(page.locator('#data-status')).toBeHidden();
    for(const manual of confirmations){
      await page.getByLabel('CV competition').selectOption(manual.segment);
      await expect(page.getByLabel('CV competition')).toHaveValue(manual.segment);
      await page.locator('#outlook-search').fill(manual.team);
      const entry=page.locator(`[data-outlook-school="${manual.schoolId}"]`);
      await expect(entry).toContainText(expectedGroups[manual.schoolId.split(':')[1]]);
      await expect(entry).toContainText('Manual override · user-confirmed');
      await entry.locator('summary').click();
      await expect(entry.locator('a').filter({hasText:'Published championship source'}).first()).toHaveAttribute('href',manual.priorSource);
      if(manual.classification)await expect(entry).toContainText('user-provided '+manual.classification+' planning class');
      if(manual.segment==='states'){
        await expect(entry).toContainText('Regional UCA DII remains separate and unchanged');
        await expect(entry).toContainText('official school evidence unchanged');
      }
    }
    await page.goto('/#simulation');
    await expect(page.locator('#data-status')).toBeHidden();
    await page.locator('#outlook-search').fill('');
    const oak=page.locator('#simulation-ranked [data-simulation-school="varsity:76812"]');
    await expect(oak).toContainText('Manual override · user-confirmed');
    await expect(oak.locator('.simulation-score')).toHaveText('79.80');
    const originalRank=Number((await oak.locator('.simulation-rank').innerText()).split(/\s/)[0]);
    await page.getByLabel('Scoring method').selectOption('highest');
    await expect(oak.locator('.simulation-score')).toHaveText('92.80');
    expect(Number((await oak.locator('.simulation-rank').innerText()).split(/\s/)[0])).toBeLessThan(originalRank);
    await oak.locator('summary').click();
    await expect(oak).toContainText('Medium Varsity D1 · Finals');
    await expect(oak).toContainText('Higher 2026 Nationals Finals score');
    for(const id of ['54051','107154','79368','30101','49755'])
      await expect(page.locator(`#simulation-excluded [data-simulation-school="varsity:${id}"]`)).toContainText('Manual override · user-confirmed');
    await expect(page.locator('#simulation-warning')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  });
}
