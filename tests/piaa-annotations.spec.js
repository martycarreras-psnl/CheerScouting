const {test,expect}=require('@playwright/test');
const model=require('../scripts/championships.js');
const data=require('../data/championship-results-2026.json');
const audit=require('../data/championships-2026.json');
test('PIAA ceremony annotation is scoped precisely, attributed and does not mutate published records',()=>{
  const before=JSON.stringify([data,audit]);
  const cv=data.rows.find(row=>row.id==='piaa:13:page:1:row:3');
  const pt=data.rows.find(row=>row.id==='piaa:13:page:1:row:2');
  expect(model.annotation(cv)).toContain('Awarded 2nd at the event');
  expect(model.annotation(cv)).toContain('Published PIAA: 3rd, 90.00');
  expect(model.annotation(pt)).toContain('Published PIAA: 2nd, 92.10');
  expect(model.annotation(pt)).toContain('User-reported');
  expect(model.annotation(pt)).not.toContain('The timing and explanation are not independently verified; no ceremony score or placement is asserted.');
  expect(model.annotation(cv)).toContain('* Awarded 2nd at the event');
  expect(model.displayRank(cv)).toBe('2*');
  expect(model.displayRank(pt)).toBe('2');
  expect(cv.rank).toBe('3');
  for(const field of [{round:'Preliminaries'},{division:'2A Small Varsity'},{source:'https://example.com/other.pdf'},{program:'Other Cumberland Valley High School'}]){
    expect(model.annotation({...cv,...field})).toBe('');
    expect(model.displayRank({...cv,...field})).toBe('3');
  }
  expect(model.annotation(audit.piaa.find(row=>row.team===cv.program))).toContain('Awarded 2nd');
  expect(JSON.stringify([data,audit])).toBe(before);
});
for(const width of [320,1440]){
  test(`PIAA published and awarded placements coexist in standings, progression and school history at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:950});
    await page.goto('/#championships?event=piaa&division=3A+Small+Varsity&round=Finals');
    const cv=page.locator('[data-champ-row="piaa:13:page:1:row:3"]'),pt=page.locator('[data-champ-row="piaa:13:page:1:row:2"]');
    await expect(cv.locator(':scope>div>.piaa-annotation')).toBeVisible();
    await expect(cv).toContainText('Awarded 2nd at the event');
    await expect(cv.locator(':scope>div').first().locator(':scope>span').last()).toHaveText('Place 2*');
    await expect(pt.locator(':scope>div>.piaa-annotation')).toContainText('post-awards correction');
    expect((await page.locator('[data-champ-row]').evaluateAll(els=>els.map(el=>el.dataset.champRow))).slice(0,3)).toEqual(['piaa:13:page:1:row:1','piaa:13:page:1:row:2','piaa:13:page:1:row:3']);
    await cv.getByRole('button').click();
    await expect(page.locator('#champ-progression')).toContainText('Awarded 2nd at the event');
    await expect(page.locator('#champ-progression')).toContainText('Published PIAA: 3rd');
    await expect(page.locator('[data-champ-stage="piaa:13:page:1:row:3"]>span')).toContainText('Place 2*');
    await expect(page.locator('[data-champ-stage="piaa:13:page:1:row:3"]>span')).not.toContainText('Place 3');
    await expect(page.locator('#champ-progression')).toContainText('90.00');
    await page.goto('/#cv');
    await expect(page.locator('#data-status')).toBeHidden();
    await page.locator('#cv-results').click();
    if(width===320)await page.locator('.mobile-entry summary').first().click();
    const states=page.locator('[data-school="varsity:28567"][data-past="piaa"]:visible').first();
    await states.click();
    await expect(page.locator('#past-body')).toContainText('Awarded 2nd at the event');
    await expect(page.locator('#past-body')).toContainText('Published PIAA: 3rd');
    await expect(page.locator('#past-body .place')).toHaveText('Place 2*');
    await page.keyboard.press('Escape');
    await page.goto('/#simulation?field=states&method=highest');
    const simulated=page.locator('[data-simulation-school="varsity:28567"]');
    await expect(simulated).toBeVisible();
    await simulated.locator('summary').click();
    await expect(simulated).toContainText('Finals · Place 2*');
    await expect(simulated).toContainText('* Awarded 2nd at the event');
    await expect(simulated).toContainText('Published PIAA: 3rd');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  });
}
