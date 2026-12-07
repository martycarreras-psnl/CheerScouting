const {test,expect}=require('@playwright/test');
const views=[
  ['traditional','Nationals Traditional · Small DI','Event score 87.60'],
  ['gameday','Nationals Game Day · Small DI · non-coed','Performance score 83.00'],
  ['states','PA States · 3A Small','Total 90.00']
];
for(const width of [1440,320]){
  test(`CV-first navigation distinguishes all fields and simulation at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await expect(page.locator('#data-status')).toBeHidden();
    await expect(page.getByRole('tab')).toHaveText(['CV','Results','Competitions','More']);
    await expect(page.locator('#cv-home')).toBeVisible();
    await page.locator('[data-explore="traditional"]').first().click();
    const selector=page.getByRole('combobox',{name:'CV competition',exact:true});
    await expect(selector.locator('option')).toHaveText(views.map(view=>view[1]));
    for(const [origin] of views){
      await selector.selectOption(origin);
      for(const [value,context,reference] of views){
        await selector.selectOption(value);
        await expect(selector).toHaveValue(value);
        await expect(page.locator('#outlook-context')).toContainText(context);
        await expect(page.locator('#outlook-reference')).toContainText(reference);
        await expect(page.locator('#simulation-warning')).toBeHidden();
        await expect(page.getByRole('tablist',{name:'Main destinations'}).getByRole('tab',{selected:true})).toHaveCount(1);
        expect(page.url()).toContain('#outlook-'+value);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
      }
    }
    await page.locator('#outlook-search').fill('Oak Ridge');
    await page.locator('[data-cv-home]').click();
    await page.locator('#try-simulation').click();
    await expect(selector).toBeHidden();
    await expect(page.locator('#outlook-search')).toHaveValue('Oak Ridge');
    await expect(page.locator('#simulation-ranked')).toContainText('Manual override · user-confirmed');
    await expect(page.locator('#simulation-review details')).toHaveCount(0);
    await page.locator('#tab-results').click();
    await page.goBack();
    await expect(page.locator('#simulation-warning')).toBeVisible();
    await expect(page.locator('#outlook-search')).toHaveValue('Oak Ridge');
    await page.locator('[data-cv-home]').click();
    await page.locator('[data-explore="traditional"]').first().click();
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
test('primary tabs and field selector retain native keyboard focus without hidden controls',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.getByRole('tab',{name:'CV',exact:true}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab',{name:'Results',exact:true})).toBeFocused();
  await expect(page.locator('#view-results')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab',{name:'More',exact:true})).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab',{name:'CV',exact:true})).toBeFocused();
  await page.locator('[data-explore="traditional"]').first().click();
  const selector=page.getByLabel('CV competition');
  await expect(selector).toBeVisible();
  await selector.focus();
  await selector.press('p');
  await expect(selector).toHaveValue('states');
  await expect(selector).toBeFocused();
  await expect(page.locator('#outlook-context')).toContainText('PA States');
  await selector.press('Tab');
  await expect(page.getByRole('button',{name:'How do we project a field?',exact:true})).toBeFocused();
});
for(const [hash,view,target] of [
  ['#simulation-review','cv','simulation-review'],
  ['#scenario-excluded','cv','simulation-excluded'],
  ['#simulation-ranked?method=highest','cv','simulation-ranked'],
  ['#outlook-group-3','cv','outlook-group-3'],
  ['#outlook-gameday-group-1','cv','outlook-group-1'],
  ['#view-results','results','view-results'],
  ['#schedule-title','coverage','schedule-title'],
  ['#scope-description','method','scope-description']
]){
  test(`shareable and legacy deep link ${hash} opens its actual destination`,async({page})=>{
    await page.goto('/'+hash);
    await expect(page.locator('#data-status')).toBeHidden();
    await expect(page.locator('#view-'+view)).toBeVisible();
    await expect(page.locator('#'+target)).toBeVisible();
    await expect(page.locator('#'+target)).toBeFocused();
    if(hash.includes('highest'))await expect(page.getByLabel('Scoring method')).toHaveValue('highest');
    if(hash.includes('gameday'))await expect(page.getByLabel('CV competition')).toHaveValue('gameday');
  });
}
