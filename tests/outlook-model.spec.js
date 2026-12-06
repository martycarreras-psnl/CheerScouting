const {test,expect}=require('@playwright/test');
const outlook=require('../scripts/outlook.js');
const data=require('../data/scouting.json');
const audit=require('../data/championships-2026.json');

function sample(division,priorDivision='Medium Varsity D1'){
  const school=structuredClone(data.schools.find(s=>s.id==='varsity:28567'));
  school.name=school.identityName='Test School';
  const prior={...audit.nationals[0],id:'prior',team:'Test School',division:priorDivision,round:'Finals',scoreLabel:'Event score',score:92.8};
  school.pastNationals={status:'name-match',rows:[prior]};
  school.pastPiaa={status:'name-match',rows:[]};
  const row={...data.rows.find(r=>r.schoolId===school.id),id:'current',division,schoolId:school.id};
  return {data:{...data,schools:[school],rows:[row],planning:{...data.planning,schools:[],rows:[]}},audit:{nationals:[prior],piaa:[]},school,prior,row};
}
const build=(fixture,segment='traditional')=>outlook.build(fixture.data,fixture.audit,segment);

test('actual observations support incoming/staying/outgoing; absence never proves departure',()=>{
  expect(build(sample('Small Varsity'))[0].group).toBe('Moving into Small');
  expect(build(sample('Small Varsity','Small Varsity D1'))[0].group).toBe('Staying in Small');
  expect(build(sample('Large Varsity','Small Varsity D1'))[0].group).toBe('Moving out of Small');
  const absent=sample('Small Varsity','Small Varsity D1');absent.data.rows=[];
  expect(build(absent)[0].group).toBe('Unconfirmed');
  absent.data.schools=[];
  expect(build(absent)[0].school).toBeNull();
});
test('possible identities and category conflicts stay unconfirmed; unambiguous 2026 class may be assumed',()=>{
  const possible=sample('Small Varsity');possible.school.pastNationals.status='possible';
  expect(build(possible)[0].group).toBe('Unconfirmed');
  const unknown=sample('Small Varsity');unknown.school.uca.division=null;
  expect(build(unknown)[0].group).toBe('Moving into Small');
  expect(build(unknown)[0].planningClass).toMatchObject({classification:'DI',provenance:'user-assumed'});
  unknown.prior.date='2025-02-01';
  expect(build(unknown)[0].group).toBe('Unconfirmed');
  const conflicting=sample('Small Varsity');conflicting.data.rows.push({...conflicting.row,id:'other',division:'Medium Varsity'});
  expect(build(conflicting)[0].reasons.join(' ')).toContain('Multiple regional');
  const prior=sample('Small Varsity');prior.audit.nationals.push({...prior.prior,id:'other',division:'Large Varsity D1'});
  expect(build(prior)[0].reasons.join(' ')).toContain('Multiple corresponding prior');
});
test('routine, coed and intermediate eligibility remain separate; enrollment moves are exact',()=>{
  expect(build(sample('Small Varsity Game Day','Medium Varsity D1 Game Day'))).toEqual([]);
  expect(build(sample('Small Varsity Coed Game Day','Small Varsity Coed D1 Game Day'),'gameday')).toEqual([]);
  expect(build(sample('Small Varsity Intermediate','Medium Varsity D1 Intermediate'))).toEqual([]);
  const changed=sample('Small Varsity Division II','Small Varsity D1');
  expect(build(changed)[0].group).toBe('Moving out of Small');
  expect(build(changed)[0].change).toContain('Division II');
  expect(build(changed)[0].changes).toContain('Nationals enrollment class: DI → DII');
});
test('deepest round keeps ties and published score labels, not the highest score',()=>{
  const fixture=sample('Small Varsity','Small Varsity D1');
  fixture.prior.tie=true;fixture.prior.rank='6';fixture.prior.score=87.6;
  fixture.audit.nationals.push({...fixture.prior,id:'semi',round:'Semi-Finals Group A',score:99});
  const result=build(fixture)[0];
  expect(result.prior).toHaveLength(1);
  expect(result.prior[0]).toMatchObject({rank:'6',tie:true,score:87.6,scoreLabel:'Event score'});
  expect(result.priorHistory).toHaveLength(2);
});
test('latest event and deepest current round are shown with complete observed history',()=>{
  const fixture=sample('Small Varsity','Small Varsity D1');
  const later={...fixture.data.events[0],id:'later',date:'2026-12-04',endDate:'2026-12-04'};
  fixture.data.events=[...fixture.data.events,later];
  fixture.data.rows.push({...fixture.row,id:'later-prelim',eventId:'later',round:'Prelims',performance:99},
    {...fixture.row,id:'later-final',eventId:'later',round:'Finals',performance:80});
  const result=build(fixture)[0];
  expect(result.current.map(row=>row.id)).toEqual(['later-final']);
  expect(result.currentHistory).toHaveLength(3);
});
test('States uses supported current official class; missing Finals is not an incoming competitor',()=>{
  const fixture=sample('Small Varsity');
  fixture.audit.piaa=[{...fixture.prior,division:'2A Small'}];
  fixture.school.pastPiaa.rows=fixture.audit.piaa;
  expect(build(fixture,'states')[0].group).toBe('Moving into Small');
  fixture.audit.piaa=[];fixture.school.pastPiaa.rows=[];
  const result=build(fixture,'states')[0];
  expect(result.group).toBe('Unconfirmed');
  expect(result.reasons.join(' ')).toContain('Prior Finals record not found');
  fixture.school.piaa.status='unresolved';
  expect(build(fixture,'states')[0].reasons.join(' ')).toContain('official current PIAA class');
});
test('CV reference preserves all three projections and exact prior score meanings',()=>{
  const fixture=structuredClone(data);
  const historicalEvents=new Set(fixture.events.filter(event=>event.date<='2026-12-05').map(event=>event.id));
  fixture.rows=fixture.rows.filter(row=>historicalEvents.has(row.eventId));
  fixture.planning.rows=fixture.planning.rows.filter(row=>historicalEvents.has(row.eventId));
  fixture.schools.find(school=>school.id==='varsity:28567').uca.division='DI';
  const traditional=outlook.build(fixture,audit,'traditional').find(r=>r.id==='varsity:28567');
  const gameday=outlook.build(fixture,audit,'gameday').find(r=>r.id==='varsity:28567');
  const states=outlook.build(fixture,audit,'states').find(r=>r.id==='varsity:28567');
  expect(traditional.group).toBe('Staying in Small');
  expect(traditional.prior[0]).toMatchObject({rank:'6',tie:true,score:87.6,scoreLabel:'Event score'});
  expect(traditional.current[0]).toMatchObject({raw:90.1,deductions:0.75,performance:89.35});
  expect(gameday.group).toBe('Moving into Small');
  expect(gameday.changes).toContain('Squad size: Super → Small');
  expect(gameday.prior[0]).toMatchObject({division:'Super Varsity D1 Game Day',rank:'22',score:83,scoreLabel:'Performance score'});
  expect(states.group).toBe('Staying in Small');
  expect(states.prior[0]).toMatchObject({rank:'3',score:90,scoreLabel:'Total'});
  expect(states.projection).toContain('not a new States score');
});
