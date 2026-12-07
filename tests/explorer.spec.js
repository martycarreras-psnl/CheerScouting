const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const initial = JSON.parse(fs.readFileSync(path.join(root, 'data/scouting.json'), 'utf8'));
async function ready(page) {
  await page.goto('/#results');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('#page-size').selectOption('100');
  await page.locator('#filter-toggle').click();
  await page.locator('#advanced-filters').evaluate(details=>details.open=true);
  await expect(page.locator('#result-body tr')).toHaveCount(100);
}
async function cv(page) {
  await page.locator('#reset').click();
  await page.locator('#search').fill('Cumberland Valley');
  await expect(page.locator('#result-body tr')).toHaveCount(initial.rows.filter(row=>row.schoolId==='varsity:28567').length);
}

test('JSON-only replacement changes data and metadata; HTML remains identical', async ({page}) => {
  const datasetPath = path.join(root, 'data/scouting.json');
  const html = fs.readFileSync(path.join(root, 'index.html'));
  await ready(page);
  await expect(page.locator('#totals')).toContainText(String(initial.rows.length));
  const candidate = structuredClone(initial);
  const later = Math.max(Date.parse(initial.asOf),Date.parse(initial.retrievedAt)) + 24 * 60 * 60 * 1000;
  candidate.asOf = new Date(later).toISOString();
  candidate.retrievedAt = new Date(later + 60 * 1000).toISOString();
  candidate.scope = 'Replacement JSON test snapshot, current regional scope.';
  const target = candidate.rows[0];
  target.score = 12.34;
  try {
    await page.route('**/data/scouting.json', route=>route.fulfill({json:candidate}));
    await page.reload();
    await expect(page.locator('#data-status')).toBeHidden();
    await expect(page.locator('#snapshot')).toContainText(new Date(candidate.asOf).toLocaleDateString('en-US',{timeZone:'America/New_York',year:'numeric',month:'long',day:'numeric'}));
    await page.locator('#search').fill(target.team);
    await expect(page.locator('#result-body')).toContainText('12.34');
    await page.locator('#tab-method').click();
    await expect(page.locator('#scope-description')).toHaveText(candidate.scope);
    expect(fs.readFileSync(path.join(root, 'index.html')).equals(html)).toBeTruthy();
  } finally {
    await page.unroute('**/data/scouting.json');
  }
});

for (const [name, response] of [
  ['missing', {status: 404, body: 'missing'}],
  ['malformed', {contentType: 'application/json', body: '{broken'}],
  ['wrong schema', {json: {...initial, schemaVersion: 99}}],
  ['dangling reference', {json: {...initial, rows: initial.rows.map((r, i) => i ? r : {...r, schoolId: 'varsity:99999999'})}}],
]) {
  test(`${name} JSON produces a visible error, not stale rows`, async ({page}) => {
    await page.route('**/data/scouting.json', route => route.fulfill(response));
    await page.goto('/');
    await expect(page.locator('#data-status')).toContainText('Unable to load scouting data');
    await expect(page.locator('#data-status')).toHaveAttribute('role', 'alert');
    await expect(page.locator('#workspace')).toBeHidden();
    await expect(page.locator('#result-body tr')).toHaveCount(0);
  });
}

test('loading state remains visible until data is delivered', async ({page}) => {
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/data/scouting.json', async route => { await held; await route.fulfill({json: initial}); });
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('#data-status')).toHaveText('Loading and validating scouting data...');
  await expect(page.locator('#workspace')).toBeHidden();
  release();
  await expect(page.locator('#data-status')).toBeHidden();
});

