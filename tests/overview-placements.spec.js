const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const data=require('../data/scouting.json'),audit=require('../data/championships-2026.json');
const schema=require('../data/scouting.schema.json'),model=require('../scripts/model.js');
const outlook=require('../scripts/outlook.js');
const precision=value=>value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:20});
async function ready(page){await page.goto('/');await expect(page.locator('#data-status')).toBeHidden();}
test('overview shows six exact live-model placements, both methods, ties and full field context',async({page})=>{
  await ready(page);
  await expect(page.getByRole('heading',{name:/Worth a closer look/i})).toHaveCount(0);
  await expect(page.locator('#cv-insights')).toHaveCount(0);
  await expect(page.locator('[data-cv-placement]')).toHaveCount(6);
  for(const field of Object.keys(outlook.segments)){
    const row=page.locator(`[data-placement-field="${field}"]`);
    for(const method of ['regional','highest']){
      const result=outlook.simulate(data,audit,method,field);
      const cv=result.ranked.find(record=>record.id==='varsity:28567');
      const link=page.locator(`[data-cv-placement="${field}:${method}"]`);
      await expect(link.locator('.placement-value')).toHaveText(String(cv.rank));
      await expect(link).toContainText(`of ${result.ranked.length} ranked`);
      await expect(link).toContainText(precision(cv.score));
      await expect(link).toHaveAttribute('aria-label',new RegExp(outlook.segments[field].label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
      await expect(link).toHaveAttribute('href',new RegExp('field='+field+'&method='+method+'$'));
      await expect(row).toContainText(`${result.baselineCount} original finalists`);
      await expect(row).toContainText(`${result.review.length} in review`);
      await expect(row).toContainText(`${result.unranked.length} without scores`);
      await expect(row).toContainText(`${result.excluded.length} outside field`);
    }
  }
  await expect(page.locator('.placement-caution')).toContainText('Hypothetical, not predicted finishes');
  await expect(page.locator('[data-placement-field=states]')).toContainText('Different rubrics; no score conversion');
});
test('changed valid JSON updates a shared rank rather than hardcoding CV positions',async({page})=>{
  const changed=structuredClone(data);
  changed.rows.filter(row=>row.schoolId==='varsity:55181'&&outlook.category(row.division).routine==='Traditional')
    .forEach(row=>row.performance=row.score=89.35);
  model.validate(changed,schema,audit);
  const result=outlook.simulate(changed,audit).ranked.find(row=>row.id==='varsity:28567');
  expect(result.tie).toBeTruthy();
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await ready(page);
  const link=page.locator('[data-cv-placement="traditional:regional"]');
  await expect(link.locator('.placement-value')).toHaveText(String(result.rank));
  await expect(link).toContainText('Shared rank');
  await expect(link).toHaveAttribute('aria-label',/shared/);
});
test('valid conflicting and no-score CV states never display a projected numeric rank',async({page})=>{
  const changed=structuredClone(data);
  const cv=changed.schools.find(row=>row.id==='varsity:28567');
  cv.piaa.classification='2A';
  cv.piaa.femaleEnrollment=300;
  const traditional=changed.rows.find(row=>row.schoolId===cv.id&&outlook.category(row.division).routine==='Traditional');
  const planning=changed.planning.events.find(row=>row.id===traditional.eventId);
  changed.planning.rows.push({...traditional,id:'review-fixture:'+traditional.id,division:'Medium Varsity'});
  planning.entries++;
  planning.divisions.push('Medium Varsity');
  changed.rows.filter(row=>row.schoolId===cv.id&&outlook.category(row.division).routine==='Game Day')
    .forEach(row=>row.performance=null);
  model.validate(changed,schema,audit);
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await ready(page);
  for(const method of ['regional','highest']){
    for(const [field,status] of [['traditional','In review'],['gameday','No score'],['states','In review']]){
      const link=page.locator(`[data-cv-placement="${field}:${method}"]`);
      await expect(link.locator('.placement-value')).toHaveText(status);
      await expect(link).toContainText('Not assigned a rank');
      if(field!=='gameday')await expect(link).toContainText('reference only, not ranked');
      await expect(link).toHaveAttribute('href',new RegExp('simulation-'+(field==='gameday'?'unranked':'review')));
    }
  }
});
test('an observed CV departure displays excluded and historical-only score, with an exclusion link',async({page})=>{
  const changed=structuredClone(data);
  const row=changed.rows.find(row=>row.schoolId==='varsity:28567'&&outlook.category(row.division).routine==='Traditional');
  row.division='Small Varsity Coed';
  changed.events.find(event=>event.id===row.eventId).divisions.push(row.division);
  changed.planning.events.find(event=>event.id===row.eventId).divisions.push(row.division);
  model.validate(changed,schema,audit);
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await ready(page);
  for(const method of ['regional','highest']){
    const link=page.locator(`[data-cv-placement="traditional:${method}"]`);
    await expect(link.locator('.placement-value')).toHaveText('Excluded');
    await expect(link).toContainText('Not assigned a rank');
    await expect(link).toContainText('reference only, not ranked');
    await expect(link).toHaveAttribute('href',/simulation-excluded/);
  }
});
for(const width of [320,768,1440]){
  test(`six placement actions open exact competition/method with keyboard, back and no overflow at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await ready(page);
    await expect(page.getByAltText('CV cheerleading')).toBeVisible();
    expect(await page.getByAltText('CV cheerleading').evaluate(image=>image.complete&&image.naturalWidth===180&&image.naturalHeight===206)).toBeTruthy();
    await expect(page.locator('.brand small')).toHaveText('A closer look at how CV stacks up');
    await expect(page.locator('link[rel=icon]')).toHaveAttribute('href','assets/cv-favicon.png');
    const icon=await page.request.get('/assets/cv-favicon.png');
    expect(icon.ok()).toBeTruthy();
    expect((await icon.body()).readUInt32BE(16)).toBe(64);
    expect((await icon.body()).readUInt32BE(20)).toBe(64);
    for(const field of Object.keys(outlook.segments))for(const method of ['regional','highest']){
      const link=page.locator(`[data-cv-placement="${field}:${method}"]`);
      await link.focus();
      await link.press('Enter');
      await expect(page.getByLabel('Scenario competition')).toHaveValue(field);
      await expect(page.getByLabel('Scoring method')).toHaveValue(method);
      await expect(page.locator('[data-simulation-school="varsity:28567"]')).toBeVisible();
      await expect(page.locator('#simulation-warning')).toBeVisible();
      await page.goBack();
      await expect(page.locator('#cv-home')).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    }
    const info=page.getByRole('button',{name:'How are these calculated?',exact:true});
    await info.click();await expect(page.locator('#info-dialog')).toBeVisible();
    await page.keyboard.press('Escape');await expect(info).toBeFocused();
    for(const link of await page.locator('[data-cv-placement]').all())
      expect(await link.evaluate(element=>element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  });
}
test('overview placement screenshots',async({page})=>{
  test.skip(!process.env.PLACEMENT_SCREENSHOTS,'Explicit bounded screenshot batch only');
  const directory=process.env.PLACEMENT_SCREENSHOTS;
  fs.mkdirSync(directory,{recursive:true});
  for(const width of [320,1440]){
    await page.setViewportSize({width,height:1000});
    await ready(page);
    await page.screenshot({path:path.join(directory,`overview-${width}.png`),fullPage:true});
  }
});
