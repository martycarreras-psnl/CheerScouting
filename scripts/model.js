(function (root) {
  'use strict';
  function validate(data, schema, audit) {
    function check(value, rule, path) {
      if (rule.$ref) return check(value, schema.$defs[rule.$ref.split('/').pop()], path);
      const fail = message => { throw new Error(`${path}: ${message}`); };
      if (rule.anyOf) {
        if (!rule.anyOf.some(branch => { try { check(value, branch, path); return true; } catch { return false; } })) fail('does not match any allowed shape');
        return;
      }
      if ('const' in rule && JSON.stringify(value) !== JSON.stringify(rule.const)) fail('unsupported value or contract version');
      if (rule.enum && !rule.enum.includes(value)) fail('invalid enum value');
      if (rule.type) {
        const types = Array.isArray(rule.type) ? rule.type : [rule.type];
        const matches = type => type === 'null' ? value === null : type === 'array' ? Array.isArray(value) :
          type === 'object' ? value !== null && typeof value === 'object' && !Array.isArray(value) :
          type === 'integer' ? Number.isInteger(value) : type === 'number' ? typeof value === 'number' && Number.isFinite(value) : typeof value === type;
        if (!types.some(matches)) fail(`expected ${types.join(' or ')}`);
      }
      if (typeof value === 'string') {
        if (rule.minLength && value.length < rule.minLength) fail('empty string');
        if (rule.pattern && !new RegExp(rule.pattern).test(value)) fail('invalid string');
        if (rule.format === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)) fail('invalid date');
        if (rule.format === 'date-time' && (!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value) || !Number.isFinite(Date.parse(value)))) fail('invalid timestamp');
      }
      if (typeof value === 'number' && rule.minimum !== undefined && value < rule.minimum) fail('below minimum');
      if (Array.isArray(value)) {
        if (rule.minItems !== undefined && value.length < rule.minItems) fail('too few items');
        if (rule.maxItems !== undefined && value.length > rule.maxItems) fail('too many items');
        if (rule.items) value.forEach((item, i) => check(item, rule.items, `${path}[${i}]`));
      } else if (value !== null && typeof value === 'object') {
        (rule.required || []).forEach(key => { if (!Object.hasOwn(value, key)) fail(`missing ${key}`); });
        Object.entries(value).forEach(([key, child]) => {
          const childRule = rule.properties?.[key] || (typeof rule.additionalProperties === 'object' ? rule.additionalProperties : null);
          if (childRule) check(child, childRule, `${path}.${key}`);
        });
      }
    }
    check(data, schema, 'dataset');
    if(audit){
      ['nationals','piaa'].forEach(kind=>{
        if(!Array.isArray(audit[kind])||audit[kind].length!==data.championshipResearch[kind+'Rows'])throw new Error('Incomplete fixed championship audit');
        audit[kind].forEach((row,index)=>check(row,schema.$defs.championshipRow,`audit.${kind}[${index}]`));
        if(new Set(audit[kind].map(row=>JSON.stringify([row.source,row.id]))).size!==audit[kind].length)throw new Error('Duplicate audit source/row identities');
      });
    }
    const require = (condition, message) => { if (!condition) throw new Error(message); };
    function same(a,b){
      if(a===b)return true;
      if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
      const keys=Object.keys(a);
      return keys.length===Object.keys(b).length&&keys.every(key=>Object.hasOwn(b,key)&&same(a[key],b[key]));
    }
    const auditRows = audit ? Object.fromEntries(['nationals','piaa'].map(kind => [kind,
      new Map(audit[kind].map(row => [JSON.stringify([row.source,row.id]),row]))])) : null;
    const map = (items, label) => {
      const result = new Map(items.map(item => [item.id, item]));
      require(result.size === items.length, `Duplicate ${label} IDs`);
      return result;
    };
    const events = map(data.events, 'event'), schools = map(data.schools, 'school');
    const planningEvents = map(data.planning.events, 'planning event');
    const allSchools = map([...data.schools, ...data.planning.schools], 'all school');
    const allRows = [...data.rows, ...data.planning.rows];
    map(allRows, 'row');
    require(Date.parse(data.planning.asOf) <= Date.parse(data.retrievedAt), 'Planning retrieval follows dataset retrieval');
    require(Date.parse(data.retrievedAt) >= Date.parse(data.asOf), 'Retrieval precedes snapshot');
    const easternDay = timestamp => new Intl.DateTimeFormat('en-CA', {timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date(timestamp));
    const checkpoint = data.resultsRefresh;
    require(Date.parse(checkpoint.checkedThrough) <= Date.parse(data.asOf), 'Results checkpoint follows snapshot');
    const pending = map(checkpoint.pendingEvents, 'pending event');
    pending.forEach(event => {
      require(!events.has(event.id), 'Complete event is also pending');
      require(/\bUCA\b/i.test(event.name) && /\bRegional\b/i.test(event.name), 'Out-of-scope pending title');
      require(event.date >= data.resultsRange.startDate && event.date <= data.resultsRange.endDate && event.endDate >= event.date && event.date <= easternDay(checkpoint.checkedThrough), 'Invalid pending date range');
      require(event.status === (event.endDate >= easternDay(checkpoint.checkedThrough) ? 'in-progress' : 'awaiting-results'), 'Stale pending availability');
    });
    const attempts = new Map(checkpoint.schoolAttempts.map(attempt => [attempt.schoolId, attempt]));
    require(attempts.size === checkpoint.schoolAttempts.length && attempts.size === schools.size, 'School research attempt count/identity mismatch');
    attempts.forEach((attempt, id) => {
      require(schools.has(id), 'Research attempt references unknown program');
      if (attempt.status === 'retained') require(attempt.attemptedAt === null, 'Retained evidence must not invent a research date');
      else {
        require(attempt.attemptedAt !== null && Date.parse(attempt.attemptedAt) <= Date.parse(data.retrievedAt), 'Research attempt follows retrieval');
        require((attempt.status === 'unresolved') === (schools.get(id).identityStatus === 'unresolved'), 'Research attempt identity status mismatch');
      }
    });
    const planningAttempts = new Map(data.planning.schoolAttempts.map(attempt => [attempt.schoolId, attempt]));
    require(planningAttempts.size === data.planning.schoolAttempts.length && planningAttempts.size === data.planning.schools.length, 'Planning research attempt count mismatch');
    data.planning.schools.forEach(school => {
      const attempt = planningAttempts.get(school.id);
      require(Boolean(attempt), 'Planning school lacks research attempt');
      require(attempt.status === 'retained' ? attempt.attemptedAt === null : attempt.attemptedAt !== null && Date.parse(attempt.attemptedAt) <= Date.parse(data.retrievedAt) && (attempt.status === 'unresolved') === (school.identityStatus === 'unresolved'), 'Invalid planning research attempt');
    });
    const planningCounts = new Map();
    const planningUsed = new Set();
    data.planning.rows.forEach(row => {
      require(planningEvents.has(row.eventId) && allSchools.has(row.schoolId), 'Dangling planning observation');
      require(row.schoolId === `varsity:${row.id.split('-').pop()}`, 'Planning program identity mismatch');
      require(/\bvarsity\b/i.test(row.division) && !/\bsmall\b|junior|recreational|recreation|non[\s-]*tumbling/i.test(row.division), 'Excluded or duplicated planning division');
      require(planningEvents.get(row.eventId).divisions.includes(row.division), 'Planning division absent from event');
      planningUsed.add(row.schoolId);
      planningCounts.set(row.eventId, (planningCounts.get(row.eventId) || 0) + 1);
    });
    data.planning.schools.forEach(school => require(planningUsed.has(school.id), 'Unreferenced planning school'));
    planningEvents.forEach(event => {
      const original = events.get(event.id);
      require(Boolean(original) && ['name', 'date', 'endDate', 'source'].every(key => original[key] === event[key]), 'Planning event differs from retained catalog identity');
      require(event.entries === original.entries + (planningCounts.get(event.id) || 0), 'Planning event count mismatch');
      require((event.status === 'collected') === (event.entries > 0), 'Planning event status mismatch');
      require(original.divisions.every(division => event.divisions.includes(division)), 'Retained Small division absent from planning coverage');
    });
    const planningPending = map(data.planning.pendingEvents, 'planning pending event');
    planningPending.forEach(event => {
      const original = events.get(event.id);
      require(Boolean(original) && ['name', 'date', 'endDate', 'source'].every(key => original[key] === event[key]) && !planningEvents.has(event.id) && event.date <= easternDay(data.planning.asOf), 'Invalid planning pending event');
      require(event.status === (event.endDate >= easternDay(data.planning.asOf) ? 'in-progress' : 'awaiting-results'), 'Stale planning pending availability');
    });
    const eventKey = event => JSON.stringify([event.name.toLowerCase().replace(/^\d{4}\s+/, '').replace(/[^a-z0-9]/g, ''), event.date]);
    const schedule = map(data.scheduleEvents, 'schedule event');
    require(data.scheduleResearch.pagesChecked === Math.ceil(data.scheduleResearch.sessionsChecked / 100), 'Schedule coverage page count mismatch');
    schedule.forEach(event => {
      require(/\bUCA\b/i.test(event.name) && /\bRegional\b/i.test(event.name), 'Out-of-scope schedule title');
      require(event.date >= data.scheduleResearch.startDate && event.date <= data.scheduleResearch.endDate && event.endDate >= event.date, 'Out-of-scope schedule dates');
      require(Date.parse(event.lastSeenAt) <= Date.parse(data.scheduleResearch.asOf), 'Schedule evidence follows snapshot');
      require(event.source.includes(`eventId=${event.id.split(':')[1]}`), 'Schedule source identity mismatch');
      const match = events.get(event.resultsEventId);
      if (match) {
        require(eventKey(event) === eventKey(match) && event.status === match.status && event.entries === match.entries && JSON.stringify(event.divisions) === JSON.stringify(match.divisions), 'Schedule/results evidence mismatch');
      } else {
        require(event.resultsEventId === null && event.entries === null && event.divisions === null, 'Unplayed or unmatched schedule must not imply zero entries/divisions');
        require(['scheduled', 'awaiting-results', 'no-longer-listed'].includes(event.status), 'Missing schedule result reference');
        const statusDay = easternDay(Date.parse(checkpoint.checkedThrough) > Date.parse(data.scheduleResearch.asOf) ? checkpoint.checkedThrough : data.scheduleResearch.asOf);
        if (event.status !== 'no-longer-listed') require(event.status === (event.endDate >= statusDay ? 'scheduled' : 'awaiting-results'), 'Stale scheduled event state');
      }
    });
    const counts = new Map(), used = new Set();
    data.events.forEach(event => {
      require(/\bUCA\b/i.test(event.name) && /\bRegional\b/i.test(event.name), 'Out-of-scope event title');
      require(event.date >= data.resultsRange.startDate && event.date <= data.resultsRange.endDate, 'Out-of-scope date');
      const easternDate = easternDay(data.asOf);
      require(event.date <= easternDate && event.endDate >= event.date, 'Invalid event date range');
    });
    data.rows.forEach(row => {
      require(events.has(row.eventId) && schools.has(row.schoolId), 'Dangling event or school reference');
      require(row.schoolId === `varsity:${row.id.split('-').pop()}`, 'Row program ID does not match schoolId');
      require(/small/i.test(row.division) && /varsity/i.test(row.division) && !/junior|non[\s-]*tumbling/i.test(row.division), 'Excluded division');
      require(events.get(row.eventId).divisions.includes(row.division), 'Division absent from event');
      counts.set(row.eventId, (counts.get(row.eventId) || 0) + 1);
      used.add(row.schoolId);
    });
    data.events.forEach(event => require(event.entries === (counts.get(event.id) || 0) && (event.status === 'collected') === (event.entries > 0), 'Event count/status mismatch'));
    require(used.size === schools.size, 'School model contains unreferenced records');
    allSchools.forEach(school => {
      require(school.id === `varsity:${school.varsityId}`, 'School identity mismatch');
      if (school.identityStatus !== 'unresolved') require(Boolean(school.identitySource && school.identityName && school.state && school.city), 'Supported identity lacks evidence');
      if (school.identityStatus === 'user-provided') require(Boolean(school.identityEvidence?.source && school.identityEvidence?.basis), 'Explicit school identity lacks provenance');
      if (school.piaa.status === 'official') {
        require(school.state === 'PA' && Boolean(school.piaa.source && school.piaa.schoolSource && school.piaa.season), 'Official PIAA lacks PA identity/citation');
        require(school.piaa.femaleEnrollment >= 1 && school.piaa.classification === (school.piaa.femaleEnrollment >= 311 ? '3A' : '2A'), 'PIAA threshold mismatch');
      }
      const reports = allRows.filter(row => row.schoolId === school.id).flatMap(row => {
        const match = row.division.match(/\bDivision (II|I)\b/);
        return match ? [{division: `D${match[1]}`, label: row.division, source: row.source}] : [];
      });
      const unique = values => [...new Set(values.map(value => JSON.stringify(value)))].sort();
      require(JSON.stringify(unique(reports)) === JSON.stringify(unique(school.uca.reported)), 'UCA regional evidence is stale');
      const divisions = [...new Set(reports.map(report => report.division))], estimate = school.uca.estimatedDivision;
      const basis = divisions.length === 1 ? 'regional' : divisions.length ? 'conflict' : estimate ? 'estimate' : 'unknown';
      require(school.uca.basis === basis && school.uca.division === (divisions.length === 1 ? divisions[0] : divisions.length ? null : estimate), 'UCA designation mismatch');
      require(school.uca.review === (divisions.length > 1 || Boolean(estimate && divisions.length && !divisions.includes(estimate))), 'UCA review mismatch');
      if (estimate) require(school.enrollment?.complete && school.enrollment.total >= 1 && estimate === (school.enrollment.total >= 1400 ? 'DI' : 'DII'), 'UCA estimate threshold mismatch');
      [school.pastNationals, school.pastPiaa].filter(Boolean).forEach(match => {
        require((match.status === 'not-found') === (match.rows.length === 0), 'Championship match status mismatch');
        require(new Set(match.rows.map(row => JSON.stringify([row.source, row.id]))).size === match.rows.length, 'Duplicate championship source/row identities');
      });
      if(audit){
        ['nationals','piaa'].forEach(kind=>{
          (school[kind==='piaa'?'pastPiaa':'pastNationals']?.rows||[]).forEach(row=>{
            const original=auditRows[kind].get(JSON.stringify([row.source,row.id]));
            require(Boolean(original)&&same(original,row), 'Attached championship row differs from fixed audit');
          });
        });
      }
      if (school.pastNationals.status === 'name-match') require(school.identityStatus !== 'unresolved', 'Unresolved Nationals identity claimed as supported');
      if (school.pastPiaa?.status === 'name-match') require(school.state === 'PA' && school.identityStatus !== 'unresolved', 'PIAA match requires supported PA identity');
    });
    const stats = {
      programs: schools.size, matched: data.schools.filter(s => s.identityStatus !== 'unresolved').length,
      unresolvedIdentity: data.schools.filter(s => s.identityStatus === 'unresolved').length,
      reportedUca: data.schools.filter(s => s.uca.basis === 'regional').length,
      estimatedUca: data.schools.filter(s => s.uca.basis === 'estimate').length,
      officialPiaa: data.schools.filter(s => s.piaa.status === 'official').length,
      reviewUca: data.schools.filter(s => s.uca.review).length
    };
    Object.entries(stats).forEach(([key, count]) => require(data.schoolResearch[key] === count, `Research count mismatch: ${key}`));
    ['nationals', 'piaa'].forEach(kind => {
      const field = kind === 'piaa' ? 'pastPiaa' : 'pastNationals';
      ['Matched', 'Possible'].forEach(suffix => require(data.championshipResearch[kind + suffix] === data.schools.filter(s => s[field]?.status === (suffix === 'Matched' ? 'name-match' : 'possible')).length, 'Championship research count mismatch'));
    });
    return data;
  }
  if (typeof module !== 'undefined') module.exports = {validate};
  else root.CheerModel = {validate};
})(globalThis);
