// Node tests for the ShelfLife expiry engine (lib/shelf.ts).
// Run: node tests/shelf.test.mjs  (Node type-strips the .ts import)
import assert from 'node:assert';
import {
  addDaysIso, bandCounts, daysLabel, daysUntil, donateCandidates,
  isDonateCandidate, isValidIso, nearestExpiryDays, resolvedInTime,
  sortUseFirst, storageTip, urgencyBand, firstUseLine, validateItemInput,
  wasteStats,
} from '../lib/shelf.ts';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }
const TODAY = '2027-01-01';
const item = (extra = {}) => ({
  id: 'i1', name: 'Beans', category: 'pantry', location: 'pantry',
  expiryDate: '2027-01-13', quantity: 2, openedDate: null, addedAt: 0,
  status: 'active', resolvedAt: null, savedFromWaste: false, ...extra,
});

check('iso date validation rejects impossible dates', () => {
  assert.ok(isValidIso('2027-01-01'));
  assert.ok(!isValidIso('2027-02-30'));
  assert.ok(!isValidIso('01/01/2027'));
  assert.ok(!isValidIso(''));
});
check('daysUntil counts whole calendar days', () => {
  assert.equal(daysUntil('2027-01-01', TODAY), 0);
  assert.equal(daysUntil('2027-01-02', TODAY), 1);
  assert.equal(daysUntil('2026-12-31', TODAY), -1);
  assert.equal(daysUntil('2027-01-31', TODAY), 30);
  assert.ok(Number.isNaN(daysUntil('nope', TODAY)));
});
check('addDaysIso crosses months and years', () => {
  assert.equal(addDaysIso('2027-01-01', 14), '2027-01-15');
  assert.equal(addDaysIso('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysIso('2027-03-01', -1), '2027-02-28');
});
check('five urgency bands at every boundary', () => {
  assert.equal(urgencyBand(-1), 'expired');
  assert.equal(urgencyBand(0), 'today');
  assert.equal(urgencyBand(1), 'week');
  assert.equal(urgencyBand(7), 'week');
  assert.equal(urgencyBand(8), 'month');
  assert.equal(urgencyBand(30), 'month');
  assert.equal(urgencyBand(31), 'fine');
  assert.equal(urgencyBand(NaN), 'expired');
});
check('daysLabel plain words', () => {
  assert.equal(daysLabel(0), 'Expires today');
  assert.equal(daysLabel(1), 'Expires tomorrow');
  assert.equal(daysLabel(-1), 'Expired yesterday');
  assert.equal(daysLabel(9), '9 days left');
});
check('use first sort puts expired and today on top, skips resolved', () => {
  const items = [
    item({ id: 'a', expiryDate: '2027-03-01' }),
    item({ id: 'b', expiryDate: '2026-12-30' }),
    item({ id: 'c', expiryDate: '2027-01-01' }),
    item({ id: 'd', expiryDate: '2026-12-01', status: 'used' }),
  ];
  assert.deepEqual(sortUseFirst(items, TODAY).map((i) => i.id), ['b', 'c', 'a']);
});
check('band counts and nearest expiry', () => {
  const items = [
    item({ expiryDate: '2026-12-31' }), item({ expiryDate: '2027-01-01' }),
    item({ expiryDate: '2027-01-05' }), item({ expiryDate: '2027-01-20' }),
    item({ expiryDate: '2027-03-01' }), item({ expiryDate: '2027-01-02', status: 'thrown' }),
  ];
  assert.deepEqual(bandCounts(items, TODAY), { expired: 1, today: 1, week: 1, month: 1, fine: 1 });
  assert.equal(nearestExpiryDays(items, TODAY), -1);
  assert.equal(nearestExpiryDays([], TODAY), null);
});
check('donate window is unopened pantry food 3 to 30 days out', () => {
  assert.ok(isDonateCandidate(item({ expiryDate: '2027-01-13' }), TODAY));
  assert.ok(!isDonateCandidate(item({ expiryDate: '2027-01-02' }), TODAY));
  assert.ok(!isDonateCandidate(item({ expiryDate: '2027-02-15' }), TODAY));
  assert.ok(!isDonateCandidate(item({ openedDate: '2026-12-20' }), TODAY));
  assert.ok(!isDonateCandidate(item({ category: 'medicine', location: 'medicine-cabinet' }), TODAY));
  assert.ok(!isDonateCandidate(item({ status: 'donated' }), TODAY));
  assert.equal(donateCandidates([item(), item({ id: 'x', category: 'fridge' })], TODAY).length, 1);
});
check('waste saved counter adds used in time plus donated quantities', () => {
  const items = [
    item({ status: 'used', savedFromWaste: true, quantity: 3 }),
    item({ status: 'used', savedFromWaste: false, quantity: 5 }),
    item({ status: 'donated', quantity: 4 }),
    item({ status: 'thrown', quantity: 2 }),
    item({ status: 'active', quantity: 9 }),
  ];
  assert.deepEqual(wasteStats(items), { usedBeforeExpiry: 3, donated: 4, thrown: 2, wasteSaved: 7 });
});
check('resolvedInTime respects the expiry day itself', () => {
  assert.ok(resolvedInTime('2027-01-01', TODAY));
  assert.ok(!resolvedInTime('2026-12-31', TODAY));
});
check('input validation catches bad names, dates, quantities', () => {
  const good = { name: 'Beans', category: 'pantry', location: 'pantry', expiryDate: '2027-02-01', quantity: 1, openedDate: null };
  assert.equal(validateItemInput(good, TODAY), null);
  assert.ok(validateItemInput({ ...good, name: 'x' }, TODAY));
  assert.ok(validateItemInput({ ...good, expiryDate: 'tomorrow' }, TODAY));
  assert.ok(validateItemInput({ ...good, quantity: 0 }, TODAY));
  assert.ok(validateItemInput({ ...good, quantity: 1.5 }, TODAY));
  assert.ok(validateItemInput({ ...good, openedDate: '2027-01-02' }, TODAY));
  assert.ok(validateItemInput({ ...good, openedDate: '2027-02-02' }, TODAY));
});
check('storage tips and use first lines stay safe and plain', () => {
  assert.ok(storageTip(item({ category: 'medicine' })).includes('leaflet'));
  assert.ok(firstUseLine(item({ expiryDate: '2026-12-01' }), TODAY).includes('throw it out'));
  assert.ok(firstUseLine(item({ expiryDate: '2027-01-01' }), TODAY).includes('today'));
});
console.log(`\n${passed} engine tests passed`);
