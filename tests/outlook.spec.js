const {test,expect}=require('@playwright/test');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');
const outlook=require('../scripts/outlook.js');
const reference=segment=>outlook.build(data,audit,segment).find(record=>record.id==='varsity:28567');
const published=value=>value===null?'—':value.toFixed(2);

async function open(page){
  await page.goto('/');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('[data-explore="traditional"]').first().click();
  await expect(page.locator('#view-results')).toBeHidden();
  await expect(page.locator('#tab-cv')).toHaveAttribute('aria-selected','true');
}
test('outlook segments, movement groups, CV scores, round/source disclosure and exact popup focus',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(String(error)));
  await open(page);
  await expect(page.locator('#outlook-reference')).toContainText(reference('traditional').group);
  await expect(page.locator('#outlook-reference')).toContainText('Event score 87.60');
  await expect(page.locator('#outlook-reference')).toContainText('Place 6 (tie)');
  await expect(page.locator('#outlook-reference')).toContainText(`Regional performance ${published(reference('traditional').current[0].performance)}`);
  await expect(page.locator('#outlook-groups a')).toHaveCount(4);
  await page.locator('#outlook-reference summary').click();
  await expect(page.locator('#outlook-reference summary')).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#outlook-reference .outlook-history')).toContainText('Deductions 0.75');
  await expect(page.locator('#outlook-reference .outlook-history')).toContainText('Prelims');
  await expect(page.locator('#outlook-reference .outlook-history a').first()).toHaveAttribute('href',/^https:\/\//);
  const trigger=page.locator('#outlook-reference [data-past=nationals]');
  await trigger.click();
  await expect(page.locator('#school-details')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.getByLabel('CV competition').selectOption('gameday');
  await expect(page.locator('#outlook-reference')).toContainText(reference('gameday').group);
  await expect(page.locator('#outlook-reference')).toContainText('Super Varsity D1 Game Day');
  await expect(page.locator('#outlook-reference')).toContainText('Performance score 83.00');
  await expect(page.locator('#outlook-reference')).toContainText(`Regional performance ${published(reference('gameday').current[0].performance)}`);
  await page.getByLabel('CV competition').selectOption('states');
  await expect(page.locator('#outlook-reference')).toContainText('3A Small');
  await expect(page.locator('#outlook-reference')).toContainText('Total 90.00');
  await page.locator('#outlook-search').fill('NoSuchSchoolZZZ');
  await expect(page.locator('#outlook-content details')).toHaveCount(0);
  await expect(page.locator('#outlook-reference')).toBeVisible();
  await page.locator('#tab-results').click();
  await page.locator('#page-size').selectOption('100');
  await expect(page.locator('#result-body tr')).toHaveCount(Math.min(100,data.rows.length));
  await expect(page.locator('#totals')).toContainText(`${data.rows.length} entries`);
  expect(errors).toEqual([]);
});
test('mobile outlook stays readable without document or nested vertical-list overflow',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await open(page);
  await expect(page.locator('#outlook-reference')).toContainText('Cumberland Valley');
  await page.locator('#outlook-reference summary').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  expect(await page.locator('#outlook-content').evaluate(element=>getComputedStyle(element).overflowY)).toBe('visible');
  expect(await page.getByLabel('CV competition').evaluate(element=>element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await page.locator('#outlook-search').fill('Oak Ridge');
  const oak=page.locator('#outlook-content [data-outlook-school="varsity:76812"]');
  await expect(oak).toContainText('Moving into Small');
  await expect(oak).toContainText('Manual override · user-confirmed');
  await oak.locator('summary').click();
  await oak.locator('[data-school="varsity:76812"]').first().click();
  await expect(page.locator('#school-evidence')).toContainText('Identity unresolved');
  await page.locator('#close-school-details').click();
  await expect(oak.locator('[data-school="varsity:76812"]').first()).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  await page.locator('#tab-results').click();
  await expect(page.locator('#mobile-result-list')).toBeVisible();
});
for(const [label,response] of [
  ['missing',{status:404,body:'missing'}],
  ['incomplete',{json:{nationals:[],piaa:[]}}],
]){
  test(`${label} supporting audit is an explicit load error`,async({page})=>{
    await page.route('**/data/championships-2026.json',route=>route.fulfill(response));
    await page.goto('/');
    await expect(page.locator('#data-status')).toContainText('Unable to load scouting data');
    await expect(page.locator('#workspace')).toBeHidden();
  });
}
