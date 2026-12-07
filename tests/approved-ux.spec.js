const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');
const schema=require('../data/scouting.schema.json');
const model=require('../scripts/model.js');
const outlook=require('../scripts/outlook.js');
const precision=value=>value===null?'—':value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:20});
async function ready(page,hash=''){
  await page.goto('/'+hash);
  await expect(page.locator('#data-status')).toBeHidden();
}
test('approved overview and exact complete simulation candidates derive from the live JSON',async({page})=>{
  await ready(page);
  for(const segment of Object.keys(outlook.segments)){
    const record=outlook.build(data,audit,segment).find(record=>record.id==='varsity:28567');
    const cell=page.locator(`[data-cv-category="${segment}"]`);
    await expect(cell).toContainText('Small');
    if(segment!=='states')await expect(cell).toContainText(precision(record.current[0].performance));
  }
  await page.locator('#try-simulation').click();
  for(const method of ['regional','highest']){
    await page.getByLabel('Scoring method').selectOption(method);
    const expected=outlook.simulate(data,audit,method);
    for(const group of ['ranked','review','unranked','excluded']){
      const records=page.locator(`#simulation-${group} [data-simulation-school]`);
      const rendered=await records.evaluateAll(elements=>elements.map(element=>({
        id:element.dataset.simulationSchool,
        rank:element.querySelector('.simulation-rank').firstChild.textContent,
        score:element.querySelector('.simulation-score').textContent
      })));
      expect(rendered).toEqual(expected[group].map(record=>({id:record.id,rank:String(record.rank??'—'),score:record.score===null?'Unranked':precision(record.score)})));
    }
    await expect(page.locator('#simulation-warning')).toBeVisible();
    await expect(page.locator('#simulation-excluded')).toContainText('Manual override');
  }
  await page.locator('#tab-results').click();
  await page.locator('#page-size').selectOption('all');
  const ids=await page.locator('.mobile-entry').evaluateAll(elements=>elements.map(element=>element.dataset.entry).sort());
  expect(ids).toEqual(data.rows.map(row=>row.id).sort());
});
test('a fresh production-shaped JSON changes counts, CV category/score and projected placement status',async({page})=>{
  const changed=structuredClone(data);
  const row=changed.rows.find(row=>row.schoolId==='varsity:28567'&&outlook.category(row.division).routine==='Traditional');
  const event=changed.events.find(event=>event.id===row.eventId);
  const planning=changed.planning.events.find(event=>event.id===row.eventId);
  row.division='Small Varsity Coed';
  row.performance=row.score=77.1234;
  event.divisions.push(row.division);planning.divisions.push(row.division);
  changed.rows.push({...row,id:'fresh:'+row.id});
  event.entries++;planning.entries++;
  changed.asOf=changed.retrievedAt=new Date(Date.parse(changed.retrievedAt)+86400000).toISOString();
  model.validate(changed,schema,audit);
  const disk=fs.readFileSync(path.join(__dirname,'../data/scouting.json'));
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await ready(page);
  await expect(page.locator('[data-cv-category=traditional]')).toContainText('Small Coed');
  await expect(page.locator('[data-cv-category=traditional]')).toContainText('77.1234');
  await expect(page.locator('[data-cv-placement="traditional:regional"] .placement-value')).toHaveText('Excluded');
  await page.locator('#try-simulation').click();
  await expect(page.locator('#simulation-reference')).toContainText('Excluded');
  await expect(page.locator('#simulation-excluded [data-simulation-school="varsity:28567"]')).toContainText('historical reference only');
  await page.locator('#tab-results').click();
  await expect(page.locator('#results-intro')).toContainText(String(changed.rows.length));
  await page.locator('#page-size').selectOption('all');
  await expect(page.locator('#result-body tr')).toHaveCount(changed.rows.length);
  expect(fs.readFileSync(path.join(__dirname,'../data/scouting.json')).equals(disk)).toBeTruthy();
});
for(const width of [320,768,1440]){
  test(`named information, evidence and navigation remain accessible at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await ready(page);
    const info=page.getByRole('button',{name:'School size vs squad size',exact:true}).first();
    await info.click();
    await expect(page.locator('#info-dialog')).toBeVisible();
    await expect(page.locator('#info-content')).toContainText('not certified current registration');
    await page.keyboard.press('Escape');
    await expect(info).toBeFocused();
    await info.click();await page.mouse.click(1,1);
    await expect(page.locator('#info-dialog')).toBeHidden();
    await expect(info).toBeFocused();
    await page.locator('#tab-results').click();
    await expect(page.locator('#filter-body')).toBeHidden();
    await page.locator('#filter-toggle').click();
    await page.locator('#family').selectOption('Game Day');
    await expect(page.locator('#filter-count')).toHaveText('1');
    await page.locator('#filter-toggle').click();
    await expect(page.locator('#filter-body')).toBeHidden();
    await page.locator('#tab-coverage').click();
    await page.locator('#competition-status').selectOption('awaiting');
    const pendingCount=data.resultsRefresh.pendingEvents.length+data.scheduleEvents.filter(event=>['awaiting-results','no-longer-listed','in-progress'].includes(event.status)).length;
    if(!pendingCount)await expect(page.locator('#competition-list')).toContainText('No awaiting-results records');
    await page.locator('#competition-status').selectOption('scheduled');
    await expect(page.locator('#competition-list article')).toHaveCount(data.scheduleEvents.filter(event=>event.status==='scheduled').length);
    await page.goBack();
    await expect(page.locator('#view-results')).toBeVisible();
    await page.locator('#filter-toggle').click();
    await expect(page.locator('#family')).toHaveValue('Game Day');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    const metrics=await page.locator('.navigation').evaluate(nav=>({
      selected:nav.querySelectorAll('[aria-selected=true]').length,
      tabs:[...nav.querySelectorAll('button')].map(button=>({height:button.getBoundingClientRect().height,text:button.textContent}))
    }));
    expect(metrics.selected).toBe(1);
    expect(Math.min(...metrics.tabs.map(tab=>tab.height))).toBeGreaterThanOrEqual(44);
  });
}
test('offline hosted dataset request never renders a frozen fallback',async({page})=>{
  await page.route('**/data/scouting.json',route=>route.abort('internetdisconnected'));
  await page.goto('/');
  await expect(page.locator('#data-status')).toContainText('Unable to load scouting data');
  await expect(page.locator('#workspace')).toBeHidden();
  await expect(page.locator('#result-body tr')).toHaveCount(0);
});
test('capture approved production layouts in one combined review batch',async({page})=>{
  test.skip(!process.env.UX_SCREENSHOTS,'Bounded manual screenshot batch only');
  const dir=process.env.UX_SCREENSHOTS;
  fs.mkdirSync(dir,{recursive:true});
  await page.setViewportSize({width:320,height:1000});
  await ready(page);
  await page.screenshot({path:path.join(dir,'mobile-cv.png')});
  await page.locator('#cv-results').click();
  await expect(page.locator('#view-results')).toBeVisible();
  await page.screenshot({path:path.join(dir,'mobile-results.png')});
  await page.locator('#tab-cv').click();await page.locator('#try-simulation').click();
  await expect(page.locator('#simulation-warning')).toBeVisible();
  await page.getByLabel('Scoring method').selectOption('highest');
  await page.screenshot({path:path.join(dir,'mobile-simulation.png')});
  await page.setViewportSize({width:1440,height:1000});
  await page.locator('[data-cv-home]').click();
  await expect(page.locator('#cv-home')).toBeVisible();
  await page.screenshot({path:path.join(dir,'desktop-cv.png')});
  await page.locator('#tab-results').click();
  await expect(page.locator('#view-results')).toBeVisible();
  await page.locator('#search').fill('');
  await page.screenshot({path:path.join(dir,'desktop-results.png')});
});