test('approved destinations retain filters, sorting, CSV and coverage', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  await ready(page);
  await expect(page.locator('#cv-quick')).toHaveCount(0);
  await expect(page.locator('#tab-teams')).toHaveCount(0);
  await page.locator('#family').selectOption('Traditional');
  await page.locator('#tab-cv').click();
  await page.locator('#tab-results').click();
  await expect(page.locator('#family')).toHaveValue('Traditional');
  await page.locator('#no-divisions').click();
  await expect(page.locator('#results-empty')).toBeVisible();
  await page.locator('#all-divisions').click();
  await page.locator('#uca-class').selectOption('DI');
  await page.locator('#uca-basis').selectOption('estimate');
  await expect(page.locator('#result-body')).toContainText('estimate');
  await page.locator('#reset').click();
  await page.locator('#school-state').selectOption('PA');
  await page.locator('#piaa-class').selectOption('3A');
  await expect(page.locator('#result-body')).toContainText('3A');
  await cv(page);
  const source = page.locator('#result-body td.source-cell a').first();
  await expect(source).toHaveAttribute('href', /^https:\/\/tv.varsity.com/);
  await page.locator('#view-results .column-head [data-sort="score"]').click();
  await expect(page.locator('#result-body tr')).toHaveCount(Math.min(100,initial.rows.filter(row=>row.schoolId==='varsity:28567').length));
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#export').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('uca-regionals-2026–2027-results.csv');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const csv = Buffer.concat(chunks).toString();
  expect(csv).toContain('Varsity program ID');
  expect(csv).toContain('Cumberland Valley');
  await page.locator('#tab-coverage').click();
  await expect(page.locator('#coverage-body tr')).toHaveCount(initial.events.length);
  await expect(page.locator('#coverage-notice')).toContainText(new Date(initial.asOf).toLocaleDateString('en-US',{timeZone:'America/New_York',year:'numeric',month:'long',day:'numeric'}));
  expect(errors).toEqual([]);
});

test('Springfield override exposes NCES grades and official PIAA, not current registration', async ({page}) => {
  await ready(page);
  await page.locator('#search').fill('Springfield High School');
  await expect(page.locator('#result-body')).toContainText('Springfield, PA');
  await expect(page.locator('#result-body')).toContainText('DI');
  await expect(page.locator('#result-body')).toContainText('estimate');
  await expect(page.locator('#result-body')).toContainText('3A');
  await expect(page.locator('#result-body')).toContainText('578');
  await page.locator('#result-body .team-name').first().click();
  await expect(page.locator('#school-evidence')).toContainText('1,434');
  await expect(page.locator('#school-evidence')).toContainText('Grade 9: 396');
  await expect(page.locator('#school-evidence')).toContainText('User-provided NCES identity');
  await expect(page.locator('#school-evidence')).toContainText('not a verified Varsity registration');
  await expect(page.locator('#school-evidence a[href*="422260001950"]').first()).toBeVisible();
  await page.locator('#close-school-details').click();
  await page.locator('#result-body [data-past="nationals"]').first().click();
  await expect(page.locator('#detail-note')).toContainText('Possible name matches only');
});

test('scheduled events remain separate from standings and are reachable on mobile', async ({page}) => {
  await ready(page);
  const upcoming = initial.scheduleEvents.filter(event => event.status === 'scheduled');
  const january = upcoming.filter(event => event.date.startsWith('2027-01')).length;
  await expect(page.locator('#schedule-summary')).toContainText(`${january} in`);
  await expect(page.locator('#totals')).toContainText(`${initial.events.length} results events`);
  await page.locator('#tab-coverage').click();
  await page.locator('#competition-status').selectOption('scheduled');
  await expect(page.locator('#competition-list article')).toHaveCount(upcoming.length);
  await expect(page.locator('#competition-list article .badge').filter({hasText:'Scheduled / upcoming'})).toHaveCount(upcoming.length);
  await expect(page.locator('#schedule-body tr')).toHaveCount(upcoming.length);
  await expect(page.locator('#schedule-body')).toContainText('Teams / divisions / entries not supplied');
  await expect(page.locator('#schedule-coverage')).toContainText(`${initial.scheduleResearch.sessionsChecked} sessions across ${initial.scheduleResearch.pagesChecked} pages`);
  await expect(page.locator('#schedule-body')).not.toContainText('Nationals');
  await expect(page.locator('#schedule-body')).not.toContainText('Challenge');
  await page.setViewportSize({width: 390, height: 700});
  await page.locator('#tab-results').click();
  await page.locator('#event-select').selectOption('schedule');
  await expect(page.locator('#schedule-title')).toBeFocused();
  await expect(page.locator('#view-coverage')).toBeVisible();
  const linked = structuredClone(initial);
  const event = linked.scheduleEvents[0];
  linked.events.push({...initial.events[0], id: 'test-event', name: '2026 ' + event.name, date: event.date, endDate: event.endDate});
  linked.rows.push(...initial.rows.filter(row => row.eventId === initial.events[0].id).map(row => ({...row, id: 'test-event:' + row.id, eventId: 'test-event'})));
  event.status = 'collected';
  event.resultsEventId = 'test-event';
  event.entries = linked.events.at(-1).entries;
  event.divisions = linked.events.at(-1).divisions;
  await page.route('**/data/scouting.json', route => route.fulfill({json: linked}));
  await page.reload();
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('#tab-coverage').click();
  await expect(page.locator('#schedule-body')).not.toContainText(event.name);
  await expect(page.locator('#competition-list [data-competition="test-event"]')).toHaveCount(1);
  await page.locator('#competition-status').selectOption('scheduled');
  await expect(page.locator('#competition-list')).not.toContainText(event.name);
  await page.locator('#competition-status').selectOption('awaiting');
  await expect(page.locator('#competition-list')).not.toContainText(event.name);
});

