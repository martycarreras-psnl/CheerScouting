const {test,expect}=require('@playwright/test');
const outlook=require('../scripts/outlook.js');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');

function fixture(priorDivision='Small Varsity D1',currentDivision='Small Varsity',performance=89){
  const prior={id:'final',team:'Alpha High School',division:priorDivision,round:'Finals',score:87.6,scoreLabel:'Event score',source:'https://example.com/nationals'};
  const school={id:'varsity:1',name:'Alpha High School',identityName:'Alpha High School',identityStatus:'directory',
    uca:{division:'DI'},pastNationals:{status:'name-match',rows:[prior]}};
  const row={id:'current',schoolId:school.id,eventId:'early',team:school.name,division:currentDivision,round:'Finals',
    performance,raw:99,source:'https://example.com/regional'};
  return {data:{schools:[school],rows:[row],events:[{id:'early',date:'2026-11-01'},{id:'late',date:'2026-12-01'}],
    planning:{schools:[],rows:[]}},audit:{nationals:[prior]},school,row,prior};
}
const simulate=f=>outlook.simulate(f.data,f.audit);

test('complete actual Small DI Finals baseline includes CV and preserves inputs',()=>{
  const before=JSON.stringify({data,audit}),result=outlook.simulate(data,audit);
  const finals=audit.nationals.filter(row=>row.division==='Small Varsity D1'&&outlook.depth(row.round)===3);
  const baseline=[...result.ranked,...result.review,...result.unranked,...result.excluded].filter(row=>row.baseline);
  expect(baseline).toHaveLength(finals.length);
  for(const final of finals)expect(baseline.some(record=>record.priorHistory.some(row=>row.id===final.id&&row.source===final.source))).toBeTruthy();
  for(const record of baseline){
    if(record.currentHistory.length===0&&!record.manualOverride)expect(result.ranked).toContain(record);
    if(result.ranked.includes(record)&&record.scoreSource.kind==='finals'){
      const final=finals.find(row=>record.priorHistory.some(prior=>prior.source===row.source&&prior.id===row.id));
      expect(record.score).toBe(final.score);
      expect(record.scoreSource.row).toBe(final);
      expect(record.scoreSource.label).toBe(final.scoreLabel);
    }
    if(result.review.includes(record))expect(record.status).toContain('Possible departure');
  }
  for(const name of ['Bartram Trail High School']){
    expect(result.ranked.find(record=>record.name===name).scoreSource.kind).toBe('finals');
  }
  for(const name of ['Jefferson High School','Springfield High School','Oak Grove High School']){
    expect(result.ranked.find(record=>record.name===name).scoreSource.kind).toBe('regional');
    expect(result.ranked.find(record=>record.name===name).manualOverride.provenance).toBe('user-confirmed');
  }
  expect(result.ranked.some(row=>row.id==='varsity:28567')).toBeTruthy();
  expect(JSON.stringify({data,audit})).toBe(before);
});
test('highest relevant performance is selected, not latest, raw, another routine or coed score',()=>{
  const f=fixture(undefined,undefined,89.1234);
  f.data.rows.push({...f.row,id:'later',eventId:'late',performance:80,raw:100},
    {...f.row,id:'game',division:'Small Varsity Game Day',performance:100});
  const row=simulate(f).ranked[0];
  expect(row.score).toBe(89.1234);
  expect(row.scoreSource).toMatchObject({kind:'regional',label:'Performance score',row:{id:'current'}});
  f.data.rows=[{...f.row,division:'Small Varsity Coed',performance:100}];
  expect(simulate(f).ranked).toEqual([]);
});
test('absent regional data retains baseline Finals fallback with actual published type',()=>{
  const f=fixture();f.data.rows=[];
  const row=simulate(f).ranked[0];
  expect(row).toMatchObject({baseline:true,score:87.6,scoreSource:{kind:'finals',label:'Event score'}});
  expect(row.status).toContain('unconfirmed');
  f.data.schools=[];
  expect(simulate(f).ranked[0].score).toBe(87.6);
  f.data.schools=[f.school];f.data.rows=[{...f.row,division:'Small Varsity Game Day',performance:100}];
  expect(simulate(f).ranked[0].score).toBe(87.6);
});
test('actual supported departures excluded, while ambiguous identity and categories require review',()=>{
  const departed=fixture(undefined,'Large Varsity');
  expect(simulate(departed).excluded).toHaveLength(1);
  expect(simulate(departed).ranked).toEqual([]);
  const possible=fixture();possible.school.pastNationals.status='possible';
  expect(simulate(possible).ranked[0]).toMatchObject({score:87.6,scoreSource:{kind:'finals'}});
  expect(simulate(possible).ranked[0].status).toContain('unconfirmed');
  const unknown=fixture();unknown.school.uca.division=null;
  expect(simulate(unknown).ranked[0]).toMatchObject({score:87.6,scoreSource:{kind:'finals'}});
  const possibleDeparture=fixture(undefined,'Large Varsity');possibleDeparture.school.pastNationals.status='possible';
  expect(simulate(possibleDeparture).review[0].status).toContain('Possible departure');
  expect(simulate(possibleDeparture).ranked).toEqual([]);
  const conflict=fixture();conflict.data.rows.push({...conflict.row,id:'medium',division:'Medium Varsity'});
  expect(simulate(conflict).review).toHaveLength(1);
  const duplicate=fixture();
  duplicate.data.schools.push({...duplicate.school,id:'varsity:2'});
  duplicate.data.rows.push({...duplicate.row,id:'duplicate',schoolId:'varsity:2',division:'Small Varsity D1',performance:99});
  const result=simulate(duplicate);
  expect(result.ranked).toHaveLength(1);
  expect(result.ranked[0].candidatePrograms).toHaveLength(2);
  expect(result.ranked[0].scoreSource.kind).toBe('finals');
  expect(result.ranked[0].score).toBe(87.6);
  duplicate.data.rows[1].division='Large Varsity';
  expect(simulate(duplicate).ranked).toEqual([]);
  expect(simulate(duplicate).review).toHaveLength(1);
});
test('supported incoming mover is marked; only real Finals can provide its fallback',()=>{
  const f=fixture('Medium Varsity D1');
  expect(simulate(f).ranked[0]).toMatchObject({baseline:false,incoming:true,score:89});
  f.row.performance=null;f.prior.scoreLabel='Performance score';
  expect(simulate(f).ranked[0]).toMatchObject({incoming:true,score:87.6,scoreSource:{kind:'finals',label:'Performance score'}});
  f.prior.round='Semi-Finals';
  expect(simulate(f).ranked).toEqual([]);
  expect(simulate(f).unranked[0].score).toBeNull();
  f.prior.round='Finals';f.prior.score=null;
  expect(simulate(f).unranked[0].scoreSource).toBeNull();
  f.row.performance=0;
  expect(simulate(f).ranked[0].score).toBe(0);
});
test('DI, coed and Game Day cannot create a confirmed incoming Traditional Small DI entrant',()=>{
  for(const division of ['Small Varsity Division II','Small Varsity Coed','Small Varsity Game Day']){
    expect(simulate(fixture('Medium Varsity D1',division)).ranked).toEqual([]);
  }
  const unknown=fixture('Medium Varsity D1');unknown.school.uca.division=null;
  expect(simulate(unknown).ranked).toEqual([]);
  expect(simulate(unknown).review).toHaveLength(1);
  const prior=fixture('Medium Varsity D1');prior.audit.nationals.push({...prior.prior,id:'other',division:'Large Varsity D1'});
  expect(simulate(prior).ranked).toEqual([]);
});
test('ties use competition ranks without rounding or an invented numeric tie breaker',()=>{
  const f=fixture();
  for(const [id,score] of [['2',89],['3',88.9999]]){
    const prior={...f.prior,id:'final'+id,team:'School '+id};
    f.audit.nationals.push(prior);
    f.data.schools.push({...f.school,id:'varsity:'+id,name:prior.team,identityName:prior.team,pastNationals:{status:'name-match',rows:[prior]}});
    f.data.rows.push({...f.row,id:'current'+id,schoolId:'varsity:'+id,performance:score});
  }
  expect(simulate(f).ranked.map(row=>[row.score,row.rank,row.tie])).toEqual([[89,1,true],[89,1,true],[88.9999,3,false]]);
});
test('scoring methods select regional first or highest candidate with missing, zero and equal values',()=>{
  for(const [regional,finals,first,highest,kind] of [
    [80,90,80,90,'finals'],[95,90,95,95,'regional'],
    [null,90,90,90,'finals'],[95,null,95,95,'regional'],
    [0,90,0,90,'finals'],[null,0,0,0,'finals'],
    [0,0,0,0,'regional'],[90,90,90,90,'regional'],
    [null,null,null,null,undefined],
  ]){
    const f=fixture(undefined,undefined,regional);f.prior.score=finals;
    const get=method=>{const result=outlook.simulate(f.data,f.audit,method);return [...result.ranked,...result.unranked][0];};
    expect(get('regional').score).toBe(first);
    expect(get('highest').score).toBe(highest);
    expect(get('highest').scoreSource?.kind).toBe(kind);
    expect(get('highest').candidateTie).toBe(regional!==null&&finals!==null&&regional===finals);
  }
  const f=fixture(undefined,undefined,80);f.prior.round='Semi-Finals';
  const returning=outlook.simulate(f.data,f.audit,'highest').ranked[0];
  expect(returning).toMatchObject({score:80,scoreSource:{kind:'regional'}});
  expect(returning.scoreCandidates.finals).toBeNull();
  const incoming=fixture('Medium Varsity D1',undefined,null);incoming.prior.round='Semi-Finals';
  expect(outlook.simulate(incoming.data,incoming.audit,'highest').unranked[0].scoreCandidates.finals).toBeNull();
  expect(()=>outlook.simulate(data,audit,'invalid')).toThrow('Unknown simulation scoring method');
});
test('both methods preserve field safeguards, manual exclusions, precision and competition ties',()=>{
  const before=JSON.stringify({data,audit});
  const first=outlook.simulate(data,audit),highest=outlook.simulate(data,audit,'highest');
  for(const group of ['review','excluded','unranked']){
    expect(highest[group].map(row=>row.id).sort()).toEqual(first[group].map(row=>row.id).sort());
  }
  expect(highest.excluded.find(row=>row.name==='Owasso High School').manualOverride.division).toBe('Small Varsity Coed');
  const f=fixture(undefined,undefined,80.1234);f.prior.score=90.1234;
  const secondPrior={...f.prior,id:'second',team:'Beta High School'};
  f.audit.nationals.push(secondPrior);
  f.data.schools.push({...f.school,id:'varsity:2',name:secondPrior.team,identityName:secondPrior.team,pastNationals:{status:'name-match',rows:[secondPrior]}});
  f.data.rows.push({...f.row,id:'second-current',schoolId:'varsity:2',performance:90.1234});
  expect(outlook.simulate(f.data,f.audit).ranked.map(row=>row.name)).toEqual(['Beta High School','Alpha High School']);
  expect(outlook.simulate(f.data,f.audit,'highest').ranked.map(row=>[row.score,row.rank,row.tie])).toEqual([[90.1234,1,true],[90.1234,1,true]]);
  f.data.rows.push({...f.row,id:'conflict',division:'Large Varsity'});
  expect(outlook.simulate(f.data,f.audit,'highest').review.some(row=>row.id===f.school.id)).toBeTruthy();
  expect(JSON.stringify({data,audit})).toBe(before);
});
