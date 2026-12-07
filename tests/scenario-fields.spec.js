const {test,expect}=require('@playwright/test');
const outlook=require('../scripts/outlook.js');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');
const rows=result=>['ranked','review','unranked','excluded'].flatMap(group=>result[group]);
const precision=value=>value===null?'Unranked':value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:20});
const simulate=(segment,method='regional',model=data,history=audit)=>outlook.simulate(model,history,method,segment);

test('each actual championship baseline is complete and never imports another routine or championship Finals',()=>{
  const before=JSON.stringify({data,audit});
  for(const segment of ['traditional','gameday','states']){
    const division=segment==='traditional'?'Small Varsity D1':segment==='gameday'?'Small Varsity D1 Game Day':'3A Small Varsity';
    const source=segment==='states'?audit.piaa:audit.nationals;
    const finals=source.filter(row=>row.division===division&&outlook.depth(row.round)===3);
    for(const method of ['regional','highest']){
      const result=simulate(segment,method),all=rows(result);
      expect(result.baselineCount).toBe(segment==='traditional'?24:13);
      expect(all.filter(row=>row.baseline)).toHaveLength(finals.length);
      for(const final of finals)
        expect(all.filter(record=>record.baseline&&record.priorHistory.some(row=>row.id===final.id&&row.source===final.source))).toHaveLength(1);
      for(const record of all){
        if(record.scoreCandidates.finals){
          const row=record.scoreCandidates.finals.row;
          expect(source).toContain(row);
          expect(row.round).toMatch(/^Finals$/);
          expect(outlook.category(row.division).routine).toBe(outlook.segments[segment].routine);
        }
        if(record.scoreCandidates.regional){
          for(const row of record.scoreCandidates.regional.rows)
            expect(outlook.category(row.division).routine).toBe(outlook.segments[segment].routine);
          expect(record.scoreCandidates.regional.label).toBe('Performance score');
        }
      }
    }
  }
  expect(JSON.stringify({data,audit})).toBe(before);
});
test('CV Game Day uses 86.50 regional without mistaking last year Super semi-final for Finals',()=>{
  for(const method of ['regional','highest']){
    const cv=simulate('gameday',method).ranked.find(row=>row.id==='varsity:28567');
    expect(cv).toMatchObject({incoming:true,score:86.5,scoreCandidates:{finals:null},scoreSource:{kind:'regional',row:{division:'Small Varsity Game Day'}}});
    expect(cv.priorHistory.every(row=>row.round!=='Finals')).toBeTruthy();
    const changed=structuredClone(data);
    [...changed.rows,...changed.planning.rows].filter(row=>row.schoolId===cv.id&&outlook.category(row.division).routine==='Game Day')
      .forEach(row=>row.performance=null);
    expect(simulate('gameday',method,changed).unranked.find(row=>row.id===cv.id)).toMatchObject({score:null,scoreSource:null});
  }
});
test('CV States preserves different score types and methods: regional 89.35 versus actual PIAA Total 90',()=>{
  const regional=simulate('states').ranked.find(row=>row.id==='varsity:28567');
  const highest=simulate('states','highest').ranked.find(row=>row.id==='varsity:28567');
  expect(regional).toMatchObject({score:89.35,scoreSource:{kind:'regional',label:'Performance score'}});
  expect(highest).toMatchObject({score:90,scoreSource:{kind:'finals',label:'Total',row:{event:'PIAA States',division:'3A Small Varsity',round:'Finals'}}});
  expect(highest.scoreSource.row.source).toContain('piaa.org');
  expect(regional.rank).not.toBe(highest.rank);
  const changed=structuredClone(data);
  changed.schools.find(row=>row.id===regional.id).piaa={status:'official',classification:'2A'};
  expect(simulate('states','highest',changed).excluded.some(row=>row.id===regional.id)).toBeTruthy();
  expect(simulate('traditional','regional',changed).ranked.find(row=>row.id===regional.id).score).toBe(89.35);
});
test('Game Day and States retain manual/assumed eligibility, unresolved categories and actual absent-Finals baselines',()=>{
  for(const method of ['regional','highest']){
    const gameday=simulate('gameday',method);
    expect(gameday.review.find(row=>row.id==='varsity:26753')).toBeDefined();
    expect(gameday.review.find(row=>row.id==='varsity:76648')).toBeDefined();
    expect(gameday.excluded.some(row=>row.manualOverride?.team==='Owasso High School')).toBeFalsy();
    expect(gameday.ranked.find(row=>row.id==='prior:eastmeadow')).toMatchObject({
      baseline:true,score:87.1,school:null,categoryAssumption:{provenance:'user-assumed'},scoreSource:{kind:'finals'}});
    const states=simulate('states',method);
    expect(states.ranked.find(row=>row.id==='varsity:119054')).toMatchObject({manualOverride:{classification:'3A'},school:{uca:{division:'DII'}}});
    for(const id of ['31799','45195','57120'])
      expect(states.excluded.find(row=>row.id==='varsity:'+id)).toMatchObject({exclusionBasis:'planning-class',planningClass:{provenance:'user-assumed',classification:'2A'}});
    expect(states.ranked.find(row=>row.id==='prior:centraldauphineast')).toMatchObject({score:83.1,scoreSource:{label:'Total'}});
  }
  const changed=structuredClone(data);
  changed.schools.find(row=>row.id==='varsity:119054').piaa={status:'official',classification:'2A'};
  expect(simulate('states','highest',changed).review.find(row=>row.id==='varsity:119054')).toMatchObject({manualConflict:true});
});
test('new fields preserve zero, candidate ties, ordering and exact regional/Finals source selection',()=>{
  for(const segment of ['gameday','states']){
    for(const [regional,finals,first,highest,kind] of [[0,90,0,90,'finals'],[95,90,95,95,'regional'],[90,90,90,90,'regional'],[null,0,0,0,'finals'],[95,null,95,95,'regional'],[null,null,null,null,undefined]]){
      const changed=structuredClone(data),history=structuredClone(audit);
      const id=segment==='gameday'?'varsity:43247':'varsity:28567';
      const team=segment==='gameday'?'Fossil Ridge High School':'Cumberland Valley High School';
      const old=segment==='states'?history.piaa:history.nationals;
      old.filter(row=>row.team===team&&outlook.category(row.division).routine===outlook.segments[segment].routine&&row.round==='Finals')
        .forEach(row=>row.score=finals);
      [...changed.rows,...changed.planning.rows].filter(row=>row.schoolId===id&&outlook.category(row.division).routine===outlook.segments[segment].routine)
        .forEach(row=>row.performance=regional);
      const a=rows(simulate(segment,'regional',changed,history)).find(row=>row.id===id);
      const b=rows(simulate(segment,'highest',changed,history)).find(row=>row.id===id);
      expect(a.score).toBe(first);
      expect(b.score).toBe(highest);
      expect(b.scoreSource?.kind).toBe(kind);
      expect(b.candidateTie).toBe(regional!==null&&finals!==null&&regional===finals);
    }
  }
  expect(()=>simulate('other')).toThrow('Unknown simulation field');
});
for(const width of [320,1440]){
  test(`all scenario competitions render exact model groups/scores, warnings and source labels at ${width}px`,async({page})=>{
    const errors=[];page.on('pageerror',error=>errors.push(String(error)));
    await page.setViewportSize({width,height:850});
    await page.goto('/#simulation');
    await expect(page.locator('#data-status')).toBeHidden();
    const field=page.getByLabel('Scenario competition'),method=page.getByLabel('Scoring method');
    await expect(field.locator('option')).toHaveCount(3);
    for(const segment of ['traditional','gameday','states']){
      await field.focus();
      await field.selectOption(segment);
      await expect(field).toBeFocused();
      await expect(page.locator('#outlook-context')).toContainText(segment==='traditional'?'Traditional Small DI':outlook.segments[segment].label);
      for(const strategy of ['regional','highest']){
        await method.focus();
        await method.selectOption(strategy);
        await expect(method).toBeFocused();
        const expected=simulate(segment,strategy);
        for(const group of ['ranked','review','unranked','excluded']){
          const actual=await page.locator(`#simulation-${group} [data-simulation-school]`).evaluateAll(elements=>elements.map(element=>({
            id:element.dataset.simulationSchool,rank:element.querySelector('.simulation-rank').firstChild.textContent,
            score:element.querySelector('.simulation-score').textContent
          })));
          expect(actual).toEqual(expected[group].map(row=>({id:row.id,rank:String(row.rank??'—'),score:precision(row.score)})));
        }
        await expect(page.locator('#simulation-warning')).toBeVisible();
        if(segment==='states')await expect(page.locator('#simulation-warning')).toContainText('not normalized, converted or a predicted PIAA Total');
        if(segment==='gameday')await expect(page.locator('#simulation-warning')).toContainText('Only Game Day routine evidence');
      }
    }
    const cv=page.locator('[data-simulation-school="varsity:28567"]');
    await cv.locator('summary').click();
    await expect(cv).toContainText('Higher 2026 PIAA States Finals score');
    await expect(cv.getByRole('link',{name:'Published championship source ↗'}).first()).toHaveAttribute('href',audit.piaa.find(row=>row.team==='Cumberland Valley High School').source);
    await page.getByRole('button',{name:'How this works',exact:true}).click();
    await expect(page.locator('#info-content')).toContainText('UCA regional performance is not a predicted PIAA Total');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button',{name:'How this works',exact:true})).toBeFocused();
    await page.locator('#outlook-groups a').filter({hasText:'Review'}).click();
    expect(page.url()).toContain('field=states');
    expect(page.url()).toContain('method=highest');
    await expect(field).toHaveValue('states');
    await page.locator('#tab-results').click();
    await page.goBack();
    await expect(field).toHaveValue('states');
    await expect(method).toHaveValue('highest');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}
for(const [hash,segment] of [['#simulation?field=gameday','gameday'],['#simulation-review?field=states&method=highest','states'],['#scenario-excluded?field=gameday&method=highest','gameday'],['#simulation-review','traditional']]){
  test(`scenario deep link ${hash} preserves field, method and old links`,async({page})=>{
    await page.goto('/'+hash);
    await expect(page.locator('#data-status')).toBeHidden();
    await expect(page.getByLabel('Scenario competition')).toHaveValue(segment);
    await expect(page.getByLabel('Scoring method')).toHaveValue(hash.includes('highest')?'highest':'regional');
    await expect(page.locator('#simulation-warning')).toBeVisible();
  });
}
