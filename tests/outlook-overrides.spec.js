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
  expect(outlook.build(data,audit,'gameday').every(record=>!record.manualOverride)).toBeTruthy();
  expect(outlook.build(data,audit,'states').every(record=>!record.manualOverride)).toBeTruthy();
  for(const altered of ['id','source','team','division']){
    const other=structuredClone(audit);
    const row=other.nationals.find(item=>item.id===overrides[0].priorId&&item.source===overrides[0].priorSource);
    row[altered]=altered==='division'?'Medium Varsity D1':row[altered]+' Other';
    expect(outlook.build(data,other,'traditional').every(record=>!record.manualOverride)).toBeTruthy();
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
