const {test,expect}=require('@playwright/test');
const archive=require('../data/championship-results-2026.json');
const model=require('../scripts/championships.js');
const fs=require('node:fs');
async function ready(page,params=''){
  await page.goto('/#championships'+params);await expect(page.locator('#data-status')).toBeHidden();
  await expect(page.locator('#championship-content')).toBeVisible();
}
test('archive covers all checked official Performance and PIAA round/group inventories',()=>{
  model.validate(archive);
  expect(archive.inventories).toHaveLength(64);
  expect(archive.rows).toHaveLength(847);
  for(const event of archive.events){
    const items=archive.inventories.filter(item=>item.eventId===event.id);
    expect(items.reduce((sum,item)=>sum+item.rows,0)).toBe(archive.rows.filter(row=>row.eventId===event.id).length);
    expect([...new Set(items.map(item=>item.round))].sort()).toEqual(model.rounds.slice().sort());
  }
  const bad=structuredClone(archive);bad.rows.pop();expect(()=>model.validate(bad)).toThrow(/incomplete table/);
  const nonfinite=structuredClone(archive);nonfinite.rows[0].score=Infinity;expect(()=>model.validate(nonfinite)).toThrow(/invalid score/);
  const sparse=structuredClone(archive),id=sparse.inventories[0].id;
  sparse.inventories=sparse.inventories.filter(item=>item.id!==id);sparse.rows=sparse.rows.filter(row=>row.inventoryId!==id);
  expect(()=>model.validate(sparse)).toThrow(/incomplete checked source coverage/);
});
test('CV source progression is ordered and preserves skipped semis, exact group, labels and original scores',()=>{
  const piaa=archive.rows.find(row=>row.eventId==='piaa'&&row.program==='Cumberland Valley High School'&&row.round==='Finals');
  const result=model.progression(archive,piaa.id);
  expect(result.rows.map(row=>[row.round,row.score])).toEqual([['Preliminaries',84.7],['Finals',90]]);
  expect(result.stages[1].published).toBeTruthy();expect(result.stages[1].rows).toHaveLength(0);
  const national=archive.rows.find(row=>row.eventId==='nationals-di'&&row.program===piaa.program&&row.round==='Finals');
  expect(model.progression(archive,national.id).rows.map(row=>[row.round,row.group,row.score])).toEqual([['Preliminaries','Group C',83.8],['Semi-Finals','Group A/B/C',87.6],['Finals','',87.6]]);
});
test('same-name entrants are never merged across event/division or conflicting source squads/groups',()=>{
  const data=structuredClone(archive);
  const row=data.rows.find(row=>row.eventId==='nationals-di'&&row.round==='Finals');
  const duplicated={...row,id:'same-name-second-team',team:'Different squad'};
  data.rows.push(duplicated);
  const duplicateGroup={...row,id:'same-team-other-group',group:'Other group'};
  data.rows.push(duplicateGroup);
  const result=model.progression(data,row.id);
  expect(result.ambiguous).toBeTruthy();
  expect(result.rows).toEqual([row]);
  expect(result.unlinked).toContain(duplicated);expect(result.unlinked).toContain(duplicateGroup);
  expect(result.rows.every(candidate=>candidate.eventId===row.eventId&&candidate.division===row.division)).toBeTruthy();
});
for(const width of [320,768,1440]){
  test(`championship filters, sources, progression and keyboard/back navigation at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await ready(page);
    await expect(page.locator('#championship-scope')).toHaveAttribute('aria-selected','true');
    await expect(page.locator('#regional-results')).toBeHidden();
    const first=await page.locator('[data-champ-row]').first().getAttribute('data-champ-row');
    await page.locator('#champ-next').click();await expect(page.locator('#champ-page')).toContainText('26–50');
    expect(await page.locator('[data-champ-row]').first().getAttribute('data-champ-row')).not.toBe(first);
    await page.locator('#champ-prev').click();expect(await page.locator('[data-champ-row]').first().getAttribute('data-champ-row')).toBe(first);
    for(const event of archive.events){
      await page.getByLabel('Championship',{exact:true}).selectOption(event.id);
      await page.getByLabel('Championship round').selectOption('');
      await expect(page.locator('#champ-count')).toContainText(String(archive.rows.filter(row=>row.eventId===event.id).length));
      const options=await page.locator('#champ-division option').allTextContents();
      expect(options.slice(1).sort()).toEqual([...new Set(archive.rows.filter(row=>row.eventId===event.id).map(row=>row.division))].sort());
      await page.getByLabel('Championship round').selectOption('Finals');
      const expected=archive.rows.filter(row=>row.eventId===event.id&&row.round==='Finals').length;
      await expect(page.locator('#champ-count')).toContainText(`${expected} published round records`);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    }
    await page.getByLabel('Championship',{exact:true}).selectOption('piaa');
    await page.getByLabel('Championship division').selectOption('3A Small Varsity');
    await page.getByLabel('Find a championship team').fill('Cumberland Valley');
    await expect(page.locator('[data-champ-row]')).toHaveCount(1);
    const original=page.getByRole('button',{name:'See Cumberland Valley High School progression in 3A Small Varsity',exact:true});
    await original.focus();await page.keyboard.press('Enter');
    await expect(page.locator('#champ-progression-title')).toBeFocused();
    await expect(page.locator('#champ-progression')).toContainText('84.70');
    await expect(page.locator('#champ-progression')).toContainText('90.00');
    await expect(page.locator('#champ-progression')).toContainText('No safely linked record');
    await expect(page.locator('#champ-progression')).toContainText('a team may advance directly to Finals');
    await expect(page.locator('#champ-progression [data-champ-stage]')).toHaveCount(2);
    const href=await page.locator('#champ-progression a').first().getAttribute('href');
    expect(href).toMatch(/^https:\/\/www.piaa.org\/.*#page=1$/);
    const hash=await page.evaluate(()=>location.hash);
    await page.getByRole('button',{name:'Back to standings',exact:true}).click();
    await expect(original).toBeFocused();await expect(page.locator('#champ-progression')).toBeHidden();
    await page.goto('/'+hash);await expect(page.locator('#championship-content')).toBeVisible();await expect(page.locator('#champ-progression')).toBeVisible();
    await page.locator('#regional-scope').click();
    await expect(page.locator('#regional-results')).toBeVisible();await expect(page.locator('#championship-results')).toBeHidden();
    await expect(page.getByLabel('Squad size',{exact:true})).toHaveValue('small');
    await page.goBack();await expect(page.locator('#championship-content')).toBeVisible();
    await page.locator('#champ-coverage').evaluate(element=>element.open=true);
    await expect(page.locator('#champ-coverage-content')).toContainText('17 complete round/group tables');
    expect(errors).toEqual([]);
  });
}
test('missing or incomplete separate archive fails visibly; regionals and CV remain usable; retry loads',async({page})=>{
  let blocked=true;
  await page.route('**/data/championship-results-2026.json',route=>blocked?route.fulfill({status:503,body:'unavailable'}):route.fulfill({json:archive}));
  await page.goto('/#championships');
  await expect(page.locator('#championship-status')).toHaveAttribute('role','alert');
  await expect(page.locator('#championship-status')).toContainText('HTTP 503');
  await expect(page.locator('#championship-content')).toBeHidden();
  await page.locator('#regional-scope').click();await expect(page.locator('#regional-results')).toBeVisible();
  await page.getByRole('tab',{name:'CV',exact:true}).click();await expect(page.locator('[data-cv-placement]')).toHaveCount(6);
  await page.goto('/#championships');await expect(page.locator('#championship-status')).toContainText('HTTP 503');
  blocked=false;await page.locator('#championship-retry').click();await expect(page.locator('#championship-content')).toBeVisible();
});
test('only the separate validated JSON supplies championship rendering, without touching CV sources',async({page})=>{
  const changed=structuredClone(archive);changed.rows[0].score=71.1234;
  model.validate(changed);const disk=fs.readFileSync(require.resolve('../data/championships-2026.json'));
  await page.route('**/data/championship-results-2026.json',route=>route.fulfill({json:changed}));
  await ready(page);
  await page.getByLabel('Find a championship team').fill(changed.rows[0].program);
  await expect(page.locator(`[data-champ-row="${changed.rows[0].id}"]`)).toContainText('71.1234');
  expect(fs.readFileSync(require.resolve('../data/championships-2026.json')).equals(disk)).toBeTruthy();
});
test('championship screenshot batch',async({page})=>{
  test.skip(!process.env.CHAMP_SCREENSHOTS,'Explicit bounded screenshot batch');
  fs.mkdirSync(process.env.CHAMP_SCREENSHOTS,{recursive:true});
  for(const width of [320,1440]){
    await page.setViewportSize({width,height:1000});
    await ready(page,'?event=nationals-di&division=Small+Varsity+D1&q=Cumberland+Valley');
    await page.locator('[data-champ-progress]').first().click();
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:process.env.CHAMP_SCREENSHOTS+`/championship-${width}.png`,fullPage:true});
  }
});
