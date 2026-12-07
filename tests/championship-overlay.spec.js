const {test,expect}=require('@playwright/test');
const model=require('../scripts/championships.js');
const data=require('../data/championship-results-2026.json');
const fs=require('node:fs');
test('all actual Nationals division observations are included once in source-scoped Finals-ordered tracks',()=>{
  for(const event of data.events.filter(event=>event.id.startsWith('nationals-'))){
    for(const division of new Set(data.rows.filter(row=>row.eventId===event.id).map(row=>row.division))){
      const tracks=model.overlay(data,event.id,division);
      const actual=tracks.flatMap(track=>track.points.filter(Boolean).map(point=>point.id)).sort();
      expect(actual).toEqual(data.rows.filter(row=>row.eventId===event.id&&row.division===division).map(row=>row.id).sort());
      const finalists=tracks.filter(track=>track.finalsRank!==null);
      expect(finalists.map(track=>Number(track.finalsRank))).toEqual(finalists.map(track=>Number(track.finalsRank)).sort((a,b)=>a-b));
      expect(tracks.slice(finalists.length).every(track=>track.finalsRank===null)).toBeTruthy();
    }
  }
});
test('ties, zero, absent scores, missing rounds, repeated groups and uncertain squad identities stay honest',()=>{
  const row=(id,program,round,score,rank='1',team='Squad',group='')=>({id,program,team,eventId:'nationals-di',division:'Small Varsity D1',round,group,score,rank});
  const rows=[row('a0','Alpha','Preliminaries',0),row('a2','Alpha','Finals',90,'1'),
    row('b1','Beta','Semi-Finals',null),row('b2','Beta','Finals',90,'1'),
    row('c0','Charlie','Preliminaries',82),row('d0','Duplicate','Preliminaries',80,'1','Squad','A'),
    row('d1','Duplicate','Preliminaries',81,'1','Squad','B'),row('d2','Duplicate','Finals',85,'3'),
    row('e0','Empty label','Preliminaries',88,'1',''),row('e1','Empty label','Semi-Finals',89,'1','One'),
    row('e2','Empty label','Finals',90,'4','Two')];
  const tracks=model.overlay({rows,inventories:[]},'nationals-di','Small Varsity D1');
  expect(tracks.slice(0,2).map(track=>[track.program,track.finalsRank])).toEqual([['Alpha','1'],['Beta','1']]);
  expect(tracks[0].points.map(point=>point?point.score:null)).toEqual([0,null,90]);
  expect(tracks[1].points[1].score).toBeNull();
  expect(tracks.filter(track=>track.program==='Duplicate').every(track=>track.ambiguous&&track.points.filter(Boolean).length===1)).toBeTruthy();
  expect(tracks.filter(track=>track.program==='Empty label').every(track=>track.points.filter(Boolean).length===1)).toBeTruthy();
  expect(tracks.flatMap(track=>track.points.filter(Boolean).map(point=>point.id)).sort()).toEqual(rows.map(row=>row.id).sort());
  expect(model.overlay({rows,inventories:[]},'piaa','3A Small Varsity')).toEqual([]);
});
for(const width of [320,1440]){
  test(`actual overlay selection, Finals ordering, source inspection and gaps at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:950});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/#championships?event=nationals-di&division=Small+Varsity+D1');
    await expect(page.locator('#champ-overlay svg')).toBeVisible();
    const tracks=model.overlay(data,'nationals-di','Small Varsity D1');
    await page.locator('#champ-team-picker summary').click();
    expect(await page.locator('.champ-team-options input').evaluateAll(elements=>elements.map(el=>el.value))).toEqual(tracks.map(track=>track.id));
    await expect(page.locator('#champ-overlay-selected')).toHaveText(`${tracks.length} of ${tracks.length}`);
    await page.locator('#champ-overlay-clear').click();await expect(page.locator('#champ-overlay svg')).toHaveCount(0);
    const cv=tracks.find(track=>track.program==='Cumberland Valley High School');
    const first=tracks[0];
    await page.locator(`.champ-team-options input[value="${cv.id}"]`).check();
    await page.locator(`.champ-team-options input[value="${first.id}"]`).check();
    await expect(page.locator('#champ-overlay-selected')).toHaveText(`2 of ${tracks.length}`);
    const expected=[first,cv].flatMap(track=>track.points.filter(point=>point&&point.score!==null));
    expect(await page.locator('[data-overlay-point]').evaluateAll(els=>els.map(el=>el.dataset.overlayPoint).sort())).toEqual(expected.map(row=>row.id).sort());
    const point=page.locator(`[data-overlay-point="${cv.points[0].id}"]`);
    await point.focus();await page.keyboard.press('Enter');
    await expect(page.locator('#champ-overlay-point')).toContainText('83.80');
    await expect(page.locator('#champ-overlay-point')).toContainText('Group C');
    await expect(page.locator('#champ-overlay-point a')).toHaveAttribute('href',cv.points[0].source);
    await page.getByLabel('Championship round').selectOption('Finals');
    await expect(page.locator('[data-overlay-point]')).toHaveCount(expected.length);
    await page.locator('#champ-overlay-all').click();await expect(page.locator('#champ-overlay-selected')).toHaveText(`${tracks.length} of ${tracks.length}`);
    await page.getByLabel('Championship division').selectOption('Large Varsity D1');
    const large=model.overlay(data,'nationals-di','Large Varsity D1');
    expect(large.every(track=>!track.points[0])).toBeTruthy();
    await expect(page.locator('#champ-overlay svg text').filter({hasText:'Preliminaries'})).toHaveCount(1);
    expect(await page.locator('[data-overlay-line]').count()).toBe(large.filter(track=>track.points[1]&&track.points[2]&&track.points[1].score!==null&&track.points[2].score!==null).length);
    await page.getByLabel('Championship',{exact:true}).selectOption('piaa');await expect(page.locator('#champ-overlay')).toBeHidden();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}
test('overlay screenshot batch',async({page})=>{
  test.skip(!process.env.OVERLAY_SCREENSHOTS,'Bounded screenshot review only');
  fs.mkdirSync(process.env.OVERLAY_SCREENSHOTS,{recursive:true});
  for(const width of [320,1440]){
    await page.setViewportSize({width,height:1000});
    await page.goto('/#championships?event=nationals-di&division=Small+Varsity+D1');
    await expect(page.locator('#champ-overlay svg')).toBeVisible();
    await page.locator('#champ-team-picker summary').click();
    await page.locator('#champ-overlay-clear').click();
    for(const input of await page.locator('.champ-team-options input').all())if((await input.locator('..').innerText()).includes('Cumberland Valley'))await input.check();
    await page.locator('.champ-team-options input').first().check();
    await page.locator('#champ-team-picker summary').click();
    await page.locator('#champ-overlay').screenshot({path:process.env.OVERLAY_SCREENSHOTS+`/overlay-${width}.png`});
  }
});
test('rendered zero stays a point and missing semi-final score breaks both line segments',async({page})=>{
  const changed=structuredClone(data);
  const cv=changed.rows.filter(row=>row.eventId==='nationals-di'&&row.division==='Small Varsity D1'&&row.program==='Cumberland Valley High School');
  cv.find(row=>row.round==='Preliminaries').score=0;
  cv.find(row=>row.round==='Semi-Finals').score=null;
  model.validate(changed);
  await page.route('**/data/championship-results-2026.json',route=>route.fulfill({json:changed}));
  await page.goto('/#championships?event=nationals-di&division=Small+Varsity+D1');
  await expect(page.locator('#champ-overlay svg')).toBeVisible();
  await page.locator('#champ-team-picker summary').click();
  await page.locator('#champ-overlay-clear').click();
  const track=model.overlay(changed,'nationals-di','Small Varsity D1').find(track=>track.program===cv[0].program);
  await page.locator(`.champ-team-options input[value="${track.id}"]`).check();
  await expect(page.locator('[data-overlay-point]')).toHaveCount(2);
  await expect(page.locator('[data-overlay-line]')).toHaveCount(0);
  await page.locator(`[data-overlay-point="${track.points[0].id}"]`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#champ-overlay-point')).toContainText('0.00');
  await page.locator('#champ-overlay-values summary').click();
  await expect(page.locator('#champ-overlay-legend')).toContainText('Semi-Finals: Event score —');
});
