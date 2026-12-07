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
const monitored=()=>{
  const changed=cloned();
  changed.automation={version:1,policy:'Bounded official-source discovery, not statewide completeness.',districts:changed.districts.map(district=>({
    number:district.number,status:district.number===8?'error':district.number===3?'unchanged':'pending',
    reason:district.number===8?'HTTP 403: official source inaccessible; retained results unchanged.':'No additional supported results captured.',
    recordedAt:'2026-12-14T03:00:00-05:00',indexes:[district.evidence[0].url],documents:[],
    candidates:district.number===3?[{url:changed.inventories[0].source,label:'2026-27 Complete Results',season:'current',sha256:changed.inventories[0].sourceSha256,status:'unchanged'}]:[]
  }))};
  return changed;
};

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
test('optional district monitor validates all twelve states without advancing manual source coverage',()=>{
  const changed=monitored();
  model.validate(changed);
  expect(changed.checkedAt).toBe(data.checkedAt);
  const edits=[
    bad=>bad.automation.districts.pop(),
    bad=>bad.automation.districts[1].number=1,
    bad=>bad.automation.districts[0].status='complete',
    bad=>bad.automation.districts[0].recordedAt='yesterday',
    bad=>bad.automation.districts[0].indexes=['javascript:alert(1)'],
    bad=>bad.automation.districts[2].candidates[0].sha256='bad',
    bad=>bad.automation.districts[2].candidates[0].season='old',
    bad=>bad.inventories[0].verifiedAt='not a timestamp'
  ];
  for(const edit of edits){const bad=structuredClone(changed);edit(bad);expect(()=>model.validate(bad)).toThrow(/District data/)}
});
test('monitoring failures and state timestamps are visible without hiding retained comparisons',async({page})=>{
  const changed=monitored();
  changed.automation.districts[7].reason+=' <script>throw new Error("not executable")</script>';
  await page.route('**/data/district-results-2026-2027.json',route=>route.fulfill({json:changed}));
  await page.goto('/#districts');
  await expect(page.locator('[data-district-row]')).toHaveCount(27);
  await expect(page.locator('#district-snapshot time')).toHaveAttribute('datetime',data.checkedAt);
  await page.locator('#district-coverage>summary').click();
  const district8=page.locator('.district-coverage-item').filter({has:page.locator('a[href="#districts?district=8"]')});
  await expect(district8).toContainText('HTTP 403: official source inaccessible');
  await expect(district8).toContainText('not a completeness or last-job checkpoint');
  await expect(district8.locator('script')).toHaveCount(0);
  await expect(page.locator('#district-directory a').filter({hasText:'2026-27 Complete Results'})).toHaveAttribute('href',data.inventories[0].source);
  await page.locator('#regional-scope').click();
  await expect(page.locator('#regional-results')).toBeVisible();
});
test('comparison tables isolate source, division, round, group and unlike score columns',()=>{
  const base=data.rows[0];
  const rows=[
    base,
    {...base,id:'second-team',team:'Another team',scores:Object.fromEntries(Object.entries(base.scores).reverse())},
    {...base,id:'different-source',inventoryId:'other'},
    {...base,id:'different-division',division:'AAA Large'},
    {...base,id:'different-round',round:'Finals'},
    {...base,id:'different-group',group:'B'},
    {...base,id:'different-columns',scores:{'Other Total':'0'},scoreLabel:'Other Total',score:0},
    {...base,id:'different-selected-score',scoreLabel:'Total'}
  ];
  const grouped=model.groupRows(rows);
  expect(grouped).toHaveLength(7);
  expect(grouped[0].rows.map(row=>row.id)).toEqual([base.id,'second-team']);
  expect(grouped[0].columns).toEqual(Object.keys(base.scores));
  expect(grouped.flatMap(group=>group.rows)).toHaveLength(rows.length);
});
test('comparison pages retain complete tables, original missing values, zeros and published ties',async({page})=>{
  const changed=cloned(),base=changed.rows[0];
  for(let index=0;index<6;index++){
    const scores=index===0?{'Raw':'0','Published Total':'0'}:{'Score 1':null,'Final Total':null};
    changed.rows.push({...base,id:'additional-'+index,round:'Published round '+index,rank:'1',tie:true,sourceOrder:28+index,scores,scoreLabel:index===0?'Published Total':'Final Total',score:index===0?0:null});
  }
  changed.inventories[0].rows+=6;changed.inventories[0].divisions[base.division]+=6;
  model.validate(changed);
  await page.route('**/data/district-results-2026-2027.json',route=>route.fulfill({json:changed}));
  await page.goto('/#districts?district=3&division=AA+Large');
  await expect(page.locator('[data-district-group]')).toHaveCount(5);
  await expect(page.locator('#district-count')).toContainText('7 published result observations');
  const zero=page.locator('[data-district-row="additional-0"]');
  await expect(zero.locator('[data-district-score]')).toHaveText(['0','0']);
  await expect(zero.locator('[data-district-rank]')).toHaveText('1 (published tie)');
  const missing=page.locator('[data-district-row="additional-1"]');
  await expect(missing.locator('[data-district-score]')).toHaveText(['Not published','Not published']);
  await page.locator('#district-next').click();
  await expect(page.locator('#district-count')).toBeFocused();
  await expect(page.locator('[data-district-group]')).toHaveCount(2);
  await expect(page.locator('[data-district-row]')).toHaveCount(2);
  await page.locator('#district-prev').click();
  await expect(page.locator('[data-district-group]')).toHaveCount(5);
});
for(const width of [320,768,1440]){
  test(`Results tabs retain routed selected panels, roving focus and keyboard order at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:950});
    await page.goto('/#districts?district=3&division=AAA+Small&q=Cumberland');
    await expect(page.locator('#district-content')).toBeVisible();
    expect(await page.locator('#district-scope').evaluate(element=>{const rect=element.getBoundingClientRect(),parent=element.parentElement.getBoundingClientRect();return rect.left>=parent.left-1&&rect.right<=parent.right+1})).toBeTruthy();
    const list=page.getByRole('tablist',{name:'Results competition'}),tabs=list.getByRole('tab');
    const ids=['championship-scope','regional-scope','district-scope'];
    const check=async index=>{
      const tab=page.locator('#'+ids[index]);
      await expect(tab).toHaveAttribute('aria-selected','true');await expect(tab).toBeFocused();
      expect(await tabs.evaluateAll(elements=>elements.map(element=>element.tabIndex))).toEqual(ids.map((_,i)=>i===index?0:-1));
      expect(await tabs.evaluateAll(elements=>elements.filter(element=>element.getAttribute('aria-selected')==='true').length)).toBe(1);
      await expect(page.locator('#'+await tab.getAttribute('aria-controls'))).toBeVisible();
      const contained=await tab.evaluate(element=>{const rect=element.getBoundingClientRect(),parent=element.parentElement.getBoundingClientRect();return rect.left>=parent.left-1&&rect.right<=parent.right+1});
      expect(contained).toBeTruthy();
    };
    await page.locator('#district-scope').focus();
    await page.keyboard.press('ArrowRight');await check(0);await expect(page).toHaveURL(/#championships$/);
    await page.keyboard.press('ArrowRight');await check(1);await expect(page).toHaveURL(/#results$/);
    await page.keyboard.press('End');await check(2);
    await page.keyboard.press('Home');await check(0);
    await page.keyboard.press('ArrowLeft');await check(2);
    await page.keyboard.press('Space');await check(2);
    await page.keyboard.press('Enter');await check(2);
    await page.keyboard.press('Tab');expect(await page.locator('#district-results').evaluate(element=>element.contains(document.activeElement))).toBeTruthy();
    await page.locator('#regional-scope').click();await check(1);
    await page.goBack();await expect(page.locator('#district-scope')).toHaveAttribute('aria-selected','true');
    await page.goto('/#districts?district=3&division=AAA+Small&q=Cumberland');
    await page.reload();await expect(page.locator('[data-district-row]')).toHaveCount(1);
    await expect(page.locator('#district-search')).toHaveValue('Cumberland');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  });
}
for(const width of [320,768,1440]){
  test(`district filters, sources, pagination, coverage and existing navigation at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:950});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/#districts');
    await expect(page.locator('#district-content')).toBeVisible();
    await expect(page.locator('#district-scope')).toHaveAttribute('aria-selected','true');
    await expect(page.getByRole('tablist',{name:'Results competition'}).getByRole('tab')).toHaveText(['2025/2026 Championships','2026/2027 Regionals','2026/2027 Districts']);
    await expect(page.locator('#regional-results')).toBeHidden();await expect(page.locator('#championship-results')).toBeHidden();
    await expect(page.locator('#district-count')).toContainText('27 published result observations');
    await expect(page.locator('[data-district-row]')).toHaveCount(27);
    await expect(page.locator('[data-district-group]')).toHaveCount(5);
    await expect(page.getByRole('button',{name:'Next district page',exact:true})).toBeDisabled();
    for(const group of await page.locator('[data-district-group]').all()){
      const observed=await group.locator('[data-district-row]').evaluateAll(elements=>elements.map(element=>element.dataset.districtRow));
      const original=data.rows.filter(row=>observed.includes(row.id));
      expect(new Set(original.map(row=>row.division)).size).toBe(1);
      expect(original).toHaveLength(data.inventories[0].divisions[original[0].division]);
      await expect(group.locator('thead th')).toHaveText(['Team','Place','Class rank','Score 1','Score 2','Score 3','Total','Deductions','Final Total','Judging panel','Qualification','Source']);
      for(const row of original){
        const rendered=page.locator(`[data-district-row="${row.id}"]`);
        await expect(rendered.locator('th[scope=row]')).toHaveText(row.team);
        await expect(rendered.locator('[data-district-rank]')).toHaveText(row.rank);
        await expect(rendered.locator('[data-district-score]')).toHaveText(Object.values(row.scores));
      }
    }
    await page.getByLabel('District',{exact:true}).selectOption('3');
    await page.getByLabel('District division',{exact:true}).selectOption('AAA Small');
    await expect(page.locator('[data-district-row]')).toHaveCount(9);
    await page.getByLabel('Find a district team').fill('Cumberland');
    await expect(page.locator('[data-district-row]')).toHaveCount(1);
    const cv=page.locator('[data-district-row]');
    await expect(cv.locator('[data-district-rank]')).toHaveText('1');await expect(cv.locator('[data-district-score="Final Total"]')).toHaveText('93.4');
    await expect(page.locator('.district-group-heading')).toContainText('Round not labeled by source');
    await expect(cv.locator('[data-district-score="Score 1"]')).toBeVisible();
    await expect(cv).toContainText('Individual status not published; not inferred');
    await expect(cv.getByRole('link',{name:'Official result'})).toHaveAttribute('href',/2026-27_D3_Complete_Results\.pdf#page=1$/);
    const scroll=page.locator('.district-table-scroll');
    await scroll.focus();
    if(await scroll.evaluate(element=>element.scrollWidth>element.clientWidth)){
      await page.keyboard.press('ArrowRight');
      await expect.poll(()=>scroll.evaluate(element=>element.scrollLeft)).toBeGreaterThan(0);
    }
    expect(await cv.locator('.district-team').evaluate(element=>getComputedStyle(element).position)).toBe('sticky');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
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
  await expect(page.locator('[data-district-score="Final Total"]')).toHaveText('94.123');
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
    await page.goto('/#districts?district=3');
    await page.reload();
    await expect(page.locator('[data-district-group]')).toHaveCount(5);
    await expect(page.locator('[data-district-score="Score 1"]').first()).toBeVisible();
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:process.env.DISTRICT_SCREENSHOTS+`/district-${width}.png`,fullPage:true});
  }
});