test('incremental pending availability is visible without invented standings or scores', async ({page}) => {
  const candidate = structuredClone(initial);
  candidate.resultsRefresh.pendingEvents.push({
    ...initial.events[0], id: '55555', name: '2026 UCA Pending Test Regional',
    date: '2026-12-04', endDate: '2026-12-04', status: 'awaiting-results',
    entries: null, divisions: null, issues: ['Selected standings are not yet published.'],
  });
  await page.route('**/data/scouting.json', route => route.fulfill({json: candidate}));
  await ready(page);
  await expect(page.locator('#totals')).toContainText(`${initial.rows.length}`);
  await page.locator('#tab-coverage').click();
  const pending = page.locator('#coverage-body tr').last();
  await expect(pending).toContainText('Pending Test Regional');
  await expect(pending).toContainText('Awaiting results');
  await expect(pending).toContainText('not yet published');
  await expect(pending.locator('td.num')).toHaveText('—');
  await expect(page.locator('#collection-details')).toContainText('1 discovered events pending');
  candidate.resultsRefresh.pendingEvents[0].entries = 0;
  await page.reload();
  await expect(page.locator('#data-status')).toContainText('Unable to load scouting data');
});

test('native championship dialog retains records, backdrop/Escape and exact row focus', async ({page}) => {
  await ready(page);
  await cv(page);
  const source = page.locator('#result-body [data-past="nationals"]').nth(1);
  await source.click();
  expect(await page.locator('#school-details').evaluate(e => e.open && e.matches(':modal'))).toBeTruthy();
  expect(await page.locator('body').evaluate(e => getComputedStyle(e).overflowY)).toBe('hidden');
  await expect(page.locator('#past-body')).toContainText('87.60');
  await expect(page.locator('#past-body')).toContainText('Super Varsity D1 Game Day');
  await expect(page.locator('#past-body')).toContainText('6tie');
  await page.keyboard.press('Tab');
  expect(await page.locator('#school-details').evaluate(e => e.contains(document.activeElement))).toBeTruthy();
  await page.keyboard.press('Escape');
  await expect(page.locator('#school-details')).toBeHidden();
  await expect(source).toBeFocused();
  expect(await page.locator('body').evaluate(e => getComputedStyle(e).overflowY)).not.toBe('hidden');
  await page.locator('#result-body [data-past="piaa"]').first().click();
  await expect(page.locator('#past-body')).toContainText('3A Small Varsity');
  await expect(page.locator('#past-body')).toContainText('90.00');
  await page.mouse.click(5, 5);
  await expect(page.locator('#school-details')).toBeHidden();
  await page.locator('#result-body .team-name').first().click();
  await expect(page.locator('#school-evidence')).toContainText('3,163');
  await page.locator('#close-school-details').click();
  const missing = initial.schools.find(s => s.state === 'PA' && s.pastPiaa?.status === 'not-found');
  await page.locator('#search').fill(missing.name);
  await page.locator('#result-body [data-past="piaa"]').first().click();
  await expect(page.locator('#past-empty')).toContainText('does not establish whether');
});

