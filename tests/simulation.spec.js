const {test,expect}=require('@playwright/test');
const outlook=require('../scripts/outlook.js');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');
const simulation=outlook.simulate(data,audit);
const published=value=>value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:20});

async function open(page){
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('#try-simulation').click();
}
test('simulation shows full ranks, maximum/source precision, incoming color and labels, review and departures',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(String(error)));
  await open(page);
  await expect(page.locator('#simulation-warning')).toContainText('Hypothetical');
  await expect(page.locator('#simulation-ranked details')).toHaveCount(simulation.ranked.length);
  const cv=simulation.ranked.find(record=>record.id==='varsity:28567');
  const cvEntry=page.locator('[data-simulation-school="varsity:28567"]');
  await expect(cvEntry.locator('.simulation-rank')).toContainText(String(cv.rank));
  await expect(cvEntry.locator('.simulation-score')).toHaveText(published(cv.score));
  await cvEntry.locator('summary').click();
  await expect(cvEntry.locator('summary')).toHaveAttribute('aria-expanded','true');
  await expect(cvEntry).toContainText('Raw 90.10');
  await expect(cvEntry.locator('a').first()).toHaveAttribute('href',cv.scoreSource.row.source);
  const source=cvEntry.locator('[data-past=nationals]');
  await source.click();
  await expect(page.locator('#school-details')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(source).toBeFocused();
  const incoming=simulation.ranked.find(record=>record.incoming);
  const mover=page.locator(`[data-simulation-school="${incoming.id}"]`);
  await expect(mover).toHaveClass(/incoming/);
  await expect(mover.locator('.incoming-badge')).toHaveText('Moved into Small DI');
  expect(await mover.evaluate(element=>getComputedStyle(element).backgroundColor)).not.toBe('rgb(255, 255, 255)');
  await page.locator('#outlook-search').fill('Owasso');
  await expect(page.locator('#simulation-ranked details')).toHaveCount(0);
  const owasso=page.locator('#simulation-excluded details');
  await expect(owasso).toHaveCount(1);
  await expect(owasso).toContainText('Manual override · user-reported');
  await expect(owasso).toContainText('Small Varsity Coed');
  await expect(owasso.locator('.simulation-score')).toHaveText('94.10');
  await expect(owasso).toContainText('Finals reference · Event score');
  await page.locator('#outlook-search').fill('Oak Ridge');
  await expect(page.locator('#simulation-ranked details')).toHaveCount(1);
  await expect(page.locator('#simulation-ranked')).toContainText('Manual override · user-confirmed');
  await expect(page.locator('#simulation-ranked .simulation-score')).toHaveText('79.80');
  await expect(page.locator('#simulation-review details')).toHaveCount(0);
  await page.locator('#outlook-search').fill('');
  await expect(page.locator('#simulation-excluded details')).toHaveCount(simulation.excluded.length);
  await page.locator('[data-cv-home]').click();
  await page.locator('[data-explore="gameday"]').first().click();
  await expect(page.locator('#simulation-warning')).toBeHidden();
  await expect(page.getByLabel('CV competition')).toHaveValue('gameday');
  await expect(page.locator('#outlook-reference')).toContainText('Super Varsity D1 Game Day');
  await page.locator('[data-cv-home]').click();
  await page.locator('#try-simulation').click();
  await expect(page.locator('#outlook-context')).toContainText('Traditional Small DI only');
  expect(errors).toEqual([]);
});
test('mobile simulation uses touch controls, readable disclosures and retains main results scope',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await open(page);
  await page.locator('#simulation-ranked details').first().locator('summary').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  expect(await page.locator('#outlook-content').evaluate(element=>getComputedStyle(element).overflowY)).toBe('visible');
  expect(await page.getByLabel('Scoring method').evaluate(element=>element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await page.locator('#outlook-search').fill('NoSuchSchoolZZ');
  await expect(page.locator('#outlook-content details')).toHaveCount(0);
  await expect(page.locator('#simulation-reference')).toContainText('CV in this scenario');
  await page.locator('#tab-results').click();
  await expect(page.locator('#mobile-result-list')).toBeVisible();
  await expect(page.locator('#totals')).toContainText(`${data.rows.length} entries`);
});
test('all baseline finalists without departure/conflict contribute Finals fallback in rendered standings',async({page})=>{
  await open(page);
  for(const record of simulation.ranked.filter(record=>record.baseline&&record.scoreSource.kind==='finals')){
    const entry=page.locator(`#simulation-ranked [data-simulation-school="${record.id}"]`);
    await expect(entry.locator('.simulation-score')).toHaveText(published(record.score));
    await expect(entry).toContainText(`Finals fallback · ${record.scoreSource.label}`);
    await expect(entry).toContainText('unconfirmed');
    await entry.locator('summary').click();
    await expect(entry.locator('a').first()).toHaveAttribute('href',record.scoreSource.row.source);
  }
  await expect(page.locator('#outlook-coverage')).toContainText('Missing or uncertain current identity alone does not block a Finals baseline score');
  for(const record of simulation.review.filter(record=>record.baseline)){
    await expect(page.locator(`#simulation-review [data-simulation-school="${record.id}"]`)).toContainText('Possible departure');
  }
});
test('simulation keeps published precision in both ranking and source disclosure',async({page})=>{
  const replacement=structuredClone(data);
  replacement.rows.filter(row=>row.schoolId==='varsity:28567'&&outlook.category(row.division).routine==='Traditional').forEach(row=>{
    row.raw=90.9999;row.deductions=0.8765;row.performance=row.score=90.1234;
  });
  await page.route('**/data/scouting.json',route=>route.fulfill({json:replacement}));
  await open(page);
  const entry=page.locator('[data-simulation-school="varsity:28567"]');
  await expect(entry.locator('.simulation-score')).toHaveText('90.1234');
  await entry.locator('summary').click();
  await expect(entry).toContainText('Regional performance 90.1234');
  await expect(entry).toContainText('Raw 90.9999');
  await expect(entry).toContainText('Deductions 0.8765');
});
test('an outdated projection module fails visibly instead of accepting a broken simulation',async({page})=>{
  await page.route('**/scripts/outlook.js',route=>route.fulfill({contentType:'text/javascript',body:'globalThis.CheerOutlook={};'}));
  await page.goto('/');
  await expect(page.locator('#data-status')).toContainText('projection/simulation module is unavailable');
  await expect(page.locator('#workspace')).toBeHidden();
});
