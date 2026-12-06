const {test,expect}=require('@playwright/test');
const views=[
  ['traditional','Traditional category changes','Nationals Traditional · Small DI','Event score 87.60'],
  ['gameday','Game Day category changes','Nationals Game Day · Small DI · non-coed','Performance score 83.00'],
  ['states','PA States category changes','PA States · 3A Small','Total 90.00'],
  ['simulation','Traditional placement simulation','Nationals Traditional · Small DI · placement simulation','CV:']
];
for(const width of [1440,320]){
  test(`single native outlook selector handles all transitions and preserves context at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await expect(page.locator('#data-status')).toBeHidden();
    await page.locator('#tab-outlook').click();
    const selector=page.getByRole('combobox',{name:'Choose an outlook view',exact:true});
    await expect(selector).toHaveValue('traditional');
    await expect(selector.locator('option')).toHaveText(views.map(view=>view[1]));
    await expect(page.locator('#view-outlook [aria-pressed]')).toHaveCount(0);
    const url=page.url();
    for(const [origin] of views){
      await selector.selectOption(origin);
      for(const [value,,context,reference] of views){
        await selector.selectOption(value);
        await expect(selector).toHaveValue(value);
        await expect(selector.locator('option:checked')).toHaveCount(1);
        await expect(page.locator('#outlook-context')).toHaveText(context);
        await expect(page.locator('#outlook-reference')).toContainText(reference);
        await expect(page.locator('#view-outlook > .notice:visible')).toHaveCount(1);
        await expect(page.locator('#simulation-warning')).toBeVisible({visible:value==='simulation'});
        expect(page.url()).toBe(url);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
      }
    }
    await selector.selectOption('states');
    await expect(page.locator('#outlook-notice')).toContainText('not a new States score');
    await page.locator('#outlook-search').fill('Oak Ridge');
    await selector.selectOption('simulation');
    await expect(page.locator('#outlook-search')).toHaveValue('Oak Ridge');
    await expect(page.locator('#simulation-review')).toContainText('School identity is unresolved');
    await page.locator('#tab-results').click();
    await page.locator('#tab-outlook').click();
    await expect(selector).toHaveValue('simulation');
    await expect(page.locator('#outlook-search')).toHaveValue('Oak Ridge');
    await selector.selectOption('traditional');
    await expect(page.locator('#outlook-content')).toContainText('School identity is unresolved');
    await page.locator('#outlook-search').fill('');
    await page.locator('#outlook-reference summary').click();
    const trigger=page.locator('#outlook-reference [data-past=nationals]');
    await trigger.click();
    await expect(page.locator('#school-details')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    expect(await page.locator('#outlook-content').evaluate(element=>getComputedStyle(element).overflowY)).toBe('visible');
  });
}
test('native selector retains normal keyboard focus and keyboard-only access to each view',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('#tab-outlook').click();
  const selector=page.getByLabel('Choose an outlook view');
  await selector.focus();
  for(const [key,value,reset] of [['g','gameday',true],['p','states',true],['t','simulation',true],['t','traditional',false]]){
    if(reset)await page.waitForTimeout(1200);
    await selector.press(key);
    await expect(selector).toHaveValue(value);
    await expect(selector).toBeFocused();
    await expect(page.locator('#outlook-context')).toHaveText(views.find(view=>view[0]===value)[2]);
  }
  await selector.press('Tab');
  await expect(page.locator('#outlook-groups a').first()).toBeFocused();
});
