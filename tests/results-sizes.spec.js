const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const data=require('../data/scouting.json'),audit=require('../data/championships-2026.json');
const outlook=require('../scripts/outlook.js');
const size=row=>row.division.match(/\b(Small|Medium|Large|Super)\b/i)?.[1].toLowerCase();
const all=[...data.rows,...data.planning.rows.filter(row=>['medium','large','super'].includes(size(row)))];
async function ready(page){await page.goto('/#results');await expect(page.locator('#data-status')).toBeHidden();await page.locator('#page-size').selectOption('all');}
async function rows(page){return page.locator('.mobile-entry').evaluateAll(elements=>elements.map(e=>e.dataset.entry).sort());}
test('larger size filters combine exact division, event, round and zero deductions; keyboard and CV reset work',async({page})=>{
  await ready(page);
  await page.getByLabel('Squad size').selectOption('');
  await page.getByLabel('Squad size').focus();await page.keyboard.press('Tab');await expect(page.locator('#filter-toggle')).toBeFocused();
  await expect(page.getByLabel('Squad size')).toHaveValue('');
  await page.locator('#filter-toggle').click();
  const sample=all.find(r=>size(r)==='medium'&&r.deductions===0);
  await page.locator('#no-divisions').click();
  await page.getByRole('checkbox',{name:sample.division,exact:true}).check();
  await page.getByLabel('Competition',{exact:true}).selectOption(sample.eventId);
  await page.locator('#advanced-filters').evaluate(e=>e.open=true);
  await page.getByLabel('Round',{exact:true}).selectOption(sample.round);
  await page.getByLabel('Zero deductions').check();
  expect(await rows(page)).toEqual(all.filter(r=>r.division===sample.division&&r.eventId===sample.eventId&&r.round===sample.round&&r.deductions===0).map(r=>r.id).sort());
  await page.getByRole('tab',{name:'CV',exact:true}).click();
  await page.locator('#cv-results').click();
  await expect(page.getByLabel('Squad size')).toHaveValue('small');
  expect(await rows(page)).toEqual(data.rows.filter(r=>r.schoolId==='varsity:28567').map(r=>r.id).sort());
});
test('broader Results screenshot batch',async({page})=>{
  test.skip(!process.env.RESULTS_SCREENSHOTS,'Bounded manual screenshot batch');
  fs.mkdirSync(process.env.RESULTS_SCREENSHOTS,{recursive:true});
  for(const width of [320,1440]){
    await page.setViewportSize({width,height:900});await ready(page);
    await page.getByLabel('Squad size').selectOption('large');
    await page.locator('#page-size').selectOption('10');
    await page.screenshot({path:process.env.RESULTS_SCREENSHOTS+`/results-${width}.png`,fullPage:true});
  }
});
for(const width of [320,1440]){
  test(`all four sizes search, filter, paginate and export original rows without changing CV at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await ready(page);
    const disk=fs.readFileSync(require.resolve('../data/scouting.json'));
    await expect(page.getByLabel('Squad size')).toHaveValue('small');
    expect(await rows(page)).toEqual(data.rows.map(r=>r.id).sort());
    for(const scope of ['medium','large','super','']){
      await page.getByLabel('Squad size').selectOption(scope);
      expect(await rows(page)).toEqual(all.filter(r=>!scope||size(r)===scope).map(r=>r.id).sort());
      await expect(page.locator('#results-intro')).toContainText('Medium / Large / Super');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    }
    const sample=all.find(r=>size(r)==='large');
    await page.locator('#search').fill(sample.schoolId.split(':')[1]);
    expect(await rows(page)).toEqual(all.filter(r=>r.schoolId===sample.schoolId).map(r=>r.id).sort());
    await page.locator('#search').fill('');
    await page.locator('#filter-toggle').click();
    await page.getByLabel('Routine type',{exact:true}).selectOption('Game Day');
    const expected=all.filter(r=>/game[\s-]*day/i.test(r.division));
    expect(await rows(page)).toEqual(expected.map(r=>r.id).sort());
    const download=page.waitForEvent('download');
    await page.locator('#export').click();
    const csv=fs.readFileSync(await(await download).path(),'utf8');
    expect(csv.split('\r\n').length-1).toBe(expected.length);
    expect(csv).toContain(expected.find(r=>size(r)==='super').source);
    await page.locator('#no-divisions').click();await expect(page.locator('#result-body tr')).toHaveCount(0);
    await page.locator('#all-divisions').click();
    await page.locator('#reset').click();await expect(page.getByLabel('Squad size')).toHaveValue('small');
    expect(await rows(page)).toEqual(data.rows.map(r=>r.id).sort());
    await page.getByLabel('Squad size').selectOption('');
    await page.locator('#page-size').selectOption('10');
    await expect(page.locator('#result-body tr')).toHaveCount(10);
    for(const field of Object.keys(outlook.segments))for(const method of ['regional','highest']){
      await page.goto(`/#simulation?field=${field}&method=${method}`);
      await expect(page.locator('#data-status')).toBeHidden();
      const result=outlook.simulate(data,audit,method,field);
      for(const group of ['ranked','review','unranked','excluded']){
        const actual=await page.locator(`#simulation-${group} [data-simulation-school]`).evaluateAll(elements=>elements.map(e=>({id:e.dataset.simulationSchool,rank:e.querySelector('.simulation-rank').firstChild.textContent,score:e.querySelector('.simulation-score').textContent})));
        expect(actual).toEqual(result[group].map(r=>({id:r.id,rank:String(r.rank??'—'),score:r.score===null?'Unranked':r.score.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:20})})));
      }
    }
    expect(fs.readFileSync(require.resolve('../data/scouting.json')).equals(disk)).toBeTruthy();
  });
}
