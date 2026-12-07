const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const data=require('../data/district-results-2026-2027.json');
const model=require('../scripts/districts.js');
const regional=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');
const outlook=require('../scripts/outlook.js');
const protectedPaths=['data/scouting.json','data/championships-2026.json','data/championship-results-2026.json','scripts/outlook.js','scripts/outlook-overrides.js'];
const baseline=protectedPaths.map(path=>fs.readFileSync(path));
const cloned=()=>structuredClone(data);

test('district contract preserves complete source observations and rejects corrupt, prior-season and unsupported status data',()=>{
  model.validate(data);
  expect(data.rows).toHaveLength(27);
  expect(data.districts.filter(row=>row.status==='upcoming')).toHaveLength(7);
  expect(data.districts.filter(row=>row.status==='not-verified').map(row=>row.number)).toEqual([5,8,9,12]);
  const cv=data.rows.find(row=>row.team==='Cumberland Valley');
  expect([cv.rank,cv.classRank,cv.scores,cv.round,cv.qualification]).toEqual(['1','1',{'Score 1':'37.3','Score 2':'26.9','Score 3':'29.2',Total:'93.4',Deductions:'0','Final Total':'93.4'},null,null]);
  expect(data.rows.find(row=>row.team==='Northern York').scores.Deductions).toBe('5.5');
  const edits=[
    bad=>bad.rows.pop(),
    bad=>bad.rows.push({...bad.rows[0]}),
    bad=>bad.districts.pop(),
    bad=>bad.season='2025-2026',
    bad=>bad.inventories[0].eventDate='2025-12-05',
    bad=>bad.inventories[0].districts=[1],
    bad=>bad.rows[0].score=Infinity,
    bad=>bad.rows[0].score=0,
    bad=>bad.rows[0].scores.Total='NaN',
    bad=>bad.rows[0].qualification=true,
    bad=>bad.rows[0].source='javascript:alert(1)',
    bad=>bad.districts[0].eventDate='2026-11-12',
    bad=>bad.districts[0].status='completed-unpublished'
  ];
  for(const edit of edits){const bad=cloned();edit(bad);expect(()=>model.validate(bad)).toThrow(/District data/)}
});
test('district selection keeps ties, rounds, groups, zero/null and joint source rows without name-based merging',()=>{
  const changed=cloned(),base=changed.rows[0];
  changed.districts.find(row=>row.number===5).status='published';
  changed.inventories[0].districts.push(5);
  const sameName={...base,id:'another-round',round:'Preliminaries',group:'B',rank:'1',tie:true,score:0,scores:{'Final Total':'0'},sourceOrder:28};
  const missing={...base,id:'missing-score',round:'Finals',group:'A',rank:null,tie:null,score:null,scores:{'Final Total':null},sourceOrder:29};
  changed.rows.push(sameName,missing);changed.inventories[0].rows+=2;changed.inventories[0].divisions[base.division]+=2;
  model.validate(changed);
  const rows=model.select(changed,{district:'5',q:base.team});
  expect(rows).toHaveLength(3);expect(rows.find(row=>row.id==='another-round').score).toBe(0);
  expect(rows.find(row=>row.id==='missing-score').score).toBeNull();
  expect(model.select(changed,{district:'5',q:base.team,round:'Finals'})).toEqual([missing]);
  expect(model.select(changed,{district:'1'})).toHaveLength(0);
});
for(const width of [320,768,1440]){
  test(`district filters, sources, pagination, coverage and existing navigation at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:950});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/#districts');
    await expect(page.locator('#district-content')).toBeVisible();
    await expect(page.locator('#district-scope')).toHaveAttribute('aria-current','page');
    await expect(page.locator('.results-scope a')).toHaveText(['2026/2027 Regionals','2026/2026 Championships','2026/2027 Districts']);
    await expect(page.locator('#regional-results')).toBeHidden();await expect(page.locator('#championship-results')).toBeHidden();
    await expect(page.locator('#district-count')).toContainText('27 published result observations');
    await expect(page.locator('[data-district-row]')).toHaveCount(25);
    await page.getByRole('button',{name:'Next district page',exact:true}).click();
    await expect(page.locator('[data-district-row]')).toHaveCount(2);
    await expect(page.locator('#district-count')).toBeFocused();
    await page.getByLabel('District',{exact:true}).selectOption('3');
    await page.getByLabel('District division',{exact:true}).selectOption('AAA Small');
    await expect(page.locator('[data-district-row]')).toHaveCount(9);
    await page.getByLabel('Find a district team').fill('Cumberland');
    await expect(page.locator('[data-district-row]')).toHaveCount(1);
    const cv=page.locator('[data-district-row]');
    await expect(cv).toContainText('Place 1');await expect(cv.locator('.champ-score')).toContainText('93.4');
    await expect(cv).toContainText('Round not labeled by source');
    await cv.getByText('Scores, qualification & source',{exact:true}).focus();await page.keyboard.press('Enter');
    await expect(cv.locator('.district-scores')).toBeVisible();
    await expect(cv).toContainText('Individual status not published; not inferred');
    await expect(cv.getByRole('link',{name:'Official results PDF / source'})).toHaveAttribute('href',/2026-27_D3_Complete_Results\.pdf#page=1$/);
    await page.getByLabel('District',{exact:true}).selectOption('1');
    await expect(page.locator('#district-context')).toContainText('December 12, 2026');
    await expect(page.locator('#district-rows')).toContainText('Upcoming at source check');
    await page.getByLabel('District',{exact:true}).selectOption('5');
    await expect(page.locator('#district-rows')).toContainText('Not verified / not found');
    await expect(page.locator('#district-context')).toContainText('2021-22');
    await page.locator('#district-coverage>summary').click();
    await expect(page.locator('#district-directory>.district-coverage-item')).toHaveCount(13);
    await page.locator('#district-directory').getByRole('link',{name:'District 3',exact:true}).click();
    await expect(page.locator('#district-picker')).toHaveValue('3');
    await expect(page.locator('#district-results')).toBeFocused();
    await expect(page.locator('#district-rows')).toContainText('Cumberland Valley');
    const hash=await page.evaluate(()=>location.hash);
    await page.locator('#championship-scope').click();
    await expect(page.locator('#championship-content')).toBeVisible();await expect(page.locator('#district-results')).toBeHidden();
    await expect(page.locator('#championship-title')).toHaveText('2026 championships');
    await page.goBack();await expect(page.locator('#district-content')).toBeVisible();await expect(page).toHaveURL(new RegExp(hash.replace('?','\\?')));
    await page.locator('#regional-scope').click();await expect(page.locator('#regional-results')).toBeVisible();
    await expect(page.getByLabel('Squad size',{exact:true})).toHaveValue('small');
    await page.goto('/#simulation-review?field=states&method=highest');
    await expect(page.locator('#simulation-method')).toHaveValue('highest');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}
test('separate live JSON changes render without changing protected models or CV scoring',async({page})=>{
  const changed=cloned(),row=changed.rows.find(row=>row.team==='Cumberland Valley');
  row.score=94.123;row.scores['Final Total']='94.123';
  const before=outlook.simulate(regional,audit,'highest','states');
  await page.route('**/data/district-results-2026-2027.json',route=>route.fulfill({json:changed}));
  await page.goto('/#districts?district=3&division=AAA+Small&q=Cumberland');
  await expect(page.locator('#district-content')).toBeVisible();
  await expect(page.locator('[data-district-row] .champ-score')).toContainText('94.123');
  expect(outlook.simulate(regional,audit,'highest','states')).toEqual(before);
  protectedPaths.forEach((path,index)=>expect(fs.readFileSync(path).equals(baseline[index])).toBeTruthy());
});
test('district network/malformed-data failures are explicit and retryable; other Results areas remain usable',async({page})=>{
  let mode='network';
  await page.route('**/data/district-results-2026-2027.json',route=>mode==='network'?route.fulfill({status:503,body:'unavailable'}):route.fulfill({json:mode==='invalid'?{...data,rows:[]}:data}));
  await page.goto('/#districts');
  await expect(page.locator('#district-status')).toHaveAttribute('role','alert');
  await expect(page.locator('#district-status')).toContainText('HTTP 503');
  await expect(page.locator('#district-content')).toBeHidden();
  await page.locator('#regional-scope').click();await expect(page.locator('#regional-results')).toBeVisible();
  await page.locator('#championship-scope').click();await expect(page.locator('#championship-content')).toBeVisible();
  mode='invalid';await page.locator('#district-scope').click();await expect(page.locator('#district-status')).toContainText('missing district/source coverage');
  mode='valid';await page.locator('#district-retry').click();await expect(page.locator('#district-content')).toBeVisible();
});
test('district screenshot batch',async({page})=>{
  test.skip(!process.env.DISTRICT_SCREENSHOTS,'Explicit bounded screenshot batch');
  fs.mkdirSync(process.env.DISTRICT_SCREENSHOTS,{recursive:true});
  for(const width of [320,1440]){
    await page.setViewportSize({width,height:1050});
    await page.goto('/#districts?district=3&division=AAA+Small&q=Cumberland');
    await page.reload();
    await expect(page.locator('#district-content')).toBeVisible();
    await page.locator('[data-district-row]>details>summary').click();
    await expect(page.locator('[data-district-row] .district-scores')).toBeVisible();
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:process.env.DISTRICT_SCREENSHOTS+`/district-${width}.png`,fullPage:true});
  }
});
