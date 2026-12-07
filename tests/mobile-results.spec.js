const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/scouting.json')));
const events = new Map(data.events.map(event => [event.id, event]));
async function ready(page, width = 390) {
  await page.setViewportSize({width, height: 760});
  await page.goto('/#results');
  await expect(page.locator('#data-status')).toBeHidden();
  await page.locator('#page-size').selectOption('100');
  await page.locator('#filter-toggle').click();
  await page.locator('#advanced-filters').evaluate(details=>details.open=true);
}
async function entryIds(page) {
  return page.locator('.mobile-entry').evaluateAll(entries => entries.map(entry => entry.dataset.entry));
}
function values(ids, key) {
  return ids.map(id => data.rows.find(row => row.id === id)[key]).filter(value => value !== null);
}
function ordered(values, direction, text = false) {
  return values.slice(1).every((value, index) => (text ? values[index].localeCompare(value) : values[index] - value) * direction <= 0);
}

test('mobile sort controls order actual scores/deductions/names and synchronize table and resize', async ({page}) => {
  await ready(page);
  await expect(page.locator('#mobile-result-list')).toBeVisible();
  await expect(page.locator('#results-table')).toBeHidden();
  await page.locator('[data-quick-sort="score"]').click();
  await expect(page.locator('#mobile-sort-direction')).toHaveText('Highest first');
  expect(ordered(values(await entryIds(page), 'score'), -1)).toBeTruthy();
  await page.locator('#mobile-sort-direction').click();
  await expect(page.locator('#mobile-sort-direction')).toHaveText('Lowest first');
  expect(ordered(values(await entryIds(page), 'score'), 1)).toBeTruthy();
  await page.locator('[data-quick-sort="deductions"]').click();
  expect(ordered(values(await entryIds(page), 'deductions'), 1)).toBeTruthy();
  await page.locator('#mobile-sort-direction').click();
  expect(ordered(values(await entryIds(page), 'deductions'), -1)).toBeTruthy();
  await page.locator('[data-quick-sort="team"]').click();
  expect(ordered(values(await entryIds(page), 'team'), 1, true)).toBeTruthy();
  await expect(page.locator('#mobile-sort-direction')).toHaveText('A-Z');
  await page.locator('#mobile-sort-direction').click();
  expect(ordered(values(await entryIds(page), 'team'), -1, true)).toBeTruthy();
  const ids = await entryIds(page);
  await page.locator('[data-results-display="table"]').click();
  await expect(page.locator('#results-table')).toBeVisible();
  await expect(page.locator('#mobile-result-list')).toBeHidden();
  await expect(page.locator('#regional-panel .column-head [data-sort="team"]')).toContainText('↓');
  expect(await page.locator('#result-body .team-name').allTextContents()).toEqual(values(ids, 'team'));
  await page.locator('#regional-panel .column-head [data-sort="team"]').click();
  await expect(page.locator('#mobile-sort-direction')).toHaveText('A-Z');
  await page.locator('[data-results-display="list"]').click();
  expect(ordered(values(await entryIds(page), 'team'), 1, true)).toBeTruthy();
  await page.setViewportSize({width: 1440, height: 900});
  await expect(page.locator('.mobile-results-controls')).toBeVisible();
  await expect(page.locator('#results-table')).toBeVisible();
  await expect(page.locator('#regional-panel .column-head [data-sort="team"]')).toContainText('↑');
  await page.setViewportSize({width: 390, height: 760});
  await expect(page.locator('#mobile-sort-direction')).toHaveText('A-Z');
  await expect(page.locator('#mobile-result-list')).toBeVisible();
  const sortKeys = await page.locator('#mobile-sort option').evaluateAll(options => options.map(option => option.value));
  expect(sortKeys.sort()).toEqual(['score', 'deductions', 'rank', 'team', 'date', 'division','round', 'raw', 'performance', 'uca', 'piaa'].sort());
  await page.locator('#mobile-sort').selectOption('rank');
  expect(ordered(values(await entryIds(page), 'rank').map(value => Number.parseFloat(value)).filter(Number.isFinite), 1)).toBeTruthy();
  await page.locator('#mobile-sort-direction').click();
  expect(ordered(values(await entryIds(page), 'rank').map(value => Number.parseFloat(value)).filter(Number.isFinite), -1)).toBeTruthy();
  await page.locator('#mobile-sort').selectOption('date');
  await expect(page.locator('#mobile-sort-direction')).toHaveText('Newest first');
  expect(ordered((await entryIds(page)).map(id => events.get(data.rows.find(row => row.id === id).eventId).date), -1, true)).toBeTruthy();
  await page.locator('#mobile-sort-direction').click();
  await expect(page.locator('#mobile-sort-direction')).toHaveText('Oldest first');
  expect(ordered((await entryIds(page)).map(id => events.get(data.rows.find(row => row.id === id).eventId).date), 1, true)).toBeTruthy();
  for (const key of sortKeys) {
    await page.locator('#mobile-sort').selectOption(key);
    await expect(page.locator('#mobile-sort')).toHaveValue(key);
  }
  await expect(page.locator('#view-results')).toContainText('not a unified ranking');
});