test('mobile popup has one vertical scroll area, fixed close and aligned sticky headers', async ({page}) => {
  await page.setViewportSize({width: 390, height: 700});
  await ready(page);
  await page.locator('[data-results-display="table"]').click();
  await cv(page);
  await expect(page.locator('#competition-rail')).toHaveCount(0);
  await expect(page.locator('#event-select')).toBeVisible();
  await page.locator('#result-body [data-past="nationals"]').first().click();
  await page.locator('.detail-content').evaluate(e => { e.scrollTop = 250; });
  await page.locator('#past-table').evaluate(table => { table.closest('.scroll-table').scrollLeft = 350; });
  await page.waitForTimeout(150);
  const metrics = await page.locator('#school-details').evaluate(dialog => {
    const content = dialog.querySelector('.detail-content');
    const table = dialog.querySelector('#past-table');
    const scroller = table.closest('.scroll-table'), head = scroller.previousElementSibling;
    const cells = [...table.tBodies[0].rows[0].cells], heads = [...head.querySelector('thead').rows[0].cells];
    const close = dialog.querySelector('#close-school-details').getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth - innerWidth, scroll: content.scrollTop,
      headerOffset: head.getBoundingClientRect().top - content.getBoundingClientRect().top,
      closeTop: close.top, closeBottom: close.bottom,
      widths: cells.map((cell, i) => Math.abs(cell.getBoundingClientRect().width - heads[i].getBoundingClientRect().width)),
      lefts: cells.map((cell, i) => Math.abs(cell.getBoundingClientRect().left - heads[i].getBoundingClientRect().left)),
      nestedY: [...dialog.querySelectorAll('*')].filter(e => e.clientHeight && e.scrollHeight > e.clientHeight + 2 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY)).length,
      bodyX: scroller.scrollLeft, headX: head.querySelector('.header-pan').scrollLeft
    };
  });
  expect(metrics.overflow).toBeLessThanOrEqual(0);
  expect(metrics.scroll).toBeGreaterThan(0);
  expect(metrics.nestedY).toBe(1);
  expect(Math.abs(metrics.headerOffset)).toBeLessThan(2);
  expect(Math.max(...metrics.widths, ...metrics.lefts)).toBeLessThan(2);
  expect(metrics.bodyX).toBe(metrics.headX);
  expect(metrics.closeTop).toBeGreaterThanOrEqual(0);
  expect(metrics.closeBottom).toBeLessThanOrEqual(700);
  await page.locator('#close-school-details').click();
});

test('mobile regional table scrolls with the page and synchronizes sticky header', async ({page}) => {
  await page.setViewportSize({width: 390, height: 700});
  await ready(page);
  await page.locator('[data-results-display="table"]').click();
  await page.locator('#results-scroll').evaluate(e => {
    e.scrollLeft = 400;
    window.scrollTo(0, window.scrollY + e.getBoundingClientRect().top + 100);
  });
  await page.waitForTimeout(150);
  const metrics = await page.locator('#results-scroll').evaluate(scroller => {
    const head = scroller.previousElementSibling;
    const cells = [...scroller.querySelector('tbody').rows[0].cells];
    const heads = [...head.querySelector('thead').rows[0].cells];
    return {
      top: head.getBoundingClientRect().top,
      verticalScroll: scroller.scrollHeight > scroller.clientHeight + 2,
      bodyX: scroller.scrollLeft, headX: head.querySelector('.header-pan').scrollLeft,
      widths: cells.map((cell, i) => Math.abs(cell.getBoundingClientRect().width - heads[i].getBoundingClientRect().width)),
      lefts: cells.map((cell, i) => Math.abs(cell.getBoundingClientRect().left - heads[i].getBoundingClientRect().left))
    };
  });
  expect(Math.abs(metrics.top)).toBeLessThan(2);
  expect(metrics.verticalScroll).toBeFalsy();
  expect(metrics.bodyX).toBeGreaterThan(0);
  expect(metrics.bodyX).toBe(metrics.headX);
  expect(Math.max(...metrics.widths, ...metrics.lefts)).toBeLessThan(2);
});
