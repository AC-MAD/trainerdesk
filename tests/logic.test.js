// Ausführen: node tests/logic.test.js
const assert = require('assert');
const L = require('../logic.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓', name); };
const state = {
  groups: [{ id: 'g1', name: 'U12 Fußball', rate: 1500 }, { id: 'g2', name: 'Seniorensport', rate: 1250 }],
  participants: [{ id: 'p1', name: 'A', groupId: 'g1' }, { id: 'p2', name: 'B', groupId: 'g1' }, { id: 'p3', name: 'C', groupId: 'g2' }],
  sessions: [
    { id: 's1', groupId: 'g1', date: '2026-11-03', start: '17:00', end: '18:30', attendance: ['p1', 'p2'] },
    { id: 's2', groupId: 'g1', date: '2026-11-10', start: '17:00', end: '18:30', attendance: ['p1'] },
    { id: 's3', groupId: 'g2', date: '2026-11-05', start: '10:00', end: '10:45', attendance: [] },
    { id: 's4', groupId: 'g2', date: '2026-12-01', start: '10:00', end: '11:00', attendance: ['p3'] }
  ]
};
t('duration', () => {
  assert.strictEqual(L.duration('17:00', '18:30'), 90);
  assert.ok(isNaN(L.duration('18:00', '17:00')));
  assert.ok(isNaN(L.duration('25:00', '26:00')));
});
t('pay rundet auf Cent', () => {
  assert.strictEqual(L.pay(1500, 90), 2250);
  assert.strictEqual(L.pay(1250, 45), 938); // 937,5 → 938
});
t('monthReport November', () => {
  const r = L.monthReport(state, '2026-11');
  assert.strictEqual(r.rows.length, 3);
  assert.strictEqual(r.rows[0].id, 's1'); // sortiert nach Datum
  assert.strictEqual(r.totalMinutes, 225);
  assert.strictEqual(r.totalPay, 2250 + 2250 + 938);
  assert.strictEqual(r.byGroup.g1.rate, 75); // 3 von 4
  assert.strictEqual(r.byGroup.g2.rate, 0);
});
t('yearPay', () => assert.strictEqual(L.yearPay(state, 2026), 2250 * 2 + 938 + 1250));
t('attendanceByPerson', () => {
  const a = L.attendanceByPerson(state, '2026-11');
  assert.deepStrictEqual(a.map(x => x.rate), [100, 50, 0]);
});
t('validateSession', () => {
  assert.strictEqual(L.validateSession({ groupId: 'g1', date: '2026-11-01', start: '10:00', end: '11:00' }, state), null);
  assert.ok(L.validateSession({ groupId: 'gX', date: '2026-11-01', start: '10:00', end: '11:00' }, state));
  assert.ok(L.validateSession({ groupId: 'g1', date: '2026-11-01', start: '11:00', end: '10:00' }, state));
});
t('reportCSV', () => {
  const csv = L.reportCSV(L.monthReport(state, '2026-11'), 'Kim');
  assert.ok(csv.includes('03.11.2026;17:00;18:30;U12 Fußball;;1,50;2/2;22,50'));
  assert.ok(csv.includes('Summe;;;;;3,75;;54,38'));
});
t('euro/parseEuro', () => {
  assert.strictEqual(L.euro(123456), '1.234,56 €');
  assert.strictEqual(L.parseEuro('15,50'), 1550);
});
console.log(`\n${n} Tests bestanden.`);
