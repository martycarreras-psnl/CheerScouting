const {test,expect}=require('@playwright/test');
const data=require('../data/scouting.json');
const label=value=>new Date(value).toLocaleString('en-US',{timeZone:'America/New_York',year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'})+' (Eastern)';
for(const width of [320,1440]){
  test(`published regional checkpoint and exclusive competition views at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await expect(page.locator('#data-status')).toBeHidden();
    await expect(page.locator('.regional-freshness')).toBeVisible();
    await expect(page.locator('#cv-home')).toContainText("This information provides context to how CV's performances stack up against competition in their respective Regionals. Where Regional scores are not available, their final score from the 2026 Nationals is used as a basis of comparison.");
    await expect(page.locator('body')).not.toContainText('Historical evidence stays dated');
    await expect(page.locator('#cv-home')).not.toContainText('Not a registration or attendance forecast.');
    await expect(page.locator('#cv-home')).not.toContainText('not registered entries');
    await expect(page.locator('#regional-snapshot-time')).toHaveText(label(data.resultsRefresh.checkedThrough));
    await expect(page.locator('#regional-snapshot-time')).toHaveAttribute('datetime',data.resultsRefresh.checkedThrough);
    await page.getByRole('button',{name:'About this timestamp'}).click();
    await expect(page.locator('#info-dialog')).toContainText('not the last job execution time');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button',{name:'About this timestamp'})).toBeFocused();
    await page.locator('#tab-coverage').click();
    await expect(page.locator('#competition-status option[value=completed]')).toHaveText('Completed Regionals');
    await expect(page.locator('#competition-status option[value=scheduled]')).toHaveText('Scheduled Regionals');
    const keystone=data.scheduleEvents.find(event=>event.name.includes('Keystone'));
    await expect(page.locator(`[data-competition="${keystone.resultsEventId}"]`)).toHaveCount(1);
    await page.locator('#competition-status').selectOption('scheduled');
    const upcoming=data.scheduleEvents.filter(event=>event.status==='scheduled');
    expect(await page.locator('#competition-list article').evaluateAll(elements=>elements.map(element=>element.dataset.competition))).toEqual(upcoming.map(event=>event.id));
    await expect(page.locator('#schedule-body tr')).toHaveCount(upcoming.length);
    await expect(page.locator('#schedule-body')).not.toContainText('Keystone');
    await page.locator('#competition-status').selectOption('awaiting');
    await expect(page.locator('#competition-list')).toContainText('Empire');
    await expect(page.locator('#competition-list')).not.toContainText('Keystone');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  });
}
  test('homepage and PIAA presentation screenshot batch',async({page})=>{
    test.skip(!process.env.UPDATE_SCREENSHOTS,'Explicit bounded screenshot batch');
    require('node:fs').mkdirSync(process.env.UPDATE_SCREENSHOTS,{recursive:true});
    for(const width of [320,1440]){
      await page.setViewportSize({width,height:950});
      await page.goto('/');await expect(page.locator('#data-status')).toBeHidden();
      await page.screenshot({path:process.env.UPDATE_SCREENSHOTS+`/home-${width}.png`});
      await page.goto('/#championships?event=piaa&division=3A+Small+Varsity&round=Finals&q=Cumberland');
      await expect(page.locator('[data-champ-row]').first()).toBeVisible();
      await page.locator('[data-champ-row]').first().screenshot({path:process.env.UPDATE_SCREENSHOTS+`/piaa-${width}.png`});
    }
  });
test('checkpoint remains canonical when unrelated research timestamp changes',async({page})=>{
  const changed=structuredClone(data);
  changed.retrievedAt='2026-12-08T23:59:00-05:00';
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await expect(page.locator('#regional-snapshot-time')).toHaveText(label(data.resultsRefresh.checkedThrough));
});
test('dynamic checkpoint changes update the banner, including Eastern daylight time',async({page})=>{
  const changed=structuredClone(data);
  changed.resultsRefresh.checkedThrough='2026-11-01T04:30:12Z';
  changed.scheduleEvents=[];
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await expect(page.locator('#regional-snapshot-time')).toHaveText(label(changed.resultsRefresh.checkedThrough));
  await expect(page.locator('#regional-snapshot-time')).toContainText('EDT');
});
test('terminal no-qualifying records cannot leak into scheduled or pending',async({page})=>{
  const changed=structuredClone(data),event=changed.scheduleEvents.find(event=>event.status==='awaiting-results');
  const completed={...data.events[0],id:'terminal-test',name:'2026 '+event.name,date:event.date,endDate:event.endDate,status:'no-matching-divisions',entries:0,divisions:[]};
  changed.events.push(completed);
  event.resultsEventId=completed.id;
  event.status='no-matching-divisions';event.entries=0;event.divisions=[];
  await page.route('**/data/scouting.json',route=>route.fulfill({json:changed}));
  await page.goto('/#competitions');
  await expect(page.locator('#data-status')).toBeHidden();
  await expect(page.locator('[data-competition="terminal-test"]')).toHaveCount(1);
  await page.locator('#competition-status').selectOption('scheduled');
  await expect(page.locator(`#competition-list [data-competition="${event.id}"]`)).toHaveCount(0);
  await expect(page.locator('#schedule-body')).not.toContainText(event.name);
  await page.locator('#competition-status').selectOption('awaiting');
  await expect(page.locator(`#competition-list [data-competition="${event.id}"]`)).toHaveCount(0);
});