test('mobile entries expand scores, uncertain identity and championships without losing context or focus', async ({page}) => {
  await ready(page, 320);
  await page.locator('#search').fill('Cumberland Valley');
  const entries = page.locator('.mobile-entry');
  await expect(entries).toHaveCount(Math.min(100,data.rows.filter(row=>row.schoolId==='varsity:28567').length));
  const entry = entries.nth(1);
  const id = await entry.getAttribute('data-entry');
  const row = data.rows.find(row => row.id === id);
  await entry.locator('summary').click();
  await expect(entry.locator('summary')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('[data-results-display="table"]').click();
  await page.locator('[data-results-display="list"]').click();
  await expect(entry.locator('summary')).toHaveAttribute('aria-expanded', 'true');
  await page.setViewportSize({width: 1440, height: 900});
  await page.setViewportSize({width: 320, height: 760});
  await expect(entry.locator('summary')).toHaveAttribute('aria-expanded', 'true');
  expect(await page.locator('#school-details').evaluate(dialog => dialog.open)).toBeFalsy();
  await expect(entry.locator('.mobile-entry-context')).toContainText(events.get(row.eventId).name.replace(/^\d{4}\s+/, ''));
  await expect(entry.locator('.mobile-entry-round')).toHaveText(row.round);
  await expect(entry.locator('.mobile-score-details dd')).toHaveText([row.raw, row.deductions, row.performance, row.score].map(value => value === null ? '—' : value.toFixed(2)));
  await expect(entry.locator('a', {hasText: 'Official results'})).toHaveAttribute('href', row.source);
  const source = entry.locator('[data-past="nationals"]');
  await source.click();
  await expect(page.locator('#school-details')).toBeVisible();
  await expect(page.locator('#past-body')).toContainText('Super Varsity D1 Game Day');
  await page.keyboard.press('Escape');
  await expect(source).toBeFocused();
  await expect(entry.locator('summary')).toHaveAttribute('aria-expanded', 'true');
  await entry.locator('button', {hasText: 'School evidence'}).click();
  await expect(page.locator('#school-evidence')).toContainText('3,163');
  await page.locator('#close-school-details').click();
  await expect(entry.locator('button', {hasText: 'School evidence'})).toBeFocused();
  await entry.locator('summary').click();
  await expect(entry.locator('summary')).toHaveAttribute('aria-expanded', 'false');
  await entry.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(entry.locator('summary')).toHaveAttribute('aria-expanded', 'true');
  const unknown = data.schools.find(school => school.identityStatus === 'unresolved');
  await page.locator('#search').fill(unknown.varsityId);
  const unknownEntry = page.locator('.mobile-entry').filter({has: page.locator(`[data-school="${unknown.id}"]`) }).first();
  await unknownEntry.locator('summary').click();
  await expect(unknownEntry.locator('.mobile-entry-extra')).toContainText('Identity unresolved');
  await unknownEntry.locator('[data-past="nationals"]').click();
  await expect(page.locator('#detail-note')).toContainText(unknown.pastNationals.status === 'possible' ? 'Possible name matches' : 'Previous season');
  await page.keyboard.press('Escape');
  const missing = data.schools.find(school => school.state === 'PA' && school.pastPiaa?.status === 'not-found');
  await page.locator('#search').fill(missing.varsityId);
  const missingEntry = page.locator('.mobile-entry').filter({has: page.locator(`[data-school="${missing.id}"]`) }).first();
  await missingEntry.locator('summary').click();
  await missingEntry.locator('[data-past="piaa"]').click();
  await expect(page.locator('#past-empty')).toContainText('does not establish whether');
});

test('mobile filters, pagination, CSV and empty states share the same result set', async ({page}) => {
  await ready(page);
  await page.locator('[data-quick-sort="score"]').click();
  await expect(page.locator('.mobile-entry')).toHaveCount(100);
  const firstPage = await entryIds(page);
  await page.locator('#next-page').click();
  await expect(page.locator('#page-label')).toHaveText(`101–200 of ${data.rows.length} entries`);
  expect((await entryIds(page)).some(id => firstPage.includes(id))).toBeFalsy();
  await page.locator('[data-results-display="table"]').click();
  await expect(page.locator('#page-label')).toHaveText(`101–200 of ${data.rows.length} entries`);
  await page.locator('[data-results-display="list"]').click();
  for (let index = 2; index < Math.ceil(data.rows.length/100); index++) await page.locator('#next-page').click();
  await expect(page.locator('.mobile-entry')).toHaveCount(data.rows.length%100||100);
  await expect(page.locator('#next-page')).toBeDisabled();
  const division = data.rows[0].division;
  await page.locator('#no-divisions').click();
  await page.getByRole('checkbox', {name: division, exact: true}).check();
  await page.locator('#zero').check();
  const selected = data.rows.filter(row => row.division === division && row.deductions === 0);
  await expect(page.locator('#result-count')).toContainText(`${selected.length} entries`);
  expect((await entryIds(page)).every(id => selected.some(row => row.id === id))).toBeTruthy();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#export').click();
  const download = await downloadPromise;
  const csv = fs.readFileSync(await download.path(), 'utf8');
  expect(csv.split('\r\n').length).toBe(selected.length + 1);
  await page.locator('#search').fill('no school could possibly match this');
  await expect(page.locator('.mobile-entry')).toHaveCount(0);
  await expect(page.locator('#results-empty')).toBeVisible();
  await expect(page.locator('#page-label')).toHaveText('0 entries');
  await page.locator('#empty-reset').click();
  await expect(page.locator('.mobile-entry')).toHaveCount(100);
});

test('long names, null/zero scores and ties remain readable with touch targets and one page scroll', async ({page}) => {
  const candidate = structuredClone(data);
  const row = candidate.rows[0];
  row.team = 'A Very Long School Name With Multiple Campuses And Geographic Qualifiers For Testing';
  row.raw = null;
  row.deductions = 0;
  row.rank = '2tie';
  await page.route('**/data/scouting.json', route => route.fulfill({json: candidate}));
  await ready(page, 320);
  await page.locator('#search').fill(row.team);
  await page.locator('.mobile-entry summary').click();
  await expect(page.locator('.mobile-entry-place')).toHaveText('Place 2tie');
  await expect(page.locator('.mobile-score-details dd').nth(0)).toHaveText('—');
  await expect(page.locator('.mobile-score-details dd').nth(1)).toHaveText('0.00');
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    nested: [...document.querySelectorAll('#mobile-result-list, .mobile-entry-extra')].some(element => ['auto', 'scroll'].includes(getComputedStyle(element).overflowY)),
    targets: [...document.querySelectorAll('.mobile-results-controls button,.mobile-results-controls select,.mobile-entry summary,.mobile-entry-actions button,.mobile-entry-actions a')].map(element => element.getBoundingClientRect().height)
  }));
  expect(metrics.overflow).toBeFalsy();
  expect(metrics.nested).toBeFalsy();
  expect(Math.min(...metrics.targets)).toBeGreaterThanOrEqual(44);
});
